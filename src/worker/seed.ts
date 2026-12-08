import { uid } from './db'

export const SEED_CATEGORIES = [
  { key: 'ceramics', label: 'Ceramics', image: '/images/carafe.jpg', blurb: 'Thrown and glazed by hand' },
  { key: 'textiles', label: 'Textiles', image: '/images/throw.jpg', blurb: 'Washed linen and cotton' },
  { key: 'lighting', label: 'Lighting', image: '/images/lamp.jpg', blurb: 'Warm, low and quiet' },
  { key: 'kitchen', label: 'Kitchen', image: '/images/board.jpg', blurb: 'Tools for the table' },
  { key: 'home', label: 'Home', image: '/images/candle.jpg', blurb: 'Small objects, large feeling' },
]

export const SEED_PRODUCTS = [
  { slug: 'pour-over-carafe', name: 'Pour-over carafe', price: 68, category: 'ceramics', image: '/images/carafe.jpg', badge: 'Bestseller', short: 'Matte stoneware, 750 ml', description: 'A carafe shaped for the slow pour. The waist sits naturally in the hand and the lip is cut so the last drop lands in the cup, not on the table.', details: ['Holds 750 ml', 'Dishwasher safe, though it prefers a rinse', 'Each piece varies slightly in tone'], materials: 'Stoneware with a matte sand glaze, fired at 1240°C in our Lisbon studio.', featured: 1, stock: 24, sku: 'TRM-CR-001' },
  { slug: 'speckled-mug-pair', name: 'Speckled mug, pair', price: 54, category: 'ceramics', image: '/images/mugs.jpg', short: 'Oatmeal glaze, 320 ml each', description: 'Two mugs with a generous handle and a lip that is thin enough to drink from well. The speckle comes from iron in the clay, so no two are alike.', details: ['Set of two', '320 ml each', 'Microwave and dishwasher safe'], materials: 'Iron-flecked stoneware with a satin oatmeal glaze.', options: { name: 'Glaze', values: ['Oatmeal', 'Ash', 'Clay'] }, featured: 1, stock: 40, sku: 'TRM-MG-002' },
  { slug: 'washed-linen-throw', name: 'Washed linen throw', price: 148, compareAt: 180, category: 'textiles', image: '/images/throw.jpg', badge: 'New', short: 'Oat, 130 by 180 cm', description: 'Heavyweight European flax, stone-washed until it drapes like something you have owned for years. The fringe is twisted by hand.', details: ['130 by 180 cm', 'Softens further with every wash', 'Woven in Portugal'], materials: '100% European flax linen, pre-washed. Machine wash cool, line dry.', options: { name: 'Colour', values: ['Oat', 'Charcoal', 'Sage'] }, featured: 1, stock: 12, sku: 'TRM-LN-003' },
  { slug: 'walnut-serving-board', name: 'Walnut serving board', price: 92, category: 'kitchen', image: '/images/board.jpg', short: 'Solid walnut, 60 cm', description: 'A long board cut from a single piece of American black walnut, with a handle turned to sit comfortably in the palm. Finished with food-safe oil.', details: ['60 by 14 cm', 'Hand wash and oil occasionally', 'Grain and colour vary'], materials: 'Solid American black walnut, finished with beeswax and mineral oil.', featured: 1, stock: 8, sku: 'TRM-WB-004' },
  { slug: 'amber-soy-candle', name: 'Soy candle, cedar and fig', price: 38, category: 'home', image: '/images/candle.jpg', badge: 'Bestseller', short: 'Amber glass, 50 hours', description: 'Dry cedar, green fig and a little smoke. Poured by hand in small batches into reusable amber glass with a cotton wick that burns clean.', details: ['Approximately 50 hours', 'Reusable glass with a wooden lid', 'Trim the wick to 5 mm before each burn'], materials: 'Soy wax, cotton wick, essential and fine fragrance oils.', options: { name: 'Scent', values: ['Cedar and fig', 'Tobacco leaf', 'Sea salt'] }, stock: 60, sku: 'TRM-CD-005' },
  { slug: 'brass-table-lamp', name: 'Brass table lamp', price: 240, category: 'lighting', image: '/images/lamp.jpg', short: 'Brushed brass, linen shade', description: 'A small lamp with a tapered brass base and a natural linen shade that turns any bulb warm. Made for a bedside or a desk corner.', details: ['42 cm tall', 'E27 fitting, bulb included', 'Inline dimmer switch'], materials: 'Brushed solid brass base, natural linen shade on a steel frame.', featured: 1, stock: 6, sku: 'TRM-LP-006' },
  { slug: 'terracotta-vase', name: 'Tall terracotta vase', price: 76, category: 'ceramics', image: '/images/vase.jpg', short: 'Unglazed, 34 cm', description: 'A tall bottle vase with a narrow neck for a single branch. Left unglazed so the clay keeps its soft, chalky surface.', details: ['34 cm tall', 'Water resistant interior', 'Wipe clean'], materials: 'Red earthenware, sealed inside.', stock: 15, sku: 'TRM-VS-007' },
  { slug: 'waffle-towel-set', name: 'Waffle towel set', price: 86, category: 'textiles', image: '/images/towels.jpg', short: 'Three towels, cotton', description: 'A loose waffle weave that dries fast and feels light on the skin. Gets fluffier with washing, not thinner.', details: ['Two bath, one hand towel', 'Long-staple Turkish cotton', 'Machine wash warm'], materials: '100% long-staple cotton, 350 gsm.', options: { name: 'Colour', values: ['Ivory', 'Stone', 'Moss'] }, featured: 1, stock: 20, sku: 'TRM-TW-008' },
  { slug: 'glass-carafe-set', name: 'Glass carafe and tumbler', price: 44, category: 'kitchen', image: '/images/glass.jpg', short: 'Borosilicate, 1 l', description: 'A bedside carafe with a tumbler that doubles as its lid. Thin, light and surprisingly tough.', details: ['1 litre carafe, 250 ml tumbler', 'Heat resistant', 'Dishwasher safe'], materials: 'Mouth-blown borosilicate glass.', stock: 30, sku: 'TRM-GL-009' },
  { slug: 'linen-apron', name: 'Linen apron', price: 58, category: 'textiles', image: '/images/apron.jpg', short: 'Sage, cross-back', description: 'A cross-back apron that stays on the shoulders without a neck strap. Deep front pocket, long ties, no fuss.', details: ['One size', 'Cross-back straps', 'Front pocket'], materials: '100% washed linen.', options: { name: 'Colour', values: ['Sage', 'Natural', 'Charcoal'] }, stock: 18, sku: 'TRM-AP-010' },
  { slug: 'soapstone-incense-holder', name: 'Soapstone incense holder', price: 32, category: 'home', image: '/images/incense.jpg', badge: 'Low stock', short: 'Hand-carved stone', description: 'A pebble of black soapstone with a single hole, carved and polished by hand. Heavy enough to stay put, small enough to travel.', details: ['Approximately 9 cm across', 'Fits standard sticks', 'Wipe clean'], materials: 'Natural soapstone. Each one is a slightly different shape.', stock: 4, sku: 'TRM-IC-011' },
]

export async function seedIfEmpty(db: D1Database, adminEmail: string, adminPasswordHash: string) {
  const count = await db.prepare('SELECT COUNT(*) as c FROM products').first() as any
  if (!count || count.c === 0) {
    for (const cat of SEED_CATEGORIES) {
      await db.prepare('INSERT OR IGNORE INTO categories (id, key, label, image, blurb, sort_order, visible) VALUES (?,?,?,?,?,?,1)')
        .bind(uid(), cat.key, cat.label, cat.image, cat.blurb, SEED_CATEGORIES.indexOf(cat)).run()
    }
    for (const p of SEED_PRODUCTS) {
      await db.prepare(`INSERT OR IGNORE INTO products (id, slug, name, price, compare_at, category, image, badge, short, description, details, materials, options, featured, stock, sku, published)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
        .bind(uid(), p.slug, p.name, p.price, p.compareAt ?? null, p.category, p.image, p.badge ?? null, p.short, p.description, JSON.stringify(p.details), p.materials, p.options ? JSON.stringify(p.options) : null, p.featured ?? 0, p.stock, p.sku).run()
    }
  }
  const adminCount = await db.prepare('SELECT COUNT(*) as c FROM admins').first() as any
  if (!adminCount || adminCount.c === 0) {
    await db.prepare('INSERT INTO admins (id, email, name, password_hash, role) VALUES (?,?,?,?,?)')
      .bind(uid(), adminEmail, 'Administrator', adminPasswordHash, 'admin').run()
  }
}
