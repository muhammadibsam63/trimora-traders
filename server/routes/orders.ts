import crypto from 'node:crypto'

import { Router } from 'express'
import mongoose from 'mongoose'

import { currentCustomer, validEmail } from '../auth'
import { isPaymentMethodAvailable, initiatePayment, IntegrationNotConfigured, type PaymentProviderId } from '../integrations/payments'
import { computeTotals, formatPKR, rupees, shippingFor } from '../money'
import { Activity, Coupon, Order, OrderItem, Product, TrackingEvent } from '../models'
import { notifyAdmin, notifyCustomer } from '../notify'
import { serializeItem, serializeOrder } from '../serialize'
import { getShippingConfig, getSettings } from '../settings'

const router = Router()

const PAYMENT_METHODS: PaymentProviderId[] = ['cod', 'bank_transfer', 'jazzcash', 'easypaisa', 'card']

router.post('/orders', async (req, res) => {
  const body = req.body || {}
  if (!validEmail(body.email) || typeof body.name !== 'string' || typeof body.address !== 'string' || !body.address.trim()) {
    return res.status(400).json({ error: 'Enter a valid name, email and delivery address.' })
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
    return res.status(400).json({ error: 'Add between 1 and 100 items.' })
  }

  const paymentMethod: PaymentProviderId = PAYMENT_METHODS.includes(body.paymentMethod) ? body.paymentMethod : 'cod'
  if (!(await isPaymentMethodAvailable(paymentMethod))) {
    return res.status(400).json({ error: 'That payment method is not available. Please choose another.' })
  }

  const idempotencyKey = typeof body.idempotencyKey === 'string' ? body.idempotencyKey.slice(0, 80) : null
  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotency_key: idempotencyKey }).lean()
    if (existing) {
      return res.json({ ok: true, reference: (existing as any).reference, orderId: String((existing as any)._id), total: (existing as any).total, duplicate: true })
    }
  }

  const settings = await getSettings()
  const shippingConfig = await getShippingConfig()
  const cod = settings.cod || {}
  if (paymentMethod === 'cod' && cod.enabled === false) return res.status(400).json({ error: 'Cash on delivery is currently unavailable.' })
  if (paymentMethod === 'cod' && Array.isArray(cod.blockedCities) && cod.blockedCities.some((c: string) => String(body.city || '').toLowerCase() === String(c).toLowerCase())) {
    return res.status(400).json({ error: 'Cash on delivery is not available in your city.' })
  }

  const shippingMethod: 'standard' | 'express' = body.shippingMethod === 'express' ? 'express' : 'standard'

  // Every line is re-resolved against the database: prices and stock are never
  // trusted from the browser.
  const resolved: { product: any; quantity: number; option: string | null }[] = []
  let subtotal = 0

  for (const line of body.items) {
    if (!line || typeof line.id !== 'string' || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) {
      return res.status(400).json({ error: 'Check the items in your bag.' })
    }
    const product =
      (mongoose.isValidObjectId(line.id) ? await Product.findById(line.id).lean() : null) ??
      (await Product.findOne({ slug: line.id }).lean())
    if (!product) return res.status(400).json({ error: `Product not found: ${line.id}` })
    if (!(product as any).published || (product as any).archived) return res.status(400).json({ error: `${(product as any).name} is unavailable.` })
    if (!(product as any).price_approved) {
      return res.status(409).json({ error: `${(product as any).name} is awaiting an approved PKR price. Please try again later.` })
    }
    if ((product as any).stock < line.quantity) return res.status(400).json({ error: `${(product as any).name} is out of stock.` })

    subtotal += rupees((product as any).price) * line.quantity
    resolved.push({ product, quantity: line.quantity, option: typeof line.option === 'string' ? line.option.slice(0, 80) : null })
  }

  let discount = 0
  let couponCode: string | null = null
  let appliedCoupon: any = null

  if (typeof body.coupon === 'string' && body.coupon.trim()) {
    const coupon = await Coupon.findOne({ code: body.coupon.trim().toUpperCase(), active: true }).lean()
    if (
      coupon &&
      (!coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now()) &&
      (!coupon.usage_limit || coupon.usage_count < coupon.usage_limit) &&
      subtotal >= coupon.min_order
    ) {
      discount = coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : coupon.value
      if (discount > subtotal) discount = subtotal
      couponCode = coupon.code
      appliedCoupon = coupon
    } else if (coupon) {
      return res.status(400).json({ error: 'That coupon cannot be applied to this order.' })
    } else {
      return res.status(400).json({ error: 'Invalid coupon code.' })
    }
  }

  const shipping = shippingFor(subtotal, shippingConfig, shippingMethod)
  const codFee = paymentMethod === 'cod' ? shippingConfig.codFee : 0
  const totals = computeTotals({ subtotal, discount, shipping, codFee, taxPercent: shippingConfig.taxPercent })

  if (paymentMethod === 'cod' && cod.maxOrder && totals.total > cod.maxOrder) {
    return res.status(400).json({ error: `Cash on delivery is limited to ${formatPKR(cod.maxOrder)}. Please choose another payment method.` })
  }

  const user = await currentCustomer(req)
  const reference = `TM-${Date.now().toString(36).toUpperCase().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`

  const order = await Order.create({
    reference,
    idempotency_key: idempotencyKey,
    user_id: user ? String((user as any)._id) : null,
    email: body.email.toLowerCase().trim(),
    name: body.name.trim().slice(0, 120),
    phone: typeof body.phone === 'string' ? body.phone.slice(0, 30) : null,
    alt_phone: typeof body.altPhone === 'string' ? body.altPhone.slice(0, 30) : null,
    address: body.address.trim().slice(0, 500),
    province: body.province || null,
    city: typeof body.city === 'string' ? body.city.slice(0, 80) : null,
    district: body.district || null,
    tehsil: body.tehsil || null,
    landmark: body.landmark || null,
    instructions: body.instructions || null,
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    discount: totals.discount,
    tax: totals.tax,
    cod_fee: totals.codFee,
    total: totals.total,
    coupon_code: couponCode,
    payment_method: paymentMethod,
    payment_provider: paymentMethod,
    payment_status: 'pending',
    status: 'pending',
    status_history: [{ status: 'pending', note: 'Order placed by customer.', by: 'system', at: new Date() }],
  })

  // Conditional decrements: if stock moved between validation and write, roll
  // the whole order back rather than overselling.
  const taken: { id: string; qty: number }[] = []
  for (const line of resolved) {
    const result = await Product.updateOne(
      { _id: line.product._id, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity }, $set: { updated_at: new Date() } },
    )
    if (result.modifiedCount !== 1) {
      await Promise.all([
        ...taken.map((t) => Product.updateOne({ _id: t.id }, { $inc: { stock: t.qty } })),
        OrderItem.deleteMany({ order_id: String(order._id) }),
        Order.deleteOne({ _id: order._id }),
      ])
      return res.status(409).json({ error: `${line.product.name} just sold out. Please update your bag.` })
    }
    taken.push({ id: String(line.product._id), qty: line.quantity })
    await OrderItem.create({
      order_id: String(order._id),
      product_id: String(line.product._id),
      slug: line.product.slug,
      name: line.product.name,
      image: line.product.image,
      price: line.product.price,
      quantity: line.quantity,
      option: line.option,
    })
  }

  if (appliedCoupon) await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { usage_count: 1 } })

  await Activity.create({ actor: order.email, action: 'order_create', target: reference }).catch(() => null)
  await notifyAdmin(`New order ${reference}`, `${order.name} · ${formatPKR(totals.total)} · ${paymentMethod.replace(/_/g, ' ')}`, '/admin/orders', String(order._id))
  await notifyCustomer(order.user_id, `Order ${reference} received`, 'We have received your order and will confirm it shortly.', `/account/orders/${order._id}`, String(order._id))

  // Hosted gateways: return the real redirect payload when configured. A
  // pending payment is never presented as paid.
  let payment: any = { kind: 'confirmation', message: paymentMethod === 'cod' ? 'Cash will be collected on delivery.' : 'Awaiting payment.' }
  if (['jazzcash', 'easypaisa', 'card', 'bank_transfer'].includes(paymentMethod)) {
    try {
      payment = await initiatePayment({
        provider: paymentMethod,
        reference,
        amount: totals.total,
        email: order.email,
        phone: order.phone,
        description: `TRIMORA order ${reference}`,
        returnUrl: `${process.env.APP_ORIGIN || 'http://127.0.0.1:5173'}/order/${reference}`,
      })
      if (payment.kind === 'redirect') {
        order.payment_status = 'processing'
        await order.save()
      }
    } catch (error) {
      if (error instanceof IntegrationNotConfigured) payment = { kind: 'instructions', message: error.message }
      else throw error
    }
  }

  res.json({ ok: true, reference, orderId: String(order._id), total: totals.total, totals, payment, status: order.status, payment_status: order.payment_status })
})

/** Public order lookup for the confirmation and tracking pages. */
router.get('/orders/:reference', async (req, res) => {
  const order = await Order.findOne({ reference: req.params.reference.toUpperCase() }).lean()
  if (!order) return res.status(404).json({ error: 'Order not found.' })
  const email = typeof req.query.email === 'string' ? req.query.email.toLowerCase().trim() : ''
  // The reference alone reveals nothing personal; the email gate is required
  // before contact details or tracking events are returned.
  if (email && email !== (order as any).email.toLowerCase()) return res.status(403).json({ error: 'That email does not match this order.' })
  const verified = Boolean(email && email === (order as any).email.toLowerCase())
  const items = await OrderItem.find({ order_id: String((order as any)._id) }).lean()
  const events = verified ? await TrackingEvent.find({ order_id: String((order as any)._id) }).sort({ occurred_at: 1 }).lean() : []
  const base = serializeOrder(order) as any
  if (!verified) {
    return res.json({
      order: { reference: base.reference, status: base.status, payment_status: base.payment_status, created_at: base.created_at },
      items: items.map((i: any) => ({ name: i.name, quantity: i.quantity, price: i.price })),
      events: [],
      verified: false,
    })
  }
  res.json({ order: base, items: items.map(serializeItem), events, verified: true })
})

/** Customer submits the bank-transfer reference shown on their slip. */
router.post('/orders/:reference/bank-reference', async (req, res) => {
  const body = req.body || {}
  const email = typeof body.email === 'string' ? body.email.toLowerCase().trim() : ''
  const reference = typeof body.bankReference === 'string' ? body.bankReference.trim().slice(0, 120) : ''
  if (!validEmail(email) || !reference) return res.status(400).json({ error: 'Enter your email and bank reference.' })
  const order = await Order.findOne({ reference: req.params.reference.toUpperCase(), email }).lean()
  if (!order) return res.status(404).json({ error: 'Order not found for that email.' })
  if ((order as any).payment_method !== 'bank_transfer') return res.status(400).json({ error: 'This order is not a bank transfer.' })
  if ((order as any).payment_status === 'paid') return res.status(409).json({ error: 'This order is already marked paid.' })
  await Order.updateOne(
    { _id: (order as any)._id },
    {
      $set: { payment_ref: reference, payment_status: 'processing', updated_at: new Date() },
      $push: { status_history: { status: 'payment_submitted', note: reference, by: 'customer', at: new Date() } },
    },
  )
  await notifyAdmin(`Bank reference submitted · ${(order as any).reference}`, `Customer supplied reference ${reference}. Verify against the bank statement.`, '/admin/payments', String((order as any)._id))
  res.json({ ok: true, message: 'Reference submitted. We will verify it against our bank statement.' })
})

export default router
