import crypto from 'node:crypto'

import { Router } from 'express'

import {
  clearSession,
  currentAdmin,
  currentCustomer,
  hashPassword,
  setSession,
  validEmail,
  verifyPassword,
} from '../auth'
import { emailConfigured, sendEmail, wrapEmail } from '../email'
import { Activity, Admin, Token, User } from '../models'
import { rateLimit } from '../rate-limit'
import { serializeCustomer } from '../serialize'

const router = Router()

const origin = () => (process.env.APP_ORIGIN || 'http://127.0.0.1:5173').replace(/\/$/, '')

function clientKey(req: any, scope: string) {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip || 'unknown'
  return `${scope}:${ip}`
}

async function issueToken(userId: string, purpose: 'reset' | 'verify', ttlMs: number) {
  const raw = crypto.randomBytes(32).toString('hex')
  const token_hash = crypto.createHash('sha256').update(raw).digest('hex')
  await Token.deleteMany({ user_id: userId, purpose, used_at: null })
  await Token.create({ user_id: userId, token_hash, purpose, expires_at: new Date(Date.now() + ttlMs) })
  return raw
}

async function consumeToken(raw: string, purpose: 'reset' | 'verify') {
  if (typeof raw !== 'string' || raw.length < 20) return null
  const token_hash = crypto.createHash('sha256').update(raw).digest('hex')
  const token = await Token.findOne({ token_hash, purpose, used_at: null })
  if (!token) return null
  if (new Date(token.expires_at).getTime() < Date.now()) return null
  token.used_at = new Date()
  await token.save()
  return String(token.user_id)
}

router.post('/auth/signup', async (req, res) => {
  const { name, email, password, phone } = req.body || {}
  if (typeof name !== 'string' || !validEmail(email) || typeof password !== 'string') {
    return res.status(400).json({ error: 'Invalid input.' })
  }
  if (password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' })
  if (typeof phone === 'string' && phone.trim() && !/^(\+92|0)?3\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
    return res.status(400).json({ error: 'Enter a valid Pakistani mobile number.' })
  }

  const normalised = email.toLowerCase().trim()
  if (await User.exists({ email: normalised })) {
    return res.status(409).json({ error: 'An account with this email already exists.' })
  }

  const user = await User.create({
    name: name.trim().slice(0, 80),
    email: normalised,
    phone: typeof phone === 'string' ? phone.trim().slice(0, 30) : null,
    password_hash: await hashPassword(password),
  })

  let emailResult: { sent: boolean; error?: string; provider: string } = { sent: false, provider: 'none' }
  if (emailConfigured()) {
    const raw = await issueToken(String(user._id), 'verify', 24 * 60 * 60 * 1000)
    emailResult = await sendEmail({
      to: normalised,
      subject: 'Verify your TRIMORA account',
      html: wrapEmail('Confirm your email', 'Welcome to TRIMORA TRADERS. Confirm your email address to finish setting up your account.', {
        label: 'Verify email',
        href: `${origin()}/verify-email?token=${raw}`,
      }),
    })
  }

  setSession(res, 'customer', String(user._id))
  res.json({
    ok: true,
    user: serializeCustomer(user),
    email: { configured: emailConfigured(), sent: emailResult.sent, error: emailResult.sent ? undefined : emailResult.error },
  })
})

router.post('/auth/login', async (req, res) => {
  const limit = rateLimit(clientKey(req, 'login'), 10, 10 * 60 * 1000)
  if (!limit.allowed) return res.status(429).json({ error: `Too many attempts. Try again in ${limit.retryAfter} seconds.` })

  const { email, password } = req.body || {}
  if (!validEmail(email) || typeof password !== 'string') return res.status(400).json({ error: 'Invalid input.' })

  const user = await User.findOne({ email: email.toLowerCase().trim() })
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }
  if (user.status === 'suspended') return res.status(403).json({ error: 'This account is suspended. Contact support.' })

  setSession(res, 'customer', String(user._id))
  res.json({ ok: true, user: serializeCustomer(user) })
})

router.post('/auth/logout', (_req, res) => {
  clearSession(res, 'customer')
  res.json({ ok: true })
})

router.get('/auth/me', async (req, res) => {
  const user = await currentCustomer(req)
  res.json({ user: user ? serializeCustomer(user) : null })
})

router.post('/auth/forgot-password', async (req, res) => {
  const limit = rateLimit(clientKey(req, 'forgot'), 5, 15 * 60 * 1000)
  if (!limit.allowed) return res.status(429).json({ error: 'Too many requests. Try again shortly.' })
  const email = req.body?.email
  if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' })

  const normalised = email.toLowerCase().trim()
  const user = await User.findOne({ email: normalised })
  if (user) {
    const raw = await issueToken(String(user._id), 'reset', 60 * 60 * 1000)
    const result = await sendEmail({
      to: normalised,
      subject: 'Reset your TRIMORA password',
      html: wrapEmail('Reset your password', 'Use the link below to choose a new password. It expires in one hour. If you did not request this, ignore this email.', {
        label: 'Choose a new password',
        href: `${origin()}/reset-password?token=${raw}`,
      }),
    })
    await Activity.create({ actor: normalised, action: 'password_reset_requested', target: null, outcome: result.sent ? 'success' : 'email_failed', metadata: { error: result.error } }).catch(() => null)
    if (!result.sent) {
      return res.status(503).json({
        error: 'Password reset email could not be sent because transactional email is not configured. Contact the store directly.',
      })
    }
  }
  res.json({ ok: true, message: 'If an account exists, reset instructions will be sent.' })
})

router.post('/auth/reset-password', async (req, res) => {
  const { token, password } = req.body || {}
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ error: 'Password must be at least 8 characters.' })
  const userId = await consumeToken(token, 'reset')
  if (!userId) return res.status(400).json({ error: 'That reset link is invalid or has expired.' })
  const user = await User.findById(userId)
  if (!user) return res.status(400).json({ error: 'That reset link is invalid or has expired.' })
  user.password_hash = await hashPassword(password)
  await user.save()
  await sendEmail({
    to: user.email,
    subject: 'Your TRIMORA password was changed',
    html: wrapEmail('Password changed', 'Your password was changed and all password reset links have been invalidated. If this was not you, contact us immediately.'),
  }).catch(() => null)
  res.json({ ok: true })
})

router.post('/auth/verify-email', async (req, res) => {
  const userId = await consumeToken(req.body?.token, 'verify')
  if (!userId) return res.status(400).json({ error: 'That verification link is invalid or has expired.' })
  await User.updateOne({ _id: userId }, { $set: { verified: true } })
  res.json({ ok: true })
})

router.post('/auth/resend-verification', async (req, res) => {
  const user = await currentCustomer(req)
  if (!user) return res.status(401).json({ error: 'Sign in first.' })
  if ((user as any).verified) return res.json({ ok: true, message: 'Already verified.' })
  if (!emailConfigured()) return res.status(503).json({ error: 'Transactional email is not configured.' })
  const raw = await issueToken(String((user as any)._id), 'verify', 24 * 60 * 60 * 1000)
  const result = await sendEmail({
    to: (user as any).email,
    subject: 'Verify your TRIMORA account',
    html: wrapEmail('Confirm your email', 'Confirm your email address to finish setting up your account.', { label: 'Verify email', href: `${origin()}/verify-email?token=${raw}` }),
  })
  if (!result.sent) return res.status(502).json({ error: result.error || 'Email could not be sent.' })
  res.json({ ok: true })
})

// ── Administrator sessions ───────────────────────────────────────────────────

router.post('/admin/login', async (req, res) => {
  const limit = rateLimit(clientKey(req, 'admin-login'), 6, 15 * 60 * 1000)
  if (!limit.allowed) return res.status(429).json({ error: `Too many attempts. Try again in ${limit.retryAfter} seconds.` })

  const { email, password } = req.body || {}
  if (!validEmail(email) || typeof password !== 'string') return res.status(400).json({ error: 'Invalid input.' })

  const admin = await Admin.findOne({ email: email.toLowerCase().trim() })
  if (!admin || !(await verifyPassword(password, admin.password_hash))) {
    await Activity.create({ actor: email.toLowerCase(), action: 'admin_login_failed', target: null, outcome: 'failure' }).catch(() => null)
    return res.status(401).json({ error: 'Invalid administrator credentials.' })
  }
  if (admin.active === false) return res.status(403).json({ error: 'This administrator account is disabled.' })

  admin.last_login_at = new Date()
  await admin.save()
  setSession(res, 'admin', String(admin._id))
  await Activity.create({ actor: admin.email, action: 'admin_login', target: null })
  res.json({ ok: true, admin: { id: String(admin._id), email: admin.email, name: admin.name, role: admin.role } })
})

router.post('/admin/logout', (_req, res) => {
  clearSession(res, 'admin')
  res.json({ ok: true })
})

router.get('/admin/me', async (req, res) => {
  const admin = await currentAdmin(req)
  res.json({ admin: admin ? { id: String((admin as any)._id), email: (admin as any).email, name: (admin as any).name, role: (admin as any).role } : null })
})

router.post('/admin/password', async (req, res) => {
  const admin = await currentAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Unauthorized' })
  const { current, next } = req.body || {}
  if (typeof current !== 'string' || typeof next !== 'string' || next.length < 10) {
    return res.status(400).json({ error: 'New administrator passwords must be at least 10 characters.' })
  }
  const doc = await Admin.findById((admin as any)._id)
  if (!doc || !(await verifyPassword(current, doc.password_hash))) return res.status(401).json({ error: 'Current password is incorrect.' })
  doc.password_hash = await hashPassword(next)
  await doc.save()
  await Activity.create({ actor: doc.email, action: 'admin_password_change', target: null })
  res.json({ ok: true })
})

export default router
