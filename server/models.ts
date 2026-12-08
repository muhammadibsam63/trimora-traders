import mongoose from 'mongoose'

const { Schema, model, models } = mongoose

const UserSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String, default: null },
  password_hash: { type: String, required: true },
  verified: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  notes: { type: String, default: null },
  created_at: { type: Date, default: Date.now },
})

const AdminSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password_hash: { type: String, required: true },
  role: { type: String, default: 'super_admin' },
  active: { type: Boolean, default: true },
  last_login_at: { type: Date, default: null },
  created_at: { type: Date, default: Date.now },
})

const CategorySchema = new Schema({
  key: { type: String, required: true, unique: true },
  label: { type: String, required: true },
  image: String,
  blurb: String,
  sort_order: { type: Number, default: 0 },
  visible: { type: Boolean, default: true },
})

const ProductSchema = new Schema({
  slug: { type: String, required: true, unique: true, trim: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  compare_at: { type: Number, default: null },
  cost_price: { type: Number, default: null },
  category: { type: String, required: true, index: true },
  collection_name: { type: String, default: null },
  image: { type: String, default: null },
  gallery: { type: [String], default: [] },
  badge: { type: String, default: null },
  short: { type: String, default: null },
  description: { type: String, default: null },
  details: { type: [String], default: [] },
  materials: { type: String, default: null },
  tags: { type: [String], default: [] },
  options: {
    type: new Schema({ name: String, values: [String] }, { _id: false }),
    default: null,
  },
  featured: { type: Boolean, default: false },
  new_arrival: { type: Boolean, default: false },
  best_seller: { type: Boolean, default: false },
  stock: { type: Number, default: 0, min: 0 },
  low_stock_threshold: { type: Number, default: 5 },
  weight_grams: { type: Number, default: 500 },
  sku: { type: String, default: null },
  seo_title: { type: String, default: null },
  seo_description: { type: String, default: null },
  /** An explicit PKR price confirmed by a store administrator. */
  price_approved: { type: Boolean, default: false },
  published: { type: Boolean, default: true },
  archived: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
})

const ReviewSchema = new Schema({
  product_id: { type: String, required: true, index: true },
  user_id: { type: String, default: null },
  order_id: { type: String, default: null },
  author: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, default: null },
  body: { type: String, default: null },
  approved: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
})

const HistorySchema = new Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: null },
    by: { type: String, default: null },
    at: { type: Date, default: Date.now },
  },
  { _id: false },
)

const ShipmentSchema = new Schema(
  {
    courier: { type: String, default: null },
    courier_label: { type: String, default: null },
    tracking_number: { type: String, default: null },
    tracking_url: { type: String, default: null },
    status: { type: String, default: 'booked' },
    eta: { type: Date, default: null },
    eta_source: { type: String, default: null },
    booked_at: { type: Date, default: null },
    label_url: { type: String, default: null },
    cod_amount: { type: Number, default: 0 },
    cod_settled: { type: Boolean, default: false },
    cod_settled_at: { type: Date, default: null },
    notes: { type: String, default: null },
  },
  { _id: false },
)

const OrderSchema = new Schema({
  reference: { type: String, required: true, unique: true },
  idempotency_key: { type: String, default: null, index: true },
  user_id: { type: String, default: null, index: true },
  email: { type: String, required: true, index: true },
  name: { type: String, required: true },
  phone: { type: String, default: null },
  alt_phone: { type: String, default: null },
  address: { type: String, default: '' },
  province: { type: String, default: null },
  city: { type: String, default: null, index: true },
  district: { type: String, default: null },
  tehsil: { type: String, default: null },
  landmark: { type: String, default: null },
  instructions: { type: String, default: null },
  subtotal: { type: Number, required: true },
  shipping: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  cod_fee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  refunded_amount: { type: Number, default: 0 },
  coupon_code: { type: String, default: null },
  payment_method: { type: String, default: 'cod' },
  payment_provider: { type: String, default: 'cod' },
  payment_status: { type: String, default: 'pending' },
  payment_ref: { type: String, default: null },
  payment_verified_at: { type: Date, default: null },
  payment_verified_by: { type: String, default: null },
  notes: { type: String, default: null },
  status: { type: String, default: 'pending', index: true },
  status_history: { type: [HistorySchema], default: [] },
  shipment: { type: ShipmentSchema, default: null },
  stock_restored: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now, index: true },
  updated_at: { type: Date, default: Date.now },
})

const OrderItemSchema = new Schema({
  order_id: { type: String, required: true, index: true },
  product_id: { type: String, default: null },
  slug: { type: String, required: true },
  name: { type: String, required: true },
  image: { type: String, default: null },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  option: { type: String, default: null },
})

const TrackingEventSchema = new Schema({
  order_id: { type: String, required: true, index: true },
  tracking_number: { type: String, default: null, index: true },
  status: { type: String, required: true },
  message: { type: String, default: null },
  location: { type: String, default: null },
  occurred_at: { type: Date, default: Date.now },
  source: { type: String, enum: ['courier', 'admin', 'system'], default: 'admin' },
  dedupe_key: { type: String, required: true, unique: true },
  created_at: { type: Date, default: Date.now },
})

const PaymentEventSchema = new Schema({
  order_id: { type: String, default: null, index: true },
  provider: { type: String, required: true },
  reference: { type: String, required: true, index: true },
  status: { type: String, required: true },
  amount: { type: Number, default: 0 },
  gateway_reference: { type: String, default: null },
  verified: { type: Boolean, default: false },
  source: { type: String, enum: ['webhook', 'admin', 'customer', 'system'], default: 'webhook' },
  dedupe_key: { type: String, required: true, unique: true },
  created_at: { type: Date, default: Date.now },
})

const ReturnRequestSchema = new Schema({
  order_id: { type: String, required: true, index: true },
  order_reference: { type: String, required: true },
  user_id: { type: String, default: null },
  email: { type: String, required: true },
  reason: { type: String, required: true },
  items: { type: String, default: null },
  status: { type: String, enum: ['requested', 'approved', 'rejected', 'received', 'refunded'], default: 'requested' },
  admin_note: { type: String, default: null },
  refund_amount: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now },
})

const NotificationSchema = new Schema({
  audience: { type: String, enum: ['admin', 'customer'], required: true, index: true },
  user_id: { type: String, default: null, index: true },
  order_id: { type: String, default: null },
  title: { type: String, required: true },
  body: { type: String, default: null },
  link: { type: String, default: null },
  read: { type: Boolean, default: false },
  created_at: { type: Date, default: Date.now },
})

const PageSchema = new Schema({
  key: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  body: { type: String, default: '' },
  status: { type: String, enum: ['draft', 'published'], default: 'draft' },
  updated_by: { type: String, default: null },
  updated_at: { type: Date, default: Date.now },
})

const CouponSchema = new Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['percent', 'fixed'], default: 'percent' },
  value: { type: Number, required: true, min: 0 },
  min_order: { type: Number, default: 0 },
  expires_at: { type: Date, default: null },
  active: { type: Boolean, default: true },
  usage_count: { type: Number, default: 0 },
  usage_limit: { type: Number, default: null },
  created_at: { type: Date, default: Date.now },
})

const AddressSchema = new Schema({
  user_id: { type: String, required: true, index: true },
  label: { type: String, default: null },
  name: { type: String, required: true },
  phone: { type: String, required: true },
  province: { type: String, default: null },
  city: { type: String, default: null },
  district: { type: String, default: null },
  tehsil: { type: String, default: null },
  address: { type: String, required: true },
  landmark: { type: String, default: null },
  is_default: { type: Boolean, default: false },
})

const WishlistSchema = new Schema({
  user_id: { type: String, required: true, index: true },
  slug: { type: String, required: true },
})
WishlistSchema.index({ user_id: 1, slug: 1 }, { unique: true })

const NewsletterSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  created_at: { type: Date, default: Date.now },
  unsubscribed: { type: Boolean, default: false },
})

const ActivitySchema = new Schema({
  actor: { type: String, required: true },
  action: { type: String, required: true, index: true },
  target: { type: String, default: null },
  outcome: { type: String, default: 'success' },
  metadata: { type: Schema.Types.Mixed, default: null },
  created_at: { type: Date, default: Date.now, index: true },
})

const SettingSchema = new Schema({
  key: { type: String, required: true, unique: true },
  value: { type: Schema.Types.Mixed, default: null },
})

const TokenSchema = new Schema({
  user_id: { type: String, required: true, index: true },
  token_hash: { type: String, required: true, unique: true },
  purpose: { type: String, enum: ['reset', 'verify'], required: true },
  expires_at: { type: Date, required: true },
  used_at: { type: Date, default: null },
  created_at: { type: Date, default: Date.now },
})

export const User: any = models.User ?? model('User', UserSchema)
export const Admin: any = models.Admin ?? model('Admin', AdminSchema)
export const Category: any = models.Category ?? model('Category', CategorySchema)
export const Product: any = models.Product ?? model('Product', ProductSchema)
export const Review: any = models.Review ?? model('Review', ReviewSchema)
export const Order: any = models.Order ?? model('Order', OrderSchema)
export const OrderItem: any = models.OrderItem ?? model('OrderItem', OrderItemSchema)
export const TrackingEvent: any = models.TrackingEvent ?? model('TrackingEvent', TrackingEventSchema)
export const PaymentEvent: any = models.PaymentEvent ?? model('PaymentEvent', PaymentEventSchema)
export const ReturnRequest: any = models.ReturnRequest ?? model('ReturnRequest', ReturnRequestSchema)
export const Notification: any = models.Notification ?? model('Notification', NotificationSchema)
export const Page: any = models.Page ?? model('Page', PageSchema)
export const Coupon: any = models.Coupon ?? model('Coupon', CouponSchema)
export const Address: any = models.Address ?? model('Address', AddressSchema)
export const Wishlist: any = models.Wishlist ?? model('Wishlist', WishlistSchema)
export const Newsletter: any = models.Newsletter ?? model('Newsletter', NewsletterSchema)
export const Activity: any = models.Activity ?? model('Activity', ActivitySchema)
export const Setting: any = models.Setting ?? model('Setting', SettingSchema)
export const Token: any = models.Token ?? model('Token', TokenSchema)
