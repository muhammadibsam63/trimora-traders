import type { NextFunction, Request, Response } from 'express'

export type Permission =
  | 'catalog'
  | 'orders'
  | 'payments'
  | 'shipping'
  | 'customers'
  | 'marketing'
  | 'content'
  | 'settings'
  | 'admins'
  | 'reports'

export const ROLES: Record<string, { label: string; permissions: Permission[] }> = {
  super_admin: {
    label: 'Super Admin',
    permissions: ['catalog', 'orders', 'payments', 'shipping', 'customers', 'marketing', 'content', 'settings', 'admins', 'reports'],
  },
  admin: {
    label: 'Store Admin',
    permissions: ['catalog', 'orders', 'payments', 'shipping', 'customers', 'marketing', 'content', 'settings', 'reports'],
  },
  product_manager: { label: 'Product Manager', permissions: ['catalog', 'reports'] },
  order_manager: { label: 'Order Manager', permissions: ['orders', 'customers', 'reports'] },
  finance_manager: { label: 'Finance Manager', permissions: ['orders', 'payments', 'reports'] },
  shipping_manager: { label: 'Shipping Manager', permissions: ['orders', 'shipping', 'reports'] },
  marketing_manager: { label: 'Marketing Manager', permissions: ['marketing', 'content', 'customers'] },
  support_manager: { label: 'Support Manager', permissions: ['orders', 'customers'] },
}

export function permissionsFor(role: string): Permission[] {
  return ROLES[role]?.permissions ?? ROLES.admin.permissions
}

export function can(admin: any, permission: Permission): boolean {
  if (!admin) return false
  if (admin.role === 'super_admin' || admin.role === 'admin') return true
  return permissionsFor(admin.role).includes(permission)
}

export function requirePermission(permission: Permission) {
  return (req: Request, res: Response, next: NextFunction) => {
    const admin = (req as any).admin
    if (!admin) return res.status(401).json({ error: 'Unauthorized' })
    if (!can(admin, permission)) return res.status(403).json({ error: `Your role cannot manage ${permission}.` })
    next()
  }
}
