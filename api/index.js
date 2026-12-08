var __esm = (fn, res, err) => () => {
  if (fn)
    try {
      res = fn(fn = 0);
    } catch (e) {
      err = [e];
    }
  if (err)
    throw err[0];
  return res;
};

// server/models.ts
import mongoose from "mongoose";
var Schema, model, models, UserSchema, AdminSchema, CategorySchema, ProductSchema, ReviewSchema, HistorySchema, ShipmentSchema, OrderSchema, OrderItemSchema, TrackingEventSchema, PaymentEventSchema, ReturnRequestSchema, NotificationSchema, PageSchema, CouponSchema, AddressSchema, WishlistSchema, NewsletterSchema, ActivitySchema, SettingSchema, TokenSchema, User, Admin, Category, Product, Review, Order, OrderItem, TrackingEvent, PaymentEvent, ReturnRequest, Notification, Page, Coupon, Address, Wishlist, Newsletter, Activity, Setting, Token;
var init_models = __esm(() => {
  ({ Schema, model, models } = mongoose);
  UserSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, default: null },
    password_hash: { type: String, required: true },
    verified: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    notes: { type: String, default: null },
    created_at: { type: Date, default: Date.now }
  });
  AdminSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    role: { type: String, default: "super_admin" },
    active: { type: Boolean, default: true },
    last_login_at: { type: Date, default: null },
    created_at: { type: Date, default: Date.now }
  });
  CategorySchema = new Schema({
    key: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    image: String,
    blurb: String,
    sort_order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true }
  });
  ProductSchema = new Schema({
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
      default: null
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
    price_approved: { type: Boolean, default: false },
    published: { type: Boolean, default: true },
    archived: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
  });
  ReviewSchema = new Schema({
    product_id: { type: String, required: true, index: true },
    user_id: { type: String, default: null },
    order_id: { type: String, default: null },
    author: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: null },
    body: { type: String, default: null },
    approved: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now }
  });
  HistorySchema = new Schema({
    status: { type: String, required: true },
    note: { type: String, default: null },
    by: { type: String, default: null },
    at: { type: Date, default: Date.now }
  }, { _id: false });
  ShipmentSchema = new Schema({
    courier: { type: String, default: null },
    courier_label: { type: String, default: null },
    tracking_number: { type: String, default: null },
    tracking_url: { type: String, default: null },
    status: { type: String, default: "booked" },
    eta: { type: Date, default: null },
    eta_source: { type: String, default: null },
    booked_at: { type: Date, default: null },
    label_url: { type: String, default: null },
    cod_amount: { type: Number, default: 0 },
    cod_settled: { type: Boolean, default: false },
    cod_settled_at: { type: Date, default: null },
    notes: { type: String, default: null }
  }, { _id: false });
  OrderSchema = new Schema({
    reference: { type: String, required: true, unique: true },
    idempotency_key: { type: String, default: null, index: true },
    user_id: { type: String, default: null, index: true },
    email: { type: String, required: true, index: true },
    name: { type: String, required: true },
    phone: { type: String, default: null },
    alt_phone: { type: String, default: null },
    address: { type: String, default: "" },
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
    payment_method: { type: String, default: "cod" },
    payment_provider: { type: String, default: "cod" },
    payment_status: { type: String, default: "pending" },
    payment_ref: { type: String, default: null },
    payment_verified_at: { type: Date, default: null },
    payment_verified_by: { type: String, default: null },
    notes: { type: String, default: null },
    status: { type: String, default: "pending", index: true },
    status_history: { type: [HistorySchema], default: [] },
    shipment: { type: ShipmentSchema, default: null },
    stock_restored: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now, index: true },
    updated_at: { type: Date, default: Date.now }
  });
  OrderItemSchema = new Schema({
    order_id: { type: String, required: true, index: true },
    product_id: { type: String, default: null },
    slug: { type: String, required: true },
    name: { type: String, required: true },
    image: { type: String, default: null },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    option: { type: String, default: null }
  });
  TrackingEventSchema = new Schema({
    order_id: { type: String, required: true, index: true },
    tracking_number: { type: String, default: null, index: true },
    status: { type: String, required: true },
    message: { type: String, default: null },
    location: { type: String, default: null },
    occurred_at: { type: Date, default: Date.now },
    source: { type: String, enum: ["courier", "admin", "system"], default: "admin" },
    dedupe_key: { type: String, required: true, unique: true },
    created_at: { type: Date, default: Date.now }
  });
  PaymentEventSchema = new Schema({
    order_id: { type: String, default: null, index: true },
    provider: { type: String, required: true },
    reference: { type: String, required: true, index: true },
    status: { type: String, required: true },
    amount: { type: Number, default: 0 },
    gateway_reference: { type: String, default: null },
    verified: { type: Boolean, default: false },
    source: { type: String, enum: ["webhook", "admin", "customer", "system"], default: "webhook" },
    dedupe_key: { type: String, required: true, unique: true },
    created_at: { type: Date, default: Date.now }
  });
  ReturnRequestSchema = new Schema({
    order_id: { type: String, required: true, index: true },
    order_reference: { type: String, required: true },
    user_id: { type: String, default: null },
    email: { type: String, required: true },
    reason: { type: String, required: true },
    items: { type: String, default: null },
    status: { type: String, enum: ["requested", "approved", "rejected", "received", "refunded"], default: "requested" },
    admin_note: { type: String, default: null },
    refund_amount: { type: Number, default: 0 },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
  });
  NotificationSchema = new Schema({
    audience: { type: String, enum: ["admin", "customer"], required: true, index: true },
    user_id: { type: String, default: null, index: true },
    order_id: { type: String, default: null },
    title: { type: String, required: true },
    body: { type: String, default: null },
    link: { type: String, default: null },
    read: { type: Boolean, default: false },
    created_at: { type: Date, default: Date.now }
  });
  PageSchema = new Schema({
    key: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    body: { type: String, default: "" },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    updated_by: { type: String, default: null },
    updated_at: { type: Date, default: Date.now }
  });
  CouponSchema = new Schema({
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], default: "percent" },
    value: { type: Number, required: true, min: 0 },
    min_order: { type: Number, default: 0 },
    expires_at: { type: Date, default: null },
    active: { type: Boolean, default: true },
    usage_count: { type: Number, default: 0 },
    usage_limit: { type: Number, default: null },
    created_at: { type: Date, default: Date.now }
  });
  AddressSchema = new Schema({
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
    is_default: { type: Boolean, default: false }
  });
  WishlistSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    slug: { type: String, required: true }
  });
  WishlistSchema.index({ user_id: 1, slug: 1 }, { unique: true });
  NewsletterSchema = new Schema({
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    created_at: { type: Date, default: Date.now },
    unsubscribed: { type: Boolean, default: false }
  });
  ActivitySchema = new Schema({
    actor: { type: String, required: true },
    action: { type: String, required: true, index: true },
    target: { type: String, default: null },
    outcome: { type: String, default: "success" },
    metadata: { type: Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now, index: true }
  });
  SettingSchema = new Schema({
    key: { type: String, required: true, unique: true },
    value: { type: Schema.Types.Mixed, default: null }
  });
  TokenSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    token_hash: { type: String, required: true, unique: true },
    purpose: { type: String, enum: ["reset", "verify"], required: true },
    expires_at: { type: Date, required: true },
    used_at: { type: Date, default: null },
    created_at: { type: Date, default: Date.now }
  });
  User = models.User ?? model("User", UserSchema);
  Admin = models.Admin ?? model("Admin", AdminSchema);
  Category = models.Category ?? model("Category", CategorySchema);
  Product = models.Product ?? model("Product", ProductSchema);
  Review = models.Review ?? model("Review", ReviewSchema);
  Order = models.Order ?? model("Order", OrderSchema);
  OrderItem = models.OrderItem ?? model("OrderItem", OrderItemSchema);
  TrackingEvent = models.TrackingEvent ?? model("TrackingEvent", TrackingEventSchema);
  PaymentEvent = models.PaymentEvent ?? model("PaymentEvent", PaymentEventSchema);
  ReturnRequest = models.ReturnRequest ?? model("ReturnRequest", ReturnRequestSchema);
  Notification = models.Notification ?? model("Notification", NotificationSchema);
  Page = models.Page ?? model("Page", PageSchema);
  Coupon = models.Coupon ?? model("Coupon", CouponSchema);
  Address = models.Address ?? model("Address", AddressSchema);
  Wishlist = models.Wishlist ?? model("Wishlist", WishlistSchema);
  Newsletter = models.Newsletter ?? model("Newsletter", NewsletterSchema);
  Activity = models.Activity ?? model("Activity", ActivitySchema);
  Setting = models.Setting ?? model("Setting", SettingSchema);
  Token = models.Token ?? model("Token", TokenSchema);
});

// server/auth.ts
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
function issue(scope, id) {
  return jwt.sign({ sub: id, scope }, secret(), { expiresIn: scope === "admin" ? "1d" : "30d" });
}
function cookieFor(scope) {
  return scope === "admin" ? ADMIN_COOKIE : CUSTOMER_COOKIE;
}
function setSession(res, scope, id) {
  res.cookie(cookieFor(scope), issue(scope, id), {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: (scope === "admin" ? 24 * 60 * 60 : 30 * 24 * 60 * 60) * 1000,
    path: "/"
  });
}
function clearSession(res, scope) {
  res.clearCookie(cookieFor(scope), { path: "/" });
}
function readToken(req, scope) {
  const token = req.cookies?.[cookieFor(scope)];
  if (typeof token !== "string" || !token)
    return null;
  try {
    const payload = jwt.verify(token, secret());
    if (payload.scope !== scope || !payload.sub)
      return null;
    return payload.sub;
  } catch {
    return null;
  }
}
async function currentCustomer(req) {
  const id = readToken(req, "customer");
  if (!id)
    return null;
  return User.findById(id).select("-password_hash").lean().catch(() => null);
}
async function currentAdmin(req) {
  const id = readToken(req, "admin");
  if (!id)
    return null;
  return Admin.findById(id).select("-password_hash").lean().catch(() => null);
}
var CUSTOMER_COOKIE = "trimora_customer", ADMIN_COOKIE = "trimora_admin", secret = () => {
  const value = process.env.SESSION_SECRET;
  if (!value)
    throw new Error("SESSION_SECRET is not set");
  return value;
}, hashPassword = (plain) => bcrypt.hash(plain, 10), verifyPassword = (plain, hash) => bcrypt.compare(plain, hash), validEmail = (value) => typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
var init_auth = __esm(() => {
  init_models();
});

// server/app.ts
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import mongoose6 from "mongoose";

// server/routes/account.ts
init_auth();
init_models();
import { Router } from "express";
import mongoose2 from "mongoose";

// server/notify.ts
init_models();
async function notifyAdmin(title, body, link, orderId) {
  await Notification.create({ audience: "admin", title, body, link: link ?? null, order_id: orderId ?? null }).catch(() => null);
}
async function notifyCustomer(userId, title, body, link, orderId) {
  if (!userId)
    return;
  await Notification.create({ audience: "customer", user_id: userId, title, body, link: link ?? null, order_id: orderId ?? null }).catch(() => null);
}

// server/serialize.ts
var id = (doc) => String(doc._id);
function serializeProduct(doc) {
  if (!doc)
    return null;
  return {
    id: id(doc),
    slug: doc.slug,
    name: doc.name,
    price: doc.price,
    compare_at: doc.compare_at ?? null,
    compareAt: doc.compare_at ?? null,
    cost_price: doc.cost_price ?? null,
    category: doc.category,
    collection: doc.collection_name ?? null,
    image: doc.image,
    gallery: doc.gallery || [],
    badge: doc.badge,
    short: doc.short,
    description: doc.description,
    details: doc.details || [],
    materials: doc.materials,
    tags: doc.tags || [],
    options: doc.options ?? null,
    featured: !!doc.featured,
    new_arrival: !!doc.new_arrival,
    best_seller: !!doc.best_seller,
    stock: doc.stock ?? 0,
    low_stock_threshold: doc.low_stock_threshold ?? 5,
    weight_grams: doc.weight_grams ?? 500,
    sku: doc.sku ?? null,
    seo_title: doc.seo_title ?? null,
    seo_description: doc.seo_description ?? null,
    price_approved: !!doc.price_approved,
    published: !!doc.published,
    archived: !!doc.archived,
    created_at: doc.created_at,
    updated_at: doc.updated_at
  };
}
function serializeOrder(doc) {
  if (!doc)
    return null;
  return {
    id: id(doc),
    reference: doc.reference,
    user_id: doc.user_id,
    email: doc.email,
    name: doc.name,
    phone: doc.phone,
    alt_phone: doc.alt_phone,
    address: doc.address,
    province: doc.province,
    city: doc.city,
    district: doc.district,
    tehsil: doc.tehsil,
    landmark: doc.landmark,
    instructions: doc.instructions,
    subtotal: doc.subtotal,
    shipping: doc.shipping,
    discount: doc.discount,
    tax: doc.tax ?? 0,
    cod_fee: doc.cod_fee ?? 0,
    total: doc.total,
    refunded_amount: doc.refunded_amount ?? 0,
    coupon_code: doc.coupon_code,
    payment_method: doc.payment_method,
    payment_provider: doc.payment_provider ?? doc.payment_method,
    payment_status: doc.payment_status,
    payment_ref: doc.payment_ref,
    payment_verified_at: doc.payment_verified_at ?? null,
    notes: doc.notes,
    status: doc.status,
    status_history: (doc.status_history || []).map((h) => ({
      status: h.status,
      note: h.note ?? null,
      by: h.by ?? null,
      at: h.at
    })),
    shipment: doc.shipment ? {
      courier: doc.shipment.courier,
      courier_label: doc.shipment.courier_label,
      tracking_number: doc.shipment.tracking_number,
      tracking_url: doc.shipment.tracking_url,
      status: doc.shipment.status,
      eta: doc.shipment.eta,
      eta_source: doc.shipment.eta_source,
      booked_at: doc.shipment.booked_at,
      label_url: doc.shipment.label_url,
      cod_amount: doc.shipment.cod_amount ?? 0,
      cod_settled: !!doc.shipment.cod_settled,
      cod_settled_at: doc.shipment.cod_settled_at,
      notes: doc.shipment.notes
    } : null,
    created_at: doc.created_at,
    updated_at: doc.updated_at
  };
}
function serializeItem(doc) {
  return {
    id: id(doc),
    order_id: doc.order_id,
    product_id: doc.product_id,
    slug: doc.slug,
    name: doc.name,
    image: doc.image ?? null,
    price: doc.price,
    quantity: doc.quantity,
    option: doc.option,
    line_total: (doc.price || 0) * (doc.quantity || 0)
  };
}
function serializeCoupon(doc) {
  return {
    id: id(doc),
    code: doc.code,
    type: doc.type,
    value: doc.value,
    min_order: doc.min_order,
    expires_at: doc.expires_at,
    active: !!doc.active,
    usage_count: doc.usage_count ?? 0,
    usage_limit: doc.usage_limit ?? null,
    created_at: doc.created_at
  };
}
function serializeCustomer(doc) {
  return {
    id: id(doc),
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? null,
    verified: !!doc.verified,
    status: doc.status ?? "active",
    notes: doc.notes ?? null,
    created_at: doc.created_at
  };
}
function serializeTrackingEvent(doc) {
  return {
    id: id(doc),
    status: doc.status,
    message: doc.message,
    location: doc.location,
    occurred_at: doc.occurred_at,
    source: doc.source,
    created_at: doc.created_at
  };
}

// server/routes/account.ts
var router = Router();
router.use("/account", async (req, res, next) => {
  const user = await currentCustomer(req);
  if (!user)
    return res.status(401).json({ error: "Unauthorized" });
  req.customer = user;
  next();
});
var customerId = (req) => String(req.customer._id);
router.get("/account/summary", async (req, res) => {
  const id = customerId(req);
  const [orders, addresses, notifications, returns] = await Promise.all([
    Order.countDocuments({ user_id: id }),
    Address.countDocuments({ user_id: id }),
    Notification.countDocuments({ audience: "customer", user_id: id, read: false }),
    ReturnRequest.countDocuments({ user_id: id })
  ]);
  res.json({ orders, addresses, unreadNotifications: notifications, returns });
});
router.get("/account/addresses", async (req, res) => {
  const rows = await Address.find({ user_id: customerId(req) }).lean();
  res.json({ addresses: rows.map((a) => ({ ...a, id: String(a._id) })) });
});
router.post("/account/addresses", async (req, res) => {
  const body = req.body || {};
  if (typeof body.name !== "string" || typeof body.phone !== "string" || typeof body.address !== "string") {
    return res.status(400).json({ error: "Invalid" });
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
    is_default: Boolean(body.isDefault)
  });
  res.json({ ok: true });
});
router.delete("/account/addresses/:id", async (req, res) => {
  if (!mongoose2.isValidObjectId(req.params.id))
    return res.status(404).json({ error: "Not found" });
  await Address.deleteOne({ _id: req.params.id, user_id: customerId(req) });
  res.json({ ok: true });
});
router.get("/account/orders", async (req, res) => {
  const rows = await Order.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean();
  res.json({ orders: rows.map(serializeOrder) });
});
router.get("/account/orders/:id", async (req, res) => {
  if (!mongoose2.isValidObjectId(req.params.id))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findOne({ _id: req.params.id, user_id: customerId(req) }).lean();
  if (!order)
    return res.status(404).json({ error: "Not found" });
  const [items, events, returns] = await Promise.all([
    OrderItem.find({ order_id: String(order._id) }).lean(),
    TrackingEvent.find({ order_id: String(order._id) }).sort({ occurred_at: 1 }).lean(),
    ReturnRequest.find({ order_id: String(order._id) }).lean()
  ]);
  res.json({
    order: serializeOrder(order),
    items: items.map(serializeItem),
    events: events.map(serializeTrackingEvent),
    returns: returns.map((r) => ({ ...r, id: String(r._id) }))
  });
});
router.post("/account/orders/:id/returns", async (req, res) => {
  if (!mongoose2.isValidObjectId(req.params.id))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findOne({ _id: req.params.id, user_id: customerId(req) }).lean();
  if (!order)
    return res.status(404).json({ error: "Not found" });
  if (!["delivered", "shipped"].includes(order.status)) {
    return res.status(400).json({ error: "A return can be requested once the order has shipped." });
  }
  const reason = typeof req.body?.reason === "string" ? req.body.reason.trim().slice(0, 1000) : "";
  if (reason.length < 5)
    return res.status(400).json({ error: "Tell us why you are returning the order." });
  if (await ReturnRequest.exists({ order_id: String(order._id), status: { $in: ["requested", "approved", "received"] } })) {
    return res.status(409).json({ error: "A return is already open for this order." });
  }
  await ReturnRequest.create({
    order_id: String(order._id),
    order_reference: order.reference,
    user_id: customerId(req),
    email: order.email,
    reason,
    items: typeof req.body?.items === "string" ? req.body.items.slice(0, 500) : null
  });
  await notifyAdmin(`Return requested · ${order.reference}`, reason, "/admin/returns", String(order._id));
  res.json({ ok: true });
});
router.get("/account/returns", async (req, res) => {
  const rows = await ReturnRequest.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean();
  res.json({ returns: rows.map((r) => ({ ...r, id: String(r._id) })) });
});
router.get("/account/reviews", async (req, res) => {
  const rows = await Review.find({ user_id: customerId(req) }).sort({ created_at: -1 }).lean();
  res.json({
    reviews: rows.map((r) => ({
      id: String(r._id),
      product_id: r.product_id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      approved: !!r.approved,
      created_at: r.created_at
    }))
  });
});
router.get("/account/notifications", async (req, res) => {
  const rows = await Notification.find({ audience: "customer", user_id: customerId(req) }).sort({ created_at: -1 }).limit(100).lean();
  res.json({
    notifications: rows.map((n) => ({ id: String(n._id), title: n.title, body: n.body, link: n.link, read: !!n.read, created_at: n.created_at })),
    unread: rows.filter((n) => !n.read).length
  });
});
router.post("/account/notifications/read", async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((i) => mongoose2.isValidObjectId(i)) : [];
  await Notification.updateMany(ids.length ? { _id: { $in: ids }, user_id: customerId(req) } : { user_id: customerId(req), read: false }, { $set: { read: true } });
  res.json({ ok: true });
});
router.get("/account/wishlist", async (req, res) => {
  const rows = await Wishlist.find({ user_id: customerId(req) }).sort({ _id: 1 }).lean();
  const slugs = rows.map((r) => r.slug);
  if (!slugs.length)
    return res.json({ products: [] });
  const products = await Product.find({ slug: { $in: slugs } }).lean();
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  res.json({ products: slugs.map((s) => serializeProduct(bySlug.get(s))).filter(Boolean) });
});
router.post("/account/wishlist", async (req, res) => {
  const raw = req.body?.productId;
  if (!raw)
    return res.status(400).json({ error: "Invalid" });
  const product = (mongoose2.isValidObjectId(String(raw)) ? await Product.findById(raw).lean() : null) ?? await Product.findOne({ slug: String(raw) }).lean();
  if (!product)
    return res.status(404).json({ error: "Not found" });
  await Wishlist.updateOne({ user_id: customerId(req), slug: product.slug }, { $setOnInsert: { user_id: customerId(req), slug: product.slug } }, { upsert: true });
  res.json({ ok: true });
});
router.delete("/account/wishlist/:productId", async (req, res) => {
  const raw = req.params.productId;
  const slug = (mongoose2.isValidObjectId(raw) ? (await Product.findById(raw).lean())?.slug : null) ?? (await Product.findOne({ slug: raw }).lean())?.slug ?? raw;
  await Wishlist.deleteOne({ user_id: customerId(req), slug });
  res.json({ ok: true });
});
router.put("/account/profile", async (req, res) => {
  const body = req.body || {};
  const update = {};
  if (typeof body.name === "string" && body.name.trim())
    update.name = body.name.trim().slice(0, 80);
  if (typeof body.phone === "string")
    update.phone = body.phone.trim().slice(0, 30);
  const user = await User.findByIdAndUpdate(req.customer._id, { $set: update }, { new: true }).select("-password_hash");
  res.json({ ok: true, user: serializeCustomer(user) });
});
router.post("/account/password", async (req, res) => {
  const { current, next } = req.body || {};
  if (typeof current !== "string" || typeof next !== "string")
    return res.status(400).json({ error: "Invalid" });
  if (next.length < 8)
    return res.status(400).json({ error: "New password too short." });
  const user = await User.findById(req.customer._id);
  if (!user || !await verifyPassword(current, user.password_hash)) {
    return res.status(401).json({ error: "Current password incorrect." });
  }
  user.password_hash = await hashPassword(next);
  await user.save();
  res.json({ ok: true });
});
var account_default = router;

// server/routes/admin.ts
init_auth();
import { Router as Router2 } from "express";
import mongoose3 from "mongoose";

// server/integrations/payments.ts
import crypto2 from "node:crypto";

// server/money.ts
function rupees(value, fallback = 0) {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n))
    return fallback;
  return Math.round(n);
}
function formatPKR(value) {
  const n = rupees(value);
  const sign = n < 0 ? "-" : "";
  return `${sign}Rs. ${Math.abs(n).toLocaleString("en-PK")}`;
}
var DEFAULT_SHIPPING = {
  flat: 350,
  freeThreshold: 1e4,
  expressFee: 650,
  codFee: 0,
  taxPercent: 0,
  remoteSurcharge: 0
};
function computeTotals({ subtotal, discount = 0, shipping = 0, codFee = 0, taxPercent = 0 }) {
  const safeSubtotal = Math.max(0, rupees(subtotal));
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, rupees(discount)));
  const taxable = safeSubtotal - safeDiscount;
  const tax = Math.max(0, Math.round(taxable * Math.max(0, taxPercent) / 100));
  const safeShipping = Math.max(0, rupees(shipping));
  const safeCodFee = Math.max(0, rupees(codFee));
  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    shipping: safeShipping,
    codFee: safeCodFee,
    tax,
    total: taxable + tax + safeShipping + safeCodFee
  };
}
function shippingFor(subtotal, config, method = "standard") {
  const base = method === "express" ? config.expressFee : config.flat;
  if (method === "standard" && config.freeThreshold > 0 && subtotal >= config.freeThreshold)
    return 0;
  return Math.max(0, rupees(base));
}

// server/settings.ts
init_models();
var SETTING_DEFAULTS = {
  store_name: "TRIMORA TRADERS",
  currency: "PKR",
  announcement: "Complimentary delivery on orders over Rs. 10,000",
  support_email: "care@trimoratraders.pk",
  support_phone: "+92 300 0000000",
  shipping: DEFAULT_SHIPPING,
  cod: { enabled: true, maxOrder: 150000, blockedCities: [] },
  bank: {
    enabled: false,
    bank_name: "",
    account_title: "",
    account_number: "",
    iban: "",
    instructions: "Bank transfer details have not been configured by the store yet."
  },
  footer: {
    blurb: "Considered objects for the modern home, sourced and finished by hand.",
    explore: [
      { label: "Shop", to: "/shop" },
      { label: "About", to: "/about" },
      { label: "Wishlist", to: "/wishlist" }
    ],
    care: [
      { label: "Track order", to: "/track-order" },
      { label: "Account", to: "/account" },
      { label: "Contact", to: "/contact" }
    ],
    social: [
      { label: "Instagram", href: "https://instagram.com" },
      { label: "Facebook", href: "https://facebook.com" }
    ]
  },
  homepage: {
    eyebrow: "TRIMORA TRADERS · PAKISTAN",
    headline: "Objects that hold a room",
    subheadline: "A quiet collection of ceramics, textiles and lighting, chosen for the way they wear over time.",
    ctaLabel: "Explore the collection",
    ctaHref: "/shop",
    heroImage: "/images/hero.jpg"
  },
  seo: { title: "TRIMORA TRADERS — Luxury Homeware, Pakistan", description: "Considered homeware, delivered across Pakistan." }
};
async function getSettings() {
  const rows = await Setting.find().lean();
  const merged = { ...SETTING_DEFAULTS };
  for (const row of rows)
    merged[row.key] = row.value;
  merged.shipping = { ...DEFAULT_SHIPPING, ...merged.shipping || {} };
  merged.cod = { ...SETTING_DEFAULTS.cod, ...merged.cod || {} };
  merged.bank = { ...SETTING_DEFAULTS.bank, ...merged.bank || {} };
  return merged;
}
async function getShippingConfig() {
  const settings = await getSettings();
  const s = settings.shipping || {};
  return {
    flat: rupees(s.flat, DEFAULT_SHIPPING.flat),
    freeThreshold: rupees(s.freeThreshold, DEFAULT_SHIPPING.freeThreshold),
    expressFee: rupees(s.expressFee, DEFAULT_SHIPPING.expressFee),
    codFee: rupees(s.codFee, DEFAULT_SHIPPING.codFee),
    taxPercent: Math.max(0, Number(s.taxPercent) || 0),
    remoteSurcharge: rupees(s.remoteSurcharge, DEFAULT_SHIPPING.remoteSurcharge)
  };
}

// server/integrations/payments.ts
class IntegrationNotConfigured extends Error {
  constructor(message) {
    super(message);
    this.name = "IntegrationNotConfigured";
  }
}
var env = (key) => (process.env[key] || "").trim();
var JAZZCASH_SANDBOX = "https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction";
var JAZZCASH_LIVE = "https://payments.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction";
function jazzcashConfigured() {
  return Boolean(env("JAZZCASH_MERCHANT_ID") && env("JAZZCASH_PASSWORD") && env("JAZZCASH_INTEGRITY_SALT"));
}
function easypaisaConfigured() {
  return Boolean(env("EASYPAISA_STORE_ID") && env("EASYPAISA_HASH_KEY"));
}
function cardConfigured() {
  return Boolean(env("CARD_GATEWAY") && env("CARD_API_KEY") && env("CARD_API_SECRET"));
}
function jazzcashSecureHash(fields, salt) {
  const ordered = Object.keys(fields).filter((key) => key.startsWith("pp_")).sort().map((key) => fields[key]).join("&");
  return crypto2.createHmac("sha256", salt).update(ordered).digest("hex").toUpperCase();
}
function easypaisaHash(fields, hashKey) {
  const ordered = Object.keys(fields).filter((key) => key !== "hash").sort().map((key) => fields[key]).join("&");
  return crypto2.createHmac("sha256", hashKey).update(ordered).digest("base64");
}
function verifyHmac(secret, payload, signature) {
  if (!secret || !signature)
    return false;
  const expected = crypto2.createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature.toLowerCase());
  return a.length === b.length && crypto2.timingSafeEqual(a, b);
}
async function listPaymentProviders() {
  const settings = await getSettings();
  const bank = settings.bank || {};
  const bankReady = Boolean(bank.enabled && bank.bank_name && bank.account_number && bank.iban);
  const cod = settings.cod || {};
  const mode = (configured, sandboxKey) => configured ? env(sandboxKey) === "true" ? "sandbox" : "live" : "not_configured";
  return [
    {
      id: "cod",
      label: "Cash on delivery",
      description: "Pay the courier in cash when your parcel arrives.",
      enabled: cod.enabled !== false,
      mode: "always",
      requirements: cod.enabled === false ? ["Cash on delivery is disabled in store settings."] : [],
      instructions: `Available on orders up to Rs. ${Number(cod.maxOrder || 150000).toLocaleString("en-PK")}.`
    },
    {
      id: "bank_transfer",
      label: "Bank transfer",
      description: "Transfer to our business account and submit the reference for verification.",
      enabled: bankReady,
      mode: bankReady ? "always" : "not_configured",
      requirements: bankReady ? [] : ["Add bank name, account number and IBAN in Admin → Settings → Payments."],
      instructions: bankReady ? `${bank.bank_name} · ${bank.account_title} · ${bank.account_number} · IBAN ${bank.iban}` : undefined
    },
    {
      id: "jazzcash",
      label: "JazzCash",
      description: "Pay with a JazzCash mobile wallet.",
      enabled: jazzcashConfigured(),
      mode: mode(jazzcashConfigured(), "JAZZCASH_SANDBOX"),
      requirements: jazzcashConfigured() ? [] : ["JAZZCASH_MERCHANT_ID", "JAZZCASH_PASSWORD", "JAZZCASH_INTEGRITY_SALT", "JAZZCASH_RETURN_URL"],
      actionUrl: env("JAZZCASH_SANDBOX") === "true" ? JAZZCASH_SANDBOX : JAZZCASH_LIVE,
      instructions: jazzcashConfigured() ? undefined : "Merchant credentials are not configured. This method stays disabled until they are."
    },
    {
      id: "easypaisa",
      label: "Easypaisa",
      description: "Pay with an Easypaisa mobile wallet.",
      enabled: easypaisaConfigured(),
      mode: mode(easypaisaConfigured(), "EASYPAISA_SANDBOX"),
      requirements: easypaisaConfigured() ? [] : ["EASYPAISA_STORE_ID", "EASYPAISA_HASH_KEY", "EASYPAISA_RETURN_URL"],
      instructions: easypaisaConfigured() ? undefined : "Merchant credentials are not configured. This method stays disabled until they are."
    },
    {
      id: "card",
      label: "Debit / credit card",
      description: "Visa and Mastercard through a Pakistani payment gateway.",
      enabled: cardConfigured(),
      mode: mode(cardConfigured(), "CARD_SANDBOX"),
      requirements: cardConfigured() ? [] : ["CARD_GATEWAY", "CARD_API_KEY", "CARD_API_SECRET", "CARD_RETURN_URL"],
      actionUrl: env("CARD_CHECKOUT_URL") || undefined,
      instructions: cardConfigured() ? undefined : "A card gateway merchant account is required. Cards stay disabled until configured."
    }
  ];
}
async function isPaymentMethodAvailable(id) {
  const providers = await listPaymentProviders();
  return Boolean(providers.find((p) => p.id === id)?.enabled);
}
async function initiatePayment(input) {
  if (input.provider === "cod") {
    return { kind: "confirmation", message: "Cash will be collected by the courier on delivery." };
  }
  if (input.provider === "bank_transfer") {
    const settings = await getSettings();
    const bank = settings.bank || {};
    if (!await isPaymentMethodAvailable("bank_transfer"))
      throw new IntegrationNotConfigured("Bank transfer is not configured.");
    return {
      kind: "instructions",
      message: `Transfer Rs. ${input.amount.toLocaleString("en-PK")} to ${bank.bank_name}, ${bank.account_title}, ${bank.account_number} (IBAN ${bank.iban}). Reference: ${input.reference}. Then submit the bank reference from your order page for verification.`
    };
  }
  if (input.provider === "jazzcash") {
    if (!jazzcashConfigured())
      throw new IntegrationNotConfigured("JazzCash merchant credentials are not configured.");
    const now = new Date;
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}${String(now.getSeconds()).padStart(2, "0")}`;
    const fields = {
      pp_Version: "1.1",
      pp_TxnType: "MWALLET",
      pp_Language: "EN",
      pp_MerchantID: env("JAZZCASH_MERCHANT_ID"),
      pp_SubMerchantID: "",
      pp_Password: env("JAZZCASH_PASSWORD"),
      pp_BankID: "TBANK",
      pp_ProductID: "RETL",
      pp_TxnRefNo: `T${stamp}${input.reference.replace(/[^A-Z0-9]/gi, "").slice(-6)}`.slice(0, 20),
      pp_Amount: String(input.amount * 100),
      pp_TxnCurrency: "PKR",
      pp_TxnDateTime: stamp,
      pp_BillReference: input.reference.slice(0, 20),
      pp_Description: input.description.slice(0, 100),
      pp_TxnExpiryDateTime: stamp,
      pp_ReturnURL: input.returnUrl,
      pp_SecureHash: ""
    };
    fields.pp_SecureHash = jazzcashSecureHash(fields, env("JAZZCASH_INTEGRITY_SALT"));
    return {
      kind: "redirect",
      actionUrl: env("JAZZCASH_SANDBOX") === "true" ? JAZZCASH_SANDBOX : JAZZCASH_LIVE,
      fields,
      message: "You are being redirected to JazzCash."
    };
  }
  if (input.provider === "easypaisa") {
    if (!easypaisaConfigured())
      throw new IntegrationNotConfigured("Easypaisa merchant credentials are not configured.");
    const fields = {
      storeId: env("EASYPAISA_STORE_ID"),
      orderId: input.reference,
      transactionAmount: String(input.amount),
      transactionType: "MA",
      mobileAccountNo: input.phone || "",
      emailAddress: input.email,
      postBackURL: input.returnUrl
    };
    fields.hash = easypaisaHash(fields, env("EASYPAISA_HASH_KEY"));
    return {
      kind: "redirect",
      actionUrl: env("EASYPAISA_CHECKOUT_URL") || "",
      fields,
      message: "You are being redirected to Easypaisa."
    };
  }
  if (input.provider === "card") {
    if (!cardConfigured())
      throw new IntegrationNotConfigured("A card gateway merchant account is not configured.");
    const fields = {
      amount: String(input.amount),
      currency: "PKR",
      reference: input.reference,
      description: input.description,
      return_url: input.returnUrl
    };
    fields.signature = crypto2.createHmac("sha256", env("CARD_API_SECRET")).update(Object.keys(fields).sort().map((k) => fields[k]).join("&")).digest("hex");
    return {
      kind: "redirect",
      actionUrl: env("CARD_CHECKOUT_URL") || "",
      fields,
      message: "You are being redirected to the secure card gateway."
    };
  }
  throw new IntegrationNotConfigured("Unknown payment method.");
}
function verifyPaymentCallback(provider, body) {
  if (provider === "jazzcash") {
    if (!jazzcashConfigured())
      return null;
    const fields = {};
    for (const [key, value] of Object.entries(body))
      if (key.startsWith("pp_") && key !== "pp_SecureHash")
        fields[key] = String(value ?? "");
    const expected = jazzcashSecureHash(fields, env("JAZZCASH_INTEGRITY_SALT"));
    if (expected !== String(body.pp_SecureHash || "").toUpperCase())
      return null;
    const code = String(body.pp_ResponseCode || "");
    const status = code === "000" ? "paid" : code === "999" ? "pending" : "failed";
    return { reference: String(body.pp_BillReference || ""), status, amount: Number(body.pp_Amount || 0) / 100 };
  }
  if (provider === "easypaisa") {
    if (!easypaisaConfigured())
      return null;
    const signature = String(body.hash || "");
    const fields = {};
    for (const [key, value] of Object.entries(body))
      if (key !== "hash")
        fields[key] = String(value ?? "");
    if (easypaisaHash(fields, env("EASYPAISA_HASH_KEY")) !== signature)
      return null;
    const code = String(body.responseCode || "");
    return {
      reference: String(body.orderId || ""),
      status: code === "0000" || code === "000" ? "paid" : "failed",
      amount: Number(body.transactionAmount || 0)
    };
  }
  if (provider === "card") {
    if (!cardConfigured())
      return null;
    const secret = env("CARD_WEBHOOK_SECRET");
    const raw = JSON.stringify(body);
    if (!verifyHmac(secret, raw, String(body.signature || "")))
      return null;
    const state = String(body.status || "").toLowerCase();
    return {
      reference: String(body.reference || ""),
      status: state === "paid" || state === "captured" ? "paid" : state === "pending" ? "pending" : "failed",
      amount: Number(body.amount || 0)
    };
  }
  return null;
}
function paymentProvidersPublic(statuses) {
  return statuses.map(({ id, label, description, enabled, mode, requirements, instructions }) => ({
    id,
    label,
    description,
    enabled,
    mode,
    requirements,
    instructions
  }));
}

// server/integrations/couriers.ts
var COURIERS = [
  {
    id: "leopards",
    label: "Leopards Courier",
    trackingUrl: (n) => `https://www.leopardscourier.com/tracking?trackingNumber=${encodeURIComponent(n)}`,
    envPrefix: "COURIER_LEOPARDS",
    portal: "https://www.leopardscourier.com",
    notes: "API booking uses the merchant API key issued by Leopards."
  },
  {
    id: "tcs",
    label: "TCS",
    trackingUrl: (n) => `https://www.tcs.com.pk/tracking?consignment=${encodeURIComponent(n)}`,
    envPrefix: "COURIER_TCS",
    portal: "https://www.tcs.com.pk",
    notes: "Requires a TCS corporate account and API access."
  },
  {
    id: "postex",
    label: "PostEx",
    trackingUrl: (n) => `https://postex.pk/tracking?tracking_number=${encodeURIComponent(n)}`,
    envPrefix: "COURIER_POSTEX",
    portal: "https://postex.pk",
    notes: "PostEx provides a merchant API and COD settlement reports."
  },
  {
    id: "mp",
    label: "M&P",
    trackingUrl: (n) => `https://www.mulphilog.com/tracking?cn=${encodeURIComponent(n)}`,
    envPrefix: "COURIER_MP",
    portal: "https://www.mulphilog.com",
    notes: "M&P (Mulphi) requires a business account for API tracking."
  },
  {
    id: "trax",
    label: "Trax",
    trackingUrl: (n) => `https://trax.pk/tracking/${encodeURIComponent(n)}`,
    envPrefix: "COURIER_TRAX",
    portal: "https://trax.pk",
    notes: "Trax offers merchant integration on request."
  },
  {
    id: "blueex",
    label: "BlueEX",
    trackingUrl: (n) => `https://blueex.net/tracking?tracking_number=${encodeURIComponent(n)}`,
    envPrefix: "COURIER_BLUEEX",
    portal: "https://blueex.net",
    notes: "BlueEX provides a booking API for registered merchants."
  },
  {
    id: "manual",
    label: "Manual / other courier",
    trackingUrl: (n) => n ? `https://www.google.com/search?q=${encodeURIComponent(n + " tracking")}` : "",
    envPrefix: "COURIER_MANUAL",
    portal: "",
    notes: "Book on the courier portal, then paste the consignment number here. Events are labelled as admin-entered."
  }
];

class CourierNotConfigured extends Error {
  constructor(message) {
    super(message);
    this.name = "CourierNotConfigured";
  }
}
var env2 = (key) => (process.env[key] || "").trim();
function courierDefinition(id) {
  return COURIERS.find((c) => c.id === id);
}
function courierConfigured(id) {
  const courier = courierDefinition(id);
  if (!courier || courier.id === "manual")
    return true;
  return Boolean(env2(`${courier.envPrefix}_API_KEY`) && env2(`${courier.envPrefix}_API_URL`));
}
function listCouriers() {
  return COURIERS.map((c) => ({
    id: c.id,
    label: c.label,
    configured: courierConfigured(c.id),
    booking: c.id === "manual" ? "manual" : courierConfigured(c.id) ? "api" : "unavailable",
    portal: c.portal,
    notes: c.notes,
    requirements: c.id === "manual" ? [] : courierConfigured(c.id) ? [] : [`${c.envPrefix}_API_KEY`, `${c.envPrefix}_API_URL`, `${c.envPrefix}_WEBHOOK_SECRET`]
  }));
}
async function bookShipment(input) {
  const courier = courierDefinition(input.courier);
  if (!courier)
    throw new CourierNotConfigured("Unknown courier.");
  if (!courierConfigured(courier.id)) {
    throw new CourierNotConfigured(`${courier.label} API credentials are not configured. Book manually and paste the consignment number.`);
  }
  if (courier.id === "manual")
    throw new CourierNotConfigured("Manual courier bookings need a consignment number.");
  const response = await fetch(env2(`${courier.envPrefix}_API_URL`), {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${env2(`${courier.envPrefix}_API_KEY`)}`
    },
    body: JSON.stringify({
      reference: input.orderReference,
      consignee_name: input.consignee.name,
      consignee_phone: input.consignee.phone,
      consignee_address: input.consignee.address,
      consignee_city: input.consignee.city,
      pieces: input.pieces,
      weight_grams: input.weightGrams,
      cod_amount: input.codAmount,
      description: input.description
    })
  });
  if (!response.ok)
    throw new Error(`${courier.label} rejected the booking (${response.status}).`);
  const data = await response.json().catch(() => ({}));
  const trackingNumber = String(data.tracking_number || data.trackingNumber || data.cn || "");
  if (!trackingNumber)
    throw new Error(`${courier.label} did not return a consignment number.`);
  return { trackingNumber, trackingUrl: courier.trackingUrl(trackingNumber) };
}
function verifyCourierWebhook(id, rawBody, signature) {
  const courier = courierDefinition(id);
  if (!courier)
    return false;
  const secret = env2(`${courier.envPrefix}_WEBHOOK_SECRET`);
  return Boolean(secret) && verifyHmac(secret, rawBody, signature);
}

// server/routes/admin.ts
init_models();

// server/rbac.ts
var ROLES = {
  super_admin: {
    label: "Super Admin",
    permissions: ["catalog", "orders", "payments", "shipping", "customers", "marketing", "content", "settings", "admins", "reports"]
  },
  admin: {
    label: "Store Admin",
    permissions: ["catalog", "orders", "payments", "shipping", "customers", "marketing", "content", "settings", "reports"]
  },
  product_manager: { label: "Product Manager", permissions: ["catalog", "reports"] },
  order_manager: { label: "Order Manager", permissions: ["orders", "customers", "reports"] },
  finance_manager: { label: "Finance Manager", permissions: ["orders", "payments", "reports"] },
  shipping_manager: { label: "Shipping Manager", permissions: ["orders", "shipping", "reports"] },
  marketing_manager: { label: "Marketing Manager", permissions: ["marketing", "content", "customers"] },
  support_manager: { label: "Support Manager", permissions: ["orders", "customers"] }
};
function permissionsFor(role) {
  return ROLES[role]?.permissions ?? ROLES.admin.permissions;
}
function can(admin, permission) {
  if (!admin)
    return false;
  if (admin.role === "super_admin" || admin.role === "admin")
    return true;
  return permissionsFor(admin.role).includes(permission);
}
function requirePermission(permission) {
  return (req, res, next) => {
    const admin = req.admin;
    if (!admin)
      return res.status(401).json({ error: "Unauthorized" });
    if (!can(admin, permission))
      return res.status(403).json({ error: `Your role cannot manage ${permission}.` });
    next();
  };
}

// server/routes/admin.ts
var router2 = Router2();
router2.use(async (req, res, next) => {
  const admin = await currentAdmin(req);
  if (!admin)
    return res.status(401).json({ error: "Unauthorized" });
  if (admin.active === false)
    return res.status(403).json({ error: "This administrator account is disabled." });
  req.admin = admin;
  next();
});
var log = (req, action, target = null, metadata = null, outcome = "success") => Activity.create({ actor: req.admin.email, action, target, metadata, outcome }).catch(() => null);
var actor = (req) => req.admin.email;
var oid = (value) => mongoose3.isValidObjectId(value) ? value : null;
router2.get("/dashboard", async (_req, res) => {
  const since = new Date(Date.now() - 13 * 86400000);
  since.setHours(0, 0, 0, 0);
  const prevSince = new Date(since.getTime() - 14 * 86400000);
  const notDead = { status: { $nin: ["cancelled", "returned"] } };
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
    openReturns
  ] = await Promise.all([
    Order.aggregate([{ $match: notDead }, { $group: { _id: null, total: { $sum: "$total" }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { payment_status: "paid", ...notDead } }, { $group: { _id: null, total: { $sum: "$total" } } }]),
    Order.aggregate([{ $group: { _id: null, total: { $sum: "$refunded_amount" } } }]),
    Order.countDocuments(),
    Order.countDocuments({ payment_status: "paid" }),
    Order.countDocuments({ payment_status: { $in: ["pending", "processing", "unpaid", "authorized"] }, payment_method: { $ne: "cod" } }),
    Order.countDocuments({ payment_method: "cod", ...notDead }),
    User.countDocuments(),
    User.countDocuments({ created_at: { $gte: since } }),
    User.countDocuments({ created_at: { $gte: prevSince, $lt: since } }),
    Product.countDocuments({ archived: { $ne: true } }),
    Product.countDocuments({ published: true, archived: { $ne: true } }),
    Product.aggregate([
      { $match: { published: true, archived: { $ne: true }, $expr: { $lte: ["$stock", { $ifNull: ["$low_stock_threshold", 5] }] }, stock: { $gt: 0 } } },
      { $count: "count" }
    ]),
    Product.countDocuments({ stock: 0, archived: { $ne: true } }),
    Order.countDocuments({ status: { $in: ["confirmed", "processing", "packed"] } }),
    Order.countDocuments({ "shipment.status": { $in: ["booked", "picked_up", "dispatched", "in_transit", "at_facility", "out_for_delivery"] } }),
    Order.countDocuments({ status: "delivered" }),
    ReturnRequest.countDocuments({ status: "requested" }),
    Notification.countDocuments({ audience: "admin", read: false }),
    Order.find().sort({ created_at: -1 }).limit(8).lean(),
    OrderItem.aggregate([{ $group: { _id: "$slug", name: { $first: "$name" }, sold: { $sum: "$quantity" }, revenue: { $sum: { $multiply: ["$price", "$quantity"] } } } }, { $sort: { sold: -1 } }, { $limit: 5 }]),
    Order.aggregate([
      { $match: { created_at: { $gte: since } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$created_at" } }, orders: { $sum: 1 }, sales: { $sum: "$total" } } },
      { $sort: { _id: 1 } }
    ]),
    Order.aggregate([{ $match: notDead }, { $group: { _id: "$payment_method", orders: { $sum: 1 }, total: { $sum: "$total" } } }]),
    User.find().sort({ created_at: -1 }).limit(5).lean(),
    Product.find({ $expr: { $lte: ["$stock", { $ifNull: ["$low_stock_threshold", 5] }] } }).select("slug name stock sku low_stock_threshold").sort({ stock: 1 }).limit(6).lean(),
    Order.find({ payment_status: { $in: ["pending", "processing", "unpaid", "authorized"] }, payment_method: { $ne: "cod" } }).sort({ created_at: -1 }).limit(6).lean(),
    ReturnRequest.find({ status: "requested" }).sort({ created_at: -1 }).limit(5).lean()
  ]);
  const gross = grossAgg[0]?.total || 0;
  const paid = paidAgg[0]?.total || 0;
  const refunds = refundAgg[0]?.total || 0;
  const days = [];
  const byDay = new Map(dailyAgg.map((d) => [d._id, d]));
  for (let i = 13;i >= 0; i -= 1) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    const row = byDay.get(key);
    days.push({ date: key, orders: row?.orders || 0, sales: row?.sales || 0 });
  }
  res.json({
    currency: "PKR",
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
      unreadNotifications
    },
    revenue: { gross, paid, refunds, net: Math.max(0, paid - refunds) },
    daily: days,
    paymentMethods: paymentMethodsAgg.map((p) => ({ method: p._id || "unknown", orders: p.orders, total: p.total })),
    recentOrders: recentOrders.map(serializeOrder),
    topProducts: topAgg.map((t) => ({ name: t.name, slug: t._id, sold: t.sold, revenue: t.revenue })),
    recentCustomers: recentCustomers.map(serializeCustomer),
    lowStockRows: lowStockRows.map((p) => ({ id: String(p._id), name: p.name, slug: p.slug, sku: p.sku, stock: p.stock, threshold: p.low_stock_threshold ?? 5 })),
    pendingPaymentRows: pendingPaymentRows.map(serializeOrder),
    openReturns,
    awaitingPriceApproval: await Product.countDocuments({ price_approved: false, archived: { $ne: true } })
  });
});
var productPayload = (body) => {
  const payload = {};
  const strings = ["name", "slug", "category", "image", "badge", "short", "description", "materials", "sku", "seo_title", "seo_description"];
  for (const key of strings)
    if (typeof body[key] === "string")
      payload[key] = body[key].trim() || null;
  if (typeof body.collection === "string")
    payload.collection_name = body.collection.trim() || null;
  if (typeof body.name === "string")
    payload.name = body.name.trim();
  if (typeof body.price === "number" && Number.isFinite(body.price))
    payload.price = rupees(Math.max(0, body.price));
  if (typeof body.costPrice === "number" && Number.isFinite(body.costPrice))
    payload.cost_price = rupees(body.costPrice);
  if (body.compareAt === null || body.compareAt === "" || typeof body.compareAt === "number") {
    payload.compare_at = body.compareAt === null || body.compareAt === "" || !Number.isFinite(Number(body.compareAt)) ? null : rupees(body.compareAt);
  }
  if (typeof body.stock === "number" && Number.isFinite(body.stock))
    payload.stock = Math.max(0, Math.floor(body.stock));
  if (typeof body.lowStockThreshold === "number")
    payload.low_stock_threshold = Math.max(0, Math.floor(body.lowStockThreshold));
  if (typeof body.weightGrams === "number")
    payload.weight_grams = Math.max(1, Math.floor(body.weightGrams));
  for (const flag of ["featured", "new_arrival", "best_seller", "published", "archived", "price_approved"]) {
    if (typeof body[flag] === "boolean")
      payload[flag] = body[flag];
  }
  if (Array.isArray(body.details))
    payload.details = body.details.map((d) => String(d)).filter(Boolean);
  if (Array.isArray(body.gallery))
    payload.gallery = body.gallery.map((g) => String(g)).filter(Boolean);
  if (Array.isArray(body.tags))
    payload.tags = body.tags.map((t) => String(t)).filter(Boolean);
  if (body.options && typeof body.options === "object")
    payload.options = body.options;
  if (!payload.slug && payload.name)
    payload.slug = payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  payload.updated_at = new Date;
  return payload;
};
router2.get("/products", requirePermission("catalog"), async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const filter = {};
  if (q)
    filter.$or = [{ name: new RegExp(q, "i") }, { slug: new RegExp(q, "i") }, { sku: new RegExp(q, "i") }];
  if (req.query.category)
    filter.category = req.query.category;
  if (req.query.status === "published")
    filter.published = true;
  if (req.query.status === "draft")
    filter.published = false;
  if (req.query.status === "low")
    filter.$expr = { $lte: ["$stock", { $ifNull: ["$low_stock_threshold", 5] }] };
  const rows = await Product.find(filter).sort({ created_at: -1 }).lean();
  res.json({ products: rows.map(serializeProduct) });
});
router2.post("/products", requirePermission("catalog"), async (req, res) => {
  const payload = productPayload(req.body || {});
  if (!payload.name || typeof payload.price !== "number" || !payload.category) {
    return res.status(400).json({ error: "Name, a PKR price and a category are required." });
  }
  if (await Product.exists({ slug: payload.slug }))
    return res.status(409).json({ error: "That slug is already in use." });
  const product = await Product.create(payload);
  await log(req, "product_create", payload.slug, { price: payload.price });
  res.json({ ok: true, product: serializeProduct(product) });
});
router2.post("/products/approve-prices", requirePermission("catalog"), async (req, res) => {
  const result = await Product.updateMany({ price_approved: false }, { $set: { price_approved: true, updated_at: new Date } });
  await log(req, "product_prices_approved", null, { count: result.modifiedCount });
  res.json({ ok: true, approved: result.modifiedCount });
});
router2.put("/products/:id", requirePermission("catalog"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const payload = productPayload(req.body || {});
  if (payload.slug) {
    const clash = await Product.findOne({ slug: payload.slug, _id: { $ne: String(req.params.id) } }).lean();
    if (clash)
      return res.status(409).json({ error: "That slug is already in use." });
  }
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: payload }, { new: true, runValidators: true });
  if (!product)
    return res.status(404).json({ error: "Not found" });
  await log(req, "product_update", product.slug, { price: product.price, stock: product.stock });
  res.json({ ok: true, product: serializeProduct(product) });
});
router2.delete("/products/:id", requirePermission("catalog"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: { archived: true, published: false, updated_at: new Date } });
  if (!product)
    return res.status(404).json({ error: "Not found" });
  await log(req, "product_archive", product.slug);
  res.json({ ok: true, archived: true });
});
router2.get("/categories", async (_req, res) => {
  const rows = await Category.find().sort({ sort_order: 1 }).lean();
  res.json({ categories: rows.map((c) => ({ ...c, id: String(c._id) })) });
});
router2.post("/categories", requirePermission("catalog"), async (req, res) => {
  const body = req.body || {};
  if (typeof body.key !== "string" || typeof body.label !== "string")
    return res.status(400).json({ error: "Key and label are required." });
  if (await Category.exists({ key: body.key }))
    return res.status(409).json({ error: "That key already exists." });
  const category = await Category.create({
    key: body.key,
    label: body.label,
    image: body.image ?? null,
    blurb: body.blurb ?? null,
    sort_order: Number(body.sort_order) || 0,
    visible: body.visible !== false
  });
  await log(req, "category_create", body.key);
  res.json({ ok: true, category: { ...category.toObject(), id: String(category._id) } });
});
router2.put("/categories/:id", requirePermission("catalog"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const body = req.body || {};
  const update = {};
  for (const key of ["key", "label", "image", "blurb"])
    if (typeof body[key] === "string")
      update[key] = body[key];
  if (body.sort_order !== undefined)
    update.sort_order = Number(body.sort_order) || 0;
  if (typeof body.visible === "boolean")
    update.visible = body.visible;
  const category = await Category.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true });
  if (!category)
    return res.status(404).json({ error: "Not found" });
  await log(req, "category_update", category.key);
  res.json({ ok: true });
});
router2.delete("/categories/:id", requirePermission("catalog"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const category = await Category.findByIdAndDelete(String(req.params.id));
  if (category)
    await log(req, "category_delete", category.key);
  res.json({ ok: true });
});
router2.get("/orders", requirePermission("orders"), async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const filter = {};
  if (q) {
    const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    filter.$or = [{ reference: rx }, { email: rx }, { name: rx }, { phone: rx }, { city: rx }, { "shipment.tracking_number": rx }];
  }
  if (typeof req.query.status === "string" && req.query.status)
    filter.status = req.query.status;
  if (typeof req.query.payment === "string" && req.query.payment)
    filter.payment_status = req.query.payment;
  if (typeof req.query.method === "string" && req.query.method)
    filter.payment_method = req.query.method;
  if (typeof req.query.courier === "string" && req.query.courier)
    filter["shipment.courier"] = req.query.courier;
  if (typeof req.query.from === "string" || typeof req.query.to === "string") {
    filter.created_at = {};
    if (req.query.from)
      filter.created_at.$gte = new Date(String(req.query.from));
    if (req.query.to)
      filter.created_at.$lte = new Date(String(req.query.to) + "T23:59:59.999Z");
  }
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
  const [total, rows] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter).sort({ created_at: -1 }).skip((page - 1) * limit).limit(limit).lean()
  ]);
  res.json({ orders: rows.map(serializeOrder), total, page, limit });
});
router2.get("/orders/:id", requirePermission("orders"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id)).lean();
  if (!order)
    return res.status(404).json({ error: "Not found" });
  const [items, events, payments, returns, customer] = await Promise.all([
    OrderItem.find({ order_id: String(order._id) }).lean(),
    TrackingEvent.find({ order_id: String(order._id) }).sort({ occurred_at: 1 }).lean(),
    PaymentEvent.find({ order_id: String(order._id) }).sort({ created_at: -1 }).lean().catch(() => []),
    ReturnRequest.find({ order_id: String(order._id) }).lean(),
    order.user_id ? User.findById(order.user_id).select("-password_hash").lean() : null
  ]);
  res.json({
    order: serializeOrder(order),
    items: items.map(serializeItem),
    events: events.map(serializeTrackingEvent),
    payments: payments.map((p) => ({ ...p, id: String(p._id) })),
    returns: returns.map((r) => ({ ...r, id: String(r._id) })),
    customer: customer ? serializeCustomer(customer) : null
  });
});
var STATUS_NOTE = {
  confirmed: "Your order has been confirmed.",
  processing: "Your order is being prepared.",
  packed: "Your order has been packed.",
  shipped: "Your order has been handed to the courier.",
  delivered: "Your order has been delivered.",
  cancelled: "Your order has been cancelled.",
  returned: "Your order has been recorded as returned."
};
router2.patch("/orders/:id", requirePermission("orders"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const body = req.body || {};
  const order = await Order.findById(String(req.params.id));
  if (!order)
    return res.status(404).json({ error: "Not found" });
  const update = { updated_at: new Date };
  const statuses = ["pending", "confirmed", "processing", "packed", "shipped", "delivered", "cancelled", "returned"];
  if (typeof body.status === "string" && statuses.includes(body.status) && body.status !== order.status) {
    update.status = body.status;
    update.status_history = [...(order.status_history || []).map((h) => h.toObject?.() ?? h), { status: body.status, note: body.note || null, by: actor(req), at: new Date }];
    await notifyCustomer(order.user_id, `Order ${order.reference} · ${body.status}`, STATUS_NOTE[body.status] || `Status updated to ${body.status}.`, `/account/orders/${order._id}`, String(order._id));
  }
  if (typeof body.notes === "string")
    update.notes = body.notes.slice(0, 2000);
  if (typeof body.payment_ref === "string")
    update.payment_ref = body.payment_ref.slice(0, 120);
  const updated = await Order.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true });
  await log(req, "order_update", `${updated.reference}:${updated.status}`, { changes: Object.keys(update) });
  res.json({ ok: true, order: serializeOrder(updated) });
});
router2.post("/orders/:id/payment/verify", requirePermission("payments"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id));
  if (!order)
    return res.status(404).json({ error: "Not found" });
  const reference = typeof req.body?.reference === "string" ? req.body.reference.trim().slice(0, 120) : "";
  if (!reference)
    return res.status(400).json({ error: "A verified transaction reference is required." });
  if (order.payment_status === "paid")
    return res.status(409).json({ error: "This order is already marked paid." });
  order.payment_status = "paid";
  order.payment_ref = reference;
  order.payment_verified_at = new Date;
  order.payment_verified_by = actor(req);
  order.status_history.push({ status: "payment_verified", note: reference, by: actor(req), at: new Date });
  if (order.status === "pending")
    order.status = "confirmed";
  await order.save();
  await PaymentEvent.updateOne({ dedupe_key: `manual:${order.reference}:${reference}` }, {
    $setOnInsert: {
      order_id: String(order._id),
      provider: order.payment_method,
      reference: order.reference,
      status: "paid",
      amount: order.total,
      gateway_reference: reference,
      verified: true,
      source: "admin",
      dedupe_key: `manual:${order.reference}:${reference}`
    }
  }, { upsert: true });
  await notifyCustomer(order.user_id, `Payment received · ${order.reference}`, "Your payment has been verified.", `/account/orders/${order._id}`, String(order._id));
  await log(req, "payment_verify", order.reference, { reference, amount: order.total });
  res.json({ ok: true, order: serializeOrder(order) });
});
router2.post("/orders/:id/refund", requirePermission("payments"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id));
  if (!order)
    return res.status(404).json({ error: "Not found" });
  if (order.payment_status !== "paid" && order.payment_status !== "partially_refunded") {
    return res.status(400).json({ error: "Only a paid order can be refunded." });
  }
  const amount = rupees(req.body?.amount);
  const already = Number(order.refunded_amount || 0);
  if (amount <= 0 || already + amount > order.total)
    return res.status(400).json({ error: "Refund amount is invalid." });
  order.refunded_amount = already + amount;
  order.payment_status = order.refunded_amount >= order.total ? "refunded" : "partially_refunded";
  order.status_history.push({ status: "refunded", note: `${amount}`, by: actor(req), at: new Date });
  await order.save();
  await PaymentEvent.create({
    order_id: String(order._id),
    provider: order.payment_method,
    reference: order.reference,
    status: "refunded",
    amount,
    gateway_reference: typeof req.body?.reference === "string" ? req.body.reference.slice(0, 120) : null,
    verified: true,
    source: "admin",
    dedupe_key: `refund:${order.reference}:${Date.now()}`
  });
  await notifyCustomer(order.user_id, `Refund recorded · ${order.reference}`, `A refund of Rs. ${amount.toLocaleString("en-PK")} has been recorded.`, `/account/orders/${order._id}`, String(order._id));
  await log(req, "refund_record", order.reference, { amount });
  res.json({ ok: true, order: serializeOrder(order) });
});
router2.post("/orders/:id/shipment", requirePermission("shipping"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id));
  if (!order)
    return res.status(404).json({ error: "Not found" });
  const body = req.body || {};
  const courier = courierDefinition(String(body.courier || ""));
  if (!courier)
    return res.status(400).json({ error: "Select a courier." });
  const trackingNumber = typeof body.trackingNumber === "string" ? body.trackingNumber.trim().slice(0, 80) : "";
  if (!trackingNumber)
    return res.status(400).json({ error: "Enter the consignment number issued by the courier." });
  const eta = body.eta ? new Date(body.eta) : null;
  if (eta && Number.isNaN(eta.getTime()))
    return res.status(400).json({ error: "Invalid delivery estimate." });
  order.shipment = {
    courier: courier.id,
    courier_label: courier.label,
    tracking_number: trackingNumber,
    tracking_url: courier.trackingUrl(trackingNumber),
    status: "booked",
    eta,
    eta_source: eta ? body.etaSource || "Configured delivery window" : null,
    booked_at: new Date,
    label_url: typeof body.labelUrl === "string" ? body.labelUrl.slice(0, 500) : null,
    cod_amount: order.payment_method === "cod" ? order.total : 0,
    cod_settled: false,
    cod_settled_at: null,
    notes: typeof body.notes === "string" ? body.notes.slice(0, 500) : null
  };
  order.status = order.status === "delivered" ? order.status : "shipped";
  order.status_history.push({ status: "shipped", note: `${courier.label} · ${trackingNumber}`, by: actor(req), at: new Date });
  await order.save();
  await TrackingEvent.updateOne({ dedupe_key: `booked:${order.reference}:${trackingNumber}` }, { $setOnInsert: { order_id: String(order._id), tracking_number: trackingNumber, status: "booked", message: `Shipment booked with ${courier.label}`, occurred_at: new Date, source: "admin", dedupe_key: `booked:${order.reference}:${trackingNumber}` } }, { upsert: true }).catch(() => null);
  await notifyCustomer(order.user_id, `Shipment booked · ${order.reference}`, `${courier.label} · ${trackingNumber}`, `/account/tracking/${order._id}`, String(order._id));
  await log(req, "shipment_create", `${order.reference}:${courier.id}:${trackingNumber}`);
  res.json({ ok: true, order: serializeOrder(order) });
});
router2.post("/orders/:id/shipment/book", requirePermission("shipping"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id)).lean();
  if (!order)
    return res.status(404).json({ error: "Not found" });
  try {
    const result = await bookShipment({
      courier: String(req.body?.courier || ""),
      orderReference: order.reference,
      consignee: { name: order.name, phone: order.phone || "", address: order.address, city: order.city || "" },
      pieces: 1,
      weightGrams: Number(req.body?.weightGrams) || 500,
      codAmount: order.payment_method === "cod" ? order.total : 0,
      description: `TRIMORA ${order.reference}`
    });
    res.json({ ok: true, ...result });
  } catch (error) {
    res.status(409).json({ error: error?.message || "Courier booking is unavailable.", code: error?.name });
  }
});
router2.post("/orders/:id/tracking", requirePermission("shipping"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id));
  if (!order || !order.shipment)
    return res.status(400).json({ error: "Create the shipment before adding tracking events." });
  const body = req.body || {};
  const status = String(body.status || "").trim();
  if (!status)
    return res.status(400).json({ error: "Select an event status." });
  const occurred = body.occurredAt ? new Date(body.occurredAt) : new Date;
  const event = await TrackingEvent.updateOne({ dedupe_key: `admin:${order.reference}:${status}:${occurred.toISOString()}` }, {
    $setOnInsert: {
      order_id: String(order._id),
      tracking_number: order.shipment.tracking_number,
      status,
      message: typeof body.message === "string" ? body.message.slice(0, 300) : null,
      location: typeof body.location === "string" ? body.location.slice(0, 120) : null,
      occurred_at: occurred,
      source: "admin",
      dedupe_key: `admin:${order.reference}:${status}:${occurred.toISOString()}`
    }
  }, { upsert: true });
  order.shipment.status = status;
  if (status === "delivered") {
    order.status = "delivered";
    order.status_history.push({ status: "delivered", note: "Courier confirmed delivery.", by: actor(req), at: occurred });
  } else if (["picked_up", "dispatched", "in_transit", "out_for_delivery"].includes(status)) {
    order.status = "shipped";
  }
  await order.save();
  await notifyCustomer(order.user_id, `Parcel update · ${order.reference}`, `${status.replace(/_/g, " ")}${body.location ? " · " + body.location : ""}`, `/account/tracking/${order._id}`, String(order._id));
  await log(req, "tracking_event", `${order.reference}:${status}`);
  res.json({ ok: true, order: serializeOrder(order), created: event.upsertedCount > 0 });
});
router2.post("/orders/:id/cod-settle", requirePermission("payments"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const order = await Order.findById(String(req.params.id));
  if (!order || !order.shipment)
    return res.status(400).json({ error: "No shipment on this order." });
  if (order.payment_method !== "cod")
    return res.status(400).json({ error: "This is not a cash-on-delivery order." });
  const settled = req.body?.settled !== false;
  order.shipment.cod_settled = settled;
  order.shipment.cod_settled_at = settled ? new Date : null;
  if (settled) {
    order.payment_status = "paid";
    order.payment_verified_at = new Date;
    order.payment_verified_by = actor(req);
    order.payment_ref = order.shipment.tracking_number ? `COD-${order.shipment.tracking_number}` : `COD-${order.reference}`;
  }
  await order.save();
  await log(req, "cod_settlement", order.reference, { settled });
  res.json({ ok: true, order: serializeOrder(order) });
});
router2.get("/shipments", requirePermission("shipping"), async (req, res) => {
  const filter = { shipment: { $ne: null } };
  if (typeof req.query.status === "string" && req.query.status)
    filter["shipment.status"] = req.query.status;
  const rows = await Order.find(filter).sort({ "shipment.booked_at": -1 }).limit(200).lean();
  const counts = await Order.aggregate([
    { $match: { shipment: { $ne: null } } },
    { $group: { _id: "$shipment.status", count: { $sum: 1 }, cod: { $sum: "$shipment.cod_amount" } } }
  ]);
  res.json({
    shipments: rows.map(serializeOrder),
    counts: counts.map((c) => ({ status: c._id || "unknown", count: c.count, cod: c.cod })),
    awaiting: await Order.countDocuments({ status: { $in: ["confirmed", "processing", "packed"] } }),
    couriers: listCouriers()
  });
});
router2.get("/couriers", requirePermission("shipping"), async (_req, res) => {
  res.json({ couriers: listCouriers() });
});
router2.get("/payments", requirePermission("payments"), async (req, res) => {
  const filter = {};
  if (typeof req.query.status === "string" && req.query.status)
    filter.payment_status = req.query.status;
  if (typeof req.query.method === "string" && req.query.method)
    filter.payment_method = req.query.method;
  const [orders, providers, events, aggregates] = await Promise.all([
    Order.find(filter).sort({ created_at: -1 }).limit(200).lean(),
    listPaymentProviders(),
    PaymentEvent.find().sort({ created_at: -1 }).limit(100).lean(),
    Order.aggregate([
      { $group: { _id: { method: "$payment_method", status: "$payment_status" }, count: { $sum: 1 }, total: { $sum: "$total" } } }
    ])
  ]);
  res.json({
    orders: orders.map(serializeOrder),
    providers,
    events: events.map((e) => ({ ...e, id: String(e._id) })),
    aggregates: aggregates.map((a) => ({ method: a._id.method, status: a._id.status, count: a.count, total: a.total }))
  });
});
router2.get("/customers", requirePermission("customers"), async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const filter = {};
  if (q)
    filter.$or = [{ name: new RegExp(q, "i") }, { email: new RegExp(q, "i") }, { phone: new RegExp(q, "i") }];
  const rows = await User.find(filter).sort({ created_at: -1 }).limit(200).lean();
  const ids = rows.map((r) => String(r._id));
  const spend = await Order.aggregate([
    { $match: { user_id: { $in: ids }, status: { $nin: ["cancelled", "returned"] } } },
    { $group: { _id: "$user_id", orders: { $sum: 1 }, spent: { $sum: "$total" }, last: { $max: "$created_at" } } }
  ]);
  const byUser = new Map(spend.map((s) => [s._id, s]));
  res.json({
    customers: rows.map((u) => ({
      ...serializeCustomer(u),
      orders: byUser.get(String(u._id))?.orders || 0,
      spent: byUser.get(String(u._id))?.spent || 0,
      last_order: byUser.get(String(u._id))?.last || null
    }))
  });
});
router2.get("/customers/:id", requirePermission("customers"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const user = await User.findById(String(req.params.id)).select("-password_hash").lean();
  if (!user)
    return res.status(404).json({ error: "Not found" });
  const [orders, returns] = await Promise.all([
    Order.find({ user_id: String(req.params.id) }).sort({ created_at: -1 }).lean(),
    ReturnRequest.find({ user_id: String(req.params.id) }).sort({ created_at: -1 }).lean()
  ]);
  res.json({ customer: serializeCustomer(user), orders: orders.map(serializeOrder), returns: returns.map((r) => ({ ...r, id: String(r._id) })) });
});
router2.patch("/customers/:id", requirePermission("customers"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const update = {};
  if (["active", "suspended"].includes(req.body?.status))
    update.status = req.body.status;
  if (typeof req.body?.notes === "string")
    update.notes = req.body.notes.slice(0, 2000);
  const user = await User.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true }).select("-password_hash");
  if (!user)
    return res.status(404).json({ error: "Not found" });
  await log(req, "customer_update", user.email, { status: user.status });
  res.json({ ok: true, customer: serializeCustomer(user) });
});
router2.get("/returns", requirePermission("orders"), async (_req, res) => {
  const rows = await ReturnRequest.find().sort({ created_at: -1 }).limit(200).lean();
  res.json({ returns: rows.map((r) => ({ ...r, id: String(r._id) })) });
});
router2.patch("/returns/:id", requirePermission("orders"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const request = await ReturnRequest.findById(String(req.params.id));
  if (!request)
    return res.status(404).json({ error: "Not found" });
  const body = req.body || {};
  if (["requested", "approved", "rejected", "received", "refunded"].includes(body.status))
    request.status = body.status;
  if (typeof body.adminNote === "string")
    request.admin_note = body.adminNote.slice(0, 1000);
  if (body.refundAmount !== undefined)
    request.refund_amount = rupees(body.refundAmount);
  request.updated_at = new Date;
  await request.save();
  await notifyCustomer(request.user_id, `Return ${request.status} · ${request.order_reference}`, request.admin_note || `Your return request is now ${request.status}.`, "/account", request.order_id);
  await log(req, "return_update", request.order_reference, { status: request.status });
  res.json({ ok: true, request: { ...request.toObject(), id: String(request._id) } });
});
router2.get("/inventory", requirePermission("catalog"), async (_req, res) => {
  const rows = await Product.find({ archived: { $ne: true } }, { slug: 1, name: 1, stock: 1, sku: 1, low_stock_threshold: 1, price: 1 }).sort({ stock: 1 }).lean();
  res.json({
    items: rows.map((p) => ({ id: String(p._id), slug: p.slug, name: p.name, stock: p.stock, sku: p.sku, threshold: p.low_stock_threshold ?? 5, price: p.price }))
  });
});
router2.patch("/inventory/:id", requirePermission("catalog"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const stock = req.body?.stock;
  if (typeof stock !== "number" || !Number.isFinite(stock) || stock < 0)
    return res.status(400).json({ error: "Invalid stock value." });
  const product = await Product.findByIdAndUpdate(String(req.params.id), { $set: { stock: Math.floor(stock), updated_at: new Date } });
  if (!product)
    return res.status(404).json({ error: "Not found" });
  await log(req, "stock_update", `${product.slug}:${stock}`);
  res.json({ ok: true });
});
router2.get("/coupons", requirePermission("marketing"), async (_req, res) => {
  const rows = await Coupon.find().sort({ created_at: -1 }).lean();
  res.json({ coupons: rows.map(serializeCoupon) });
});
router2.post("/coupons", requirePermission("marketing"), async (req, res) => {
  const body = req.body || {};
  const code = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
  const value = Number(body.value);
  if (!code || !Number.isFinite(value) || value < 0)
    return res.status(400).json({ error: "Code and a valid value are required." });
  if (await Coupon.exists({ code }))
    return res.status(409).json({ error: "That coupon already exists." });
  const coupon = await Coupon.create({
    code,
    type: body.type === "fixed" ? "fixed" : "percent",
    value,
    min_order: rupees(body.minOrder),
    expires_at: body.expiresAt ? new Date(body.expiresAt) : null,
    usage_limit: body.usageLimit ? Number(body.usageLimit) : null,
    active: body.active !== false
  });
  await log(req, "coupon_create", code);
  res.json({ ok: true, coupon: serializeCoupon(coupon) });
});
router2.patch("/coupons/:id", requirePermission("marketing"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const update = {};
  if (typeof req.body?.active === "boolean")
    update.active = req.body.active;
  if (typeof req.body?.value === "number")
    update.value = rupees(req.body.value);
  const coupon = await Coupon.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true });
  if (!coupon)
    return res.status(404).json({ error: "Not found" });
  await log(req, "coupon_update", coupon.code);
  res.json({ ok: true });
});
router2.delete("/coupons/:id", requirePermission("marketing"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const coupon = await Coupon.findByIdAndDelete(String(req.params.id));
  if (coupon)
    await log(req, "coupon_delete", coupon.code);
  res.json({ ok: true });
});
router2.get("/newsletter", requirePermission("marketing"), async (_req, res) => {
  const rows = await Newsletter.find().sort({ created_at: -1 }).lean();
  res.json({ subscribers: rows.map((s) => ({ ...s, id: String(s._id) })) });
});
router2.get("/reviews", async (_req, res) => {
  const rows = await Review.find().sort({ created_at: -1 }).limit(200).lean();
  res.json({ reviews: rows.map((r) => ({ ...r, id: String(r._id) })) });
});
router2.patch("/reviews/:id", requirePermission("customers"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  if (typeof req.body?.approved !== "boolean")
    return res.status(400).json({ error: "Invalid" });
  await Review.updateOne({ _id: String(req.params.id) }, { $set: { approved: req.body.approved } });
  await log(req, "review_moderate", String(req.params.id), { approved: req.body.approved });
  res.json({ ok: true });
});
var CMS_PAGES = [
  { key: "about", title: "About" },
  { key: "contact", title: "Contact" },
  { key: "faq", title: "FAQ" },
  { key: "shipping", title: "Shipping policy" },
  { key: "returns", title: "Returns policy" },
  { key: "privacy", title: "Privacy policy" },
  { key: "terms", title: "Terms of service" }
];
router2.get("/cms", requirePermission("content"), async (_req, res) => {
  const [pages, settings] = await Promise.all([Page.find().sort({ key: 1 }).lean(), getSettings()]);
  const byKey = new Map(pages.map((p) => [p.key, p]));
  const merged = CMS_PAGES.map((def) => {
    const page = byKey.get(def.key);
    return {
      key: def.key,
      title: page?.title || def.title,
      body: page?.body || "",
      status: page?.status || "draft",
      updated_at: page?.updated_at || null,
      updated_by: page?.updated_by || null
    };
  });
  res.json({
    pages: merged,
    homepage: settings.homepage,
    announcement: settings.announcement,
    footer: settings.footer,
    seo: settings.seo,
    defaults: SETTING_DEFAULTS
  });
});
router2.put("/cms/pages/:key", requirePermission("content"), async (req, res) => {
  const key = String(req.params.key).replace(/[^a-z0-9_-]/gi, "").slice(0, 60);
  if (!key)
    return res.status(400).json({ error: "Invalid page key." });
  const body = req.body || {};
  const update = { updated_at: new Date, updated_by: actor(req) };
  if (typeof body.title === "string")
    update.title = body.title.slice(0, 160);
  if (typeof body.body === "string")
    update.body = body.body.slice(0, 20000);
  if (body.status === "draft" || body.status === "published")
    update.status = body.status;
  const page = await Page.findOneAndUpdate({ key }, { $set: update, $setOnInsert: { key } }, { upsert: true, new: true });
  await log(req, "cms_page_update", `${key}:${page.status}`);
  res.json({ ok: true, page: { ...page.toObject(), id: String(page._id) } });
});
router2.get("/settings", requirePermission("settings"), async (_req, res) => {
  const providers = await listPaymentProviders();
  res.json({ settings: await getSettings(), paymentProviders: providers, defaultShipping: SETTING_DEFAULTS.shipping, roles: ROLES });
});
router2.put("/settings", requirePermission("settings"), async (req, res) => {
  const body = req.body || {};
  const entries = [];
  if (typeof body.key === "string")
    entries.push([body.key, body.value]);
  else if (body.settings && typeof body.settings === "object") {
    for (const [key, value] of Object.entries(body.settings))
      entries.push([key, value]);
  }
  if (!entries.length)
    return res.status(400).json({ error: "Nothing to update." });
  for (const [key, value] of entries)
    await Setting.updateOne({ key }, { $set: { value } }, { upsert: true });
  await log(req, "settings_update", entries.map(([k]) => k).join(","));
  res.json({ ok: true, settings: await getSettings() });
});
router2.get("/admins", requirePermission("admins"), async (_req, res) => {
  const rows = await Admin.find().select("-password_hash").lean();
  res.json({
    admins: rows.map((a) => ({ id: String(a._id), name: a.name, email: a.email, role: a.role, active: a.active !== false, last_login_at: a.last_login_at, created_at: a.created_at })),
    roles: ROLES
  });
});
router2.post("/admins", requirePermission("admins"), async (req, res) => {
  await Promise.resolve().then(() => init_auth());
  const body = req.body || {};
  if (typeof body.name !== "string" || typeof body.email !== "string" || typeof body.password !== "string") {
    return res.status(400).json({ error: "Name, email and password are required." });
  }
  if (body.password.length < 10)
    return res.status(400).json({ error: "Administrator passwords must be at least 10 characters." });
  if (!ROLES[body.role])
    return res.status(400).json({ error: "Unknown role." });
  const email = body.email.toLowerCase().trim();
  if (await Admin.exists({ email }))
    return res.status(409).json({ error: "That administrator already exists." });
  await Admin.create({ name: body.name.slice(0, 80), email, password_hash: await hashPassword(body.password), role: body.role });
  await log(req, "admin_create", email, { role: body.role });
  res.json({ ok: true });
});
router2.patch("/admins/:id", requirePermission("admins"), async (req, res) => {
  if (!oid(String(req.params.id)))
    return res.status(404).json({ error: "Not found" });
  const update = {};
  if (typeof req.body?.active === "boolean")
    update.active = req.body.active;
  if (typeof req.body?.role === "string" && ROLES[req.body.role])
    update.role = req.body.role;
  if (String(req.params.id) === String(req.admin._id) && update.active === false) {
    return res.status(400).json({ error: "You cannot disable your own account." });
  }
  const admin = await Admin.findByIdAndUpdate(String(req.params.id), { $set: update }, { new: true }).select("-password_hash");
  if (!admin)
    return res.status(404).json({ error: "Not found" });
  await log(req, "admin_update", admin.email, update);
  res.json({ ok: true });
});
router2.get("/activity", async (req, res) => {
  const filter = {};
  if (typeof req.query.action === "string" && req.query.action)
    filter.action = new RegExp(req.query.action, "i");
  if (typeof req.query.actor === "string" && req.query.actor)
    filter.actor = new RegExp(req.query.actor, "i");
  const rows = await Activity.find(filter).sort({ created_at: -1 }).limit(200).lean();
  res.json({ logs: rows.map((l) => ({ id: String(l._id), actor: l.actor, action: l.action, target: l.target, outcome: l.outcome || "success", metadata: l.metadata || null, created_at: l.created_at })) });
});
router2.get("/notifications", async (_req, res) => {
  const rows = await Notification.find({ audience: "admin" }).sort({ created_at: -1 }).limit(50).lean();
  res.json({
    notifications: rows.map((n) => ({ id: String(n._id), title: n.title, body: n.body, link: n.link, read: !!n.read, created_at: n.created_at })),
    unread: rows.filter((n) => !n.read).length
  });
});
router2.post("/notifications/read", async (req, res) => {
  const ids = Array.isArray(req.body?.ids) ? req.body.ids.filter((i) => typeof i === "string" && mongoose3.isValidObjectId(i)) : [];
  if (ids.length)
    await Notification.updateMany({ _id: { $in: ids }, audience: "admin" }, { $set: { read: true } });
  else
    await Notification.updateMany({ audience: "admin" }, { $set: { read: true } });
  res.json({ ok: true });
});
router2.get("/search", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  if (q.length < 2)
    return res.json({ results: [] });
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const [products, orders, customers, coupons] = await Promise.all([
    Product.find({ $or: [{ name: rx }, { slug: rx }, { sku: rx }] }).limit(5).lean(),
    Order.find({ $or: [{ reference: rx }, { email: rx }, { name: rx }] }).limit(5).lean(),
    User.find({ $or: [{ name: rx }, { email: rx }, { phone: rx }] }).limit(5).select("-password_hash").lean(),
    Coupon.find({ code: rx }).limit(3).lean()
  ]);
  res.json({
    results: [
      ...products.map((p) => ({ type: "product", label: p.name, detail: p.sku || p.slug, to: `/admin/products?q=${encodeURIComponent(p.slug)}` })),
      ...orders.map((o) => ({ type: "order", label: o.reference, detail: `${o.name} · Rs. ${Number(o.total).toLocaleString("en-PK")}`, to: `/admin/orders?q=${encodeURIComponent(o.reference)}` })),
      ...customers.map((c) => ({ type: "customer", label: c.name, detail: c.email, to: `/admin/customers?q=${encodeURIComponent(c.email)}` })),
      ...coupons.map((c) => ({ type: "coupon", label: c.code, detail: `${c.type} ${c.value}`, to: "/admin/coupons" }))
    ]
  });
});
router2.get("/meta", async (req, res) => {
  const admin = req.admin;
  res.json({
    admin: { id: String(admin._id), name: admin.name, email: admin.email, role: admin.role },
    permissions: can(admin, "settings") ? ROLES[admin.role]?.permissions ?? permissionsFor(admin.role) : permissionsFor(admin.role),
    roles: ROLES
  });
});
var admin_default = router2;

// server/routes/auth.ts
init_auth();
import crypto3 from "node:crypto";
import { Router as Router3 } from "express";

// server/email.ts
function emailConfigured() {
  return Boolean((process.env.RESEND_API_KEY || "").trim() && (process.env.EMAIL_FROM || "").trim());
}
async function sendEmail(message) {
  const key = (process.env.RESEND_API_KEY || "").trim();
  const from = (process.env.EMAIL_FROM || "").trim();
  if (!key || !from) {
    return { sent: false, provider: "none", error: "Transactional email is not configured (RESEND_API_KEY, EMAIL_FROM)." };
  }
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [message.to], subject: message.subject, html: message.html, text: message.text })
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      return { sent: false, provider: "resend", error: `Provider rejected the message (${response.status}) ${detail.slice(0, 200)}` };
    }
    return { sent: true, provider: "resend" };
  } catch (error) {
    return { sent: false, provider: "resend", error: error instanceof Error ? error.message : "Network error" };
  }
}
var wrapEmail = (heading, body, cta) => `
  <div style="background:#0A0A09;padding:40px 20px;font-family:Helvetica,Arial,sans-serif;color:#F5F0E7">
    <div style="max-width:560px;margin:0 auto;border:1px solid rgba(255,255,255,0.12);padding:36px">
      <p style="letter-spacing:.34em;font-size:11px;color:#D6B36A;margin:0 0 24px">TRIMORA TRADERS</p>
      <h1 style="font-family:Georgia,serif;font-size:26px;font-weight:400;margin:0 0 18px">${heading}</h1>
      <div style="font-size:14px;line-height:1.75;color:#C9C3B8">${body}</div>
      ${cta ? `<p style="margin:28px 0 0"><a href="${cta.href}" style="background:#D6B36A;color:#0A0A09;padding:12px 22px;text-decoration:none;font-size:13px;letter-spacing:.08em">${cta.label}</a></p>` : ""}
      <p style="margin:32px 0 0;font-size:11px;color:#8A8377">TRIMORA TRADERS · Pakistan · This is an automated message.</p>
    </div>
  </div>
`;

// server/routes/auth.ts
init_models();

// server/rate-limit.ts
var buckets = new Map;
function rateLimit(key, limit, windowMs) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { allowed: true, retryAfter: 0 };
  }
  bucket.count += 1;
  if (bucket.count > limit)
    return { allowed: false, retryAfter: Math.ceil((bucket.reset - now) / 1000) };
  return { allowed: true, retryAfter: 0 };
}
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets)
    if (bucket.reset <= now)
      buckets.delete(key);
}, 5 * 60 * 1000).unref?.();

// server/routes/auth.ts
var router3 = Router3();
var origin = () => (process.env.APP_ORIGIN || "http://127.0.0.1:5173").replace(/\/$/, "");
function clientKey(req, scope) {
  const ip = req.headers["x-forwarded-for"]?.toString().split(",")[0]?.trim() || req.ip || "unknown";
  return `${scope}:${ip}`;
}
async function issueToken(userId, purpose, ttlMs) {
  const raw = crypto3.randomBytes(32).toString("hex");
  const token_hash = crypto3.createHash("sha256").update(raw).digest("hex");
  await Token.deleteMany({ user_id: userId, purpose, used_at: null });
  await Token.create({ user_id: userId, token_hash, purpose, expires_at: new Date(Date.now() + ttlMs) });
  return raw;
}
async function consumeToken(raw, purpose) {
  if (typeof raw !== "string" || raw.length < 20)
    return null;
  const token_hash = crypto3.createHash("sha256").update(raw).digest("hex");
  const token = await Token.findOne({ token_hash, purpose, used_at: null });
  if (!token)
    return null;
  if (new Date(token.expires_at).getTime() < Date.now())
    return null;
  token.used_at = new Date;
  await token.save();
  return String(token.user_id);
}
router3.post("/auth/signup", async (req, res) => {
  const { name, email, password, phone } = req.body || {};
  if (typeof name !== "string" || !validEmail(email) || typeof password !== "string") {
    return res.status(400).json({ error: "Invalid input." });
  }
  if (password.length < 8)
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  if (typeof phone === "string" && phone.trim() && !/^(\+92|0)?3\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
    return res.status(400).json({ error: "Enter a valid Pakistani mobile number." });
  }
  const normalised = email.toLowerCase().trim();
  if (await User.exists({ email: normalised })) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const user = await User.create({
    name: name.trim().slice(0, 80),
    email: normalised,
    phone: typeof phone === "string" ? phone.trim().slice(0, 30) : null,
    password_hash: await hashPassword(password)
  });
  let emailResult = { sent: false, provider: "none" };
  if (emailConfigured()) {
    const raw = await issueToken(String(user._id), "verify", 24 * 60 * 60 * 1000);
    emailResult = await sendEmail({
      to: normalised,
      subject: "Verify your TRIMORA account",
      html: wrapEmail("Confirm your email", "Welcome to TRIMORA TRADERS. Confirm your email address to finish setting up your account.", {
        label: "Verify email",
        href: `${origin()}/verify-email?token=${raw}`
      })
    });
  }
  setSession(res, "customer", String(user._id));
  res.json({
    ok: true,
    user: serializeCustomer(user),
    email: { configured: emailConfigured(), sent: emailResult.sent, error: emailResult.sent ? undefined : emailResult.error }
  });
});
router3.post("/auth/login", async (req, res) => {
  const limit = rateLimit(clientKey(req, "login"), 10, 10 * 60 * 1000);
  if (!limit.allowed)
    return res.status(429).json({ error: `Too many attempts. Try again in ${limit.retryAfter} seconds.` });
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== "string")
    return res.status(400).json({ error: "Invalid input." });
  const user = await User.findOne({ email: email.toLowerCase().trim() });
  if (!user || !await verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  if (user.status === "suspended")
    return res.status(403).json({ error: "This account is suspended. Contact support." });
  setSession(res, "customer", String(user._id));
  res.json({ ok: true, user: serializeCustomer(user) });
});
router3.post("/auth/logout", (_req, res) => {
  clearSession(res, "customer");
  res.json({ ok: true });
});
router3.get("/auth/me", async (req, res) => {
  const user = await currentCustomer(req);
  res.json({ user: user ? serializeCustomer(user) : null });
});
router3.post("/auth/forgot-password", async (req, res) => {
  const limit = rateLimit(clientKey(req, "forgot"), 5, 15 * 60 * 1000);
  if (!limit.allowed)
    return res.status(429).json({ error: "Too many requests. Try again shortly." });
  const email = req.body?.email;
  if (!validEmail(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  const normalised = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalised });
  if (user) {
    const raw = await issueToken(String(user._id), "reset", 60 * 60 * 1000);
    const result = await sendEmail({
      to: normalised,
      subject: "Reset your TRIMORA password",
      html: wrapEmail("Reset your password", "Use the link below to choose a new password. It expires in one hour. If you did not request this, ignore this email.", {
        label: "Choose a new password",
        href: `${origin()}/reset-password?token=${raw}`
      })
    });
    await Activity.create({ actor: normalised, action: "password_reset_requested", target: null, outcome: result.sent ? "success" : "email_failed", metadata: { error: result.error } }).catch(() => null);
    if (!result.sent) {
      return res.status(503).json({
        error: "Password reset email could not be sent because transactional email is not configured. Contact the store directly."
      });
    }
  }
  res.json({ ok: true, message: "If an account exists, reset instructions will be sent." });
});
router3.post("/auth/reset-password", async (req, res) => {
  const { token, password } = req.body || {};
  if (typeof password !== "string" || password.length < 8)
    return res.status(400).json({ error: "Password must be at least 8 characters." });
  const userId = await consumeToken(token, "reset");
  if (!userId)
    return res.status(400).json({ error: "That reset link is invalid or has expired." });
  const user = await User.findById(userId);
  if (!user)
    return res.status(400).json({ error: "That reset link is invalid or has expired." });
  user.password_hash = await hashPassword(password);
  await user.save();
  await sendEmail({
    to: user.email,
    subject: "Your TRIMORA password was changed",
    html: wrapEmail("Password changed", "Your password was changed and all password reset links have been invalidated. If this was not you, contact us immediately.")
  }).catch(() => null);
  res.json({ ok: true });
});
router3.post("/auth/verify-email", async (req, res) => {
  const userId = await consumeToken(req.body?.token, "verify");
  if (!userId)
    return res.status(400).json({ error: "That verification link is invalid or has expired." });
  await User.updateOne({ _id: userId }, { $set: { verified: true } });
  res.json({ ok: true });
});
router3.post("/auth/resend-verification", async (req, res) => {
  const user = await currentCustomer(req);
  if (!user)
    return res.status(401).json({ error: "Sign in first." });
  if (user.verified)
    return res.json({ ok: true, message: "Already verified." });
  if (!emailConfigured())
    return res.status(503).json({ error: "Transactional email is not configured." });
  const raw = await issueToken(String(user._id), "verify", 24 * 60 * 60 * 1000);
  const result = await sendEmail({
    to: user.email,
    subject: "Verify your TRIMORA account",
    html: wrapEmail("Confirm your email", "Confirm your email address to finish setting up your account.", { label: "Verify email", href: `${origin()}/verify-email?token=${raw}` })
  });
  if (!result.sent)
    return res.status(502).json({ error: result.error || "Email could not be sent." });
  res.json({ ok: true });
});
router3.post("/admin/login", async (req, res) => {
  const limit = rateLimit(clientKey(req, "admin-login"), 6, 15 * 60 * 1000);
  if (!limit.allowed)
    return res.status(429).json({ error: `Too many attempts. Try again in ${limit.retryAfter} seconds.` });
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== "string")
    return res.status(400).json({ error: "Invalid input." });
  const admin = await Admin.findOne({ email: email.toLowerCase().trim() });
  if (!admin || !await verifyPassword(password, admin.password_hash)) {
    await Activity.create({ actor: email.toLowerCase(), action: "admin_login_failed", target: null, outcome: "failure" }).catch(() => null);
    return res.status(401).json({ error: "Invalid administrator credentials." });
  }
  if (admin.active === false)
    return res.status(403).json({ error: "This administrator account is disabled." });
  admin.last_login_at = new Date;
  await admin.save();
  setSession(res, "admin", String(admin._id));
  await Activity.create({ actor: admin.email, action: "admin_login", target: null });
  res.json({ ok: true, admin: { id: String(admin._id), email: admin.email, name: admin.name, role: admin.role } });
});
router3.post("/admin/logout", (_req, res) => {
  clearSession(res, "admin");
  res.json({ ok: true });
});
router3.get("/admin/me", async (req, res) => {
  const admin = await currentAdmin(req);
  res.json({ admin: admin ? { id: String(admin._id), email: admin.email, name: admin.name, role: admin.role } : null });
});
router3.post("/admin/password", async (req, res) => {
  const admin = await currentAdmin(req);
  if (!admin)
    return res.status(401).json({ error: "Unauthorized" });
  const { current, next } = req.body || {};
  if (typeof current !== "string" || typeof next !== "string" || next.length < 10) {
    return res.status(400).json({ error: "New administrator passwords must be at least 10 characters." });
  }
  const doc = await Admin.findById(admin._id);
  if (!doc || !await verifyPassword(current, doc.password_hash))
    return res.status(401).json({ error: "Current password is incorrect." });
  doc.password_hash = await hashPassword(next);
  await doc.save();
  await Activity.create({ actor: doc.email, action: "admin_password_change", target: null });
  res.json({ ok: true });
});
var auth_default = router3;

// server/routes/orders.ts
init_auth();
import crypto4 from "node:crypto";
import { Router as Router4 } from "express";
import mongoose4 from "mongoose";
init_models();
var router4 = Router4();
var PAYMENT_METHODS = ["cod", "bank_transfer", "jazzcash", "easypaisa", "card"];
router4.post("/orders", async (req, res) => {
  const body = req.body || {};
  if (!validEmail(body.email) || typeof body.name !== "string" || typeof body.address !== "string" || !body.address.trim()) {
    return res.status(400).json({ error: "Enter a valid name, email and delivery address." });
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 100) {
    return res.status(400).json({ error: "Add between 1 and 100 items." });
  }
  const paymentMethod = PAYMENT_METHODS.includes(body.paymentMethod) ? body.paymentMethod : "cod";
  if (!await isPaymentMethodAvailable(paymentMethod)) {
    return res.status(400).json({ error: "That payment method is not available. Please choose another." });
  }
  const idempotencyKey = typeof body.idempotencyKey === "string" ? body.idempotencyKey.slice(0, 80) : null;
  if (idempotencyKey) {
    const existing = await Order.findOne({ idempotency_key: idempotencyKey }).lean();
    if (existing) {
      return res.json({ ok: true, reference: existing.reference, orderId: String(existing._id), total: existing.total, duplicate: true });
    }
  }
  const settings = await getSettings();
  const shippingConfig = await getShippingConfig();
  const cod = settings.cod || {};
  if (paymentMethod === "cod" && cod.enabled === false)
    return res.status(400).json({ error: "Cash on delivery is currently unavailable." });
  if (paymentMethod === "cod" && Array.isArray(cod.blockedCities) && cod.blockedCities.some((c) => String(body.city || "").toLowerCase() === String(c).toLowerCase())) {
    return res.status(400).json({ error: "Cash on delivery is not available in your city." });
  }
  const shippingMethod = body.shippingMethod === "express" ? "express" : "standard";
  const resolved = [];
  let subtotal = 0;
  for (const line of body.items) {
    if (!line || typeof line.id !== "string" || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 99) {
      return res.status(400).json({ error: "Check the items in your bag." });
    }
    const product = (mongoose4.isValidObjectId(line.id) ? await Product.findById(line.id).lean() : null) ?? await Product.findOne({ slug: line.id }).lean();
    if (!product)
      return res.status(400).json({ error: `Product not found: ${line.id}` });
    if (!product.published || product.archived)
      return res.status(400).json({ error: `${product.name} is unavailable.` });
    if (!product.price_approved) {
      return res.status(409).json({ error: `${product.name} is awaiting an approved PKR price. Please try again later.` });
    }
    if (product.stock < line.quantity)
      return res.status(400).json({ error: `${product.name} is out of stock.` });
    subtotal += rupees(product.price) * line.quantity;
    resolved.push({ product, quantity: line.quantity, option: typeof line.option === "string" ? line.option.slice(0, 80) : null });
  }
  let discount = 0;
  let couponCode = null;
  let appliedCoupon = null;
  if (typeof body.coupon === "string" && body.coupon.trim()) {
    const coupon = await Coupon.findOne({ code: body.coupon.trim().toUpperCase(), active: true }).lean();
    if (coupon && (!coupon.expires_at || new Date(coupon.expires_at).getTime() >= Date.now()) && (!coupon.usage_limit || coupon.usage_count < coupon.usage_limit) && subtotal >= coupon.min_order) {
      discount = coupon.type === "percent" ? Math.round(subtotal * coupon.value / 100) : coupon.value;
      if (discount > subtotal)
        discount = subtotal;
      couponCode = coupon.code;
      appliedCoupon = coupon;
    } else if (coupon) {
      return res.status(400).json({ error: "That coupon cannot be applied to this order." });
    } else {
      return res.status(400).json({ error: "Invalid coupon code." });
    }
  }
  const shipping = shippingFor(subtotal, shippingConfig, shippingMethod);
  const codFee = paymentMethod === "cod" ? shippingConfig.codFee : 0;
  const totals = computeTotals({ subtotal, discount, shipping, codFee, taxPercent: shippingConfig.taxPercent });
  if (paymentMethod === "cod" && cod.maxOrder && totals.total > cod.maxOrder) {
    return res.status(400).json({ error: `Cash on delivery is limited to ${formatPKR(cod.maxOrder)}. Please choose another payment method.` });
  }
  const user = await currentCustomer(req);
  const reference = `TM-${Date.now().toString(36).toUpperCase().slice(-6)}-${crypto4.randomBytes(2).toString("hex").toUpperCase()}`;
  const order = await Order.create({
    reference,
    idempotency_key: idempotencyKey,
    user_id: user ? String(user._id) : null,
    email: body.email.toLowerCase().trim(),
    name: body.name.trim().slice(0, 120),
    phone: typeof body.phone === "string" ? body.phone.slice(0, 30) : null,
    alt_phone: typeof body.altPhone === "string" ? body.altPhone.slice(0, 30) : null,
    address: body.address.trim().slice(0, 500),
    province: body.province || null,
    city: typeof body.city === "string" ? body.city.slice(0, 80) : null,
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
    payment_status: "pending",
    status: "pending",
    status_history: [{ status: "pending", note: "Order placed by customer.", by: "system", at: new Date }]
  });
  const taken = [];
  for (const line of resolved) {
    const result = await Product.updateOne({ _id: line.product._id, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity }, $set: { updated_at: new Date } });
    if (result.modifiedCount !== 1) {
      await Promise.all([
        ...taken.map((t) => Product.updateOne({ _id: t.id }, { $inc: { stock: t.qty } })),
        OrderItem.deleteMany({ order_id: String(order._id) }),
        Order.deleteOne({ _id: order._id })
      ]);
      return res.status(409).json({ error: `${line.product.name} just sold out. Please update your bag.` });
    }
    taken.push({ id: String(line.product._id), qty: line.quantity });
    await OrderItem.create({
      order_id: String(order._id),
      product_id: String(line.product._id),
      slug: line.product.slug,
      name: line.product.name,
      image: line.product.image,
      price: line.product.price,
      quantity: line.quantity,
      option: line.option
    });
  }
  if (appliedCoupon)
    await Coupon.updateOne({ _id: appliedCoupon._id }, { $inc: { usage_count: 1 } });
  await Activity.create({ actor: order.email, action: "order_create", target: reference }).catch(() => null);
  await notifyAdmin(`New order ${reference}`, `${order.name} · ${formatPKR(totals.total)} · ${paymentMethod.replace(/_/g, " ")}`, "/admin/orders", String(order._id));
  await notifyCustomer(order.user_id, `Order ${reference} received`, "We have received your order and will confirm it shortly.", `/account/orders/${order._id}`, String(order._id));
  let payment = { kind: "confirmation", message: paymentMethod === "cod" ? "Cash will be collected on delivery." : "Awaiting payment." };
  if (["jazzcash", "easypaisa", "card", "bank_transfer"].includes(paymentMethod)) {
    try {
      payment = await initiatePayment({
        provider: paymentMethod,
        reference,
        amount: totals.total,
        email: order.email,
        phone: order.phone,
        description: `TRIMORA order ${reference}`,
        returnUrl: `${process.env.APP_ORIGIN || "http://127.0.0.1:5173"}/order/${reference}`
      });
      if (payment.kind === "redirect") {
        order.payment_status = "processing";
        await order.save();
      }
    } catch (error) {
      if (error instanceof IntegrationNotConfigured)
        payment = { kind: "instructions", message: error.message };
      else
        throw error;
    }
  }
  res.json({ ok: true, reference, orderId: String(order._id), total: totals.total, totals, payment, status: order.status, payment_status: order.payment_status });
});
router4.get("/orders/:reference", async (req, res) => {
  const order = await Order.findOne({ reference: req.params.reference.toUpperCase() }).lean();
  if (!order)
    return res.status(404).json({ error: "Order not found." });
  const email = typeof req.query.email === "string" ? req.query.email.toLowerCase().trim() : "";
  if (email && email !== order.email.toLowerCase())
    return res.status(403).json({ error: "That email does not match this order." });
  const verified = Boolean(email && email === order.email.toLowerCase());
  const items = await OrderItem.find({ order_id: String(order._id) }).lean();
  const events = verified ? await TrackingEvent.find({ order_id: String(order._id) }).sort({ occurred_at: 1 }).lean() : [];
  const base = serializeOrder(order);
  if (!verified) {
    return res.json({
      order: { reference: base.reference, status: base.status, payment_status: base.payment_status, created_at: base.created_at },
      items: items.map((i) => ({ name: i.name, quantity: i.quantity, price: i.price })),
      events: [],
      verified: false
    });
  }
  res.json({ order: base, items: items.map(serializeItem), events, verified: true });
});
router4.post("/orders/:reference/bank-reference", async (req, res) => {
  const body = req.body || {};
  const email = typeof body.email === "string" ? body.email.toLowerCase().trim() : "";
  const reference = typeof body.bankReference === "string" ? body.bankReference.trim().slice(0, 120) : "";
  if (!validEmail(email) || !reference)
    return res.status(400).json({ error: "Enter your email and bank reference." });
  const order = await Order.findOne({ reference: req.params.reference.toUpperCase(), email }).lean();
  if (!order)
    return res.status(404).json({ error: "Order not found for that email." });
  if (order.payment_method !== "bank_transfer")
    return res.status(400).json({ error: "This order is not a bank transfer." });
  if (order.payment_status === "paid")
    return res.status(409).json({ error: "This order is already marked paid." });
  await Order.updateOne({ _id: order._id }, {
    $set: { payment_ref: reference, payment_status: "processing", updated_at: new Date },
    $push: { status_history: { status: "payment_submitted", note: reference, by: "customer", at: new Date } }
  });
  await notifyAdmin(`Bank reference submitted · ${order.reference}`, `Customer supplied reference ${reference}. Verify against the bank statement.`, "/admin/payments", String(order._id));
  res.json({ ok: true, message: "Reference submitted. We will verify it against our bank statement." });
});
var orders_default = router4;

// server/routes/public.ts
init_auth();
import { Router as Router5 } from "express";
import mongoose5 from "mongoose";
init_models();
var router5 = Router5();
var escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
router5.get("/storefront", async (_req, res) => {
  const [settings, providers, pages] = await Promise.all([
    getSettings(),
    listPaymentProviders(),
    Page.find({ status: "published" }).lean()
  ]);
  res.json({
    currency: "PKR",
    store: {
      name: settings.store_name,
      announcement: settings.announcement,
      support_email: settings.support_email,
      support_phone: settings.support_phone
    },
    homepage: settings.homepage,
    footer: settings.footer,
    seo: settings.seo,
    shipping: { ...DEFAULT_SHIPPING, ...settings.shipping },
    cod: { enabled: (settings.cod || {}).enabled !== false, maxOrder: (settings.cod || {}).maxOrder },
    bank: settings.bank,
    payments: paymentProvidersPublic(providers),
    pages: pages.map((p) => ({ key: p.key, title: p.title, body: p.body, updated_at: p.updated_at })),
    couriers: COURIERS.map((c) => ({ id: c.id, label: c.label }))
  });
});
router5.get("/pages/:key", async (req, res) => {
  const page = await Page.findOne({ key: req.params.key, status: "published" }).lean();
  if (!page)
    return res.status(404).json({ error: "Page not found." });
  res.json({ page: { key: page.key, title: page.title, body: page.body, updated_at: page.updated_at } });
});
router5.get("/categories", async (_req, res) => {
  const categories = await Category.find({ visible: true }).sort({ sort_order: 1 }).lean();
  res.json({ categories });
});
router5.get("/products", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : "";
  const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const sort = typeof req.query.sort === "string" ? req.query.sort : "newest";
  const collection = typeof req.query.collection === "string" ? req.query.collection : "";
  const tag = typeof req.query.tag === "string" ? req.query.tag : "";
  const price = typeof req.query.price === "string" ? req.query.price : "";
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(req.query.limit) || 24));
  const filter = { published: true, archived: { $ne: true } };
  if (category)
    filter.category = category;
  if (collection)
    filter.collection_name = collection;
  if (tag)
    filter.tags = tag;
  if (req.query.stock === "1")
    filter.stock = { $gt: 0 };
  if (req.query.featured === "1")
    filter.featured = true;
  if (req.query.best === "1")
    filter.best_seller = true;
  if (req.query.new === "1")
    filter.new_arrival = true;
  if (price) {
    const [rawMin, rawMax] = price.split("-");
    const min = rawMin === "" || rawMin === undefined ? null : Number(rawMin);
    const max = rawMax === "" || rawMax === undefined ? null : Number(rawMax);
    filter.price = {};
    if (min !== null && Number.isFinite(min))
      filter.price.$gte = min;
    if (max !== null && Number.isFinite(max))
      filter.price.$lt = max;
    if (!Object.keys(filter.price).length)
      delete filter.price;
  }
  if (q) {
    const rx = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ name: rx }, { short: rx }, { description: rx }, { tags: rx }];
  }
  if (sort === "offers")
    filter.$expr = { $gt: ["$compare_at", "$price"] };
  const order = sort === "featured" ? { featured: -1, best_seller: -1, created_at: -1 } : sort === "best" ? { best_seller: -1, created_at: -1 } : sort === "new" ? { new_arrival: -1, created_at: -1 } : sort === "price-asc" ? { price: 1 } : sort === "price-desc" ? { price: -1 } : sort === "name" ? { name: 1 } : { created_at: -1 };
  const [total, rows] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).sort(order).skip((page - 1) * limit).limit(limit).lean()
  ]);
  res.json({ products: rows.map(serializeProduct), total, page, limit });
});
router5.get("/reviews", async (req, res) => {
  const limit = Math.min(12, Math.max(1, Number(req.query.limit) || 6));
  const rows = await Review.find({ approved: true, rating: { $gte: 4 } }).sort({ created_at: -1 }).limit(limit).lean();
  res.json({
    reviews: rows.map((r) => ({
      id: String(r._id),
      author: r.author,
      rating: r.rating,
      title: r.title,
      body: r.body,
      created_at: r.created_at
    }))
  });
});
router5.post("/contact", async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 3000) : "";
  const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 30) : "";
  if (name.length < 2)
    return res.status(400).json({ error: "Please tell us your name." });
  if (!validEmail(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  if (message.length < 10)
    return res.status(400).json({ error: "Please add a little more detail." });
  await notifyAdmin(`New enquiry · ${name}`, `${email}${phone ? ` · ${phone}` : ""}

${message}`, "/admin/activity");
  res.json({ ok: true });
});
router5.get("/products/:slug", async (req, res) => {
  const slug = req.params.slug;
  const product = await Product.findOne({ slug }).lean();
  if (!product || product.archived)
    return res.status(404).json({ error: "Not found" });
  const [reviews, related] = await Promise.all([
    Review.find({ product_id: product.slug, approved: true }).sort({ created_at: -1 }).lean(),
    Product.find({ category: product.category, slug: { $ne: slug }, published: true, archived: { $ne: true } }).limit(4).lean()
  ]);
  res.json({
    product: serializeProduct(product),
    reviews: reviews.map((r) => ({
      id: String(r._id),
      author: r.author,
      rating: r.rating,
      title: r.title,
      body: r.body,
      created_at: r.created_at
    })),
    related: related.map(serializeProduct)
  });
});
router5.get("/reviews/:productId", async (req, res) => {
  const raw = req.params.productId;
  const product = (mongoose5.isValidObjectId(raw) ? await Product.findById(raw).lean() : null) ?? await Product.findOne({ slug: raw }).lean();
  if (!product)
    return res.json({ reviews: [] });
  const rows = await Review.find({ product_id: product.slug, approved: true }).sort({ created_at: -1 }).lean();
  res.json({ reviews: rows });
});
router5.post("/reviews", async (req, res) => {
  const body = req.body || {};
  const rating = Number(body.rating);
  if (!body.productId || !Number.isFinite(rating))
    return res.status(400).json({ error: "Invalid" });
  const product = (mongoose5.isValidObjectId(String(body.productId)) ? await Product.findById(body.productId).lean() : null) ?? await Product.findOne({ slug: String(body.productId) }).lean();
  if (!product)
    return res.status(404).json({ error: "Product not found" });
  const user = await currentCustomer(req);
  await Review.create({
    product_id: product.slug,
    user_id: user ? String(user._id) : null,
    author: user ? user.name : String(body.author || "Guest").slice(0, 80),
    rating: Math.min(5, Math.max(1, Math.round(rating))),
    title: typeof body.title === "string" ? body.title.slice(0, 120) : null,
    body: typeof body.body === "string" ? body.body.slice(0, 2000) : null,
    approved: Boolean(user)
  });
  res.json({ ok: true });
});
router5.post("/newsletter", async (req, res) => {
  const email = req.body?.email;
  if (!validEmail(email))
    return res.status(400).json({ error: "Enter a valid email address." });
  const normalised = email.toLowerCase().trim();
  await Newsletter.updateOne({ email: normalised }, { $set: { unsubscribed: false }, $setOnInsert: { email: normalised } }, { upsert: true });
  res.json({ ok: true });
});
router5.post("/newsletter/unsubscribe", async (req, res) => {
  const email = req.body?.email;
  if (!validEmail(email))
    return res.status(400).json({ error: "Invalid" });
  await Newsletter.updateOne({ email: email.toLowerCase().trim() }, { $set: { unsubscribed: true } });
  res.json({ ok: true });
});
router5.post("/coupons/validate", async (req, res) => {
  const code = req.body?.code;
  if (typeof code !== "string")
    return res.status(400).json({ error: "Invalid" });
  const coupon = await Coupon.findOne({ code: code.toUpperCase(), active: true }).lean();
  if (!coupon)
    return res.status(404).json({ error: "Invalid coupon." });
  if (coupon.expires_at && new Date(coupon.expires_at).getTime() < Date.now())
    return res.status(400).json({ error: "Coupon expired." });
  if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit)
    return res.status(400).json({ error: "Coupon exhausted." });
  if (Number(req.body.subtotal || 0) < coupon.min_order)
    return res.status(400).json({ error: `Minimum order Rs. ${Number(coupon.min_order).toLocaleString("en-PK")}` });
  const serialized = serializeCoupon(coupon);
  res.json({ coupon: { code: serialized.code, type: serialized.type, value: serialized.value } });
});
var public_default = router5;

// server/routes/webhooks.ts
init_auth();
import { Router as Router6 } from "express";
init_models();
var router6 = Router6();
router6.post("/webhooks/payments/:provider", async (req, res) => {
  const provider = req.params.provider;
  const raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  let body = {};
  try {
    body = JSON.parse(raw || "{}");
  } catch {
    return res.status(400).json({ error: "Malformed callback." });
  }
  const result = verifyPaymentCallback(provider, body);
  if (!result)
    return res.status(401).json({ error: "Callback signature could not be verified." });
  const order = await Order.findOne({ reference: result.reference });
  if (!order)
    return res.status(404).json({ error: "Unknown order reference." });
  const dedupe = `wh:${provider}:${result.reference}:${result.status}:${body.gateway_reference || body.pp_TxnRefNo || body.transactionId || ""}`;
  const event = await PaymentEvent.updateOne({ dedupe_key: dedupe }, {
    $setOnInsert: {
      order_id: String(order._id),
      provider,
      reference: result.reference,
      status: result.status,
      amount: result.amount || order.total,
      gateway_reference: body.gateway_reference || body.pp_TxnRefNo || body.transactionId || null,
      verified: true,
      source: "webhook",
      dedupe_key: dedupe
    }
  }, { upsert: true });
  if (event.upsertedCount === 0)
    return res.json({ ok: true, duplicate: true });
  if (result.status === "paid") {
    if (order.payment_status !== "paid") {
      order.payment_status = "paid";
      order.payment_verified_at = new Date;
      order.payment_verified_by = provider;
      order.payment_ref = body.gateway_reference || body.pp_TxnRefNo || `${provider}-${result.reference}`;
      if (order.status === "pending")
        order.status = "confirmed";
      order.status_history.push({ status: "payment_verified", note: `Verified by ${provider} callback.`, by: provider, at: new Date });
      await order.save();
      await notifyAdmin(`Payment received · ${order.reference}`, `${formatPKR(order.total)} confirmed by ${provider}.`, "/admin/payments", String(order._id));
      await notifyCustomer(order.user_id, `Payment confirmed · ${order.reference}`, "Your payment has been verified.", `/account/orders/${order._id}`, String(order._id));
    }
  } else if (result.status === "failed") {
    order.payment_status = "failed";
    order.status_history.push({ status: "payment_failed", note: `Reported by ${provider}.`, by: provider, at: new Date });
    await order.save();
    await notifyCustomer(order.user_id, `Payment failed · ${order.reference}`, "Your payment was not completed. You can try again.", `/order/${order.reference}`, String(order._id));
  }
  res.json({ ok: true });
});
router6.post("/webhooks/courier/:courier", async (req, res) => {
  const courier = courierDefinition(req.params.courier);
  if (!courier)
    return res.status(404).json({ error: "Unknown courier." });
  const raw = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  const signature = String(req.headers["x-courier-signature"] || req.headers["x-signature"] || "");
  if (!verifyCourierWebhook(courier.id, raw, signature))
    return res.status(401).json({ error: "Webhook signature could not be verified." });
  let body = {};
  try {
    body = JSON.parse(raw || "{}");
  } catch {
    return res.status(400).json({ error: "Malformed payload." });
  }
  const order = await Order.findOne({ "shipment.tracking_number": String(body.tracking_number || body.cn || "") });
  if (!order)
    return res.status(404).json({ error: "Unknown consignment." });
  const status = String(body.status || "").toLowerCase().replace(/\s+/g, "_");
  const occurredAt = body.occurred_at ? new Date(body.occurred_at) : new Date;
  const dedupe = `courier:${courier.id}:${order.shipment?.tracking_number}:${status}:${occurredAt.toISOString()}`;
  const created = await TrackingEvent.updateOne({ dedupe_key: dedupe }, {
    $setOnInsert: {
      order_id: String(order._id),
      tracking_number: order.shipment?.tracking_number,
      status,
      message: body.message ? String(body.message).slice(0, 300) : null,
      location: body.location ? String(body.location).slice(0, 120) : null,
      occurred_at: occurredAt,
      source: "courier",
      dedupe_key: dedupe
    }
  }, { upsert: true });
  if (created.upsertedCount === 0)
    return res.json({ ok: true, duplicate: true });
  if (order.shipment)
    order.shipment.status = status;
  if (status === "delivered")
    order.status = "delivered";
  else if (["picked_up", "dispatched", "in_transit", "out_for_delivery"].includes(status))
    order.status = "shipped";
  order.status_history.push({ status: `courier_${status}`, note: `${courier.label} webhook`, by: courier.id, at: occurredAt });
  await order.save();
  await notifyCustomer(order.user_id, `Parcel update · ${order.reference}`, status.replace(/_/g, " "), `/account/tracking/${order._id}`, String(order._id));
  res.json({ ok: true });
});
router6.get("/admin/integrations", async (req, res) => {
  const admin = await currentAdmin(req);
  if (!admin)
    return res.status(401).json({ error: "Unauthorized" });
  const providers = await listPaymentProviders();
  res.json({
    payments: providers,
    couriers: listCouriers(),
    email: { configured: Boolean(process.env.RESEND_API_KEY), provider: process.env.RESEND_API_KEY ? "Resend" : "Not configured" },
    webhookBase: `${process.env.APP_ORIGIN || "http://127.0.0.1:5173"}/api/webhooks`
  });
});
var webhooks_default = router6;

// src/worker/seed.ts
var SEED_CATEGORIES = [
  { key: "ceramics", label: "Ceramics", image: "/images/carafe.jpg", blurb: "Thrown and glazed by hand" },
  { key: "textiles", label: "Textiles", image: "/images/throw.jpg", blurb: "Washed linen and cotton" },
  { key: "lighting", label: "Lighting", image: "/images/lamp.jpg", blurb: "Warm, low and quiet" },
  { key: "kitchen", label: "Kitchen", image: "/images/board.jpg", blurb: "Tools for the table" },
  { key: "home", label: "Home", image: "/images/candle.jpg", blurb: "Small objects, large feeling" }
];
var SEED_PRODUCTS = [
  { slug: "pour-over-carafe", name: "Pour-over carafe", price: 68, category: "ceramics", image: "/images/carafe.jpg", badge: "Bestseller", short: "Matte stoneware, 750 ml", description: "A carafe shaped for the slow pour. The waist sits naturally in the hand and the lip is cut so the last drop lands in the cup, not on the table.", details: ["Holds 750 ml", "Dishwasher safe, though it prefers a rinse", "Each piece varies slightly in tone"], materials: "Stoneware with a matte sand glaze, fired at 1240°C in our Lisbon studio.", featured: 1, stock: 24, sku: "TRM-CR-001" },
  { slug: "speckled-mug-pair", name: "Speckled mug, pair", price: 54, category: "ceramics", image: "/images/mugs.jpg", short: "Oatmeal glaze, 320 ml each", description: "Two mugs with a generous handle and a lip that is thin enough to drink from well. The speckle comes from iron in the clay, so no two are alike.", details: ["Set of two", "320 ml each", "Microwave and dishwasher safe"], materials: "Iron-flecked stoneware with a satin oatmeal glaze.", options: { name: "Glaze", values: ["Oatmeal", "Ash", "Clay"] }, featured: 1, stock: 40, sku: "TRM-MG-002" },
  { slug: "washed-linen-throw", name: "Washed linen throw", price: 148, compareAt: 180, category: "textiles", image: "/images/throw.jpg", badge: "New", short: "Oat, 130 by 180 cm", description: "Heavyweight European flax, stone-washed until it drapes like something you have owned for years. The fringe is twisted by hand.", details: ["130 by 180 cm", "Softens further with every wash", "Woven in Portugal"], materials: "100% European flax linen, pre-washed. Machine wash cool, line dry.", options: { name: "Colour", values: ["Oat", "Charcoal", "Sage"] }, featured: 1, stock: 12, sku: "TRM-LN-003" },
  { slug: "walnut-serving-board", name: "Walnut serving board", price: 92, category: "kitchen", image: "/images/board.jpg", short: "Solid walnut, 60 cm", description: "A long board cut from a single piece of American black walnut, with a handle turned to sit comfortably in the palm. Finished with food-safe oil.", details: ["60 by 14 cm", "Hand wash and oil occasionally", "Grain and colour vary"], materials: "Solid American black walnut, finished with beeswax and mineral oil.", featured: 1, stock: 8, sku: "TRM-WB-004" },
  { slug: "amber-soy-candle", name: "Soy candle, cedar and fig", price: 38, category: "home", image: "/images/candle.jpg", badge: "Bestseller", short: "Amber glass, 50 hours", description: "Dry cedar, green fig and a little smoke. Poured by hand in small batches into reusable amber glass with a cotton wick that burns clean.", details: ["Approximately 50 hours", "Reusable glass with a wooden lid", "Trim the wick to 5 mm before each burn"], materials: "Soy wax, cotton wick, essential and fine fragrance oils.", options: { name: "Scent", values: ["Cedar and fig", "Tobacco leaf", "Sea salt"] }, stock: 60, sku: "TRM-CD-005" },
  { slug: "brass-table-lamp", name: "Brass table lamp", price: 240, category: "lighting", image: "/images/lamp.jpg", short: "Brushed brass, linen shade", description: "A small lamp with a tapered brass base and a natural linen shade that turns any bulb warm. Made for a bedside or a desk corner.", details: ["42 cm tall", "E27 fitting, bulb included", "Inline dimmer switch"], materials: "Brushed solid brass base, natural linen shade on a steel frame.", featured: 1, stock: 6, sku: "TRM-LP-006" },
  { slug: "terracotta-vase", name: "Tall terracotta vase", price: 76, category: "ceramics", image: "/images/vase.jpg", short: "Unglazed, 34 cm", description: "A tall bottle vase with a narrow neck for a single branch. Left unglazed so the clay keeps its soft, chalky surface.", details: ["34 cm tall", "Water resistant interior", "Wipe clean"], materials: "Red earthenware, sealed inside.", stock: 15, sku: "TRM-VS-007" },
  { slug: "waffle-towel-set", name: "Waffle towel set", price: 86, category: "textiles", image: "/images/towels.jpg", short: "Three towels, cotton", description: "A loose waffle weave that dries fast and feels light on the skin. Gets fluffier with washing, not thinner.", details: ["Two bath, one hand towel", "Long-staple Turkish cotton", "Machine wash warm"], materials: "100% long-staple cotton, 350 gsm.", options: { name: "Colour", values: ["Ivory", "Stone", "Moss"] }, featured: 1, stock: 20, sku: "TRM-TW-008" },
  { slug: "glass-carafe-set", name: "Glass carafe and tumbler", price: 44, category: "kitchen", image: "/images/glass.jpg", short: "Borosilicate, 1 l", description: "A bedside carafe with a tumbler that doubles as its lid. Thin, light and surprisingly tough.", details: ["1 litre carafe, 250 ml tumbler", "Heat resistant", "Dishwasher safe"], materials: "Mouth-blown borosilicate glass.", stock: 30, sku: "TRM-GL-009" },
  { slug: "linen-apron", name: "Linen apron", price: 58, category: "textiles", image: "/images/apron.jpg", short: "Sage, cross-back", description: "A cross-back apron that stays on the shoulders without a neck strap. Deep front pocket, long ties, no fuss.", details: ["One size", "Cross-back straps", "Front pocket"], materials: "100% washed linen.", options: { name: "Colour", values: ["Sage", "Natural", "Charcoal"] }, stock: 18, sku: "TRM-AP-010" },
  { slug: "soapstone-incense-holder", name: "Soapstone incense holder", price: 32, category: "home", image: "/images/incense.jpg", badge: "Low stock", short: "Hand-carved stone", description: "A pebble of black soapstone with a single hole, carved and polished by hand. Heavy enough to stay put, small enough to travel.", details: ["Approximately 9 cm across", "Fits standard sticks", "Wipe clean"], materials: "Natural soapstone. Each one is a slightly different shape.", stock: 4, sku: "TRM-IC-011" }
];

// server/seed.ts
init_auth();
init_models();
var PKR_PRICES = {
  "pour-over-carafe": { price: 12499 },
  "speckled-mug-pair": { price: 8900 },
  "washed-linen-throw": { price: 24900, compareAt: 32000 },
  "walnut-serving-board": { price: 16500 },
  "amber-soy-candle": { price: 6450 },
  "brass-table-lamp": { price: 42900 },
  "terracotta-vase": { price: 11900 },
  "waffle-towel-set": { price: 13900 },
  "glass-carafe-set": { price: 7450 },
  "linen-apron": { price: 9800 },
  "soapstone-incense-holder": { price: 4900 }
};
var CMS_SEED = [
  { key: "about", title: "About TRIMORA", body: `TRIMORA TRADERS is a Pakistani house of considered objects. We work with small studios and independent makers to bring ceramics, textiles and lighting into homes across the country.

Every piece is chosen for the way it wears, not the way it photographs.` },
  { key: "contact", title: "Contact", body: `Care team: care@trimoratraders.pk
Phone: +92 300 0000000
Hours: Monday to Saturday, 10am – 7pm PKT.` },
  { key: "faq", title: "Frequently asked questions", body: `How long does delivery take?
Standard delivery is 3–5 working days for major cities and 5–7 working days elsewhere. Timings come from the courier, not from us.

Do you offer cash on delivery?
Yes, on eligible orders and cities.

Can I return an item?
Request a return from your account once the order has shipped.` },
  { key: "shipping", title: "Shipping policy", body: "Orders are dispatched from Lahore within one working day of confirmation. Delivery estimates are provided by the courier and are not guaranteed dates." },
  { key: "returns", title: "Returns policy", body: "Request a return within 7 days of delivery from your account. Items must be unused and in their original packaging. Refunds are recorded only after the item is received and inspected." },
  { key: "privacy", title: "Privacy policy", body: "We store only the information needed to fulfil your order and operate your account. Card data never touches our servers; payments are handled by the configured gateway." },
  { key: "terms", title: "Terms of service", body: "By placing an order you agree to these terms. Prices are in Pakistani Rupees and include applicable taxes unless stated otherwise." }
];
async function seedIfEmpty() {
  const adminEmail = (process.env.ADMIN_EMAIL || "muhammadibsam63@gmail.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ibsam6447";
  const admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || "Administrator",
      email: adminEmail,
      password_hash: await hashPassword(adminPassword),
      role: "super_admin"
    });
    console.log(`[seed] admin created: ${adminEmail}`);
  }
  if (await Category.countDocuments() === 0) {
    await Category.insertMany(SEED_CATEGORIES.map((c, index) => ({
      key: c.key,
      label: c.label,
      image: c.image,
      blurb: c.blurb,
      sort_order: index,
      visible: true
    })));
    console.log(`[seed] ${SEED_CATEGORIES.length} categories`);
  }
  if (await Product.countDocuments() === 0) {
    await Product.insertMany(SEED_PRODUCTS.map((p) => {
      const pricing = PKR_PRICES[p.slug];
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
        price_approved: false
      };
    }));
    console.log(`[seed] ${SEED_PRODUCTS.length} products (PKR prices awaiting administrator approval)`);
  }
  const migration = await Setting.findOne({ key: "pkr_price_migration" }).lean();
  if (!migration) {
    for (const [slug, pricing] of Object.entries(PKR_PRICES)) {
      await Product.updateOne({ slug }, { $set: { price: pricing.price, compare_at: pricing.compareAt ?? null, price_approved: false, updated_at: new Date } });
    }
    await Setting.create({ key: "pkr_price_migration", value: { at: new Date, note: "USD catalogue replaced with explicit PKR list prices; awaiting admin approval." } });
    console.log("[seed] PKR price migration applied");
  }
  if (!await Setting.findOne({ key: "shipping" })) {
    await Setting.create({ key: "shipping", value: DEFAULT_SHIPPING });
  }
  if (!await Setting.findOne({ key: "announcement" })) {
    await Setting.create({ key: "announcement", value: "Complimentary delivery on orders over Rs. 10,000" });
  }
  if (!await Setting.findOne({ key: "cod" })) {
    await Setting.create({ key: "cod", value: { enabled: true, maxOrder: 150000, blockedCities: [] } });
  }
  for (const page of CMS_SEED) {
    if (!await Page.findOne({ key: page.key })) {
      await Page.create({ ...page, status: "draft" });
    }
  }
}

// server/app.ts
var DB_NAME = process.env.MONGODB_DB || "trimora";
function allowedOrigins() {
  const origins = [
    process.env.APP_ORIGIN || "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173"
  ];
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host)
      origins.push(`https://${host}`);
  }
  if (process.env.VERCEL_BRANCH_URL)
    origins.push(`https://${process.env.VERCEL_BRANCH_URL}`);
  return origins;
}
var connection = null;
async function connectDatabase() {
  if (mongoose6.connection.readyState === 1)
    return mongoose6;
  const uri = process.env.MONGODB_URI;
  if (!uri)
    throw new Error("MONGODB_URI is not set.");
  if (!connection) {
    connection = mongoose6.connect(uri, { dbName: DB_NAME, serverSelectionTimeoutMS: 15000 }).then(async (m) => {
      await seedIfEmpty();
      return m;
    }).catch((error) => {
      connection = null;
      throw error;
    });
  }
  return connection;
}
function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  app.use(cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins().includes(origin)),
    credentials: true
  }));
  app.use(cookieParser());
  app.use("/api/webhooks", express.raw({ type: "*/*", limit: "1mb" }));
  app.use("/api", webhooks_default);
  app.use(express.json({ limit: "64kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      database: mongoose6.connection.name,
      state: mongoose6.connection.readyState === 1 ? "connected" : "disconnected",
      currency: "PKR",
      integrations: {
        email: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
        jazzcash: Boolean(process.env.JAZZCASH_MERCHANT_ID && process.env.JAZZCASH_INTEGRITY_SALT),
        easypaisa: Boolean(process.env.EASYPAISA_STORE_ID),
        card: Boolean(process.env.CARD_API_KEY)
      }
    });
  });
  app.use("/api", public_default);
  app.use("/api", auth_default);
  app.use("/api", account_default);
  app.use("/api", orders_default);
  app.use("/api/admin", admin_default);
  app.use("/api", (_req, res) => res.status(404).json({ error: "Not found." }));
  app.use((error, _req, res, _next) => {
    if (error?.type === "entity.too.large")
      return res.status(413).json({ error: "Request is too large." });
    if (error instanceof SyntaxError)
      return res.status(400).json({ error: "Malformed JSON." });
    if (error?.code === 11000)
      return res.status(409).json({ error: "That record already exists." });
    if (error?.name === "ValidationError")
      return res.status(400).json({ error: "Invalid data." });
    console.error("[server]", error);
    res.status(500).json({ error: "Server error." });
  });
  return app;
}

// server/vercel-handler.ts
var app = createApp();
async function handler(req, res) {
  try {
    await connectDatabase();
  } catch (error) {
    console.error("[api] database unavailable:", error instanceof Error ? error.message : error);
    res.status(503).json({ error: "Database unavailable. Try again shortly." });
    return;
  }
  return app(req, res);
}
export {
  handler as default
};
