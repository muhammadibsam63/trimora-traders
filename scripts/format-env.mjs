import fs from 'node:fs'

const path = '.env'
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/)
const values = new Map()
for (const line of lines) {
  const match = line.match(/^([A-Z0-9_]+)=(.*)$/)
  if (match) values.set(match[1], match[2].replace(/^"(.*)"$/, '$1'))
}

const get = (key) => values.get(key) ?? ''
const requireKey = (key) => {
  if (!values.has(key)) throw new Error(`Refusing to rewrite .env: ${key} is missing`)
  return values.get(key)
}

const core = [
  '# ---------------------------------------------------------------------------',
  '# TRIMORA TRADERS — local configuration (git-ignored, never commit)',
  '# ---------------------------------------------------------------------------',
  '',
  'NODE_ENV=development',
  `PORT=${requireKey('PORT')}`,
  `APP_ORIGIN=${requireKey('APP_ORIGIN')}`,
  '',
  '# --- MongoDB Atlas (server-side only) --------------------------------------',
  `MONGODB_URI=${requireKey('MONGODB_URI')}`,
  `MONGODB_DB=${requireKey('MONGODB_DB')}`,
  '',
  '# --- Sessions --------------------------------------------------------------',
  `SESSION_SECRET=${requireKey('SESSION_SECRET')}`,
  '',
  '# --- Seeded administrator --------------------------------------------------',
  `ADMIN_EMAIL=${requireKey('ADMIN_EMAIL')}`,
  `ADMIN_PASSWORD=${requireKey('ADMIN_PASSWORD')}`,
  `ADMIN_NAME=${requireKey('ADMIN_NAME')}`,
  '',
  '# --- Frontend -> API (development only; also in .env.development.local) ----',
  '# VITE_API_BASE is read by Vite, not the API server.',
  '',
  '# --- Transactional email ---------------------------------------------------',
  '# Only RESEND_API_KEY is missing. Password reset returns an honest 503 until',
  '# a real provider key is supplied.',
  `RESEND_API_KEY=${get('RESEND_API_KEY')}`,
  `EMAIL_FROM=${get('EMAIL_FROM')}`,
]

const payments = [
  '',
  '# --- JazzCash (merchant credentials required) ------------------------------',
  '# Apply at https://www.jazzcash.com.pk (business/merchant onboarding).',
  `JAZZCASH_MERCHANT_ID=${get('JAZZCASH_MERCHANT_ID')}`,
  `JAZZCASH_PASSWORD=${get('JAZZCASH_PASSWORD')}`,
  `JAZZCASH_INTEGRITY_SALT=${get('JAZZCASH_INTEGRITY_SALT')}`,
  `JAZZCASH_SANDBOX=${get('JAZZCASH_SANDBOX') || 'true'}`,
  `JAZZCASH_RETURN_URL=${get('JAZZCASH_RETURN_URL')}`,
  '',
  '# --- Easypaisa (merchant credentials required) -----------------------------',
  '# Apply at https://easypay.easypaisa.com.pk (merchant integration).',
  `EASYPAISA_STORE_ID=${get('EASYPAISA_STORE_ID')}`,
  `EASYPAISA_HASH_KEY=${get('EASYPAISA_HASH_KEY')}`,
  `EASYPAISA_CHECKOUT_URL=${get('EASYPAISA_CHECKOUT_URL')}`,
  `EASYPAISA_SANDBOX=${get('EASYPAISA_SANDBOX') || 'true'}`,
  '',
  '# --- Card gateway (hosted checkout) ----------------------------------------',
  '# The gateway supplies CARD_CHECKOUT_URL, API keys and the webhook secret.',
  `CARD_GATEWAY=${get('CARD_GATEWAY') || 'safepay'}`,
  `CARD_API_KEY=${get('CARD_API_KEY')}`,
  `CARD_API_SECRET=${get('CARD_API_SECRET')}`,
  `CARD_CHECKOUT_URL=${get('CARD_CHECKOUT_URL')}`,
  `CARD_WEBHOOK_SECRET=${get('CARD_WEBHOOK_SECRET')}`,
  `CARD_SANDBOX=${get('CARD_SANDBOX') || 'true'}`,
]

const couriers = [['LEOPARDS', 'Leopards Courier'], ['POSTEX', 'PostEx'], ['TCS', 'TCS'], ['MP', 'M&P'], ['TRAX', 'Trax'], ['BLUEEX', 'BlueEX']]
const courierLines = ['', '# --- Couriers ---------------------------------------------------------------', '# Webhook secrets are generated locally and shared with the courier account.', '# API booking switches on only when both the endpoint and key are set.']
for (const [key, label] of couriers) {
  courierLines.push(
    '',
    `# ${label}`,
    `COURIER_${key}_API_URL=${get(`COURIER_${key}_API_URL`)}`,
    `COURIER_${key}_API_KEY=${get(`COURIER_${key}_API_KEY`)}`,
    `COURIER_${key}_WEBHOOK_SECRET=${requireKey(`COURIER_${key}_WEBHOOK_SECRET`)}`,
  )
}

fs.writeFileSync(path, [...core, ...payments, ...courierLines, ''].join('\n'))

// Verify every key survived the rewrite.
for (const key of values.keys()) {
  if (!fs.readFileSync(path, 'utf8').includes(`${key}=`)) throw new Error(`Lost ${key} while formatting`)
}
console.log(`Rewrote .env with ${values.size} keys; no values changed.`)
