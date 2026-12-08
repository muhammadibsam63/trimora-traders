import { Notification } from './models'

export async function notifyAdmin(title: string, body: string, link?: string, orderId?: string | null) {
  await Notification.create({ audience: 'admin', title, body, link: link ?? null, order_id: orderId ?? null }).catch(() => null)
}

export async function notifyCustomer(userId: string | null, title: string, body: string, link?: string, orderId?: string | null) {
  if (!userId) return
  await Notification.create({ audience: 'customer', user_id: userId, title, body, link: link ?? null, order_id: orderId ?? null }).catch(() => null)
}
