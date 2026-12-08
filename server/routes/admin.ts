import { Router } from 'express'
import mongoose from 'mongoose'

import { currentAdmin } from '../auth'
import { bookShipment, courierDefinition, listCouriers } from '../integrations/couriers'
import { listPaymentProviders } from '../integrations/payments'
import { rupees } from '../money'
import {
  Activity,
  Admin,
  Category,
  Coupon,
  Newsletter,
  Notification,
  Order,
  OrderItem,
  Page,
  PaymentEvent,
  Product,
  ReturnRequest,
  Review,
  Setting,
  TrackingEvent,
  User,
} from '../models'
import { notifyCustomer } from '../notify'
import { can, permissionsFor, requirePermission, ROLES } from '../rbac'
import { serializeCoupon, serializeCustomer, serializeItem, serializeOrder, serializeProduct, serializeTrackingEvent } from '../serialize'
import { getSettings, SETTING_DEFAULTS } from '../settings'

const router = Router()

router.use(async (req, res, next) => {
  const admin = await currentAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Unauthorized' })
  if ((admin as any).active === false) return res.status(403).json({ error: 'This administrator account is disabled.' })
  ;(req as any).admin = admin
  next()
})

const log = (req: any, action: string, target: string | null = null, metadata: any = null, outcome = 'success') =>
  Activity.create({ actor: req.admin.email, action, target, metadata, outcome }).catch(() => null)

const actor = (req: any) => req.admin.email as string
const oid = (value: string) => (mongoose.isValidObjectId(value) ? value : null)

// ── Dashboard ────────────────────────────────────────────────────────────────

router.get('/dashboard', async (_req, res) => {
  const since = new Date(Date.now() - 13 * 86400000)
  since.setHours(0, 0, 0, 0)
  const prevSince = new Date(since.getTime() - 14 * 86400000)

  const notDead = { status: { $nin: ['cancelled', 'returned'] } }

  const [
    grossAgg,
    paidAgg,
    refundAgg,
    orderCount,
    paidCount,
    pendingPaymentCount,
    codCount,
    customerCount,
    newCustomerCount,
    prevCustomerCount,
    productCount,
    publishedCount,
    lowStock,
    outOfStock,
    awaitingShipment,
    inTransit,
    delivered,
    returnsRequested,
    unreadNotifications,
    recentOrders,
    topAgg,
    dailyAgg,
    paymentMethodsAgg,
    recentCustomers,
    lowStockRows,
    pendingPaymentRows,
    openReturns,
  ] = await Promise.all([
    Order.aggregate([{ $match: notDead }, { $group: { _id: null, total: { $sum: '$total' }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { payment_status: 'paid', ...notDead } }, { $group: { _id: null, total: { $sum: '$total' } } }]),
    Order.aggregate([{ $group: { _id: null, total: { $sum: '$refunded_amount' } } }]),
    Order.countDocuments(),
    Order.countDocuments({ payment_status: 'paid' }),
    Order.countDocuments({ payment_status: { $in: ['pending', 'processing', 'unpaid', 'authorized'] }, payment_method: { $ne: 'cod' } }),
    Order.countDocuments({ payment_method: 'cod', ...notDead }),
    User.countDocuments(),
    User.countDocuments({ created_at: { $gte: since } }),
    User.countDocuments({ created_at: { $gte: prevSince, $lt: since } }),
    Product.countDocuments({ archived: { $ne: true } }),
    Product.countDocuments({ published: true, archived: { $ne: true } }),
    Product.aggregate([
      { $match: { published: true, archived: { $ne: true }, $expr: { $lte: ['$stock', { $ifNull: ['$low_stock_threshold', 5] }] }, stock: { $gt: 0 } } },
      { $count: 'count' },
    ]),
    Product.countDocuments({ stock: 0, archived: { $ne: true } }),
    Order.countDocuments({ status: { $in: ['confirmed', 'processing', 'packed'] } }),
    Order.countDocuments({ 'shipment.status': { $in: ['booked', 'picked_up', 'dispatched', 'in_transit', 'at_facility', 'out_for_delivery'] } }),
    Order.countDocuments({ status: 'delivered' }),
    ReturnRequest.countDocuments({ status: 'requested' }),
    Notification.countDocuments({ audience: 'admin', read: false }),
    Order.find().sort({ created_at: -1 }).limit(8).lean(),
    OrderItem.aggregate([{ $group: { _id: '$slug', name: { $first: '$name' }, sold: { $sum: '$quantity' }, revenue: { $sum: { $multiply: ['$price', '$quantity'] } } } }, { $sort: { sold: -1 } }, { $limit: 5 }]),
    Order.aggregate([
      { $match: { created_at: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, orders: { $sum: 1 }, sales: { $sum: '$total' } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([{ $match: notDead }, { $group: { _id: '$payment_method', orders: { $sum: 1 }, total: { $sum: '$total' } } }]),
    User.find().sort({ created_at: -1 }).limit(5).lean(),
    Product.find({ $expr: { $lte: ['$stock', { $ifNull: ['$low_stock_threshold', 5] }] } }).select('slug name stock sku low_stock_threshold').sort({ stock: 1 }).limit(6).lean(),
    Order.find({ payment_status: { $in: ['pending', 'processing', 'unpaid', 'authorized'] }, payment_method: { $ne: 'cod' } }).sort({ created_at: -1 }).limit(6).lean(),
    ReturnRequest.find({ status: 'requested' }).sort({ created_at: -1 }).limit(5).lean(),
  ])

  const gross = grossAgg[0]?.total || 0
  const paid = paidAgg[0]?.total || 0
  const refunds = refundAgg[0]?.total || 0

  const days: { date: string; orders: number; sales: number }[] = []
  const byDay = new Map(dailyAgg.map((d: any) => [d._id, d]))
  for (let i = 13; i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86400000)
    const key = d.toISOString().slice(0, 10)
    const row: any = byDay.get(key)
    days.push({ date: key, orders: row?.orders || 0, sales: row?.sales || 0 })
  }

  res.json({
    currency: 'PKR',
    stats: {
      grossSales: gross,
      paidRevenue: Math.max(0, paid - refunds),
      paidSales: paid,
      refunds,
      outstanding: Math.max(0, gross - paid - orderCount * 0),
      orders: orderCount,
      paidOrders: paidCount,
      pendingPayments: pendingPaymentCount,
      codOrders: codCount,
      customers: customerCount,
      newCustomers: newCustomerCount,
      prevNewCustomers: prevCustomerCount,
      products: productCount,
      publishedProducts: publishedCount,
      lowStock: lowStock[0]?.count || 0,
      outOfStock,
      awaitingShipment,
      inTransit,
      delivered,
      returnsRequested,
      unreadNotifications,
    },
    revenue: { gross, paid, refunds, net: Math.max(0, paid - refunds) },
    daily: days,
    paymentMethods: paymentMethodsAgg.map((p: any) => ({ method: p._id || 'unknown', orders: p.orders, total: p.total })),
    recentOrders: recentOrders.map(serializeOrder),
    topProducts: topAgg.map((t: any) => ({ name: t.name, slug: t._id, sold: t.sold, revenue: t.revenue })),
    recentCustomers: recentCustomers.map(serializeCustomer),
    lowStockRows: lowStockRows.map((p: any) => ({ id: String(p._id), name: p.name, slug: p.slug, sku: p.sku, stock: p.stock, threshold: p.low_stock_threshold ?? 5 })),
    pendingPaymentRows: pendingPaymentRows.map(serializeOrder),
    openReturns,
    awaitingPriceApproval: await Product.countDocuments({ price_approved: false, archived: { $ne: true } }),
  })
})

// ── Products ─────────────────────────────────────────────────────────────────

const productPayload = (body: any) => {
  const payload: any = {}
  const strings = ['name', 'slug', 'category', 'image', 'badge', 'short', 'description', 'materials', 'sku', 'seo_title', 'seo_description']
  for (const key of strings) if (typeof body[key] === 'string') payload[key] = body[key].trim() || null
  if (typeof body.collection === 'string') payload.collection_name = body.collection.trim() || null
  if (typeof body.name === 'string') payload.name = body.name.trim()
  if (typeof body.price === 'number' && Number.isFinite(body.price)) payload.price = rupees(Math.max(0, body.price))
  if (typeof body.costPrice === 'number' && Number.isFinite(body.costPrice)) payload.cost_price = rupees(body.costPrice)
  if (body.compareAt === null || body.compareAt === '' || typeof body.compareAt === 'number') {
    payload.compare_at = body.compareAt === null || body.compareAt === '' || !Number.isFinite(Number(body.compareAt)) ? null : rupees(body.compareAt)
  }
  if (typeof body.stock === 'number' && Number.isFinite(body.stock)) payload.stock = Math.max(0, Math.floor(body.stock))
  if (typeof body.lowStockThreshold === 'number') payload.low_stock_threshold = Math.max(0, Math.floor(body.lowStockThreshold))
  if (typeof body.weightGrams === 'number') payload.weight_grams = Math.max(1, Math.floor(body.weightGrams))
  for (const flag of ['featured', 'new_arrival', 'best_seller', 'published', 'archived', 'price_approved'] as const) {
    if (typeof body[flag] === 'boolean') payload[flag] = body[flag]
  }
  if (Array.isArray(body.details)) payload.details = body.details.map((d: unknown) => String(d)).filter(Boolean)
  if (Array.isArray(body.gallery)) payload.gallery = body.gallery.map((g: unknown) => String(g)).filter(Boolean)
  if (Array.isArray(body.tags)) payload.tags = body.tags.map((t: unknown) => String(t)).filter(Boolean)
  if (body.options && typeof body.options === 'object') payload.options = body.options
  if (!payload.slug && payload.name) payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  payload.updated_at = new Date()
  return payload
}

router.get('/products', requirePermission('catalog'), async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const filter: any = {}
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { slug: new RegExp(q, 'i') }, { sku: new RegExp(q, 'i') }]
  if (req.query.category) filter.category = req.query.category
  if (req.query.status === 'published') filter.published = true
  if (req.query.status === 'draft') filter.published = false
  if (req.query.status === 'low') filter.$expr = { $lte: ['$stock', { $ifNull: ['$low_stock_threshold', 5] }] }
  const rows = await Product.find(filter).sort({ created_at: -1 }).lean()
  res.json({ products: rows.map(serializeProduct) })
})

router.post('/products', requirePermission('catalog'), async (req, res) => {
  const payload = productPayload(req.body || {})
  if (!payload.name || typeof payload.price !== 'number' || !payload.category) {
    return res.status(400).json({ error: 'Name, a PKR price and a category are required.' })
  }
  if (await Product.exists({ slug: payload.slug })) return res.status(409).json({ error: 'That slug is already in use.' })
  const product = await Product.create(payload)
  await log(req, 'product_create', payload.slug, { price: payload.price })
  res.json({ ok: true, product: serializeProduct(product) })
})

router.post('/products/approve-prices', requirePermission('catalog'), async (req, res) => {
  const result = await Product.updateMany({ price_approved: false }, { $set: { price_approved: true, updated_at: new Date() } })
  await log(req, 'product_prices_approved', null, { count: result.modifiedCount })
  res.json({ ok: true, approved: result.modifiedCount })
})

router.put('/products/:id', requirePermission('catalog'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const payload = productPayload(req.body || {})
  if (payload.slug) {
    const clash = await Product.findOne({ slug: payload.slug, _id: { $ne: String(req.params.id) } }).lean()
    if (clash) return res.status(409).json({ error: 'That slug is already in use.' })
  }
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: payload }, { new: true, runValidators: true })
  if (!product) return res.status(404).json({ error: 'Not found' })
  await log(req, 'product_update', product.slug, { price: product.price, stock: product.stock })
  res.json({ ok: true, product: serializeProduct(product) })
})

router.delete('/products/:id', requirePermission('catalog'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  // Archive rather than delete: order history must keep its purchased snapshots.
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: { archived: true, published: false, updated_at: new Date() } })
  if (!product) return res.status(404).json({ error: 'Not found' })
  await log(req, 'product_archive', product.slug)
  res.json({ ok: true, archived: true })
})

router.get('/categories', async (_req, res) => {
  const rows = await Category.find().sort({ sort_order: 1 }).lean()
  res.json({ categories: rows.map((c: any) => ({ ...c, id: String(c._id) })) })
})

router.post('/categories', requirePermission('catalog'), async (req, res) => {
  const body = req.body || {}
  if (typeof body.key !== 'string' || typeof body.label !== 'string') return res.status(400).json({ error: 'Key and label are required.' })
  if (await Category.exists({ key: body.key })) return res.status(409).json({ error: 'That key already exists.' })
  const category = await Category.create({
    key: body.key,
    label: body.label,
    image: body.image ?? null,
    blurb: body.blurb ?? null,
    sort_order: Number(body.sort_order) || 0,
    visible: body.visible !== false,
  })
  await log(req, 'category_create', body.key)
  res.json({ ok: true, category: { ...category.toObject(), id: String(category._id) } })
})

router.put('/categories/:id', requirePermission('catalog'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const body = req.body || {}
  const update: any = {}
  for (const key of ['key', 'label', 'image', 'blurb']) if (typeof body[key] === 'string') update[key] = body[key]
  if (body.sort_order !== undefined) update.sort_order = Number(body.sort_order) || 0
  if (typeof body.visible === 'boolean') update.visible = body.visible
  const category = await Category.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true })
  if (!category) return res.status(404).json({ error: 'Not found' })
  await log(req, 'category_update', category.key)
  res.json({ ok: true })
})

router.delete('/categories/:id', requirePermission('catalog'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const category = await Category.findByIdAndDelete(String(req.params.id))
  if (category) await log(req, 'category_delete', category.key)
  res.json({ ok: true })
})

// ── Orders ───────────────────────────────────────────────────────────────────

router.get('/orders', requirePermission('orders'), async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const filter: any = {}
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    filter.$or = [{ reference: rx }, { email: rx }, { name: rx }, { phone: rx }, { city: rx }, { 'shipment.tracking_number': rx }]
  }
  if (typeof req.query.status === 'string' && req.query.status) filter.status = req.query.status
  if (typeof req.query.payment === 'string' && req.query.payment) filter.payment_status = req.query.payment
  if (typeof req.query.method === 'string' && req.query.method) filter.payment_method = req.query.method
  if (typeof req.query.courier === 'string' && req.query.courier) filter['shipment.courier'] = req.query.courier
  if (typeof req.query.from === 'string' || typeof req.query.to === 'string') {
    filter.created_at = {}
    if (req.query.from) filter.created_at.$gte = new Date(String(req.query.from))
    if (req.query.to) filter.created_at.$lte = new Date(String(req.query.to) + 'T23:59:59.999Z')
  }
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50))
  const [total, rows] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter).sort({ created_at: -1 }).skip((page - 1) * limit).limit(limit).lean(),
  ])
  res.json({ orders: rows.map(serializeOrder), total, page, limit })
})

router.get('/orders/:id', requirePermission('orders'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id)).lean()
  if (!order) return res.status(404).json({ error: 'Not found' })
  const [items, events, payments, returns, customer] = await Promise.all([
    OrderItem.find({ order_id: String((order as any)._id) }).lean(),
    TrackingEvent.find({ order_id: String((order as any)._id) }).sort({ occurred_at: 1 }).lean(),
    PaymentEvent.find({ order_id: String((order as any)._id) }).sort({ created_at: -1 }).lean().catch(() => []),
    ReturnRequest.find({ order_id: String((order as any)._id) }).lean(),
    (order as any).user_id ? User.findById((order as any).user_id).select('-password_hash').lean() : null,
  ])
  res.json({
    order: serializeOrder(order),
    items: items.map(serializeItem),
    events: events.map(serializeTrackingEvent),
    payments: payments.map((p: any) => ({ ...p, id: String(p._id) })),
    returns: returns.map((r: any) => ({ ...r, id: String(r._id) })),
    customer: customer ? serializeCustomer(customer) : null,
  })
})

const STATUS_NOTE: Record<string, string> = {
  confirmed: 'Your order has been confirmed.',
  processing: 'Your order is being prepared.',
  packed: 'Your order has been packed.',
  shipped: 'Your order has been handed to the courier.',
  delivered: 'Your order has been delivered.',
  cancelled: 'Your order has been cancelled.',
  returned: 'Your order has been recorded as returned.',
}

router.patch('/orders/:id', requirePermission('orders'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const body = req.body || {}
  const order = await Order.findById(String(req.params.id))
  if (!order) return res.status(404).json({ error: 'Not found' })

  const update: any = { updated_at: new Date() }
  const statuses = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned']
  if (typeof body.status === 'string' && statuses.includes(body.status) && body.status !== order.status) {
    update.status = body.status
    update.status_history = [...(order.status_history || []).map((h: any) => h.toObject?.() ?? h), { status: body.status, note: body.note || null, by: actor(req), at: new Date() }]
    await notifyCustomer(order.user_id, `Order ${order.reference} · ${body.status}`, STATUS_NOTE[body.status] || `Status updated to ${body.status}.`, `/account/orders/${order._id}`, String(order._id))
  }
  if (typeof body.notes === 'string') update.notes = body.notes.slice(0, 2000)
  if (typeof body.payment_ref === 'string') update.payment_ref = body.payment_ref.slice(0, 120)

  const updated = await Order.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true })
  await log(req, 'order_update', `${updated!.reference}:${updated!.status}`, { changes: Object.keys(update) })
  res.json({ ok: true, order: serializeOrder(updated) })
})

router.post('/orders/:id/payment/verify', requirePermission('payments'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id))
  if (!order) return res.status(404).json({ error: 'Not found' })
  const reference = typeof req.body?.reference === 'string' ? req.body.reference.trim().slice(0, 120) : ''
  if (!reference) return res.status(400).json({ error: 'A verified transaction reference is required.' })
  if (order.payment_status === 'paid') return res.status(409).json({ error: 'This order is already marked paid.' })

  order.payment_status = 'paid'
  order.payment_ref = reference
  order.payment_verified_at = new Date()
  order.payment_verified_by = actor(req)
  order.status_history.push({ status: 'payment_verified', note: reference, by: actor(req), at: new Date() })
  if (order.status === 'pending') order.status = 'confirmed'
  await order.save()

  await PaymentEvent.updateOne(
    { dedupe_key: `manual:${order.reference}:${reference}` },
    {
      $setOnInsert: {
        order_id: String(order._id),
        provider: order.payment_method,
        reference: order.reference,
        status: 'paid',
        amount: order.total,
        gateway_reference: reference,
        verified: true,
        source: 'admin',
        dedupe_key: `manual:${order.reference}:${reference}`,
      },
    },
    { upsert: true },
  )
  await notifyCustomer(order.user_id, `Payment received · ${order.reference}`, 'Your payment has been verified.', `/account/orders/${order._id}`, String(order._id))
  await log(req, 'payment_verify', order.reference, { reference, amount: order.total })
  res.json({ ok: true, order: serializeOrder(order) })
})

router.post('/orders/:id/refund', requirePermission('payments'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id))
  if (!order) return res.status(404).json({ error: 'Not found' })
  if (order.payment_status !== 'paid' && order.payment_status !== 'partially_refunded') {
    return res.status(400).json({ error: 'Only a paid order can be refunded.' })
  }
  const amount = rupees(req.body?.amount)
  const already = Number(order.refunded_amount || 0)
  if (amount <= 0 || already + amount > order.total) return res.status(400).json({ error: 'Refund amount is invalid.' })
  order.refunded_amount = already + amount
  order.payment_status = order.refunded_amount >= order.total ? 'refunded' : 'partially_refunded'
  order.status_history.push({ status: 'refunded', note: `${amount}`, by: actor(req), at: new Date() })
  await order.save()
  await PaymentEvent.create({
    order_id: String(order._id),
    provider: order.payment_method,
    reference: order.reference,
    status: 'refunded',
    amount,
    gateway_reference: typeof req.body?.reference === 'string' ? req.body.reference.slice(0, 120) : null,
    verified: true,
    source: 'admin',
    dedupe_key: `refund:${order.reference}:${Date.now()}`,
  })
  await notifyCustomer(order.user_id, `Refund recorded · ${order.reference}`, `A refund of Rs. ${amount.toLocaleString('en-PK')} has been recorded.`, `/account/orders/${order._id}`, String(order._id))
  await log(req, 'refund_record', order.reference, { amount })
  res.json({ ok: true, order: serializeOrder(order) })
})

// ── Shipping ─────────────────────────────────────────────────────────────────

router.post('/orders/:id/shipment', requirePermission('shipping'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id))
  if (!order) return res.status(404).json({ error: 'Not found' })
  const body = req.body || {}
  const courier = courierDefinition(String(body.courier || ''))
  if (!courier) return res.status(400).json({ error: 'Select a courier.' })
  const trackingNumber = typeof body.trackingNumber === 'string' ? body.trackingNumber.trim().slice(0, 80) : ''
  if (!trackingNumber) return res.status(400).json({ error: 'Enter the consignment number issued by the courier.' })

  const eta = body.eta ? new Date(body.eta) : null
  if (eta && Number.isNaN(eta.getTime())) return res.status(400).json({ error: 'Invalid delivery estimate.' })

  order.shipment = {
    courier: courier.id,
    courier_label: courier.label,
    tracking_number: trackingNumber,
    tracking_url: courier.trackingUrl(trackingNumber),
    status: 'booked',
    eta,
    eta_source: eta ? (body.etaSource || 'Configured delivery window') : null,
    booked_at: new Date(),
    label_url: typeof body.labelUrl === 'string' ? body.labelUrl.slice(0, 500) : null,
    cod_amount: order.payment_method === 'cod' ? order.total : 0,
    cod_settled: false,
    cod_settled_at: null,
    notes: typeof body.notes === 'string' ? body.notes.slice(0, 500) : null,
  } as any
  order.status = order.status === 'delivered' ? order.status : 'shipped'
  order.status_history.push({ status: 'shipped', note: `${courier.label} · ${trackingNumber}`, by: actor(req), at: new Date() })
  await order.save()

  await TrackingEvent.updateOne(
    { dedupe_key: `booked:${order.reference}:${trackingNumber}` },
    { $setOnInsert: { order_id: String(order._id), tracking_number: trackingNumber, status: 'booked', message: `Shipment booked with ${courier.label}`, occurred_at: new Date(), source: 'admin', dedupe_key: `booked:${order.reference}:${trackingNumber}` } },
    { upsert: true },
  ).catch(() => null)

  await notifyCustomer(order.user_id, `Shipment booked · ${order.reference}`, `${courier.label} · ${trackingNumber}`, `/account/tracking/${order._id}`, String(order._id))
  await log(req, 'shipment_create', `${order.reference}:${courier.id}:${trackingNumber}`)
  res.json({ ok: true, order: serializeOrder(order) })
})

router.post('/orders/:id/shipment/book', requirePermission('shipping'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id)).lean()
  if (!order) return res.status(404).json({ error: 'Not found' })
  try {
    const result = await bookShipment({
      courier: String(req.body?.courier || ''),
      orderReference: (order as any).reference,
      consignee: { name: (order as any).name, phone: (order as any).phone || '', address: (order as any).address, city: (order as any).city || '' },
      pieces: 1,
      weightGrams: Number(req.body?.weightGrams) || 500,
      codAmount: (order as any).payment_method === 'cod' ? (order as any).total : 0,
      description: `TRIMORA ${(order as any).reference}`,
    })
    res.json({ ok: true, ...result })
  } catch (error: any) {
    res.status(409).json({ error: error?.message || 'Courier booking is unavailable.', code: error?.name })
  }
})

router.post('/orders/:id/tracking', requirePermission('shipping'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id))
  if (!order || !order.shipment) return res.status(400).json({ error: 'Create the shipment before adding tracking events.' })
  const body = req.body || {}
  const status = String(body.status || '').trim()
  if (!status) return res.status(400).json({ error: 'Select an event status.' })
  const occurred = body.occurredAt ? new Date(body.occurredAt) : new Date()
  const event = await TrackingEvent.updateOne(
    { dedupe_key: `admin:${order.reference}:${status}:${occurred.toISOString()}` },
    {
      $setOnInsert: {
        order_id: String(order._id),
        tracking_number: order.shipment.tracking_number,
        status,
        message: typeof body.message === 'string' ? body.message.slice(0, 300) : null,
        location: typeof body.location === 'string' ? body.location.slice(0, 120) : null,
        occurred_at: occurred,
        source: 'admin',
        dedupe_key: `admin:${order.reference}:${status}:${occurred.toISOString()}`,
      },
    },
    { upsert: true },
  )
  order.shipment.status = status
  if (status === 'delivered') {
    order.status = 'delivered'
    order.status_history.push({ status: 'delivered', note: 'Courier confirmed delivery.', by: actor(req), at: occurred })
  } else if (['picked_up', 'dispatched', 'in_transit', 'out_for_delivery'].includes(status)) {
    order.status = 'shipped'
  }
  await order.save()
  await notifyCustomer(order.user_id, `Parcel update · ${order.reference}`, `${status.replace(/_/g, ' ')}${body.location ? ' · ' + body.location : ''}`, `/account/tracking/${order._id}`, String(order._id))
  await log(req, 'tracking_event', `${order.reference}:${status}`)
  res.json({ ok: true, order: serializeOrder(order), created: event.upsertedCount > 0 })
})

router.post('/orders/:id/cod-settle', requirePermission('payments'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findById(String(req.params.id))
  if (!order || !order.shipment) return res.status(400).json({ error: 'No shipment on this order.' })
  if (order.payment_method !== 'cod') return res.status(400).json({ error: 'This is not a cash-on-delivery order.' })
  const settled = req.body?.settled !== false
  order.shipment.cod_settled = settled
  order.shipment.cod_settled_at = settled ? new Date() : null
  if (settled) {
    order.payment_status = 'paid'
    order.payment_verified_at = new Date()
    order.payment_verified_by = actor(req)
    order.payment_ref = order.shipment.tracking_number ? `COD-${order.shipment.tracking_number}` : `COD-${order.reference}`
  }
  await order.save()
  await log(req, 'cod_settlement', order.reference, { settled })
  res.json({ ok: true, order: serializeOrder(order) })
})

router.get('/shipments', requirePermission('shipping'), async (req, res) => {
  const filter: any = { shipment: { $ne: null } }
  if (typeof req.query.status === 'string' && req.query.status) filter['shipment.status'] = req.query.status
  const rows = await Order.find(filter).sort({ 'shipment.booked_at': -1 }).limit(200).lean()
  const counts = await Order.aggregate([
    { $match: { shipment: { $ne: null } } },
    { $group: { _id: '$shipment.status', count: { $sum: 1 }, cod: { $sum: '$shipment.cod_amount' } } },
  ])
  res.json({
    shipments: rows.map(serializeOrder),
    counts: counts.map((c: any) => ({ status: c._id || 'unknown', count: c.count, cod: c.cod })),
    awaiting: await Order.countDocuments({ status: { $in: ['confirmed', 'processing', 'packed'] } }),
    couriers: listCouriers(),
  })
})

router.get('/couriers', requirePermission('shipping'), async (_req, res) => {
  res.json({ couriers: listCouriers() })
})

// ── Payments ─────────────────────────────────────────────────────────────────

router.get('/payments', requirePermission('payments'), async (req, res) => {
  const filter: any = {}
  if (typeof req.query.status === 'string' && req.query.status) filter.payment_status = req.query.status
  if (typeof req.query.method === 'string' && req.query.method) filter.payment_method = req.query.method
  const [orders, providers, events, aggregates] = await Promise.all([
    Order.find(filter).sort({ created_at: -1 }).limit(200).lean(),
    listPaymentProviders(),
    PaymentEvent.find().sort({ created_at: -1 }).limit(100).lean(),
    Order.aggregate([
      { $group: { _id: { method: '$payment_method', status: '$payment_status' }, count: { $sum: 1 }, total: { $sum: '$total' } } },
    ]),
  ])
  res.json({
    orders: orders.map(serializeOrder),
    providers,
    events: events.map((e: any) => ({ ...e, id: String(e._id) })),
    aggregates: aggregates.map((a: any) => ({ method: a._id.method, status: a._id.status, count: a.count, total: a.total })),
  })
})

// ── Customers ────────────────────────────────────────────────────────────────

router.get('/customers', requirePermission('customers'), async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const filter: any = {}
  if (q) filter.$or = [{ name: new RegExp(q, 'i') }, { email: new RegExp(q, 'i') }, { phone: new RegExp(q, 'i') }]
  const rows = await User.find(filter).sort({ created_at: -1 }).limit(200).lean()
  const ids = rows.map((r: any) => String(r._id))
  const spend = await Order.aggregate([
    { $match: { user_id: { $in: ids }, status: { $nin: ['cancelled', 'returned'] } } },
    { $group: { _id: '$user_id', orders: { $sum: 1 }, spent: { $sum: '$total' }, last: { $max: '$created_at' } } },
  ])
  const byUser = new Map((spend as any[]).map((s: any) => [s._id, s]))
  res.json({
    customers: rows.map((u: any) => ({
      ...serializeCustomer(u),
      orders: byUser.get(String(u._id))?.orders || 0,
      spent: byUser.get(String(u._id))?.spent || 0,
      last_order: byUser.get(String(u._id))?.last || null,
    })),
  })
})

router.get('/customers/:id', requirePermission('customers'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const user = await User.findById(String(req.params.id)).select('-password_hash').lean()
  if (!user) return res.status(404).json({ error: 'Not found' })
  const [orders, returns] = await Promise.all([
    Order.find({ user_id: String(req.params.id) }).sort({ created_at: -1 }).lean(),
    ReturnRequest.find({ user_id: String(req.params.id) }).sort({ created_at: -1 }).lean(),
  ])
  res.json({ customer: serializeCustomer(user), orders: orders.map(serializeOrder), returns: returns.map((r: any) => ({ ...r, id: String(r._id) })) })
})

router.patch('/customers/:id', requirePermission('customers'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const update: any = {}
  if (['active', 'suspended'].includes(req.body?.status)) update.status = req.body.status
  if (typeof req.body?.notes === 'string') update.notes = req.body.notes.slice(0, 2000)
  const user = await User.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true }).select('-password_hash')
  if (!user) return res.status(404).json({ error: 'Not found' })
  await log(req, 'customer_update', user.email, { status: user.status })
  res.json({ ok: true, customer: serializeCustomer(user) })
})

// ── Returns ──────────────────────────────────────────────────────────────────

router.get('/returns', requirePermission('orders'), async (_req, res) => {
  const rows = await ReturnRequest.find().sort({ created_at: -1 }).limit(200).lean()
  res.json({ returns: rows.map((r: any) => ({ ...r, id: String(r._id) })) })
})

router.patch('/returns/:id', requirePermission('orders'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const request = await ReturnRequest.findById(String(req.params.id))
  if (!request) return res.status(404).json({ error: 'Not found' })
  const body = req.body || {}
  if (['requested', 'approved', 'rejected', 'received', 'refunded'].includes(body.status)) request.status = body.status
  if (typeof body.adminNote === 'string') request.admin_note = body.adminNote.slice(0, 1000)
  if (body.refundAmount !== undefined) request.refund_amount = rupees(body.refundAmount)
  request.updated_at = new Date()
  await request.save()
  await notifyCustomer(request.user_id, `Return ${request.status} · ${request.order_reference}`, request.admin_note || `Your return request is now ${request.status}.`, '/account', request.order_id)
  await log(req, 'return_update', request.order_reference, { status: request.status })
  res.json({ ok: true, request: { ...request.toObject(), id: String(request._id) } })
})

// ── Inventory ────────────────────────────────────────────────────────────────

router.get('/inventory', requirePermission('catalog'), async (_req, res) => {
  const rows = await Product.find({ archived: { $ne: true } }, { slug: 1, name: 1, stock: 1, sku: 1, low_stock_threshold: 1, price: 1 }).sort({ stock: 1 }).lean()
  res.json({
    items: rows.map((p: any) => ({ id: String(p._id), slug: p.slug, name: p.name, stock: p.stock, sku: p.sku, threshold: p.low_stock_threshold ?? 5, price: p.price })),
  })
})

router.patch('/inventory/:id', requirePermission('catalog'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const stock = req.body?.stock
  if (typeof stock !== 'number' || !Number.isFinite(stock) || stock < 0) return res.status(400).json({ error: 'Invalid stock value.' })
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: { stock: Math.floor(stock), updated_at: new Date() } })
  if (!product) return res.status(404).json({ error: 'Not found' })
  await log(req, 'stock_update', `${product.slug}:${stock}`)
  res.json({ ok: true })
})

// ── Coupons / newsletter / reviews ───────────────────────────────────────────

router.get('/coupons', requirePermission('marketing'), async (_req, res) => {
  const rows = await Coupon.find().sort({ created_at: -1 }).lean()
  res.json({ coupons: rows.map(serializeCoupon) })
})

router.post('/coupons', requirePermission('marketing'), async (req, res) => {
  const body = req.body || {}
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : ''
  const value = Number(body.value)
  if (!code || !Number.isFinite(value) || value < 0) return res.status(400).json({ error: 'Code and a valid value are required.' })
  if (await Coupon.exists({ code })) return res.status(409).json({ error: 'That coupon already exists.' })
  const coupon = await Coupon.create({
    code,
    type: body.type === 'fixed' ? 'fixed' : 'percent',
    value,
    min_order: rupees(body.minOrder),
    expires_at: body.expiresAt ? new Date(body.expiresAt) : null,
    usage_limit: body.usageLimit ? Number(body.usageLimit) : null,
    active: body.active !== false,
  })
  await log(req, 'coupon_create', code)
  res.json({ ok: true, coupon: serializeCoupon(coupon) })
})

router.patch('/coupons/:id', requirePermission('marketing'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const update: any = {}
  if (typeof req.body?.active === 'boolean') update.active = req.body.active
  if (typeof req.body?.value === 'number') update.value = rupees(req.body.value)
  const coupon = await Coupon.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true })
  if (!coupon) return res.status(404).json({ error: 'Not found' })
  await log(req, 'coupon_update', coupon.code)
  res.json({ ok: true })
})

router.delete('/coupons/:id', requirePermission('marketing'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const coupon = await Coupon.findByIdAndDelete(String(req.params.id))
  if (coupon) await log(req, 'coupon_delete', coupon.code)
  res.json({ ok: true })
})

router.get('/newsletter', requirePermission('marketing'), async (_req, res) => {
  const rows = await Newsletter.find().sort({ created_at: -1 }).lean()
  res.json({ subscribers: rows.map((s: any) => ({ ...s, id: String(s._id) })) })
})

router.get('/reviews', async (_req, res) => {
  const rows = await Review.find().sort({ created_at: -1 }).limit(200).lean()
  res.json({ reviews: rows.map((r: any) => ({ ...r, id: String(r._id) })) })
})

router.patch('/reviews/:id', requirePermission('customers'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  if (typeof req.body?.approved !== 'boolean') return res.status(400).json({ error: 'Invalid' })
  await Review.updateOne({ _id: String(req.params.id) }, { $set: { approved: req.body.approved } })
  await log(req, 'review_moderate', String(req.params.id), { approved: req.body.approved })
  res.json({ ok: true })
})

// ── CMS + settings ───────────────────────────────────────────────────────────

const CMS_PAGES = [
  { key: 'about', title: 'About' },
  { key: 'contact', title: 'Contact' },
  { key: 'faq', title: 'FAQ' },
  { key: 'shipping', title: 'Shipping policy' },
  { key: 'returns', title: 'Returns policy' },
  { key: 'privacy', title: 'Privacy policy' },
  { key: 'terms', title: 'Terms of service' },
]

router.get('/cms', requirePermission('content'), async (_req, res) => {
  const [pages, settings] = await Promise.all([Page.find().sort({ key: 1 }).lean(), getSettings()])
  const byKey = new Map(pages.map((p: any) => [p.key, p]))
  const merged = CMS_PAGES.map((def) => {
    const page: any = byKey.get(def.key)
    return {
      key: def.key,
      title: page?.title || def.title,
      body: page?.body || '',
      status: page?.status || 'draft',
      updated_at: page?.updated_at || null,
      updated_by: page?.updated_by || null,
    }
  })
  res.json({
    pages: merged,
    homepage: settings.homepage,
    announcement: settings.announcement,
    footer: settings.footer,
    seo: settings.seo,
    defaults: SETTING_DEFAULTS,
  })
})

router.put('/cms/pages/:key', requirePermission('content'), async (req, res) => {
  const key = String(req.params.key).replace(/[^a-z0-9_-]/gi, '').slice(0, 60)
  if (!key) return res.status(400).json({ error: 'Invalid page key.' })
  const body = req.body || {}
  const update: any = { updated_at: new Date(), updated_by: actor(req) }
  if (typeof body.title === 'string') update.title = body.title.slice(0, 160)
  if (typeof body.body === 'string') update.body = body.body.slice(0, 20000)
  if (body.status === 'draft' || body.status === 'published') update.status = body.status
  const page = await Page.findOneAndUpdate({ key }, { $set: update, $setOnInsert: { key } }, { upsert: true, new: true })
  await log(req, 'cms_page_update', `${key}:${page.status}`)
  res.json({ ok: true, page: { ...page.toObject(), id: String(page._id) } })
})

router.get('/settings', requirePermission('settings'), async (_req, res) => {
  const providers = await listPaymentProviders()
  res.json({ settings: await getSettings(), paymentProviders: providers, defaultShipping: SETTING_DEFAULTS.shipping, roles: ROLES })
})

router.put('/settings', requirePermission('settings'), async (req, res) => {
  const body = req.body || {}
  const entries: [string, unknown][] = []
  if (typeof body.key === 'string') entries.push([body.key, body.value])
  else if (body.settings && typeof body.settings === 'object') {
    for (const [key, value] of Object.entries(body.settings)) entries.push([key, value])
  }
  if (!entries.length) return res.status(400).json({ error: 'Nothing to update.' })
  for (const [key, value] of entries) await Setting.updateOne({ key }, { $set: { value } }, { upsert: true })
  await log(req, 'settings_update', entries.map(([k]) => k).join(','))
  res.json({ ok: true, settings: await getSettings() })
})

// ── Admin users ──────────────────────────────────────────────────────────────

router.get('/admins', requirePermission('admins'), async (_req, res) => {
  const rows = await Admin.find().select('-password_hash').lean()
  res.json({
    admins: rows.map((a: any) => ({ id: String(a._id), name: a.name, email: a.email, role: a.role, active: a.active !== false, last_login_at: a.last_login_at, created_at: a.created_at })),
    roles: ROLES,
  })
})

router.post('/admins', requirePermission('admins'), async (req, res) => {
  const { hashPassword } = await import('../auth')
  const body = req.body || {}
  if (typeof body.name !== 'string' || typeof body.email !== 'string' || typeof body.password !== 'string') {
    return res.status(400).json({ error: 'Name, email and password are required.' })
  }
  if (body.password.length < 10) return res.status(400).json({ error: 'Administrator passwords must be at least 10 characters.' })
  if (!ROLES[body.role]) return res.status(400).json({ error: 'Unknown role.' })
  const email = body.email.toLowerCase().trim()
  if (await Admin.exists({ email })) return res.status(409).json({ error: 'That administrator already exists.' })
  await Admin.create({ name: body.name.slice(0, 80), email, password_hash: await hashPassword(body.password), role: body.role })
  await log(req, 'admin_create', email, { role: body.role })
  res.json({ ok: true })
})

router.patch('/admins/:id', requirePermission('admins'), async (req, res) => {
  if (!oid(String(req.params.id))) return res.status(404).json({ error: 'Not found' })
  const update: any = {}
  if (typeof req.body?.active === 'boolean') update.active = req.body.active
  if (typeof req.body?.role === 'string' && ROLES[req.body.role]) update.role = req.body.role
  if (String(req.params.id) === String((req as any).admin._id) && update.active === false) {
    return res.status(400).json({ error: 'You cannot disable your own account.' })
  }
  const admin = await Admin.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true }).select('-password_hash')
  if (!admin) return res.status(404).json({ error: 'Not found' })
  await log(req, 'admin_update', admin.email, update)
  res.json({ ok: true })
})

// ── Activity / notifications / search ────────────────────────────────────────

router.get('/activity', async (req, res) => {
  const filter: any = {}
  if (typeof req.query.action === 'string' && req.query.action) filter.action = new RegExp(req.query.action, 'i')
  if (typeof req.query.actor === 'string' && req.query.actor) filter.actor = new RegExp(req.query.actor, 'i')
  const rows = await Activity.find(filter).sort({ created_at: -1 }).limit(200).lean()
  res.json({ logs: rows.map((l: any) => ({ id: String(l._id), actor: l.actor, action: l.action, target: l.target, outcome: l.outcome || 'success', metadata: l.metadata || null, created_at: l.created_at })) })
})

router.get('/notifications', async (_req, res) => {
  const rows = await Notification.find({ audience: 'admin' }).sort({ created_at: -1 }).limit(50).lean()
  res.json({
    notifications: rows.map((n: any) => ({ id: String(n._id), title: n.title, body: n.body, link: n.link, read: !!n.read, created_at: n.created_at })),
    unread: rows.filter((n: any) => !n.read).length,
  })
})

router.post('/notifications/read', async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((i: any) => typeof i === 'string' && mongoose.isValidObjectId(i)) : []
  if (ids.length) await Notification.updateMany({ _id: { $in: ids }, audience: 'admin' }, { $set: { read: true } })
  else await Notification.updateMany({ audience: 'admin' }, { $set: { read: true } })
  res.json({ ok: true })
})

router.get('/search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  if (q.length < 2) return res.json({ results: [] })
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  const [products, orders, customers, coupons] = await Promise.all([
    Product.find({ $or: [{ name: rx }, { slug: rx }, { sku: rx }] }).limit(5).lean(),
    Order.find({ $or: [{ reference: rx }, { email: rx }, { name: rx }] }).limit(5).lean(),
    User.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] }).limit(5).select('-password_hash').lean(),
    Coupon.find({ code: rx }).limit(3).lean(),
  ])
  res.json({
    results: [
      ...products.map((p: any) => ({ type: 'product', label: p.name, detail: p.sku || p.slug, to: `/admin/products?q=${encodeURIComponent(p.slug)}` })),
      ...orders.map((o: any) => ({ type: 'order', label: o.reference, detail: `${o.name} · Rs. ${Number(o.total).toLocaleString('en-PK')}`, to: `/admin/orders?q=${encodeURIComponent(o.reference)}` })),
      ...customers.map((c: any) => ({ type: 'customer', label: c.name, detail: c.email, to: `/admin/customers?q=${encodeURIComponent(c.email)}` })),
      ...coupons.map((c: any) => ({ type: 'coupon', label: c.code, detail: `${c.type} ${c.value}`, to: '/admin/coupons' })),
    ],
  })
})

router.get('/meta', async (req, res) => {
  const admin = (req as any).admin
  res.json({
    admin: { id: String(admin._id), name: admin.name, email: admin.email, role: admin.role },
    permissions: can(admin, 'settings') ? ROLES[admin.role]?.permissions ?? permissionsFor(admin.role) : permissionsFor(admin.role),
    roles: ROLES,
  })
})

export default router
