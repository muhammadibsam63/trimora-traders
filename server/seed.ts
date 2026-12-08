import { SEED_CATEGORIES, SEED_PRODUCTS } from '../src/worker/seed'
import { hashPassword } from './auth'
import { Admin, Category, Page, Product, Setting } from './models'
import { DEFAULT_SHIPPING } from './money'

/**
 * Pakistani list prices authored for the TRIMORA catalogue. They are seeded as
 * *unapproved* so a real administrator must confirm each one before the store
 * will take money for it — no price reaches checkout on the strength of this
 * file alone.
 */
export const PKR_PRICES: Record<string, { price: number; compareAt?: number }> = {
  'pour-over-carafe': { price: 12499 },
  'speckled-mug-pair': { price: 8900 },
  'washed-linen-throw': { price: 24900, compareAt: 32000 },
  'walnut-serving-board': { price: 16500 },
  'amber-soy-candle': { price: 6450 },
  'brass-table-lamp': { price: 42900 },
  'terracotta-vase': { price: 11900 },
  'waffle-towel-set': { price: 13900 },
  'glass-carafe-set': { price: 7450 },
  'linen-apron': { price: 9800 },
  'soapstone-incense-holder': { price: 4900 },
}

const CMS_SEED = [
  { key: 'about', title: 'About TRIMORA', body: 'TRIMORA TRADERS is a Pakistani house of considered objects. We work with small studios and independent makers to bring ceramics, textiles and lighting into homes across the country.\n\nEvery piece is chosen for the way it wears, not the way it photographs.' },
  { key: 'contact', title: 'Contact', body: 'Care team: care@trimoratraders.pk\nPhone: +92 300 0000000\nHours: Monday to Saturday, 10am – 7pm PKT.' },
  { key: 'faq', title: 'Frequently asked questions', body: 'How long does delivery take?\nStandard delivery is 3–5 working days for major cities and 5–7 working days elsewhere. Timings come from the courier, not from us.\n\nDo you offer cash on delivery?\nYes, on eligible orders and cities.\n\nCan I return an item?\nRequest a return from your account once the order has shipped.' },
  { key: 'shipping', title: 'Shipping policy', body: 'Orders are dispatched from Lahore within one working day of confirmation. Delivery estimates are provided by the courier and are not guaranteed dates.' },
  { key: 'returns', title: 'Returns policy', body: 'Request a return within 7 days of delivery from your account. Items must be unused and in their original packaging. Refunds are recorded only after the item is received and inspected.' },
  { key: 'privacy', title: 'Privacy policy', body: 'We store only the information needed to fulfil your order and operate your account. Card data never touches our servers; payments are handled by the configured gateway.' },
  { key: 'terms', title: 'Terms of service', body: 'By placing an order you agree to these terms. Prices are in Pakistani Rupees and include applicable taxes unless stated otherwise.' },
]

export async function seedIfEmpty() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'muhammadibsam63@gmail.com').toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || 'ibsam6447'

  const admin = await Admin.findOne({ email: adminEmail })
  if (!admin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || 'Administrator',
      email: adminEmail,
      password_hash: await hashPassword(adminPassword),
      role: 'super_admin',
    })
    console.log(`[seed] admin created: ${adminEmail}`)
  }

  if ((await Category.countDocuments()) === 0) {
    await Category.insertMany(
      SEED_CATEGORIES.map((c, index) => ({
        key: c.key,
        label: c.label,
        image: c.image,
        blurb: c.blurb,
        sort_order: index,
        visible: true,
      })),
    )
    console.log(`[seed] ${SEED_CATEGORIES.length} categories`)
  }

  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany(
      SEED_PRODUCTS.map((p) => {
        const pricing = PKR_PRICES[p.slug]
        return {
          slug: p.slug,
          name: p.name,
          price: pricing?.price ?? p.price,
          compare_at: pricing?.compareAt ?? null,
          category: p.category,
          image: p.image,
          badge: p.badge ?? null,
          short: p.short,
          description: p.description,
          details: p.details,
          materials: p.materials,
          options: p.options ?? null,
          featured: !!p.featured,
          stock: p.stock,
          sku: p.sku,
          published: true,
          price_approved: false,
        }
      }),
    )
    console.log(`[seed] ${SEED_PRODUCTS.length} products (PKR prices awaiting administrator approval)`)
  }

  // One-time migration: the original catalogue was authored in USD. Replace
  // those prices with the curated PKR list and require approval again.
  const migration = await Setting.findOne({ key: 'pkr_price_migration' }).lean()
  if (!migration) {
    for (const [slug, pricing] of Object.entries(PKR_PRICES)) {
      await Product.updateOne(
        { slug },
        { $set: { price: pricing.price, compare_at: pricing.compareAt ?? null, price_approved: false, updated_at: new Date() } },
      )
    }
    await Setting.create({ key: 'pkr_price_migration', value: { at: new Date(), note: 'USD catalogue replaced with explicit PKR list prices; awaiting admin approval.' } })
    console.log('[seed] PKR price migration applied')
  }

  if (!(await Setting.findOne({ key: 'shipping' }))) {
    await Setting.create({ key: 'shipping', value: DEFAULT_SHIPPING })
  }
  if (!(await Setting.findOne({ key: 'announcement' }))) {
    await Setting.create({ key: 'announcement', value: 'Complimentary delivery on orders over Rs. 10,000' })
  }
  if (!(await Setting.findOne({ key: 'cod' }))) {
    await Setting.create({ key: 'cod', value: { enabled: true, maxOrder: 150000, blockedCities: [] } })
  }

  for (const page of CMS_SEED) {
    if (!(await Page.findOne({ key: page.key }))) {
      await Page.create({ ...page, status: 'draft' })
    }
  }
}
