import crypto from 'node:crypto'

import { getSettings } from '../settings'

export type PaymentProviderId = 'cod' | 'bank_transfer' | 'jazzcash' | 'easypaisa' | 'card'

export interface PaymentProviderStatus {
  id: PaymentProviderId
  label: string
  description: string
  enabled: boolean
  mode: 'live' | 'sandbox' | 'not_configured' | 'always'
  /** Merchant setup still required before this provider can take money. */
  requirements: string[]
  instructions?: string
  /** Where the customer is sent / where to POST when initiating. */
  actionUrl?: string
}

export class IntegrationNotConfigured extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'IntegrationNotConfigured'
  }
}

const env = (key: string) => (process.env[key] || '').trim()

export const JAZZCASH_SANDBOX = 'https://sandbox.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction'
export const JAZZCASH_LIVE = 'https://payments.jazzcash.com.pk/ApplicationAPI/API/2.0/Purchase/DoMWalletTransaction'

export function jazzcashConfigured(): boolean {
  return Boolean(env('JAZZCASH_MERCHANT_ID') && env('JAZZCASH_PASSWORD') && env('JAZZCASH_INTEGRITY_SALT'))
}

export function easypaisaConfigured(): boolean {
  return Boolean(env('EASYPAISA_STORE_ID') && env('EASYPAISA_HASH_KEY'))
}

export function cardConfigured(): boolean {
  return Boolean(env('CARD_GATEWAY') && env('CARD_API_KEY') && env('CARD_API_SECRET'))
}

/**
 * JazzCash secure hash: HMAC-SHA256 over the alphabetically sorted parameter
 * values joined by "&", keyed with the merchant integrity salt.
 */
export function jazzcashSecureHash(fields: Record<string, string>, salt: string): string {
  const ordered = Object.keys(fields)
    .filter((key) => key.startsWith('pp_'))
    .sort()
    .map((key) => fields[key])
    .join('&')
  return crypto.createHmac('sha256', salt).update(ordered).digest('hex').toUpperCase()
}

/** Easypaisa merchant hash over the documented request fields. */
export function easypaisaHash(fields: Record<string, string>, hashKey: string): string {
  const ordered = Object.keys(fields)
    .filter((key) => key !== 'hash')
    .sort()
    .map((key) => fields[key])
    .join('&')
  return crypto.createHmac('sha256', hashKey).update(ordered).digest('base64')
}

export function verifyHmac(secret: string, payload: string, signature: string): boolean {
  if (!secret || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  const a = Buffer.from(expected)
  const b = Buffer.from(signature.toLowerCase())
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function listPaymentProviders(): Promise<PaymentProviderStatus[]> {
  const settings = await getSettings()
  const bank = settings.bank || {}
  const bankReady = Boolean(bank.enabled && bank.bank_name && bank.account_number && bank.iban)
  const cod = settings.cod || {}
  const mode = (configured: boolean, sandboxKey: string): PaymentProviderStatus['mode'] =>
    configured ? (env(sandboxKey) === 'true' ? 'sandbox' : 'live') : 'not_configured'

  return [
    {
      id: 'cod',
      label: 'Cash on delivery',
      description: 'Pay the courier in cash when your parcel arrives.',
      enabled: cod.enabled !== false,
      mode: 'always',
      requirements: cod.enabled === false ? ['Cash on delivery is disabled in store settings.'] : [],
      instructions: `Available on orders up to Rs. ${Number(cod.maxOrder || 150000).toLocaleString('en-PK')}.`,
    },
    {
      id: 'bank_transfer',
      label: 'Bank transfer',
      description: 'Transfer to our business account and submit the reference for verification.',
      enabled: bankReady,
      mode: bankReady ? 'always' : 'not_configured',
      requirements: bankReady ? [] : ['Add bank name, account number and IBAN in Admin → Settings → Payments.'],
      instructions: bankReady
        ? `${bank.bank_name} · ${bank.account_title} · ${bank.account_number} · IBAN ${bank.iban}`
        : undefined,
    },
    {
      id: 'jazzcash',
      label: 'JazzCash',
      description: 'Pay with a JazzCash mobile wallet.',
      enabled: jazzcashConfigured(),
      mode: mode(jazzcashConfigured(), 'JAZZCASH_SANDBOX'),
      requirements: jazzcashConfigured()
        ? []
        : ['JAZZCASH_MERCHANT_ID', 'JAZZCASH_PASSWORD', 'JAZZCASH_INTEGRITY_SALT', 'JAZZCASH_RETURN_URL'],
      actionUrl: env('JAZZCASH_SANDBOX') === 'true' ? JAZZCASH_SANDBOX : JAZZCASH_LIVE,
      instructions: jazzcashConfigured() ? undefined : 'Merchant credentials are not configured. This method stays disabled until they are.',
    },
    {
      id: 'easypaisa',
      label: 'Easypaisa',
      description: 'Pay with an Easypaisa mobile wallet.',
      enabled: easypaisaConfigured(),
      mode: mode(easypaisaConfigured(), 'EASYPAISA_SANDBOX'),
      requirements: easypaisaConfigured() ? [] : ['EASYPAISA_STORE_ID', 'EASYPAISA_HASH_KEY', 'EASYPAISA_RETURN_URL'],
      instructions: easypaisaConfigured() ? undefined : 'Merchant credentials are not configured. This method stays disabled until they are.',
    },
    {
      id: 'card',
      label: 'Debit / credit card',
      description: 'Visa and Mastercard through a Pakistani payment gateway.',
      enabled: cardConfigured(),
      mode: mode(cardConfigured(), 'CARD_SANDBOX'),
      requirements: cardConfigured() ? [] : ['CARD_GATEWAY', 'CARD_API_KEY', 'CARD_API_SECRET', 'CARD_RETURN_URL'],
      actionUrl: env('CARD_CHECKOUT_URL') || undefined,
      instructions: cardConfigured() ? undefined : 'A card gateway merchant account is required. Cards stay disabled until configured.',
    },
  ]
}

export async function isPaymentMethodAvailable(id: PaymentProviderId): Promise<boolean> {
  const providers = await listPaymentProviders()
  return Boolean(providers.find((p) => p.id === id)?.enabled)
}

export interface Initiation {
  provider: PaymentProviderId
  reference: string
  amount: number
  email: string
  phone?: string | null
  description: string
  returnUrl: string
}

export interface InitiationResult {
  kind: 'redirect' | 'instructions' | 'confirmation'
  actionUrl?: string
  fields?: Record<string, string>
  message: string
}

/**
 * Starts a hosted payment. Only providers with verified merchant credentials
 * can produce a redirect; nothing is ever simulated as a successful payment.
 */
export async function initiatePayment(input: Initiation): Promise<InitiationResult> {
  if (input.provider === 'cod') {
    return { kind: 'confirmation', message: 'Cash will be collected by the courier on delivery.' }
  }
  if (input.provider === 'bank_transfer') {
    const settings = await getSettings()
    const bank = settings.bank || {}
    if (!(await isPaymentMethodAvailable('bank_transfer'))) throw new IntegrationNotConfigured('Bank transfer is not configured.')
    return {
      kind: 'instructions',
      message: `Transfer Rs. ${input.amount.toLocaleString('en-PK')} to ${bank.bank_name}, ${bank.account_title}, ${bank.account_number} (IBAN ${bank.iban}). Reference: ${input.reference}. Then submit the bank reference from your order page for verification.`,
    }
  }

  if (input.provider === 'jazzcash') {
    if (!jazzcashConfigured()) throw new IntegrationNotConfigured('JazzCash merchant credentials are not configured.')
    const now = new Date()
    const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}${String(now.getSeconds()).padStart(2, '0')}`
    const fields: Record<string, string> = {
      pp_Version: '1.1',
      pp_TxnType: 'MWALLET',
      pp_Language: 'EN',
      pp_MerchantID: env('JAZZCASH_MERCHANT_ID'),
      pp_SubMerchantID: '',
      pp_Password: env('JAZZCASH_PASSWORD'),
      pp_BankID: 'TBANK',
      pp_ProductID: 'RETL',
      pp_TxnRefNo: `T${stamp}${input.reference.replace(/[^A-Z0-9]/gi, '').slice(-6)}`.slice(0, 20),
      pp_Amount: String(input.amount * 100),
      pp_TxnCurrency: 'PKR',
      pp_TxnDateTime: stamp,
      pp_BillReference: input.reference.slice(0, 20),
      pp_Description: input.description.slice(0, 100),
      pp_TxnExpiryDateTime: stamp,
      pp_ReturnURL: input.returnUrl,
      pp_SecureHash: '',
    }
    fields.pp_SecureHash = jazzcashSecureHash(fields, env('JAZZCASH_INTEGRITY_SALT'))
    return {
      kind: 'redirect',
      actionUrl: env('JAZZCASH_SANDBOX') === 'true' ? JAZZCASH_SANDBOX : JAZZCASH_LIVE,
      fields,
      message: 'You are being redirected to JazzCash.',
    }
  }

  if (input.provider === 'easypaisa') {
    if (!easypaisaConfigured()) throw new IntegrationNotConfigured('Easypaisa merchant credentials are not configured.')
    const fields: Record<string, string> = {
      storeId: env('EASYPAISA_STORE_ID'),
      orderId: input.reference,
      transactionAmount: String(input.amount),
      transactionType: 'MA',
      mobileAccountNo: input.phone || '',
      emailAddress: input.email,
      postBackURL: input.returnUrl,
    }
    fields.hash = easypaisaHash(fields, env('EASYPAISA_HASH_KEY'))
    return {
      kind: 'redirect',
      actionUrl: env('EASYPAISA_CHECKOUT_URL') || '',
      fields,
      message: 'You are being redirected to Easypaisa.',
    }
  }

  if (input.provider === 'card') {
    if (!cardConfigured()) throw new IntegrationNotConfigured('A card gateway merchant account is not configured.')
    // The gateway's hosted checkout owns card data; the store never sees a PAN.
    const fields: Record<string, string> = {
      amount: String(input.amount),
      currency: 'PKR',
      reference: input.reference,
      description: input.description,
      return_url: input.returnUrl,
    }
    fields.signature = crypto
      .createHmac('sha256', env('CARD_API_SECRET'))
      .update(Object.keys(fields).sort().map((k) => fields[k]).join('&'))
      .digest('hex')
    return {
      kind: 'redirect',
      actionUrl: env('CARD_CHECKOUT_URL') || '',
      fields,
      message: 'You are being redirected to the secure card gateway.',
    }
  }

  throw new IntegrationNotConfigured('Unknown payment method.')
}

/** Gateway callback verification. Returns the verified status or null. */
export function verifyPaymentCallback(provider: PaymentProviderId, body: Record<string, any>): { reference: string; status: 'paid' | 'failed' | 'pending'; amount?: number } | null {
  if (provider === 'jazzcash') {
    if (!jazzcashConfigured()) return null
    const fields: Record<string, string> = {}
    for (const [key, value] of Object.entries(body)) if (key.startsWith('pp_') && key !== 'pp_SecureHash') fields[key] = String(value ?? '')
    const expected = jazzcashSecureHash(fields, env('JAZZCASH_INTEGRITY_SALT'))
    if (expected !== String(body.pp_SecureHash || '').toUpperCase()) return null
    const code = String(body.pp_ResponseCode || '')
    const status = code === '000' ? 'paid' : code === '999' ? 'pending' : 'failed'
    return { reference: String(body.pp_BillReference || ''), status, amount: Number(body.pp_Amount || 0) / 100 }
  }
  if (provider === 'easypaisa') {
    if (!easypaisaConfigured()) return null
    const signature = String(body.hash || '')
    const fields: Record<string, string> = {}
    for (const [key, value] of Object.entries(body)) if (key !== 'hash') fields[key] = String(value ?? '')
    if (easypaisaHash(fields, env('EASYPAISA_HASH_KEY')) !== signature) return null
    const code = String(body.responseCode || '')
    return {
      reference: String(body.orderId || ''),
      status: code === '0000' || code === '000' ? 'paid' : 'failed',
      amount: Number(body.transactionAmount || 0),
    }
  }
  if (provider === 'card') {
    if (!cardConfigured()) return null
    const secret = env('CARD_WEBHOOK_SECRET')
    const raw = JSON.stringify(body)
    if (!verifyHmac(secret, raw, String(body.signature || ''))) return null
    const state = String(body.status || '').toLowerCase()
    return {
      reference: String(body.reference || ''),
      status: state === 'paid' || state === 'captured' ? 'paid' : state === 'pending' ? 'pending' : 'failed',
      amount: Number(body.amount || 0),
    }
  }
  return null
}

export function paymentProvidersPublic(statuses: PaymentProviderStatus[]) {
  return statuses.map(({ id, label, description, enabled, mode, requirements, instructions }) => ({
    id,
    label,
    description,
    enabled,
    mode,
    requirements,
    instructions,
  }))
}
