/** Central PKR formatting. The store never renders USD. */
export const CURRENCY = 'PKR'

export const toRupees = (value: unknown): number => {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? Math.round(n) : 0
}

/** Rs. 12,499 */
export const money = (value: unknown): string => `Rs. ${toRupees(value).toLocaleString('en-PK')}`

/** PKR 12,499 */
export const moneyLong = (value: unknown): string => `PKR ${toRupees(value).toLocaleString('en-PK')}`

/** 12499 (for numeric inputs) */
export const pkrNumber = (value: unknown): string => String(toRupees(value))
