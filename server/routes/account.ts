import { Router } from 'express'
import mongoose from 'mongoose'

import { currentCustomer, hashPassword, verifyPassword } from '../auth'
import {
  Address,
  Notification,
  Order,
  OrderItem,
  Product,
  Review,
  ReturnRequest,
  TrackingEvent,
  User,
  Wishlist,
} from '../models'
import { notifyAdmin } from '../notify'
import { serializeCustomer, serializeItem, serializeOrder, serializeProduct, serializeTrackingEvent } from '../serialize'

const router = Router()

router.use('/account', async (req, res, next) => {
  const user = await currentCustomer(req)
  if (!user) return res.status(401).json({ error: 'Unauthorized' })
  ;(req as any).customer = user
  next()
})

const customerId = (req: any) => String(req.customer._id)

router.get('/account/summary', async (req, res) => {
  const id = customerId(req)
  const [orders, addresses, notifications, returns] = await Promise.all([
    Order.countDocuments({ user_id: id }),
    Address.countDocuments({ user_id: id }),
    Notification.countDocuments({ audience: 'customer', user_id: id, read: false }),
    ReturnRequest.countDocuments({ user_id: id }),
  ])
  res.json({ orders, addresses, unreadNotifications: notifications, returns })
})

router.get('/account/addresses', async (req, res) => {
  const rows = await Address.find({ user_id: customerId(req) }).lean()
  res.json({ addresses: rows.map((a: any) => ({ ...a, id: String(a._id) })) })
})

router.post('/account/addresses', async (req, res) => {
  const body = req.body || {}
  if (typeof body.name !== 'string' || typeof body.phone !== 'string' || typeof body.address !== 'string') {
    return res.status(400).json({ error: 'Invalid' })
  }
  await Address.create({
    user_id: customerId(req),
    label: body.label || null,
    name: body.name.slice(0, 80),
    phone: body.phone.slice(0, 30),
    province: body.province || null,
    city: body.city || null,
    district: body.district || null,
    tehsil: body.tehsil || null,
    address: body.address.slice(0, 400),
    landmark: body.landmark || null,
    is_default: Boolean(body.isDefault),
  })
  res.json({ ok: true })
})

router.delete('/account/addresses/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
  await Address.deleteOne({ _id: req.params.id, user_id: customerId(req) })
  res.json({ ok: true })
})

router.get('/account/orders', async (req, res) => {
  const rows = await Order.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean()
  res.json({ orders: rows.map(serializeOrder) })
})

router.get('/account/orders/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findOne({ _id: req.params.id, user_id: customerId(req) }).lean()
  if (!order) return res.status(404).json({ error: 'Not found' })
  const [items, events, returns] = await Promise.all([
    OrderItem.find({ order_id: String((order as any)._id) }).lean(),
    TrackingEvent.find({ order_id: String((order as any)._id) }).sort({ occurred_at: 1 }).lean(),
    ReturnRequest.find({ order_id: String((order as any)._id) }).lean(),
  ])
  res.json({
    order: serializeOrder(order),
    items: items.map(serializeItem),
    events: events.map(serializeTrackingEvent),
    returns: returns.map((r: any) => ({ ...r, id: String(r._id) })),
  })
})

router.post('/account/orders/:id/returns', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Not found' })
  const order = await Order.findOne({ _id: req.params.id, user_id: customerId(req) }).lean()
  if (!order) return res.status(404).json({ error: 'Not found' })
  if (!['delivered', 'shipped'].includes((order as any).status)) {
    return res.status(400).json({ error: 'A return can be requested once the order has shipped.' })
  }
  const reason = typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 1000) : ''
  if (reason.length < 5) return res.status(400).json({ error: 'Tell us why you are returning the order.' })
  if (await ReturnRequest.exists({ order_id: String((order as any)._id), status: { $in: ['requested', 'approved', 'received'] } })) {
    return res.status(409).json({ error: 'A return is already open for this order.' })
  }
  await ReturnRequest.create({
    order_id: String((order as any)._id),
    order_reference: (order as any).reference,
    user_id: customerId(req),
    email: (order as any).email,
    reason,
    items: typeof req.body?.items === 'string' ? req.body.items.slice(0, 500) : null,
  })
  await notifyAdmin(`Return requested · ${(order as any).reference}`, reason, '/admin/returns', String((order as any)._id))
  res.json({ ok: true })
})

router.get('/account/returns', async (req, res) => {
  const rows = await ReturnRequest.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean()
  res.json({ returns: rows.map((r: any) => ({ ...r, id: String(r._id) })) })
})

router.get('/account/reviews', async (req, res) => {
  const rows = await Review.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean()
  res.json({
    reviews: rows.map((r: any) => ({
      id: String(r._id),
      product_id: r.product_id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      approved: !!r.approved,
      created_at: r.created_at,
    })),
  })
})

router.get('/account/notifications', async (req, res) => {
  const rows = await Notification.find({ audience: 'customer', user_id: customerId(req) }).sort({ created_at: -1 }).limit(100).lean()
  res.json({
    notifications: rows.map((n: any) => ({ id: String(n._id), title: n.title, body: n.body, link: n.link, read: !!n.read, created_at: n.created_at })),
    unread: rows.filter((n: any) => !n.read).length,
  })
})

router.post('/account/notifications/read', async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((i: any) => mongoose.isValidObjectId(i)) : []
  await Notification.updateMany(
    ids.length ? { _id: { $in: ids }, user_id: customerId(req) } : { user_id: customerId(req), read: false },
    { $set: { read: true } },
  )
  res.json({ ok: true })
})

router.get('/account/wishlist', async (req, res) => {
  const rows = await Wishlist.find({ user_id: customerId(req) }).sort({ _id: 1 }).lean()
  const slugs = rows.map((r: any) => r.slug)
  if (!slugs.length) return res.json({ products: [] })
  const products = await Product.find({ slug: { $in: slugs } }).lean()
  const bySlug = new Map(products.map((p: any) => [p.slug, p]))
  res.json({ products: slugs.map((s: any) => serializeProduct(bySlug.get(s))).filter(Boolean) })
})

router.post('/account/wishlist', async (req, res) => {
  const raw = req.body?.productId
  if (!raw) return res.status(400).json({ error: 'Invalid' })
  const product =
    (mongoose.isValidObjectId(String(raw)) ? await Product.findById(raw).lean() : null) ??
    (await Product.findOne({ slug: String(raw) }).lean())
  if (!product) return res.status(404).json({ error: 'Not found' })

  await Wishlist.updateOne(
    { user_id: customerId(req), slug: (product as any).slug },
    { $setOnInsert: { user_id: customerId(req), slug: (product as any).slug } },
    { upsert: true },
  )
  res.json({ ok: true })
})

router.delete('/account/wishlist/:productId', async (req, res) => {
  const raw = req.params.productId
  const slug =
    (mongoose.isValidObjectId(raw) ? ((await Product.findById(raw).lean()) as any)?.slug : null) ??
    ((await Product.findOne({ slug: raw }).lean()) as any)?.slug ??
    raw
  await Wishlist.deleteOne({ user_id: customerId(req), slug })
  res.json({ ok: true })
})

router.put('/account/profile', async (req, res) => {
  const body = req.body || {}
  const update: any = {}
  if (typeof body.name === 'string' && body.name.trim()) update.name = body.name.trim().slice(0, 80)
  if (typeof body.phone === 'string') update.phone = body.phone.trim().slice(0, 30)
  const user = await User.findByIdAndUpdate((req as any).customer._id, { $set: update }, { new: true }).select('-password_hash')
  res.json({ ok: true, user: serializeCustomer(user) })
})

router.post('/account/password', async (req, res) => {
  const { current, next } = req.body || {}
  if (typeof current !== 'string' || typeof next !== 'string') return res.status(400).json({ error: 'Invalid' })
  if (next.length < 8) return res.status(400).json({ error: 'New password too short.' })

  const user = await User.findById((req as any).customer._id)
  if (!user || !(await verifyPassword(current, user.password_hash))) {
    return res.status(401).json({ error: 'Current password incorrect.' })
  }
  user.password_hash = await hashPassword(next)
  await user.save()
  res.json({ ok: true })
})

export default router
