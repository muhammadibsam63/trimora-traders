/** Small in-memory limiter for authentication endpoints. */
const buckets = new Map<string, { count: number; reset: number }>()

export function rateLimit(key: string, limit: number, windowMs: number): { allowed: boolean; retryAfter: number } {
  const now = Date.now()
  const bucket = buckets.get(key)
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + windowMs })
    return { allowed: true, retryAfter: 0 }
  }
  bucket.count += 1
  if (bucket.count > limit) return { allowed: false, retryAfter: Math.ceil((bucket.reset - now) / 1000) }
  return { allowed: true, retryAfter: 0 }
}

// Keep the map from growing without bound on a long-running process.
setInterval(() => {
  const now = Date.now()
  for (const [key, bucket] of buckets) if (bucket.reset <= now) buckets.delete(key)
}, 5 * 60 * 1000).unref?.()
