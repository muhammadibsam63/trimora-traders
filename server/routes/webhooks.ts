import { Router } from 'express'

import { currentAdmin } from '../auth'
import { verifyCourierWebhook, courierDefinition, listCouriers } from '../integrations/couriers'
import { listPaymentProviders, verifyPaymentCallback } from '../integrations/payments'
import { formatPKR } from '../money'
import { Order, PaymentEvent, TrackingEvent } from '../models'
import { notifyAdmin, notifyCustomer } from '../notify'

const router = Router()

/**
 * Payment callbacks. Each provider's signature is verified before anything is
 * written, and the event is idempotent so a replayed callback cannot double
 * credit an order. This route is mounted before the JSON parser so the raw body
 * is available for signature checks.
 */
router.post('/webhooks/payments/:provider', async (req, res) => {
  const provider = req.params.provider
  const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
  let body: Record<string, any> = {}
  try {
    body = JSON.parse(raw || '{}')
  } catch {
    return res.status(400).json({ error: 'Malformed callback.' })
  }

  const result = verifyPaymentCallback(provider as any, body)
  if (!result) return res.status(401).json({ error: 'Callback signature could not be verified.' })

  const order = await Order.findOne({ reference: result.reference })
  if (!order) return res.status(404).json({ error: 'Unknown order reference.' })

  const dedupe = `wh:${provider}:${result.reference}:${result.status}:${body.gateway_reference || body.pp_TxnRefNo || body.transactionId || ''}`
  const event = await PaymentEvent.updateOne(
    { dedupe_key: dedupe },
    {
      $setOnInsert: {
        order_id: String(order._id),
        provider,
        reference: result.reference,
        status: result.status,
        amount: result.amount || order.total,
        gateway_reference: body.gateway_reference || body.pp_TxnRefNo || body.transactionId || null,
        verified: true,
        source: 'webhook',
        dedupe_key: dedupe,
      },
    },
    { upsert: true },
  )
  if (event.upsertedCount === 0) return res.json({ ok: true, duplicate: true })

  if (result.status === 'paid') {
    if (order.payment_status !== 'paid') {
      order.payment_status = 'paid'
      order.payment_verified_at = new Date()
      order.payment_verified_by = provider
      order.payment_ref = body.gateway_reference || body.pp_TxnRefNo || `${provider}-${result.reference}`
      if (order.status === 'pending') order.status = 'confirmed'
      order.status_history.push({ status: 'payment_verified', note: `Verified by ${provider} callback.`, by: provider, at: new Date() })
      await order.save()
      await notifyAdmin(`Payment received · ${order.reference}`, `${formatPKR(order.total)} confirmed by ${provider}.`, '/admin/payments', String(order._id))
      await notifyCustomer(order.user_id, `Payment confirmed · ${order.reference}`, 'Your payment has been verified.', `/account/orders/${order._id}`, String(order._id))
    }
  } else if (result.status === 'failed') {
    order.payment_status = 'failed'
    order.status_history.push({ status: 'payment_failed', note: `Reported by ${provider}.`, by: provider, at: new Date() })
    await order.save()
    await notifyCustomer(order.user_id, `Payment failed · ${order.reference}`, 'Your payment was not completed. You can try again.', `/order/${order.reference}`, String(order._id))
  }

  res.json({ ok: true })
})

/** Courier webhooks: verified per courier, deduplicated per event. */
router.post('/webhooks/courier/:courier', async (req, res) => {
  const courier = courierDefinition(req.params.courier)
  if (!courier) return res.status(404).json({ error: 'Unknown courier.' })
  const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {})
  const signature = String(req.headers['x-courier-signature'] || req.headers['x-signature'] || '')
  if (!verifyCourierWebhook(courier.id, raw, signature)) return res.status(401).json({ error: 'Webhook signature could not be verified.' })

  let body: any = {}
  try {
    body = JSON.parse(raw || '{}')
  } catch {
    return res.status(400).json({ error: 'Malformed payload.' })
  }

  const order = await Order.findOne({ 'shipment.tracking_number': String(body.tracking_number || body.cn || '') })
  if (!order) return res.status(404).json({ error: 'Unknown consignment.' })

  const status = String(body.status || '').toLowerCase().replace(/\s+/g, '_')
  const occurredAt = body.occurred_at ? new Date(body.occurred_at) : new Date()
  const dedupe = `courier:${courier.id}:${order.shipment?.tracking_number}:${status}:${occurredAt.toISOString()}`
  const created = await TrackingEvent.updateOne(
    { dedupe_key: dedupe },
    {
      $setOnInsert: {
        order_id: String(order._id),
        tracking_number: order.shipment?.tracking_number,
        status,
        message: body.message ? String(body.message).slice(0, 300) : null,
        location: body.location ? String(body.location).slice(0, 120) : null,
        occurred_at: occurredAt,
        source: 'courier',
        dedupe_key: dedupe,
      },
    },
    { upsert: true },
  )
  if (created.upsertedCount === 0) return res.json({ ok: true, duplicate: true })

  if (order.shipment) order.shipment.status = status
  if (status === 'delivered') order.status = 'delivered'
  else if (['picked_up', 'dispatched', 'in_transit', 'out_for_delivery'].includes(status)) order.status = 'shipped'
  order.status_history.push({ status: `courier_${status}`, note: `${courier.label} webhook`, by: courier.id, at: occurredAt })
  await order.save()
  await notifyCustomer(order.user_id, `Parcel update · ${order.reference}`, status.replace(/_/g, ' '), `/account/tracking/${order._id}`, String(order._id))

  res.json({ ok: true })
})

/** Integration status for the admin settings screen. */
router.get('/admin/integrations', async (req, res) => {
  const admin = await currentAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Unauthorized' })
  const providers = await listPaymentProviders()
  res.json({
    payments: providers,
    couriers: listCouriers(),
    email: { configured: Boolean(process.env.RESEND_API_KEY), provider: process.env.RESEND_API_KEY ? 'Resend' : 'Not configured' },
    webhookBase: `${process.env.APP_ORIGIN || 'http://127.0.0.1:5173'}/api/webhooks`,
  })
})

export default router
