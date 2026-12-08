/**
 * Vercel serverless entrypoint.
 *
 * Vercel routes every `/api/*` request here (see vercel.json). The Express app
 * is built once per instance and the MongoDB connection is cached, so warm
 * invocations do not reconnect.
 */
import { connectDatabase, createApp } from './app'

const app = createApp()

export default async function handler(req: any, res: any) {
  try {
    await connectDatabase()
  } catch (error) {
    console.error('[api] database unavailable:', error instanceof Error ? error.message : error)
    res.status(503).json({ error: 'Database unavailable. Try again shortly.' })
    return
  }
  return app(req, res)
}
