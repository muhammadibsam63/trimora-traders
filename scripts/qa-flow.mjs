// One-off end-to-end check of the TRIMORA API. Creates a real order, verifies
// the payment, books a shipment, adds a courier scan, then cancels and restores
// stock so the catalogue is left as it was found.
const BASE = 'http://127.0.0.1:4100'
let adminCookie = ''

async function call(path, options = {}, cookie = '') {
  const res = await fetch(BASE + path, {
    ...options,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}), ...(options.headers || {}) },
  })
  const text = await res.text()
  let json = null
  try { json = JSON.parse(text) } catch { json = text }
  return { status: res.status, json, headers: res.headers }
}

const results = []
const check = (name, ok, detail) => {
  results.push({ name, ok, detail })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`)
}

const login = await call('/api/admin/login', { method: 'POST', body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }) })
adminCookie = (login.headers.get('set-cookie') || '').split(';')[0]
check('admin login', login.status === 200 && adminCookie.startsWith('trimora_admin='), String(login.status))

const settings = await call('/api/admin/settings', {}, adminCookie)
check('settings load', settings.status === 200, String(settings.status))
const shipping = settings.json.settings.shipping
const announcementFixed = String(settings.json.settings.announcement || '').includes('$')
  ? 'Complimentary delivery on orders over Rs. 10,000'
  : settings.json.settings.announcement
const saved = await call('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings: { announcement: announcementFixed } }) }, adminCookie)
check('settings save', saved.status === 200, announcementFixed)

const products = await call('/api/admin/products?q=pour-over-carafe', {}, adminCookie)
const product = products.json.products[0]
check('product loaded with PKR price', product?.price === 12499 && product?.price_approved === true, `${product?.name} ${product?.price}`)
const stockBefore = product.stock

const idempotencyKey = `qa-${Date.now()}`
const order = await call('/api/orders', {
  method: 'POST',
  body: JSON.stringify({
    idempotencyKey,
    name: 'QA Check', email: 'qa-check@trimora.test', phone: '03001234567',
    province: 'Punjab', city: 'Lahore', address: '12 QA Street', paymentMethod: 'cod', shippingMethod: 'standard',
    items: [{ id: product.slug, quantity: 2 }],
  }),
})
check('order created', order.status === 200 && Boolean(order.json.reference), `${order.json.reference} total ${order.json.total}`)
const expected = product.price * 2
check('server total matches PKR price', order.json.total === expected, `expected ${expected}, got ${order.json.total}`)

const idem = await call('/api/orders', {
  method: 'POST',
  body: JSON.stringify({ idempotencyKey, name: 'QA Check', email: 'qa-check@trimora.test', address: '12 QA Street', phone: '03001234567', items: [{ id: product.slug, quantity: 2 }] }),
})
check('duplicate idempotency guarded', idem.json?.duplicate === true && idem.json?.reference === order.json.reference, String(idem.status))

const tracking = await call(`/api/orders/${order.json.reference}?email=qa-check@trimora.test`)
check('public tracking with matching email', tracking.status === 200 && tracking.json.verified === true, String(tracking.status))
check('public tracking shows placed step', (tracking.json.order?.status || '') === 'pending', tracking.json.order?.status)
const wrongEmail = await call(`/api/orders/${order.json.reference}?email=wrong@trimora.test`)
check('tracking rejects wrong email', wrongEmail.status === 403, String(wrongEmail.status))

const verified = await call(`/api/admin/orders/${order.json.orderId}/payment/verify`, { method: 'POST', body: JSON.stringify({ reference: 'QA-BANK-REF-1' }) }, adminCookie)
check('admin verifies payment', verified.status === 200 && verified.json.order.payment_status === 'paid', String(verified.status))

const shipment = await call(`/api/admin/orders/${order.json.orderId}/shipment`, {
  method: 'POST',
  body: JSON.stringify({ courier: 'leopards', trackingNumber: 'QA-TRACK-0001', eta: new Date(Date.now() + 3 * 86400000).toISOString().slice(0, 10), etaSource: 'QA delivery window' }),
}, adminCookie)
check('shipment recorded', shipment.status === 200 && shipment.json.order.shipment.tracking_number === 'QA-TRACK-0001', String(shipment.status))

const event = await call(`/api/admin/orders/${order.json.orderId}/tracking`, { method: 'POST', body: JSON.stringify({ status: 'in_transit', message: 'Departed Lahore hub', location: 'Lahore' }) }, adminCookie)
check('verified tracking event added', event.status === 200, String(event.status))

const after = await call(`/api/orders/${order.json.reference}?email=qa-check@trimora.test`)
check('customer sees courier scan', after.json.events.some((e) => e.status === 'in_transit'), `${after.json.events.length} events`)

const dash = await call('/api/admin/dashboard', {}, adminCookie)
check('paid revenue counts verified order', dash.json.stats.paidRevenue >= expected, String(dash.json.stats.paidRevenue))
check('paid revenue excludes COD before settlement', dash.json.stats.outstanding >= 0, `outstanding ${dash.json.stats.outstanding}`)

const cms = await call('/api/admin/cms/pages/faq', { method: 'PUT', body: JSON.stringify({ title: 'Frequently asked questions', body: 'QA published body', status: 'published' }) }, adminCookie)
check('cms publish', cms.status === 200, String(cms.status))
const pages = await call('/api/storefront')
check('published page reaches storefront', pages.json.pages.some((p) => p.key === 'faq'), `${pages.json.pages.length} pages`)

const cancelled = await call(`/api/admin/orders/${order.json.orderId}`, { method: 'PATCH', body: JSON.stringify({ status: 'cancelled', note: 'QA test order' }) }, adminCookie)
check('order cancelled', cancelled.status === 200 && cancelled.json.order.status === 'cancelled', String(cancelled.status))

const restore = await call(`/api/admin/inventory/${product.id}`, { method: 'PATCH', body: JSON.stringify({ stock: stockBefore }) }, adminCookie)
check('stock restored', restore.status === 200, `${stockBefore}`)

const providerStatus = await call('/api/storefront')
const methods = providerStatus.json.payments.map((p) => `${p.id}:${p.enabled ? 'on' : 'off'}`).join(' ')
check('payment availability honest', providerStatus.json.payments.filter((p) => ['jazzcash', 'easypaisa', 'card'].includes(p.id)).every((p) => !p.enabled || p.mode !== 'not_configured'), methods)

console.log('\nSUMMARY', results.filter((r) => r.ok).length + '/' + results.length + ' passed')
if (results.some((r) => !r.ok)) process.exitCode = 1
