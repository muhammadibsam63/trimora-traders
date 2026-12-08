const id = (doc: any) => String(doc._id)

export function serializeProduct(doc: any) {
  if (!doc) return null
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
    updated_at: doc.updated_at,
  }
}

export function serializeOrder(doc: any) {
  if (!doc) return null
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
    status_history: (doc.status_history || []).map((h: any) => ({
      status: h.status,
      note: h.note ?? null,
      by: h.by ?? null,
      at: h.at,
    })),
    shipment: doc.shipment
      ? {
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
          notes: doc.shipment.notes,
        }
      : null,
    created_at: doc.created_at,
    updated_at: doc.updated_at,
  }
}

export function serializeItem(doc: any) {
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
    line_total: (doc.price || 0) * (doc.quantity || 0),
  }
}

export function serializeCoupon(doc: any) {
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
    created_at: doc.created_at,
  }
}

export function serializeCustomer(doc: any) {
  return {
    id: id(doc),
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? null,
    verified: !!doc.verified,
    status: doc.status ?? 'active',
    notes: doc.notes ?? null,
    created_at: doc.created_at,
  }
}

export function serializeTrackingEvent(doc: any) {
  return {
    id: id(doc),
    status: doc.status,
    message: doc.message,
    location: doc.location,
    occurred_at: doc.occurred_at,
    source: doc.source,
    created_at: doc.created_at,
  }
}
