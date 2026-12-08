import { DEFAULT_SHIPPING, rupees, type ShippingConfig } from './money'
import { Setting } from './models'

export const SETTING_DEFAULTS: Record<string, any> = {
  store_name: 'TRIMORA TRADERS',
  currency: 'PKR',
  announcement: 'Complimentary delivery on orders over Rs. 10,000',
  support_email: 'care@trimoratraders.pk',
  support_phone: '+92 300 0000000',
  shipping: DEFAULT_SHIPPING,
  cod: { enabled: true, maxOrder: 150000, blockedCities: [] as string[] },
  // Deliberately empty: a real account must be entered by the store owner.
  // Showing an invented account number would send customers' money nowhere.
  bank: {
    enabled: false,
    bank_name: '',
    account_title: '',
    account_number: '',
    iban: '',
    instructions: 'Bank transfer details have not been configured by the store yet.',
  },
  footer: {
    blurb: 'Considered objects for the modern home, sourced and finished by hand.',
    explore: [
      { label: 'Shop', to: '/shop' },
      { label: 'About', to: '/about' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
    care: [
      { label: 'Track order', to: '/track-order' },
      { label: 'Account', to: '/account' },
      { label: 'Contact', to: '/contact' },
    ],
    social: [
      { label: 'Instagram', href: 'https://instagram.com' },
      { label: 'Facebook', href: 'https://facebook.com' },
    ],
  },
  homepage: {
    eyebrow: 'TRIMORA TRADERS · PAKISTAN',
    headline: 'Objects that hold a room',
    subheadline: 'A quiet collection of ceramics, textiles and lighting, chosen for the way they wear over time.',
    ctaLabel: 'Explore the collection',
    ctaHref: '/shop',
    heroImage: '/images/hero.jpg',
  },
  seo: { title: 'TRIMORA TRADERS — Luxury Homeware, Pakistan', description: 'Considered homeware, delivered across Pakistan.' },
}

export async function getSettings(): Promise<Record<string, any>> {
  const rows = (await Setting.find().lean()) as any[]
  const merged: Record<string, any> = { ...SETTING_DEFAULTS }
  for (const row of rows) merged[row.key] = row.value
  // Nested defaults are merged so a partial record never loses required keys.
  merged.shipping = { ...DEFAULT_SHIPPING, ...(merged.shipping || {}) }
  merged.cod = { ...SETTING_DEFAULTS.cod, ...(merged.cod || {}) }
  merged.bank = { ...SETTING_DEFAULTS.bank, ...(merged.bank || {}) }
  return merged
}

export async function getShippingConfig(): Promise<ShippingConfig> {
  const settings = await getSettings()
  const s = settings.shipping || {}
  return {
    flat: rupees(s.flat, DEFAULT_SHIPPING.flat),
    freeThreshold: rupees(s.freeThreshold, DEFAULT_SHIPPING.freeThreshold),
    expressFee: rupees(s.expressFee, DEFAULT_SHIPPING.expressFee),
    codFee: rupees(s.codFee, DEFAULT_SHIPPING.codFee),
    taxPercent: Math.max(0, Number(s.taxPercent) || 0),
    remoteSurcharge: rupees(s.remoteSurcharge, DEFAULT_SHIPPING.remoteSurcharge),
  }
}
