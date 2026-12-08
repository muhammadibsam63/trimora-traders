import {
  Activity,
  Bell,
  BookOpen,
  Boxes,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  PanelLeftClose,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'

import { API_BASE, api } from '../lib/api'

const groups = [
  {
    label: 'Command centre',
    items: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/activity', label: 'Activity logs', icon: Activity },
    ],
  },
  {
    label: 'Catalogue',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/categories', label: 'Categories', icon: Tag },
      { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
    ],
  },
  {
    label: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
      { to: '/admin/returns', label: 'Returns', icon: RotateCcw },
    ],
  },
  {
    label: 'Customers',
    items: [
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/reviews', label: 'Reviews', icon: Star },
    ],
  },
  {
    label: 'Logistics',
    items: [
      { to: '/admin/shipments', label: 'Shipments', icon: Truck },
      { to: '/admin/couriers', label: 'Couriers', icon: Package },
    ],
  },
  {
    label: 'Marketing',
    items: [
      { to: '/admin/coupons', label: 'Coupons', icon: Tag },
      { to: '/admin/newsletter', label: 'Newsletter', icon: Mail },
    ],
  },
  {
    label: 'Website',
    items: [
      { to: '/admin/content', label: 'Content', icon: BookOpen },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ],
  },
  {
    label: 'System',
    items: [{ to: '/admin/admins', label: 'Administrators', icon: ShieldCheck }],
  },
]

export function AdminShell() {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [admin, setAdmin] = useState<any>(null)
  const [notifications, setNotifications] = useState<any[]>([])
  const [notifOpen, setNotifOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<any[]>([])
  const [searching, setSearching] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    api<{ admin: any }>('/api/admin/me')
      .then((d) => {
        if (!d.admin) navigate('/admin')
        else setAdmin(d.admin)
      })
      .catch(() => navigate('/admin'))
  }, [navigate])

  useEffect(() => {
    api<{ notifications: any[] }>('/api/admin/notifications').then((d) => setNotifications(d.notifications || [])).catch(() => null)
  }, [location.pathname])

  useEffect(() => setOpen(false), [location.pathname])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }
    setSearching(true)
    const timer = setTimeout(() => {
      api<{ results: any[] }>(`/api/admin/search?q=${encodeURIComponent(query.trim())}`)
        .then((d) => setResults(d.results || []))
        .catch(() => setResults([]))
        .finally(() => setSearching(false))
    }, 250)
    return () => clearTimeout(timer)
  }, [query])

  async function markAllRead() {
    await api('/api/admin/notifications/read', { method: 'POST', body: JSON.stringify({}) }).catch(() => null)
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  async function logout() {
    await fetch(`${API_BASE}/api/admin/logout`, { method: 'POST', credentials: 'include' })
    navigate('/admin')
  }

  const unread = notifications.filter((n) => !n.read).length

  const sidebar = (
    <aside className={`flex h-full flex-col border-r border-[var(--color-line)] bg-[var(--color-bg-0)] ${collapsed ? 'w-[68px]' : 'w-[248px]'}`}>
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--color-line)] px-3.5">
        <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-2">
          <span className="font-display text-[16px] tracking-[0.16em] text-[var(--color-gold)]">{collapsed ? 'T' : 'TRIMORA'}</span>
          {!collapsed && <span className="rounded-sm border border-[var(--color-line-strong)] px-1.5 py-0.5 text-[9px] tracking-[0.2em] text-[var(--color-ivory-5)]">ADMIN</span>}
        </Link>
        <button className="hidden text-[var(--color-ivory-5)] hover:text-[var(--color-ivory)] lg:block" onClick={() => setCollapsed((v) => !v)} aria-label="Collapse sidebar">
          {collapsed ? <ChevronRight className="size-4" /> : <PanelLeftClose className="size-4" />}
        </button>
        <button className="text-[var(--color-ivory-5)] hover:text-[var(--color-ivory)] lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu">
          <X className="size-5" />
        </button>
      </div>

      <nav className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        {groups.map((group) => (
          <div key={group.label} className="mb-4">
            {!collapsed && <p className="px-3 pb-1.5 text-[9px] uppercase tracking-[0.22em] text-[var(--color-ivory-5)]">{group.label}</p>}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-2.5 rounded-[3px] px-3 py-2 text-[12.5px] transition-colors ${
                        isActive
                          ? 'bg-[var(--color-bg-3)] text-[var(--color-ivory)]'
                          : 'text-[var(--color-ivory-4)] hover:bg-[var(--color-bg-2)] hover:text-[var(--color-ivory)]'
                      }`
                    }
                  >
                    <Icon className="size-[15px] shrink-0 text-[var(--color-ivory-5)] group-hover:text-[var(--color-gold)]" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer is a normal flex child, never absolute, so it cannot overlap navigation. */}
      <div className="shrink-0 border-t border-[var(--color-line)] p-3">
        {!collapsed && (
          <div className="mb-2 px-1">
            <p className="truncate text-[12px] text-[var(--color-ivory-2)]">{admin?.name || 'Administrator'}</p>
            <p className="truncate text-[10.5px] text-[var(--color-ivory-5)]">{admin?.email}</p>
            <p className="mt-1 inline-block rounded-sm border border-[var(--color-line-strong)] px-1.5 py-0.5 text-[9px] uppercase tracking-[0.14em] text-[var(--color-gold)]">
              {(admin?.role || 'admin').replace(/_/g, ' ')}
            </p>
          </div>
        )}
        <div className="flex items-center gap-1">
          <button
            onClick={logout}
            className="flex flex-1 items-center gap-2 rounded-[3px] px-2 py-2 text-[11.5px] text-[var(--color-ivory-4)] transition-colors hover:bg-[var(--color-bg-2)] hover:text-[var(--color-ivory)]"
            title="Sign out"
          >
            <LogOut className="size-[14px] shrink-0" /> {!collapsed && 'Sign out'}
          </button>
          {!collapsed && (
            <a href="/" target="_blank" rel="noreferrer" className="rounded-[3px] px-2 py-2 text-[11.5px] text-[var(--color-ivory-5)] hover:text-[var(--color-gold)]" title="View storefront">
              ↗
            </a>
          )}
        </div>
      </div>
    </aside>
  )

  return (
    <div className="min-h-screen bg-[var(--color-bg-1)] text-[var(--color-ivory-2)]">
      <div className="flex h-screen overflow-hidden">
        <div className="hidden shrink-0 lg:block">{sidebar}</div>

        {open && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div className="h-full">{sidebar}</div>
            <div className="flex-1 bg-black/70" onClick={() => setOpen(false)} />
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[var(--color-line)] bg-[var(--color-bg-0)] px-3 sm:px-5">
            <button className="mr-1 text-[var(--color-ivory-4)] lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Menu className="size-5" />
            </button>

            <div ref={searchRef} className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-ivory-5)]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search orders, products, customers…"
                className="h-9 w-full rounded-[3px] border border-[var(--color-line)] bg-[var(--color-bg-2)] pl-8 pr-3 text-[12px] text-[var(--color-ivory)] placeholder:text-[var(--color-ivory-5)] focus:border-[var(--color-gold)] focus:outline-none"
              />
              {query.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-10 z-40 max-h-80 overflow-y-auto rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-0)] py-1 shadow-2xl">
                  {searching && <p className="px-3 py-2 text-[11.5px] text-[var(--color-muted)]">Searching…</p>}
                  {!searching && results.length === 0 && <p className="px-3 py-2 text-[11.5px] text-[var(--color-muted)]">No matches.</p>}
                  {results.map((r, index) => (
                    <Link
                      key={index}
                      to={r.to}
                      onClick={() => { setQuery(''); setResults([]) }}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-[12px] hover:bg-[var(--color-bg-2)]"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[var(--color-ivory)]">{r.label}</span>
                        <span className="block truncate text-[10.5px] text-[var(--color-ivory-5)]">{r.detail}</span>
                      </span>
                      <span className="shrink-0 text-[9px] uppercase tracking-[0.14em] text-[var(--color-gold)]">{r.type}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="ml-auto flex items-center gap-1.5">
              <div className="relative">
                <button
                  onClick={() => setNotifOpen((v) => !v)}
                  className="relative grid size-9 place-items-center rounded-[3px] border border-[var(--color-line)] text-[var(--color-ivory-4)] hover:border-[var(--color-line-strong)] hover:text-[var(--color-ivory)]"
                  aria-label="Notifications"
                >
                  <Bell className="size-4" />
                  {unread > 0 && (
                    <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-[var(--color-gold)] px-1 text-[9px] font-semibold text-[var(--color-black)]">{unread}</span>
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-11 z-50 w-[320px] rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-0)] shadow-2xl">
                    <div className="flex items-center justify-between border-b border-[var(--color-line)] px-3 py-2.5">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Notifications</p>
                      <button onClick={markAllRead} className="text-[10.5px] text-[var(--color-gold)]">Mark all read</button>
                    </div>
                    <div className="max-h-80 overflow-y-auto">
                      {notifications.length === 0 && <p className="px-3 py-6 text-center text-[11.5px] text-[var(--color-muted)]">Nothing yet.</p>}
                      {notifications.slice(0, 20).map((n) => (
                        <Link
                          key={n.id}
                          to={n.link || '/admin/dashboard'}
                          onClick={() => setNotifOpen(false)}
                          className={`block border-b border-[var(--color-line)] px-3 py-2.5 last:border-0 hover:bg-[var(--color-bg-2)] ${n.read ? 'opacity-60' : ''}`}
                        >
                          <p className="text-[12px] text-[var(--color-ivory)]">{n.title}</p>
                          {n.body && <p className="mt-0.5 line-clamp-2 text-[10.5px] text-[var(--color-ivory-5)]">{n.body}</p>}
                          <p className="mt-1 text-[9.5px] text-[var(--color-ivory-5)]">{new Date(n.created_at).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })}</p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <Link
                to="/admin/settings"
                className="grid size-9 place-items-center rounded-[3px] border border-[var(--color-line)] text-[11px] font-medium text-[var(--color-gold)] hover:border-[var(--color-line-strong)]"
                title={admin?.email}
              >
                {(admin?.name || 'A').slice(0, 1).toUpperCase()}
              </Link>
            </div>
          </header>

          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
