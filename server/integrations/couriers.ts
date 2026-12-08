import { verifyHmac } from './payments'

export type CourierId = 'leopards' | 'tcs' | 'postex' | 'mp' | 'trax' | 'blueex' | 'manual'

export interface CourierDefinition {
  id: CourierId
  label: string
  trackingUrl: (trackingNumber: string) => string
  envPrefix: string
  /** Official merchant portal where credentials are requested. */
  portal: string
  notes: string
}

export const COURIERS: CourierDefinition[] = [
  {
    id: 'leopards',
    label: 'Leopards Courier',
    trackingUrl: (n) => `https://www.leopardscourier.com/tracking?trackingNumber=${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_LEOPARDS',
    portal: 'https://www.leopardscourier.com',
    notes: 'API booking uses the merchant API key issued by Leopards.',
  },
  {
    id: 'tcs',
    label: 'TCS',
    trackingUrl: (n) => `https://www.tcs.com.pk/tracking?consignment=${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_TCS',
    portal: 'https://www.tcs.com.pk',
    notes: 'Requires a TCS corporate account and API access.',
  },
  {
    id: 'postex',
    label: 'PostEx',
    trackingUrl: (n) => `https://postex.pk/tracking?tracking_number=${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_POSTEX',
    portal: 'https://postex.pk',
    notes: 'PostEx provides a merchant API and COD settlement reports.',
  },
  {
    id: 'mp',
    label: 'M&P',
    trackingUrl: (n) => `https://www.mulphilog.com/tracking?cn=${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_MP',
    portal: 'https://www.mulphilog.com',
    notes: 'M&P (Mulphi) requires a business account for API tracking.',
  },
  {
    id: 'trax',
    label: 'Trax',
    trackingUrl: (n) => `https://trax.pk/tracking/${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_TRAX',
    portal: 'https://trax.pk',
    notes: 'Trax offers merchant integration on request.',
  },
  {
    id: 'blueex',
    label: 'BlueEX',
    trackingUrl: (n) => `https://blueex.net/tracking?tracking_number=${encodeURIComponent(n)}`,
    envPrefix: 'COURIER_BLUEEX',
    portal: 'https://blueex.net',
    notes: 'BlueEX provides a booking API for registered merchants.',
  },
  {
    id: 'manual',
    label: 'Manual / other courier',
    trackingUrl: (n) => (n ? `https://www.google.com/search?q=${encodeURIComponent(n + ' tracking')}` : ''),
    envPrefix: 'COURIER_MANUAL',
    portal: '',
    notes: 'Book on the courier portal, then paste the consignment number here. Events are labelled as admin-entered.',
  },
]

export class CourierNotConfigured extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CourierNotConfigured'
  }
}

const env = (key: string) => (process.env[key] || '').trim()

export function courierDefinition(id: string): CourierDefinition | undefined {
  return COURIERS.find((c) => c.id === id)
}

export function courierConfigured(id: string): boolean {
  const courier = courierDefinition(id)
  if (!courier || courier.id === 'manual') return true
  return Boolean(env(`${courier.envPrefix}_API_KEY`) && env(`${courier.envPrefix}_API_URL`))
}

export function listCouriers() {
  return COURIERS.map((c) => ({
    id: c.id,
    label: c.label,
    configured: courierConfigured(c.id),
    booking: c.id === 'manual' ? 'manual' : courierConfigured(c.id) ? 'api' : 'unavailable',
    portal: c.portal,
    notes: c.notes,
    requirements:
      c.id === 'manual'
        ? []
        : courierConfigured(c.id)
          ? []
          : [`${c.envPrefix}_API_KEY`, `${c.envPrefix}_API_URL`, `${c.envPrefix}_WEBHOOK_SECRET`],
  }))
}

export interface BookingInput {
  courier: string
  orderReference: string
  consignee: { name: string; phone: string; address: string; city: string }
  pieces: number
  weightGrams: number
  codAmount: number
  description: string
}

export interface BookingResult {
  trackingNumber: string
  trackingUrl: string
}

/**
 * Books a parcel with the operator-supplied, verified courier endpoint. Without
 * credentials the caller must fall back to manual booking; nothing is invented.
 */
export async function bookShipment(input: BookingInput): Promise<BookingResult> {
  const courier = courierDefinition(input.courier)
  if (!courier) throw new CourierNotConfigured('Unknown courier.')
  if (!courierConfigured(courier.id)) {
    throw new CourierNotConfigured(`${courier.label} API credentials are not configured. Book manually and paste the consignment number.`)
  }
  if (courier.id === 'manual') throw new CourierNotConfigured('Manual courier bookings need a consignment number.')

  const response = await fetch(env(`${courier.envPrefix}_API_URL`), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${env(`${courier.envPrefix}_API_KEY`)}`,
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
      description: input.description,
    }),
  })
  if (!response.ok) throw new Error(`${courier.label} rejected the booking (${response.status}).`)
  const data = (await response.json().catch(() => ({}))) as any
  const trackingNumber = String(data.tracking_number || data.trackingNumber || data.cn || '')
  if (!trackingNumber) throw new Error(`${courier.label} did not return a consignment number.`)
  return { trackingNumber, trackingUrl: courier.trackingUrl(trackingNumber) }
}

/** Verifies an inbound courier webhook against its per-courier secret. */
export function verifyCourierWebhook(id: string, rawBody: string, signature: string): boolean {
  const courier = courierDefinition(id)
  if (!courier) return false
  const secret = env(`${courier.envPrefix}_WEBHOOK_SECRET`)
  return Boolean(secret) && verifyHmac(secret, rawBody, signature)
}

export const TRACKING_STATUSES = [
  'info_received',
  'booked',
  'picked_up',
  'dispatched',
  'in_transit',
  'at_facility',
  'out_for_delivery',
  'delivered',
  'attempted',
  'exception',
  'rescheduled',
  'returned',
  'cancelled',
] as const

export const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned'] as const
export const PAYMENT_STATUSES = ['unpaid', 'pending', 'processing', 'authorized', 'paid', 'failed', 'cancelled', 'partially_refunded', 'refunded'] as const
