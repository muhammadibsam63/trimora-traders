
const ITERATIONS = 100000

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' }, key, 256)
  const saltB64 = btoa(String.fromCharCode(...salt))
  const hashB64 = btoa(String.fromCharCode(...new Uint8Array(bits)))
  return `pbkdf2$${ITERATIONS}$${saltB64}$${hashB64}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split('$')
  if (parts[0] !== 'pbkdf2') return false
  const iterations = Number(parts[1])
  const salt = Uint8Array.from(atob(parts[2]), (c) => c.charCodeAt(0))
  const expected = parts[3]
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, key, 256)
  const hashB64 = btoa(String.fromCharCode(...new Uint8Array(bits)))
  // constant-ish compare
  if (hashB64.length !== expected.length) return false
  let diff = 0
  for (let i = 0; i < hashB64.length; i++) diff |= hashB64.charCodeAt(i) ^ expected.charCodeAt(i)
  return diff === 0
}

export async function createSession(db: D1Database, userType: 'admin' | 'customer', userId: string, days = 7): Promise<string> {
  const token = crypto.randomUUID() + crypto.randomUUID()
  const expires = new Date(Date.now() + days * 86400000).toISOString()
  await db.prepare('INSERT INTO sessions (token, user_type, user_id, expires_at) VALUES (?,?,?,?)')
    .bind(token, userType, userId, expires).run()
  return token
}

export async function getSession(db: D1Database, token: string | undefined, userType?: 'admin' | 'customer') {
  if (!token) return null
  const row = await db.prepare('SELECT * FROM sessions WHERE token = ?').bind(token).first() as any
  if (!row) return null
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run()
    return null
  }
  if (userType && row.user_type !== userType) return null
  return row
}

export async function deleteSession(db: D1Database, token: string | undefined) {
  if (token) await db.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run()
}

export function setSessionCookie(c: any, token: string, userType: 'admin' | 'customer') {
  const name = userType === 'admin' ? 'trimora_admin' : 'trimora_session'
  c.header('Set-Cookie', `${name}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}; Secure`)
}

export function clearSessionCookie(c: any, userType: 'admin' | 'customer') {
  const name = userType === 'admin' ? 'trimora_admin' : 'trimora_session'
  c.header('Set-Cookie', `${name}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure`)
}

export function getSessionToken(c: any, userType: 'admin' | 'customer'): string | undefined {
  const name = userType === 'admin' ? 'trimora_admin' : 'trimora_session'
  const cookie = c.req.header('cookie') || ''
  const match = cookie.match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'))
  return match?.[1]
}

export function validEmail(v: unknown): v is string {
  return typeof v === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
}
