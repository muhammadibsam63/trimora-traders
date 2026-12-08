import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'

import { ensureSchema, uid, logActivity, type Env } from './db'
import {
  hashPassword, verifyPassword, createSession, getSession, deleteSession,
  setSessionCookie, clearSessionCookie, getSessionToken, validEmail,
} from './auth'
import { seedIfEmpty } from './seed'

const ADMIN_EMAIL = 'muhammadibsam63@gmail.com'
const ADMIN_PASSWORD = 'ibsam6447'

const app = new Hono<{ Bindings: Env }>()

let initPromise: Promise<void> | null = null
async function init(c: any) {
  if (!initPromise) {
    initPromise = (async () => {
      await ensureSchema(c.env.DB)
      const hash = await hashPassword(ADMIN_PASSWORD)
      await seedIfEmpty(c.env.DB, ADMIN_EMAIL, hash)
    })()
  }
  await initPromise
}

app.use('/api/*', bodyLimit({ maxSize: 16 * 1024, onError: (c) => c.json({ error: 'Request is too large.' }, 413) }))
app.use('/api/*', async (c, next) => {
  if (c.env && c.env.DB) await init(c)
  return next()
})

// ---- helpers ----
function requireAdmin(c: any) {
  return (async () => {
    const token = getSessionToken(c, 'admin')
    const sess = await getSession(c.env.DB, token, 'admin')
    if (!sess) return null
    const admin = await c.env.DB.prepare('SELECT id, email, name, role FROM admins WHERE id = ?').bind(sess.user_id).first() as any
    return admin
  })()
}
function requireCustomer(c: any) {
  return (async () => {
    const token = getSessionToken(c, 'customer')
    const sess = await getSession(c.env.DB, token, 'customer')
    if (!sess) return null
    const user = await c.env.DB.prepare('SELECT id, name, email, phone, verified, created_at FROM users WHERE id = ?').bind(sess.user_id).first() as any
    return user
  })()
}

// ---- health ----
app.get('/api/health', (c) => c.json({ ok: true }))

// ---- public products ----
app.get('/api/categories', async (c) => {
  const rows = await c.env.DB.prepare('SELECT * FROM categories WHERE visible = 1 ORDER BY sort_order').all()
  return c.json({ categories: rows.results })
})

app.get('/api/products', async (c) => {
  const category = c.req.query('category')
  const q = c.req.query('q')
  const sort = c.req.query('sort') || 'newest'
  const page = Math.max(1, Number(c.req.query('page') || 1))
  const limit = Math.min(48, Math.max(1, Number(c.req.query('limit') || 24)))
  const offset = (page - 1) * limit

  let where = 'WHERE published = 1'
  const binds: any[] = []
  if (category) { where += ' AND category = ?'; binds.push(category) }
  if (q) { where += ' AND (name LIKE ? OR short LIKE ? OR description LIKE ?)'; const like = `%${q}%`; binds.push(like, like, like) }
  if (c.req.query('stock') === '1') where += ' AND stock > 0'
  const priceRange = c.req.query('price')
  if (priceRange) {
    const [rawMin, rawMax] = priceRange.split('-')
    const min = rawMin === '' || rawMin === undefined ? null : Number(rawMin)
    const max = rawMax === '' || rawMax === undefined ? null : Number(rawMax)
    if (min !== null && Number.isFinite(min)) { where += ' AND price >= ?'; binds.push(min) }
    if (max !== null && Number.isFinite(max)) { where += ' AND price < ?'; binds.push(max) }
  }
  // Only a genuine markdown is an offer; never invent a discount.
  if (sort === 'offers') where += ' AND compare_at IS NOT NULL AND compare_at > price'

  let order = 'ORDER BY created_at DESC'
  if (sort === 'price-asc') order = 'ORDER BY price ASC'
  else if (sort === 'price-desc') order = 'ORDER BY price DESC'
  else if (sort === 'name') order = 'ORDER BY name ASC'
  else if (sort === 'featured') order = 'ORDER BY featured DESC, created_at DESC'

  const totalRow = await c.env.DB.prepare(`SELECT COUNT(*) as c FROM products ${where}`).bind(...binds).first() as any
  const rows = await c.env.DB.prepare(`SELECT * FROM products ${where} ${order} LIMIT ? OFFSET ?`).bind(...binds, limit, offset).all()
  const products = (rows.results as any[]).map(parseProduct)
  return c.json({ products, total: totalRow?.c || 0, page, limit })
})

app.get('/api/products/:slug', async (c) => {
  const slug = c.req.param('slug')
  const row = await c.env.DB.prepare('SELECT * FROM products WHERE slug = ?').bind(slug).first() as any
  if (!row) return c.json({ error: 'Not found' }, 404)
  const product = parseProduct(row)
  const reviews = await c.env.DB.prepare('SELECT * FROM reviews WHERE product_id = ? AND approved = 1 ORDER BY created_at DESC').bind(row.id).all()
  const related = await c.env.DB.prepare('SELECT * FROM products WHERE category = ? AND slug != ? AND published = 1 LIMIT 4').bind(row.category, slug).all()
  return c.json({ product, reviews: reviews.results, related: (related.results as any[]).map(parseProduct) })
})

function parseProduct(row: any) {
  return {
    ...row,
    details: row.details ? JSON.parse(row.details) : [],
    options: row.options ? JSON.parse(row.options) : null,
    featured: !!row.featured,
    published: !!row.published,
    compareAt: row.compare_at,
  }
}

// ---- auth: customer ----
app.post('/api/auth/signup', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.name !== 'string' || !validEmail(body.email) || typeof body.password !== 'string') {
    return c.json({ error: 'Invalid input.' }, 400)
  }
  if (body.password.length < 8) return c.json({ error: 'Password must be at least 8 characters.' }, 400)
  const name = body.name.trim().slice(0, 80)
  const email = body.email.toLowerCase().trim()
  const phone = typeof body.phone === 'string' ? body.phone.trim() : null
  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()
  if (existing) return c.json({ error: 'An account with this email already exists.' }, 409)
  const id = uid()
  const hash = await hashPassword(body.password)
  await c.env.DB.prepare('INSERT INTO users (id, name, email, phone, password_hash) VALUES (?,?,?,?,?)')
    .bind(id, name, email, phone, hash).run()
  const token = await createSession(c.env.DB, 'customer', id)
  setSessionCookie(c, token, 'customer')
  await logActivity(c.env.DB, email, 'signup', 'customer')
  return c.json({ user: { id, name, email, phone } })
})

app.post('/api/auth/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || !validEmail(body.email) || typeof body.password !== 'string') return c.json({ error: 'Invalid input.' }, 400)
  const email = body.email.toLowerCase().trim()
  const row = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first() as any
  if (!row) return c.json({ error: 'Invalid email or password.' }, 401)
  const ok = await verifyPassword(body.password, row.password_hash)
  if (!ok) return c.json({ error: 'Invalid email or password.' }, 401)
  const token = await createSession(c.env.DB, 'customer', row.id)
  setSessionCookie(c, token, 'customer')
  return c.json({ user: { id: row.id, name: row.name, email: row.email, phone: row.phone } })
})

app.post('/api/auth/logout', async (c) => {
  const token = getSessionToken(c, 'customer')
  await deleteSession(c.env.DB, token)
  clearSessionCookie(c, 'customer')
  return c.json({ ok: true })
})

app.get('/api/auth/me', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ user: null })
  return c.json({ user })
})

app.post('/api/auth/forgot-password', async (c) => {
  // Email provider not configured; accept and return ok without leaking existence.
  return c.json({ ok: true, message: 'If an account exists, a reset link has been sent.' })
})

// ---- auth: admin ----
app.post('/api/admin/login', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || !validEmail(body.email) || typeof body.password !== 'string') return c.json({ error: 'Invalid input.' }, 400)
  const email = body.email.toLowerCase().trim()
  const row = await c.env.DB.prepare('SELECT * FROM admins WHERE email = ?').bind(email).first() as any
  if (!row) return c.json({ error: 'Invalid credentials.' }, 401)
  const ok = await verifyPassword(body.password, row.password_hash)
  if (!ok) return c.json({ error: 'Invalid credentials.' }, 401)
  const token = await createSession(c.env.DB, 'admin', row.id, 1)
  setSessionCookie(c, token, 'admin')
  await logActivity(c.env.DB, email, 'admin_login', 'admin')
  return c.json({ admin: { id: row.id, email: row.email, name: row.name, role: row.role } })
})

app.post('/api/admin/logout', async (c) => {
  const token = getSessionToken(c, 'admin')
  await deleteSession(c.env.DB, token)
  clearSessionCookie(c, 'admin')
  return c.json({ ok: true })
})

app.get('/api/admin/me', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ admin: null })
  return c.json({ admin })
})

// ---- admin: dashboard ----
app.get('/api/admin/dashboard', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const products = await c.env.DB.prepare('SELECT COUNT(*) as c FROM products').first() as any
  const orders = await c.env.DB.prepare('SELECT COUNT(*) as c FROM orders').first() as any
  const customers = await c.env.DB.prepare('SELECT COUNT(*) as c FROM users').first() as any
  const revenue = await c.env.DB.prepare("SELECT COALESCE(SUM(total),0) as s FROM orders WHERE payment_status = 'paid' OR status IN ('confirmed','processing','shipped','delivered')").first() as any
  const lowStock = await c.env.DB.prepare('SELECT COUNT(*) as c FROM products WHERE stock <= 5 AND published = 1').first() as any
  const recentOrders = await c.env.DB.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 8').all()
  const topProducts = await c.env.DB.prepare('SELECT p.name, p.slug, COALESCE(SUM(oi.quantity),0) as sold FROM products p LEFT JOIN order_items oi ON oi.product_id = p.id GROUP BY p.id ORDER BY sold DESC LIMIT 5').all()
  return c.json({
    stats: {
      products: products?.c || 0,
      orders: orders?.c || 0,
      customers: customers?.c || 0,
      revenue: revenue?.s || 0,
      lowStock: lowStock?.c || 0,
    },
    recentOrders: recentOrders.results,
    topProducts: topProducts.results,
  })
})

// ---- admin: products CRUD ----
app.get('/api/admin/products', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM products ORDER BY created_at DESC').all()
  return c.json({ products: (rows.results as any[]).map(parseProduct) })
})

app.post('/api/admin/products', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.name !== 'string' || typeof body.price !== 'number') return c.json({ error: 'Invalid input' }, 400)
  const id = uid()
  const slug = (body.slug || body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  await c.env.DB.prepare(`INSERT INTO products (id, slug, name, price, compare_at, category, image, badge, short, description, details, materials, options, featured, stock, sku, published)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(id, slug, body.name, body.price, body.compareAt ?? null, body.category || 'home', body.image || '/images/carafe.jpg', body.badge || null, body.short || '', body.description || '', JSON.stringify(body.details || []), body.materials || '', body.options ? JSON.stringify(body.options) : null, body.featured ? 1 : 0, Number(body.stock || 0), body.sku || null, body.published === false ? 0 : 1).run()
  await logActivity(c.env.DB, admin.email, 'product_create', slug)
  return c.json({ ok: true, id, slug })
})

app.put('/api/admin/products/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ error: 'Invalid input' }, 400)
  await c.env.DB.prepare(`UPDATE products SET name=?, price=?, compare_at=?, category=?, image=?, badge=?, short=?, description=?, details=?, materials=?, options=?, featured=?, stock=?, sku=?, published=?, updated_at=datetime('now') WHERE id=?`)
    .bind(body.name, body.price, body.compareAt ?? null, body.category, body.image, body.badge || null, body.short || '', body.description || '', JSON.stringify(body.details || []), body.materials || '', body.options ? JSON.stringify(body.options) : null, body.featured ? 1 : 0, Number(body.stock || 0), body.sku || null, body.published === false ? 0 : 1, id).run()
  await logActivity(c.env.DB, admin.email, 'product_update', id)
  return c.json({ ok: true })
})

app.delete('/api/admin/products/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  await c.env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
  await logActivity(c.env.DB, admin.email, 'product_delete', id)
  return c.json({ ok: true })
})

// ---- admin: categories ----
app.get('/api/admin/categories', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM categories ORDER BY sort_order').all()
  return c.json({ categories: rows.results })
})
app.post('/api/admin/categories', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.label !== 'string') return c.json({ error: 'Invalid' }, 400)
  const key = (body.key || body.label).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  await c.env.DB.prepare('INSERT INTO categories (id, key, label, image, blurb, sort_order, visible) VALUES (?,?,?,?,?,?,?)')
    .bind(uid(), key, body.label, body.image || null, body.blurb || null, Number(body.sortOrder || 0), body.visible === false ? 0 : 1).run()
  return c.json({ ok: true })
})
app.put('/api/admin/categories/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('UPDATE categories SET label=?, image=?, blurb=?, sort_order=?, visible=? WHERE id=?')
    .bind(body.label, body.image || null, body.blurb || null, Number(body.sortOrder || 0), body.visible === false ? 0 : 1, id).run()
  return c.json({ ok: true })
})
app.delete('/api/admin/categories/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  await c.env.DB.prepare('DELETE FROM categories WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

// ---- admin: orders ----
app.get('/api/admin/orders', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const status = c.req.query('status')
  let where = ''
  const binds: any[] = []
  if (status) { where = 'WHERE status = ?'; binds.push(status) }
  const rows = await c.env.DB.prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC LIMIT 200`).bind(...binds).all()
  return c.json({ orders: rows.results })
})
app.get('/api/admin/orders/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const order = await c.env.DB.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first() as any
  if (!order) return c.json({ error: 'Not found' }, 404)
  const items = await c.env.DB.prepare('SELECT * FROM order_items WHERE order_id = ?').bind(id).all()
  return c.json({ order, items: items.results })
})
app.patch('/api/admin/orders/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ error: 'Invalid' }, 400)
  const fields: string[] = []
  const binds: any[] = []
  if (body.status) { fields.push('status = ?'); binds.push(body.status) }
  if (body.paymentStatus) { fields.push('payment_status = ?'); binds.push(body.paymentStatus) }
  if (body.paymentRef) { fields.push('payment_ref = ?'); binds.push(body.paymentRef) }
  if (body.tracking) { fields.push('tracking = ?' as any); }
  fields.push("updated_at = datetime('now')")
  await c.env.DB.prepare(`UPDATE orders SET ${fields.join(', ')} WHERE id = ?`).bind(...binds, id).run()
  await logActivity(c.env.DB, admin.email, 'order_update', id)
  return c.json({ ok: true })
})

// ---- admin: customers ----
app.get('/api/admin/customers', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT id, name, email, phone, verified, created_at FROM users ORDER BY created_at DESC').all()
  return c.json({ customers: rows.results })
})

// ---- admin: inventory ----
app.get('/api/admin/inventory', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT id, slug, name, stock, sku FROM products ORDER BY stock ASC').all()
  return c.json({ items: rows.results })
})
app.patch('/api/admin/inventory/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.stock !== 'number') return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare("UPDATE products SET stock = ?, updated_at = datetime('now') WHERE id = ?").bind(body.stock, id).run()
  await logActivity(c.env.DB, admin.email, 'stock_update', id)
  return c.json({ ok: true })
})

// ---- admin: coupons ----
app.get('/api/admin/coupons', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all()
  return c.json({ coupons: rows.results })
})
app.post('/api/admin/coupons', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.code !== 'string') return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('INSERT INTO coupons (id, code, type, value, min_order, expires_at, active, usage_limit) VALUES (?,?,?,?,?,?,?,?)')
    .bind(uid(), body.code.toUpperCase(), body.type || 'percent', Number(body.value), Number(body.minOrder || 0), body.expiresAt || null, body.active === false ? 0 : 1, body.usageLimit || null).run()
  return c.json({ ok: true })
})
app.delete('/api/admin/coupons/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  await c.env.DB.prepare('DELETE FROM coupons WHERE id = ?').bind(c.req.param('id')).run()
  return c.json({ ok: true })
})

// ---- admin: newsletter ----
app.get('/api/admin/newsletter', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM newsletter ORDER BY created_at DESC').all()
  return c.json({ subscribers: rows.results })
})

// ---- admin: activity ----
app.get('/api/admin/activity', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 50').all()
  return c.json({ logs: rows.results })
})

// ---- admin: settings ----
app.get('/api/admin/settings', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM settings').all()
  return c.json({ settings: rows.results })
})
app.put('/api/admin/settings', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.key !== 'string') return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
    .bind(body.key, String(body.value)).run()
  return c.json({ ok: true })
})

// ---- coupons validate (public) ----
app.post('/api/coupons/validate', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.code !== 'string') return c.json({ error: 'Invalid' }, 400)
  const coupon = await c.env.DB.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').bind(body.code.toUpperCase()).first() as any
  if (!coupon) return c.json({ error: 'Invalid coupon.' }, 404)
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now()) return c.json({ error: 'Coupon expired.' }, 400)
  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit) return c.json({ error: 'Coupon exhausted.' }, 400)
  if (Number(body.subtotal || 0) < coupon.min_order) return c.json({ error: `Minimum order ${coupon.min_order}` }, 400)
  return c.json({ coupon: { code: coupon.code, type: coupon.type, value: coupon.value } })
})

// ---- newsletter ----
app.post('/api/newsletter', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || !validEmail(body.email)) return c.json({ error: 'Enter a valid email address.' }, 400)
  const email = body.email.toLowerCase().trim()
  try {
    await c.env.DB.prepare('INSERT INTO newsletter (id, email) VALUES (?,?)').bind(uid(), email).run()
  } catch {
    // duplicate -> still ok
  }
  return c.json({ ok: true })
})
app.post('/api/newsletter/unsubscribe', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || !validEmail(body.email)) return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('UPDATE newsletter SET unsubscribed = 1 WHERE email = ?').bind(body.email.toLowerCase().trim()).run()
  return c.json({ ok: true })
})

// ---- reviews ----
app.get('/api/reviews/:productId', async (c) => {
  const pid = c.req.param('productId')
  const rows = await c.env.DB.prepare('SELECT * FROM reviews WHERE product_id = ? AND approved = 1 ORDER BY created_at DESC').bind(pid).all()
  return c.json({ reviews: rows.results })
})
app.post('/api/reviews', async (c) => {
  const user = await requireCustomer(c)
  const body = await c.req.json().catch(() => null)
  if (!body || !body.productId || typeof body.rating !== 'number') return c.json({ error: 'Invalid' }, 400)
  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? OR slug = ?').bind(body.productId, body.productId).first() as any
  if (!product) return c.json({ error: 'Product not found' }, 404)
  const author = user ? user.name : (body.author || 'Guest')
  await c.env.DB.prepare('INSERT INTO reviews (id, product_id, user_id, author, rating, title, body, approved) VALUES (?,?,?,?,?,?,?,?)')
    .bind(uid(), product.id, user?.id ?? null, author, Math.min(5, Math.max(1, body.rating)), body.title || null, body.body || null, user ? 1 : 0).run()
  return c.json({ ok: true })
})

// ---- customer: profile/addresses/wishlist/orders ----
app.get('/api/account/addresses', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM addresses WHERE user_id = ?').bind(user.id).all()
  return c.json({ addresses: rows.results })
})
app.post('/api/account/addresses', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.name !== 'string' || typeof body.phone !== 'string' || typeof body.address !== 'string') return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('INSERT INTO addresses (id, user_id, label, name, phone, province, city, district, tehsil, address, landmark, is_default) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)')
    .bind(uid(), user.id, body.label || null, body.name, body.phone, body.province || null, body.city || null, body.district || null, body.tehsil || null, body.address, body.landmark || null, body.isDefault ? 1 : 0).run()
  return c.json({ ok: true })
})

app.get('/api/account/orders', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').bind(user.id).all()
  return c.json({ orders: rows.results })
})
app.get('/api/account/orders/:id', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const id = c.req.param('id')
  const order = await c.env.DB.prepare('SELECT * FROM orders WHERE id = ? AND user_id = ?').bind(id, user.id).first() as any
  if (!order) return c.json({ error: 'Not found' }, 404)
  const items = await c.env.DB.prepare('SELECT * FROM order_items WHERE order_id = ?').bind(id).all()
  return c.json({ order, items: items.results })
})

app.get('/api/account/wishlist', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const rows = await c.env.DB.prepare('SELECT p.* FROM wishlist w JOIN products p ON p.id = w.product_id WHERE w.user_id = ?').bind(user.id).all()
  return c.json({ products: (rows.results as any[]).map(parseProduct) })
})
app.post('/api/account/wishlist', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body?.productId) return c.json({ error: 'Invalid' }, 400)
  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? OR slug = ?').bind(body.productId, body.productId).first() as any
  if (!product) return c.json({ error: 'Not found' }, 404)
  try { await c.env.DB.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?,?)').bind(user.id, product.id).run() } catch {}
  return c.json({ ok: true })
})
app.delete('/api/account/wishlist/:productId', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const pid = c.req.param('productId')
  const product = await c.env.DB.prepare('SELECT id FROM products WHERE id = ? OR slug = ?').bind(pid, pid).first() as any
  if (product) await c.env.DB.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').bind(user.id, product.id).run()
  return c.json({ ok: true })
})

app.put('/api/account/profile', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body) return c.json({ error: 'Invalid' }, 400)
  await c.env.DB.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?')
    .bind(body.name || user.name, body.phone || user.phone, user.id).run()
  return c.json({ ok: true })
})
app.post('/api/account/password', async (c) => {
  const user = await requireCustomer(c)
  if (!user) return c.json({ error: 'Unauthorized' }, 401)
  const body = await c.req.json().catch(() => null)
  if (!body || typeof body.current !== 'string' || typeof body.next !== 'string') return c.json({ error: 'Invalid' }, 400)
  const row = await c.env.DB.prepare('SELECT password_hash FROM users WHERE id = ?').bind(user.id).first() as any
  if (!await verifyPassword(body.current, row.password_hash)) return c.json({ error: 'Current password incorrect.' }, 401)
  if (body.next.length < 8) return c.json({ error: 'New password too short.' }, 400)
  const hash = await hashPassword(body.next)
  await c.env.DB.prepare('UPDATE users SET password_hash = ? WHERE id = ?').bind(hash, user.id).run()
  return c.json({ ok: true })
})

// ---- checkout (server-side price calc) ----
app.post('/api/orders', async (c) => {
  const body = await c.req.json().catch(() => null)
  if (!body || !validEmail(body.email) || typeof body.name !== 'string') return c.json({ error: 'Invalid input.' }, 400)
  if (!Array.isArray(body.items) || !body.items.length || body.items.length > 100) return c.json({ error: 'Add between 1 and 100 items.' }, 400)

  // server-side price calc
  let subtotal = 0
  const resolved: any[] = []
  for (const it of body.items) {
    if (!it || typeof it.id !== 'string' || !Number.isInteger(it.quantity) || it.quantity < 1 || it.quantity > 99) {
      return c.json({ error: 'Check the items in your bag.' }, 400)
    }
    const product = await c.env.DB.prepare('SELECT * FROM products WHERE slug = ? OR id = ?').bind(it.id, it.id).first() as any
    if (!product) return c.json({ error: `Product not found: ${it.id}` }, 400)
    if (product.stock < it.quantity) return c.json({ error: `${product.name} is out of stock.` }, 400)
    if (!product.published) return c.json({ error: `${product.name} is unavailable.` }, 400)
    subtotal += product.price * it.quantity
    resolved.push({ product, quantity: it.quantity, option: it.option })
  }

  // coupon
  let discount = 0
  let couponCode: string | null = null
  if (body.coupon) {
    const coupon = await c.env.DB.prepare('SELECT * FROM coupons WHERE code = ? AND active = 1').bind(String(body.coupon).toUpperCase()).first() as any
    if (coupon && (!coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now()) && (!coupon.usage_limit || coupon.usage_count < coupon.usage_limit) && subtotal >= coupon.min_order) {
      if (coupon.type === 'percent') discount = subtotal * (coupon.value / 100)
      else discount = coupon.value
      if (discount > subtotal) discount = subtotal
      couponCode = coupon.code
      await c.env.DB.prepare('UPDATE coupons SET usage_count = usage_count + 1 WHERE id = ?').bind(coupon.id).run()
    }
  }

  const shipping = subtotal >= 120 ? 0 : 8
  const total = Math.max(0, subtotal - discount + shipping)

  const user = await requireCustomer(c)
  const orderId = uid()
  const reference = `TM-${Date.now().toString(36).toUpperCase().slice(-6)}-${Math.random().toString(36).slice(2, 5).toUpperCase()}`

  await c.env.DB.prepare(`INSERT INTO orders (id, reference, user_id, email, name, phone, alt_phone, address, province, city, district, tehsil, landmark, instructions, subtotal, shipping, discount, total, coupon_code, payment_method, payment_status, status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','pending')`)
    .bind(orderId, reference, user?.id ?? null, body.email, body.name, body.phone || null, body.altPhone || null, body.address, body.province || null, body.city || null, body.district || null, body.tehsil || null, body.landmark || null, body.instructions || null, subtotal, shipping, discount, total, couponCode, body.paymentMethod || 'cod').run()

  for (const r of resolved) {
    await c.env.DB.prepare('INSERT INTO order_items (id, order_id, product_id, slug, name, price, quantity, option) VALUES (?,?,?,?,?,?,?,?)')
      .bind(uid(), orderId, r.product.id, r.product.slug, r.product.name, r.product.price, r.quantity, r.option || null).run()
    await c.env.DB.prepare('UPDATE products SET stock = stock - ?, updated_at = datetime(\'now\') WHERE id = ?').bind(r.quantity, r.product.id).run()
  }

  await logActivity(c.env.DB, body.email, 'order_create', reference)
  return c.json({ ok: true, reference, orderId, total, demo: (body.paymentMethod || 'cod') !== 'cod' ? false : false })
})

app.get('/api/orders/:reference', async (c) => {
  const ref = c.req.param('reference')
  const order = await c.env.DB.prepare('SELECT * FROM orders WHERE reference = ?').bind(ref).first() as any
  if (!order) return c.json({ error: 'Not found' }, 404)
  const items = await c.env.DB.prepare('SELECT * FROM order_items WHERE order_id = ?').bind(order.id).all()
  return c.json({ order, items: items.results })
})

// ---- fallback ----
app.all('/api/*', (c) => c.json({ error: 'Not found.' }, 404))
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
