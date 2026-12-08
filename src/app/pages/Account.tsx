import { Bell, LogOut, MapPin, Package, ShieldCheck, UserRound } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

import { Button, Container, inputClass, LuxeLoader } from '../components/ui'
import { api, API_BASE } from '../lib/api'
import { money } from '../lib/money'
import { statusLabel } from '../components/OrderTimeline'

type Tab = 'overview' | 'orders' | 'addresses' | 'notifications' | 'profile' | 'security' | 'returns' | 'reviews'

const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'orders', label: 'Orders' },
  { id: 'returns', label: 'Returns' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'addresses', label: 'Addresses' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
]

export function Account({ section = 'overview' }: { section?: Tab }) {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>(section)
  useEffect(() => setTab(section), [section])
  const [user, setUser] = useState<any>(null)
  const [orders, setOrders] = useState<any[]>([])
  const [addresses, setAddresses] = useState<any[]>([])
  const [notifications, setNotifications] = useState<any[]>([])
  const [summary, setSummary] = useState<any>({})
  const [returns, setReturns] = useState<any[]>([])
  const [reviews, setReviews] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [profile, setProfile] = useState({ name: '', phone: '' })
  const [password, setPassword] = useState({ current: '', next: '' })
  const [address, setAddress] = useState({ name: '', phone: '', province: 'Punjab', city: '', address: '', landmark: '' })

  async function load() {
    try {
      const me = await api<{ user: any }>('/api/auth/me')
      if (!me.user) return navigate('/login')
      setUser(me.user)
      setProfile({ name: me.user.name, phone: me.user.phone || '' })
      const [orderData, addressData, notificationData, summaryData, returnData, reviewData] = await Promise.all([
        api<{ orders: any[] }>('/api/account/orders'),
        api<{ addresses: any[] }>('/api/account/addresses'),
        api<{ notifications: any[] }>('/api/account/notifications'),
        api<any>('/api/account/summary'),
        api<{ returns: any[] }>('/api/account/returns').catch(() => ({ returns: [] })),
        api<{ reviews: any[] }>('/api/account/reviews').catch(() => ({ reviews: [] })),
      ])
      setOrders(orderData.orders || [])
      setAddresses(addressData.addresses || [])
      setNotifications(notificationData.notifications || [])
      setSummary(summaryData)
      setReturns(returnData.returns || [])
      setReviews(reviewData.reviews || [])
    } catch {
      navigate('/login')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function logout() {
    await fetch(`${API_BASE}/api/auth/logout`, { method: 'POST', credentials: 'include' })
    navigate('/')
  }

  async function saveProfile() {
    setMessage('')
    try {
      await api('/api/account/profile', { method: 'PUT', body: JSON.stringify(profile) })
      setMessage('Profile updated.')
      load()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not save.')
    }
  }

  async function changePassword() {
    setMessage('')
    try {
      await api('/api/account/password', { method: 'POST', body: JSON.stringify(password) })
      setPassword({ current: '', next: '' })
      setMessage('Password changed.')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not change password.')
    }
  }

  async function addAddress() {
    try {
      await api('/api/account/addresses', { method: 'POST', body: JSON.stringify(address) })
      setAddress({ name: '', phone: '', province: 'Punjab', city: '', address: '', landmark: '' })
      load()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not add address.')
    }
  }

  async function markNotificationsRead() {
    await api('/api/account/notifications/read', { method: 'POST', body: JSON.stringify({}) })
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  if (loading)
    return (
      <Container className="py-20">
        <LuxeLoader label="Loading your account" />
      </Container>
    )
  if (!user) return null

  const totalSpent = orders.filter((o) => o.payment_status === 'paid').reduce((sum, o) => sum + o.total, 0)
  const unread = notifications.filter((n) => !n.read).length

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[var(--color-gold)]">Private client</p>
          <h1 className="font-display mt-2 text-[38px] sm:text-[48px]">{user.name}</h1>
          <p className="mt-1 text-[13px] text-muted">{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
        </div>
        <button onClick={logout} className="inline-flex items-center gap-2 text-[12.5px] text-muted hover:text-fg">
          <LogOut className="size-4" /> Sign out
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <nav className="flex gap-1 overflow-x-auto border-b border-line pb-2 lg:flex-col lg:border-b-0 lg:border-r lg:pb-0 lg:pr-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setMessage('') }}
              className={`whitespace-nowrap rounded-[8px] px-3 py-2 text-left text-[13px] transition-colors ${
                tab === t.id ? 'bg-[var(--color-bg-3)] text-[var(--color-ivory)]' : 'text-muted hover:text-fg'
              }`}
            >
              {t.label}{t.id === 'notifications' && unread > 0 ? ` (${unread})` : ''}
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {message && <p className="mb-4 text-[13px] text-[var(--color-gold)]">{message}</p>}

          {tab === 'overview' && (
            <div className="flex flex-col gap-6">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Orders', value: summary.orders ?? orders.length, icon: Package },
                  { label: 'Verified spend', value: money(totalSpent), icon: ShieldCheck },
                  { label: 'Unread updates', value: unread, icon: Bell },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="rounded-card border border-line bg-surface p-5">
                    <Icon className="size-4 text-[var(--color-gold)]" />
                    <p className="mt-3 font-display text-[26px]">{value}</p>
                    <p className="text-[11.5px] uppercase tracking-[0.14em] text-muted">{label}</p>
                  </div>
                ))}
              </div>
              <section className="rounded-card border border-line bg-surface p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-medium">Latest order</h2>
                  <button onClick={() => setTab('orders')} className="text-[12.5px] text-[var(--color-gold)]">All orders →</button>
                </div>
                {orders[0] ? (
                  <Link to={`/account/orders/${orders[0].id}`} className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-control border border-line p-4 hover:border-[var(--color-gold)]">
                    <div>
                      <p className="font-display text-[20px]">{orders[0].reference}</p>
                      <p className="text-[12px] text-muted">{new Date(orders[0].created_at).toLocaleDateString('en-PK')} · {statusLabel(orders[0].status)}</p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums">{money(orders[0].total)}</p>
                      <p className="text-[11.5px] capitalize text-muted">{statusLabel(orders[0].payment_status)}</p>
                    </div>
                  </Link>
                ) : (
                  <div className="mt-4 border border-[var(--color-line)] bg-[var(--color-bg-2)] px-5 py-8">
                    <p className="font-display text-[22px] text-[var(--color-ivory-1)]">Your collection begins here.</p>
                    <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--color-muted)]">
                      Discover pieces selected for considered living.
                    </p>
                    <Link
                      to="/shop"
                      className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--color-gold)] transition-opacity hover:opacity-80"
                    >
                      Explore collection →
                    </Link>
                  </div>
                )}
              </section>
              <div className="flex flex-wrap gap-3">
                <Link to="/shop" className="text-[13px] text-[var(--color-gold)]">Continue shopping →</Link>
                <Link to="/track-order" className="text-[13px] text-muted hover:text-fg">Track an order →</Link>
                <Link to="/wishlist" className="text-[13px] text-muted hover:text-fg">Wishlist →</Link>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="flex flex-col gap-3">
              {orders.length === 0 && (
                <div className="border border-[var(--color-line)] bg-[var(--color-bg-2)] px-5 py-10 text-center">
                  <Package className="mx-auto size-5 text-[var(--color-faint)]" />
                  <p className="mt-4 font-display text-[22px] text-[var(--color-ivory-1)]">Your collection begins here.</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--color-muted)]">
                    Discover pieces selected for considered living.
                  </p>
                  <Link
                    to="/shop"
                    className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[var(--color-gold)] transition-opacity hover:opacity-80"
                  >
                    Explore collection →
                  </Link>
                </div>
              )}
              {orders.map((o) => (
                <Link key={o.id} to={`/account/orders/${o.id}`} className="rounded-card border border-line bg-surface p-5 hover:border-[var(--color-gold)]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-display text-[21px]">{o.reference}</p>
                      <p className="mt-0.5 text-[12px] text-muted">
                        {new Date(o.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })} · {String(o.payment_method).replace(/_/g, ' ')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="tabular-nums text-[15px]">{money(o.total)}</p>
                      <p className="text-[11.5px] capitalize text-muted">{statusLabel(o.status)} · {statusLabel(o.payment_status)}</p>
                    </div>
                  </div>
                  {o.shipment?.tracking_number && (
                    <p className="mt-3 text-[12px] text-muted">Courier: {o.shipment.courier_label || o.shipment.courier} · {o.shipment.tracking_number}</p>
                  )}
                </Link>
              ))}
            </div>
          )}

          {tab === 'returns' && (
            <div className="flex flex-col gap-3">
              {returns.length === 0 ? (
                <div className="border border-[var(--color-line)] bg-[var(--color-bg-2)] px-5 py-10 text-center">
                  <p className="font-display text-[22px] text-[var(--color-ivory-1)]">No returns open</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--color-muted)]">
                    Request a return from any shipped or delivered order and its progress will appear here.
                  </p>
                  <button onClick={() => setTab('orders')} className="mt-5 text-[10px] uppercase tracking-[0.22em] text-[var(--color-gold)]">
                    View orders →
                  </button>
                </div>
              ) : (
                returns.map((r) => (
                  <div key={r.id} className="rounded-card border border-line bg-surface p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-[20px]">{r.order_reference}</p>
                        <p className="mt-0.5 text-[12px] text-muted">{new Date(r.created_at).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</p>
                      </div>
                      <span className="border border-[rgba(201, 161, 90,0.4)] px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-[var(--color-gold)]">
                        {statusLabel(r.status)}
                      </span>
                    </div>
                    <p className="mt-3 text-[13px] leading-relaxed text-muted">{r.reason}</p>
                    {r.admin_note && <p className="mt-2 text-[12.5px] text-[var(--color-ivory-2)]">Note: {r.admin_note}</p>}
                    {Number(r.refund_amount) > 0 && (
                      <p className="mt-2 text-[12.5px] text-[var(--color-gold)]">Refund recorded: {money(r.refund_amount)}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'reviews' && (
            <div className="flex flex-col gap-3">
              {reviews.length === 0 ? (
                <div className="border border-[var(--color-line)] bg-[var(--color-bg-2)] px-5 py-10 text-center">
                  <p className="font-display text-[22px] text-[var(--color-ivory-1)]">No reviews yet</p>
                  <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-[var(--color-muted)]">
                    Reviews you submit are shown here, and on the product page once approved.
                  </p>
                </div>
              ) : (
                reviews.map((r) => (
                  <div key={r.id} className="rounded-card border border-line bg-surface p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[14px] font-medium">{r.title || 'Product review'}</p>
                        <p className="mt-1 text-[12px] text-muted">{'★'.repeat(r.rating)}{'☆'.repeat(Math.max(0, 5 - r.rating))}</p>
                      </div>
                      <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-gold)]">
                        {r.approved ? 'Published' : 'In review'}
                      </span>
                    </div>
                    {r.body && <p className="mt-2 text-[13px] leading-relaxed text-muted">{r.body}</p>}
                    <Link to={`/product/${r.product_id}`} className="mt-3 inline-block text-[12px] text-[var(--color-gold)]">
                      View piece →
                    </Link>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div className="flex flex-col gap-5">
              <div className="grid gap-3 sm:grid-cols-2">
                {addresses.map((a) => (
                  <div key={a.id} className="rounded-card border border-line bg-surface p-5 text-[13.5px]">
                    <MapPin className="size-4 text-[var(--color-gold)]" />
                    <p className="mt-2 font-medium">{a.name}</p>
                    <p className="mt-1 leading-relaxed text-muted">{a.address}<br />{[a.city, a.province].filter(Boolean).join(', ')}<br />{a.phone}</p>
                  </div>
                ))}
                {addresses.length === 0 && <p className="text-[13.5px] text-muted">No saved addresses.</p>}
              </div>
              <div className="rounded-card border border-line bg-surface p-6">
                <h2 className="text-[15px] font-medium">Add an address</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <input className={inputClass} placeholder="Recipient name" value={address.name} onChange={(e) => setAddress({ ...address, name: e.target.value })} />
                  <input className={inputClass} placeholder="Mobile" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} />
                  <input className={inputClass} placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                  <select className={inputClass} value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })}>
                    {['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Azad Kashmir', 'Islamabad Capital Territory'].map((p) => <option key={p}>{p}</option>)}
                  </select>
                  <textarea className={inputClass + ' h-20 py-3 sm:col-span-2'} placeholder="Street address" value={address.address} onChange={(e) => setAddress({ ...address, address: e.target.value })} />
                </div>
                <Button className="mt-3" size="sm" onClick={addAddress}>Save address</Button>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-medium">Notifications</h2>
                {unread > 0 && <button onClick={markNotificationsRead} className="text-[12.5px] text-[var(--color-gold)]">Mark all read</button>}
              </div>
              {notifications.length === 0 && <p className="text-[13.5px] text-muted">No notifications yet.</p>}
              {notifications.map((n) => (
                <div key={n.id} className={`rounded-card border p-5 ${n.read ? 'border-line bg-surface' : 'border-[rgba(201, 161, 90,0.4)] bg-[rgba(201, 161, 90,0.05)]'}`}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[14px] font-medium">{n.title}</p>
                      {n.body && <p className="mt-1 text-[13px] text-muted">{n.body}</p>}
                      <p className="mt-1 text-[11.5px] text-[var(--color-ivory-5)]">{new Date(n.created_at).toLocaleString('en-PK')}</p>
                    </div>
                    {n.link && <Link to={n.link} className="shrink-0 text-[12px] text-[var(--color-gold)]">Open →</Link>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === 'profile' && (
            <div className="max-w-md rounded-card border border-line bg-surface p-6">
              <UserRound className="size-4 text-[var(--color-gold)]" />
              <h2 className="mt-2 text-[15px] font-medium">Profile</h2>
              <div className="mt-3 flex flex-col gap-3">
                <label><span className="mb-1 block text-[12px] text-muted">Name</span><input className={inputClass} value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></label>
                <label><span className="mb-1 block text-[12px] text-muted">Mobile</span><input className={inputClass} value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></label>
                <p className="text-[12px] text-muted">Email {user.email} · {user.verified ? 'verified' : 'not verified'}</p>
                <Button size="sm" onClick={saveProfile}>Save profile</Button>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="max-w-md rounded-card border border-line bg-surface p-6">
              <ShieldCheck className="size-4 text-[var(--color-gold)]" />
              <h2 className="mt-2 text-[15px] font-medium">Password</h2>
              <div className="mt-3 flex flex-col gap-3">
                <label><span className="mb-1 block text-[12px] text-muted">Current password</span><input type="password" className={inputClass} value={password.current} onChange={(e) => setPassword({ ...password, current: e.target.value })} /></label>
                <label><span className="mb-1 block text-[12px] text-muted">New password</span><input type="password" className={inputClass} value={password.next} onChange={(e) => setPassword({ ...password, next: e.target.value })} /></label>
                <Button size="sm" onClick={changePassword}>Change password</Button>
                <p className="text-[12px] text-muted">Sessions use secure HTTP-only cookies and expire automatically.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </Container>
  )
}
