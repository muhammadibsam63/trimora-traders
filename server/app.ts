import cookieParser from 'cookie-parser'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'

import accountRoutes from './routes/account'
import adminRoutes from './routes/admin'
import authRoutes from './routes/auth'
import orderRoutes from './routes/orders'
import publicRoutes from './routes/public'
import webhookRoutes from './routes/webhooks'
import { seedIfEmpty } from './seed'

const DB_NAME = process.env.MONGODB_DB || 'trimora'

/**
 * Allowed browser origins. Local dev ports, the configured APP_ORIGIN and the
 * deployment's own Vercel hostnames are accepted, so the same build works on a
 * preview URL and on production without hardcoding either.
 */
function allowedOrigins(): string[] {
  const origins = [
    process.env.APP_ORIGIN || 'http://127.0.0.1:5173',
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
  ]
  for (const host of [process.env.VERCEL_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) origins.push(`https://${host}`)
  }
  if (process.env.VERCEL_BRANCH_URL) origins.push(`https://${process.env.VERCEL_BRANCH_URL}`)
  return origins
}

let connection: Promise<typeof mongoose> | null = null

/**
 * Connects once per process. Safe to await from every serverless invocation:
 * warm instances reuse the live connection, cold starts share one promise.
 */
export async function connectDatabase(): Promise<typeof mongoose> {
  if (mongoose.connection.readyState === 1) return mongoose
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('MONGODB_URI is not set.')
  if (!connection) {
    connection = mongoose
      .connect(uri, { dbName: DB_NAME, serverSelectionTimeoutMS: 15000 })
      .then(async (m) => {
        await seedIfEmpty()
        return m
      })
      .catch((error) => {
        connection = null
        throw error
      })
  }
  return connection
}

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', 1)
  app.use(
    cors({
      origin: (origin, callback) => callback(null, !origin || allowedOrigins().includes(origin)),
      credentials: true,
    }),
  )
  app.use(cookieParser())

  // Webhooks need the raw body for signature verification, so they are mounted
  // before the JSON parser.
  app.use('/api/webhooks', express.raw({ type: '*/*', limit: '1mb' }))
  app.use('/api', webhookRoutes)

  app.use(express.json({ limit: '64kb' }))

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      database: mongoose.connection.name,
      state: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
      currency: 'PKR',
      integrations: {
        email: Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM),
        jazzcash: Boolean(process.env.JAZZCASH_MERCHANT_ID && process.env.JAZZCASH_INTEGRITY_SALT),
        easypaisa: Boolean(process.env.EASYPAISA_STORE_ID),
        card: Boolean(process.env.CARD_API_KEY),
      },
    })
  })

  app.use('/api', publicRoutes)
  app.use('/api', authRoutes)
  app.use('/api', accountRoutes)
  app.use('/api', orderRoutes)
  app.use('/api/admin', adminRoutes)

  app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found.' }))

  app.use((error: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (error?.type === 'entity.too.large') return res.status(413).json({ error: 'Request is too large.' })
    if (error instanceof SyntaxError) return res.status(400).json({ error: 'Malformed JSON.' })
    if (error?.code === 11000) return res.status(409).json({ error: 'That record already exists.' })
    if (error?.name === 'ValidationError') return res.status(400).json({ error: 'Invalid data.' })
    console.error('[server]', error)
    res.status(500).json({ error: 'Server error.' })
  })

  return app
}
