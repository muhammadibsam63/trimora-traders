import { Router } from 'express'
import mongoose from 'mongoose'

import { currentCustomer, validEmail } from '../auth'
import { COURIERS } from '../integrations/couriers'
import { notifyAdmin } from '../notify'
import { listPaymentProviders, paymentProvidersPublic } from '../integrations/payments'
import { DEFAULT_SHIPPING } from '../money'
import { Category, Coupon, Newsletter, Page, Product, Review } from '../models'
import { serializeCoupon, serializeProduct } from '../serialize'
import { getSettings } from '../settings'

const router = Router()

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

router.get('/storefront', async (_req, res) => {
  const [settings, providers, pages] = await Promise.all([
    getSettings(),
    listPaymentProviders(),
    Page.find({ status: 'published' }).lean(),
  ])
  res.json({
    currency: 'PKR',
    store: {
      name: settings.store_name,
      announcement: settings.announcement,
      support_email: settings.support_email,
      support_phone: settings.support_phone,
    },
    homepage: settings.homepage,
    footer: settings.footer,
    seo: settings.seo,
    shipping: { ...DEFAULT_SHIPPING, ...settings.shipping },
    cod: { enabled: (settings.cod || {}).enabled !== false, maxOrder: (settings.cod || {}).maxOrder },
    bank: settings.bank,
    payments: paymentProvidersPublic(providers),
    pages: pages.map((p: any) => ({ key: p.key, title: p.title, body: p.body, updated_at: p.updated_at })),
    couriers: COURIERS.map((c) => ({ id: c.id, label: c.label })),
  })
})

router.get('/pages/:key', async (req, res) => {
  const page = await Page.findOne({ key: req.params.key, status: 'published' }).lean()
  if (!page) return res.status(404).json({ error: 'Page not found.' })
  res.json({ page: { key: (page as any).key, title: (page as any).title, body: (page as any).body, updated_at: (page as any).updated_at } })
})

router.get('/categories', async (_req, res) => {
  const categories = await Category.find({ visible: true }).sort({ sort_order: 1 }).lean()
  res.json({ categories })
})

router.get('/products', async (req, res) => {
  const category = typeof req.query.category === 'string' ? req.query.category : ''
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : ''
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'newest'
  const collection = typeof req.query.collection === 'string' ? req.query.collection : ''
  const tag = typeof req.query.tag === 'string' ? req.query.tag : ''
  const price = typeof req.query.price === 'string' ? req.query.price : ''
  const page = Math.max(1, Number(req.query.page) || 1)
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 24))

  const filter: any = { published: true, archived: { $ne: true } }
  if (category) filter.category = category
  if (collection) filter.collection_name = collection
  if (tag) filter.tags = tag
  if (req.query.stock === '1') filter.stock = { $gt: 0 }
  if (req.query.featured === '1') filter.featured = true
  if (req.query.best === '1') filter.best_seller = true
  if (req.query.new === '1') filter.new_arrival = true
  if (price) {
    const [rawMin, rawMax] = price.split('-')
    const min = rawMin === '' || rawMin === undefined ? null : Number(rawMin)
    const max = rawMax === '' || rawMax === undefined ? null : Number(rawMax)
    filter.price = {}
    if (min !== null && Number.isFinite(min)) filter.price.$gte = min
    if (max !== null && Number.isFinite(max)) filter.price.$lt = max
    if (!Object.keys(filter.price).length) delete filter.price
  }
  if (q) {
    const rx = new RegExp(escapeRegex(q), 'i')
    filter.$or = [{ name: rx }, { short: rx }, { description: rx }, { tags: rx }]
  }
  // Only a genuine markdown counts as an offer.
  if (sort === 'offers') filter.$expr = { $gt: ['$compare_at', '$price'] }

  const order: any =
    sort === 'featured'
      ? { featured: -1, best_seller: -1, created_at: -1 }
      : sort === 'best'
        ? { best_seller: -1, created_at: -1 }
        : sort === 'new'
          ? { new_arrival: -1, created_at: -1 }
          : sort === 'price-asc'
            ? { price: 1 }
            : sort === 'price-desc'
              ? { price: -1 }
              : sort === 'name'
                ? { name: 1 }
                : { created_at: -1 }

  const [total, rows] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).sort(order).skip((page - 1) * limit).limit(limit).lean(),
  ])

  res.json({ products: rows.map(serializeProduct), total, page, limit })
})

router.get('/reviews', async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6))
  const rows = await Review.find({ approved: true, rating: { $gte: 4 } }).sort({ created_at: -1 }).limit(limit).lean()
  res.json({
    reviews: rows.map((r: any) => ({
      id: String(r._id),
      author: r.author,
      rating: r.rating,
      title: r.title,
      body: r.body,
      created_at: r.created_at,
    })),
  })
})

router.post('/contact', async (req, res) => {
  const body = req.body || {}
  const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : ''
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 3000) : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim().slice(0, 30) : ''
  if (name.length < 2) return res.status(400).json({ error: 'Please tell us your name.' })
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  if (message.length < 10) return res.status(400).json({ error: 'Please add a little more detail.' })
  await notifyAdmin(`New enquiry · ${name}`, `${email}${phone ? ` · ${phone}` : ''}\n\n${message}`, '/admin/activity')
  res.json({ ok: true })
})

router.get('/products/:slug', async (req, res) => {
  const slug = req.params.slug
  const product = await Product.findOne({ slug }).lean()
  if (!product || (product as any).archived) return res.status(404).json({ error: 'Not found' })

  const [reviews, related] = await Promise.all([
    Review.find({ product_id: product.slug, approved: true }).sort({ created_at: -1 }).lean(),
    Product.find({ category: product.category, slug: { $ne: slug }, published: true, archived: { $ne: true } }).limit(4).lean(),
  ])

  res.json({
    product: serializeProduct(product),
    reviews: reviews.map((r: any) => ({
      id: String(r._id),
      author: r.author,
      rating: r.rating,
      title: r.title,
      body: r.body,
      created_at: r.created_at,
    })),
    related: related.map(serializeProduct),
  })
})

router.get('/reviews/:productId', async (req, res) => {
  const raw = req.params.productId
  const product =
    (mongoose.isValidObjectId(raw) ? await Product.findById(raw).lean() : null) ??
    (await Product.findOne({ slug: raw }).lean())
  if (!product) return res.json({ reviews: [] })
  const rows = await Review.find({ product_id: (product as any).slug, approved: true }).sort({ created_at: -1 }).lean()
  res.json({ reviews: rows })
})

router.post('/reviews', async (req, res) => {
  const body = req.body || {}
  const rating = Number(body.rating)
  if (!body.productId || !Number.isFinite(rating)) return res.status(400).json({ error: 'Invalid' })

  const product =
    (mongoose.isValidObjectId(String(body.productId)) ? await Product.findById(body.productId).lean() : null) ??
    (await Product.findOne({ slug: String(body.productId) }).lean())
  if (!product) return res.status(404).json({ error: 'Product not found' })

  const user = await currentCustomer(req)
  await Review.create({
    product_id: (product as any).slug,
    user_id: user ? String((user as any)._id) : null,
    author: user ? (user as any).name : String(body.author || 'Guest').slice(0, 80),
    rating: Math.min(5, Math.max(1, Math.round(rating))),
    title: typeof body.title === 'string' ? body.title.slice(0, 120) : null,
    body: typeof body.body === 'string' ? body.body.slice(0, 2000) : null,
    approved: Boolean(user),
  })
  res.json({ ok: true })
})

router.post('/newsletter', async (req, res) => {
  const email = req.body?.email
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })
  const normalised = email.toLowerCase().trim()
  await Newsletter.updateOne({ email: normalised }, { $set: { unsubscribed: false }, $setOnInsert: { email: normalised } }, { upsert: true })
  res.json({ ok: true })
})

router.post('/newsletter/unsubscribe', async (req, res) => {
  const email = req.body?.email
  if (!validEmail(email)) return res.status(400).json({ error: 'Invalid' })
  await Newsletter.updateOne({ email: email.toLowerCase().trim() }, { $set: { unsubscribed: true } })
  res.json({ ok: true })
})

router.post('/coupons/validate', async (req, res) => {
  const code = req.body?.code
  if (typeof code !== 'string') return res.status(400).json({ error: 'Invalid' })
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true }).lean()
  if (!coupon) return res.status(404).json({ error: 'Invalid coupon.' })
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) return res.status(400).json({ error: 'Coupon expired.' })
  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) return res.status(400).json({ error: 'Coupon exhausted.' })
  if (Number(req.body.subtotal || 0) < coupon.min_order) return res.status(400).json({ error: `Minimum order Rs. ${Number(coupon.min_order).toLocaleString('en-PK')}` })
  const serialized = serializeCoupon(coupon)
  res.json({ coupon: { code: serialized.code, type: serialized.type, value: serialized.value } })
})

export default router
