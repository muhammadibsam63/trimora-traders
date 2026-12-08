import crypto from 'node:crypto'
import fs from 'node:fs'

const path = '.env'
let text = fs.existsSync(path) ? fs.readFileSync(path, 'utf8') : ''
const existing = new Map()
for (const line of text.split(/\r?\n/)) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (match) existing.set(match[1], match[2])
}

const origin = existing.get('APP_ORIGIN') || 'http://127.0.0.1:5173'
const secret = () => crypto.randomBytes(32).toString('hex')

// Values that can be configured without a merchant account. Credentials are
// deliberately left blank so the app keeps those providers disabled.
const plan = [
  ['NODE_ENV', 'development'],
  ['PORT', '4100'],
  ['APP_ORIGIN', origin],
  ['RESEND_API_KEY', ''],
  ['EMAIL_FROM', 'TRIMORA TRADERS <care@trimoratraders.pk>'],
  ['JAZZCASH_MERCHANT_ID', ''],
  ['JAZZCASH_PASSWORD', ''],
  ['JAZZCASH_INTEGRITY_SALT', ''],
  ['JAZZCASH_SANDBOX', 'true'],
  ['JAZZCASH_RETURN_URL', `${origin}/api/webhooks/payments/jazzcash`],
  ['EASYPAISA_STORE_ID', ''],
  ['EASYPAISA_HASH_KEY', ''],
  ['EASYPAISA_CHECKOUT_URL', ''],
  ['EASYPAISA_SANDBOX', 'true'],
  ['CARD_GATEWAY', 'safepay'],
  ['CARD_API_KEY', ''],
  ['CARD_API_SECRET', ''],
  ['CARD_CHECKOUT_URL', ''],
  ['CARD_WEBHOOK_SECRET', ''],
  ['CARD_SANDBOX', 'true'],
  ...[
    'LEOPARDS',
    'POSTEX',
    'TCS',
    'MP',
    'TRAX',
    'BLUEEX',
  ].flatMap((courier) => [
    [`COURIER_${courier}_API_URL`, ''],
    [`COURIER_${courier}_API_KEY`, ''],
    [`COURIER_${courier}_WEBHOOK_SECRET`, existing.get(`COURIER_${courier}_WEBHOOK_SECRET`) || secret()],
  ]),
]

const added = []
for (const [key, value] of plan) {
  if (!existing.has(key)) {
    text += `${key}=${value}\n`
    existing.set(key, value)
    added.push(key)
  }
}

fs.writeFileSync(path, text)

const couriers = ['LEOPARDS', 'POSTEX', 'TCS', 'MP', 'TRAX', 'BLUEEX']
const report = {
  added: added.length,
  addedKeys: added,
  blankCredentials: plan.filter(([key, value]) => value === '').map(([key]) => key),
  configured: {
    emailFrom: Boolean(existing.get('EMAIL_FROM')),
    sandboxFlags: ['JAZZCASH_SANDBOX', 'EASYPAISA_SANDBOX', 'CARD_SANDBOX'].map((k) => `${k}=${existing.get(k)}`),
    webhookSecretsSet: couriers.filter((c) => Boolean(existing.get(`COURIER_${c}_WEBHOOK_SECRET`))).length,
  },
}
console.log(JSON.stringify(report, null, 2))
