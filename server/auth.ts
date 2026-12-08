import bcrypt from 'bcryptjs'
import type { Request, Response } from 'express'
import jwt from 'jsonwebtoken'

import { Admin, User } from './models'

export const CUSTOMER_COOKIE = 'trimora_customer'
export const ADMIN_COOKIE = 'trimora_admin'

const secret = () => {
  const value = process.env.SESSION_SECRET
  if (!value) throw new Error('SESSION_SECRET is not set')
  return value
}

export const hashPassword = (plain: string) => bcrypt.hash(plain, 10)
export const verifyPassword = (plain: string, hash: string) => bcrypt.compare(plain, hash)

type Scope = 'customer' | 'admin'

function issue(scope: Scope, id: string) {
  return jwt.sign({ sub: id, scope }, secret(), { expiresIn: scope === 'admin' ? '1d' : '30d' })
}

function cookieFor(scope: Scope) {
  return scope === 'admin' ? ADMIN_COOKIE : CUSTOMER_COOKIE
}

export function setSession(res: Response, scope: Scope, id: string) {
  res.cookie(cookieFor(scope), issue(scope, id), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: (scope === 'admin' ? 24 * 60 * 60 : 30 * 24 * 60 * 60) * 1000,
    path: '/',
  })
}

export function clearSession(res: Response, scope: Scope) {
  res.clearCookie(cookieFor(scope), { path: '/' })
}

function readToken(req: Request, scope: Scope): string | null {
  const token = (req as any).cookies?.[cookieFor(scope)]
  if (typeof token !== 'string' || !token) return null
  try {
    const payload = jwt.verify(token, secret()) as { sub?: string; scope?: string }
    if (payload.scope !== scope || !payload.sub) return null
    return payload.sub
  } catch {
    return null
  }
}

/** Returns the signed-in customer document (without the password hash). */
export async function currentCustomer(req: Request) {
  const id = readToken(req, 'customer')
  if (!id) return null
  return User.findById(id).select('-password_hash').lean().catch(() => null)
}

export async function currentAdmin(req: Request) {
  const id = readToken(req, 'admin')
  if (!id) return null
  return Admin.findById(id).select('-password_hash').lean().catch(() => null)
}

export const validEmail = (value: unknown): value is string =>
  typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254
