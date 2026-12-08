/**
 * TRIMORA money layer.
 *
 * The store trades in Pakistani Rupees. Every amount is stored and calculated
 * as a whole-rupee integer so that no floating point drift can reach an
 * invoice, a payment request or a refund. The browser only ever formats values
 * produced here.
 */

export const CURRENCY = 'PKR' as const

/** Normalise any incoming amount to a safe whole-rupee integer. */
export function rupees(value: unknown, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(n)) return fallback
  return Math.round(n)
}

export function clampRupees(value: unknown, min = 0): number {
  return Math.max(min, rupees(value))
}

/** Rs. 12,499 */
export function formatPKR(value: unknown): string {
  const n = rupees(value)
  const sign = n < 0 ? '-' : ''
  return `${sign}Rs. ${Math.abs(n).toLocaleString('en-PK')}`
}

/** PKR 12,499 */
export function formatPKRLong(value: unknown): string {
  return formatPKR(value).replace('Rs.', 'PKR')
}

export interface ShippingConfig {
  flat: number
  freeThreshold: number
  expressFee: number
  codFee: number
  taxPercent: number
  remoteSurcharge: number
}

export const DEFAULT_SHIPPING: ShippingConfig = {
  flat: 350,
  freeThreshold: 10000,
  expressFee: 650,
  codFee: 0,
  taxPercent: 0,
  remoteSurcharge: 0,
}

export interface TotalsInput {
  subtotal: number
  discount?: number
  shipping?: number
  codFee?: number
  taxPercent?: number
}

export interface Totals {
  subtotal: number
  discount: number
  shipping: number
  codFee: number
  tax: number
  total: number
}

export function computeTotals({ subtotal, discount = 0, shipping = 0, codFee = 0, taxPercent = 0 }: TotalsInput): Totals {
  const safeSubtotal = Math.max(0, rupees(subtotal))
  const safeDiscount = Math.min(safeSubtotal, Math.max(0, rupees(discount)))
  const taxable = safeSubtotal - safeDiscount
  const tax = Math.max(0, Math.round((taxable * Math.max(0, taxPercent)) / 100))
  const safeShipping = Math.max(0, rupees(shipping))
  const safeCodFee = Math.max(0, rupees(codFee))
  return {
    subtotal: safeSubtotal,
    discount: safeDiscount,
    shipping: safeShipping,
    codFee: safeCodFee,
    tax,
    total: taxable + tax + safeShipping + safeCodFee,
  }
}

export function shippingFor(subtotal: number, config: ShippingConfig, method: 'standard' | 'express' = 'standard'): number {
  const base = method === 'express' ? config.expressFee : config.flat
  if (method === 'standard' && config.freeThreshold > 0 && subtotal >= config.freeThreshold) return 0
  return Math.max(0, rupees(base))
}
