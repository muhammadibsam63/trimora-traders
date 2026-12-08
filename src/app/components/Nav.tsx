import { AnimatePresence, motion } from 'motion/react'
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router'

import { useCart } from '../lib/cart'
import { useWishlist } from '../lib/wishlist'
import { api } from '../lib/api'
import { money } from '../lib/money'
import { cx } from '../lib/cx'
import type { Product } from '../../data/products'

const ANNOUNCEMENTS = [
  'Complimentary shipping on orders over Rs. 10,000',
  'New arrivals in ceramics and textiles',
  'Concierge support available every day',
]

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/new-arrivals', label: 'New Arrivals' },
  { to: '/best-sellers', label: 'Best Sellers' },
  { to: '/offers', label: 'Offers' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

const FALLBACK_CATEGORIES = [
  { key: 'ceramics', label: 'Ceramics', image: '/images/carafe.jpg', blurb: 'Thrown and glazed by hand' },
  { key: 'textiles', label: 'Textiles', image: '/images/throw.jpg', blurb: 'Washed linen and cotton' },
  { key: 'lighting', label: 'Lighting', image: '/images/lamp.jpg', blurb: 'Warm, low and quiet' },
  { key: 'kitchen', label: 'Kitchen', image: '/images/board.jpg', blurb: 'Solid wood and glass' },
]

type CategoryLink = { key: string; label: string; image?: string; blurb?: string }

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link to="/" className={cx('group inline-flex items-center gap-3', className)} aria-label="TRIMORA TRADERS home">
      <span className="relative flex flex-col leading-none">
        <span className={cx('font-display tracking-[0.18em] text-[var(--color-ivory)]', compact ? 'text-[15px]' : 'text-[18px]')}>TRIMORA</span>
        <span className={cx('font-sans font-medium tracking-[0.34em] text-[var(--color-gold)]', compact ? 'text-[9px] mt-0.5' : 'text-[10px] mt-1')}>TRADERS</span>
      </span>
    </Link>
  )
}

function AnnouncementBar({ messages }: { messages: string[] }) {
  const [index, setIndex] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => {
    if (dismissed || messages.length < 2) return
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4200)
    return () => clearInterval(id)
  }, [dismissed, messages.length])
  useEffect(() => setIndex(0), [messages.join('|')])
  if (dismissed || messages.length === 0) return null
  const current = messages[index % messages.length]
  return (
    <div className="relative z-50 flex h-9 items-center justify-center bg-[var(--color-charcoal)] px-4 text-center text-[12px] tracking-[0.04em] text-[var(--color-champagne)]">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="truncate"
        >
          {current}
        </motion.span>
      </AnimatePresence>
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => setDismissed(true)}
        className="absolute right-3 grid size-6 place-items-center text-[var(--color-muted)] hover:text-[var(--color-ivory)]"
      >
        <X className="size-3.5" />
      </button>
    </div>
  )
}

function UtilityStrip() {
  return (
    <div className="hidden border-b border-[var(--color-line)] bg-[var(--color-rich-black)] lg:block">
      <div className="mx-auto flex h-8 max-w-[1440px] items-center justify-between px-8 text-[11px] tracking-[0.06em] text-[var(--color-muted)]">
        <div className="flex items-center gap-6">
          <a href="mailto:concierge@trimoratraders.com" className="transition-colors hover:text-[var(--color-gold)]">concierge@trimoratraders.com</a>
          <a href="tel:+923001234567" className="transition-colors hover:text-[var(--color-gold)]">+92 300 1234567</a>
          <span>Mon–Sat · 10:00–20:00 PKT</span>
        </div>
        <div className="flex items-center gap-5">
          <Link to="/collections" className="transition-colors hover:text-[var(--color-gold)]">Collections</Link>
          <Link to="/shipping-policy" className="transition-colors hover:text-[var(--color-gold)]">Delivery info</Link>
          <a href="https://wa.me/923001234567" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-[var(--color-gold)]">WhatsApp</a>
        </div>
      </div>
    </div>
  )
}

function SearchPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Product[]>([])
  const [searching, setSearching] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 60)
      return () => clearTimeout(t)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setResults([])
      setSearching(false)
      return
    }
    let alive = true
    setSearching(true)
    const timer = setTimeout(() => {
      api<{ products: Product[] }>(`/api/products?q=${encodeURIComponent(q)}&limit=6`)
        .then((d) => alive && setResults(d.products || []))
        .catch(() => alive && setResults([]))
        .finally(() => alive && setSearching(false))
    }, 220)
    return () => {
      alive = false
      clearTimeout(timer)
    }
  }, [query])

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/shop?q=${encodeURIComponent(query.trim())}`)
      onClose()
      setQuery('')
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-0 top-0 z-[61] bg-[var(--color-rich-black)] border-b border-[var(--color-line)]"
            initial={{ y: -24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-6">
              <form onSubmit={submit} className="flex items-center gap-4">
                <Search className="size-5 text-[var(--color-muted)] shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products, categories, collections…"
                  className="flex-1 bg-transparent text-[20px] font-display text-[var(--color-ivory)] placeholder:text-[var(--color-faint)] focus:outline-none"
                />
                {query && (
                  <button type="button" onClick={() => setQuery('')} className="text-[12px] tracking-[0.12em] text-[var(--color-muted)] hover:text-[var(--color-gold)]">
                    CLEAR
                  </button>
                )}
                <button type="button" onClick={onClose} className="grid size-9 place-items-center rounded-control text-[var(--color-muted)] hover:text-[var(--color-ivory)]">
                  <X className="size-5" />
                </button>
              </form>

              <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
                <div>
                  <p className="label-caps mb-3">Popular</p>
                  <ul className="flex flex-col gap-1.5">
                    {['Ceramics', 'Linen throw', 'Brass lamp', 'Candles'].map((s) => (
                      <li key={s}>
                        <button
                          type="button"
                          onClick={() => {
                            setQuery(s)
                            inputRef.current?.focus()
                          }}
                          className="text-[14px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]"
                        >
                          {s}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  {query.trim() === '' ? (
                    <p className="text-[13px] text-[var(--color-faint)]">Start typing to discover products.</p>
                  ) : searching && results.length === 0 ? (
                    <p className="text-[13px] text-[var(--color-faint)]">Searching…</p>
                  ) : results.length === 0 ? (
                    <p className="text-[13px] text-[var(--color-faint)]">No products found for “{query}”.</p>
                  ) : (
                    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {results.map((p) => (
                        <li key={p.slug}>
                          <Link
                            to={`/product/${p.slug}`}
                            onClick={() => {
                              onClose()
                              setQuery('')
                            }}
                            className="flex items-center gap-3 rounded-card border border-[var(--color-line)] bg-[var(--color-surface)] p-2 transition-colors hover:border-[var(--color-gold)]"
                          >
                            <img src={p.image} alt="" className="size-14 rounded-[10px] object-cover" />
                            <div className="min-w-0">
                              <p className="truncate text-[14px] text-[var(--color-ivory)]">{p.name}</p>
                              <p className="text-[13px] text-[var(--color-gold)]">{money(p.price)}</p>
                            </div>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function MegaMenu({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: CategoryLink[] }) {
  const [featured, setFeatured] = useState<Product[]>([])

  useEffect(() => {
    if (!open || featured.length) return
    api<{ products: Product[] }>('/api/products?limit=3')
      .then((d) => setFeatured((d.products || []).slice(0, 3)))
      .catch(() => {})
  }, [open, featured.length])

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40 bg-black/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="absolute left-0 right-0 top-full z-40 border-t border-[var(--color-line)] bg-[var(--color-rich-black)]"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            id="collections-menu"
            role="region"
            aria-label="Collections menu"
          >
            <div className="mx-auto grid max-w-[1440px] gap-8 px-8 py-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <p className="label-caps mb-4">Categories</p>
                <ul className="grid grid-cols-2 gap-3">
                  {categories.map((c) => (
                    <li key={c.key}>
                      <Link
                        to={`/collections/${c.key}`}
                        onClick={onClose}
                        className="group flex items-center gap-3 rounded-card border border-[var(--color-line)] bg-[var(--color-surface)] p-3 transition-colors hover:border-[var(--color-gold)]"
                      >
                        {c.image && <img src={c.image} alt="" className="size-12 rounded-[10px] object-cover" />}
                        <div>
                          <p className="text-[14px] text-[var(--color-ivory)] group-hover:text-[var(--color-gold)]">{c.label}</p>
                          <p className="text-[12px] text-[var(--color-muted)]">{c.blurb}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-3 gap-4">
                {featured.map((p) => (
                  <Link key={p.slug} to={`/product/${p.slug}`} onClick={onClose} className="group">
                    <div className="image-frame aspect-[4/5] rounded-card overflow-hidden">
                      <img src={p.image} alt={p.name} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    </div>
                    <p className="mt-3 text-[13px] text-[var(--color-ivory)]">{p.name}</p>
                    <p className="text-[12px] text-[var(--color-gold)]">{money(p.price)}</p>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function MobileDrawer({ open, onClose, categories }: { open: boolean; onClose: () => void; categories: CategoryLink[] }) {
  const [catOpen, setCatOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/60" onClick={onClose} />
          <motion.aside
            initial={{ x: -24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -24, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 flex w-[88%] max-w-[360px] flex-col bg-[var(--color-rich-black)] shadow-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-16 items-center justify-between border-b border-[var(--color-line)] px-5">
              <Logo compact />
              <button type="button" aria-label="Close menu" onClick={onClose} className="grid size-10 place-items-center rounded-control text-[var(--color-muted)] hover:text-[var(--color-ivory)]">
                <X className="size-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-5 py-6">
              <ul className="flex flex-col">
                {NAV_LINKS.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} onClick={onClose} className="flex h-12 items-center border-b border-[var(--color-line)] text-[16px] text-[var(--color-ivory)]">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <button
                    type="button"
                    onClick={() => setCatOpen((v) => !v)}
                    className="flex h-12 w-full items-center justify-between border-b border-[var(--color-line)] text-[16px] text-[var(--color-ivory)]"
                  >
                    Categories
                    <ChevronDown className={cx('size-4 transition-transform', catOpen && 'rotate-180')} />
                  </button>
                  <AnimatePresence>
                    {catOpen && (
                      <motion.ul
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        {categories.map((c) => (
                          <li key={c.key}>
                            <Link to={`/collections/${c.key}`} onClick={onClose} className="flex h-11 items-center pl-4 text-[14px] text-[var(--color-muted)] hover:text-[var(--color-gold)]">
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </li>
              </ul>
              <div className="mt-6 flex flex-col gap-3">
                <Link to="/login" onClick={onClose} className="flex h-12 items-center gap-3 text-[15px] text-[var(--color-ivory)]">
                  <User className="size-5" /> Account
                </Link>
                <Link to="/wishlist" onClick={onClose} className="flex h-12 items-center gap-3 text-[15px] text-[var(--color-ivory)]">
                  <Heart className="size-5" /> Wishlist
                </Link>
              </div>
            </nav>
            <div className="border-t border-[var(--color-line)] px-5 py-4 text-[12px] text-[var(--color-muted)]">
              <a href="mailto:concierge@trimoratraders.com" className="block">concierge@trimoratraders.com</a>
              <a href="tel:+923001234567" className="block mt-1">+92 300 1234567</a>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-line)] bg-[var(--color-rich-black)]/95 backdrop-blur lg:hidden">
      <div className="grid grid-cols-5 text-[10px] tracking-[0.08em] text-[var(--color-muted)]">
        <Link to="/" className="flex flex-col items-center gap-1 py-2.5">
          <span className="size-1.5 rounded-full bg-[var(--color-gold)]" />
          HOME
        </Link>
        <Link to="/shop" className="flex flex-col items-center gap-1 py-2.5">
          <span className="size-1.5 rounded-full bg-transparent" />
          SHOP
        </Link>
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('trimora:search'))} className="flex flex-col items-center gap-1 py-2.5">
          SEARCH
        </button>
        <Link to="/wishlist" className="flex flex-col items-center gap-1 py-2.5">
          WISHLIST
        </Link>
        <Link to="/login" className="flex flex-col items-center gap-1 py-2.5">
          ACCOUNT
        </Link>
      </div>
    </nav>
  )
}

export function Nav() {
  const cart = useCart()
  const wishlist = useWishlist()
  const [scrolled, setScrolled] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [megaOpen, setMegaOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [categories, setCategories] = useState<CategoryLink[]>(FALLBACK_CATEGORIES)
  const [announcement, setAnnouncement] = useState<string | null>(null)
  const location = useLocation()

  useEffect(() => {
    api<any>('/api/storefront')
      .then((d) => setAnnouncement(typeof d?.store?.announcement === 'string' ? d.store.announcement : null))
      .catch(() => null)
    api<{ categories: CategoryLink[] }>('/api/categories')
      .then((d) => {
        if (d.categories?.length) setCategories(d.categories)
      })
      .catch(() => null)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
    setMegaOpen(false)
    setSearchOpen(false)
  }, [location])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handler = () => setSearchOpen(true)
    window.addEventListener('trimora:search', handler)
    return () => window.removeEventListener('trimora:search', handler)
  }, [])

  useEffect(() => {
    if (!megaOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMegaOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [megaOpen])

  const wishlistCount = wishlist.count

  return (
    <>
      <AnnouncementBar messages={announcement ? [announcement] : ANNOUNCEMENTS} />
      <UtilityStrip />
      <header
        className={cx(
          'sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300',
          scrolled
            ? 'border-b border-[var(--color-line)] bg-[rgba(8,8,8,0.88)] backdrop-blur-xl'
            : 'border-b border-transparent bg-[rgba(8,8,8,0.72)] backdrop-blur-md',
        )}
      >
        <div className="relative mx-auto grid h-20 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-6 px-5 sm:px-8">
          {/* LEFT: logo + mobile menu */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              className="grid size-10 place-items-center rounded-control text-[var(--color-ivory)] xl:hidden"
            >
              <Menu className="size-5" />
            </button>
            <Logo />
          </div>

          {/* CENTER: nav */}
          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Primary">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.label}
                to={l.to}
                className={({ isActive }) =>
                  cx(
                    'group relative inline-flex h-10 items-center px-2.5 text-[11px] tracking-[0.16em] transition-colors after:absolute after:inset-x-2.5 after:-bottom-px after:h-px after:origin-left after:scale-x-0 after:bg-[var(--color-gold)] after:transition-transform after:duration-300',
                    isActive && l.to === location.pathname + location.search
                      ? 'text-[var(--color-ivory)] after:scale-x-100'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ivory)] hover:after:scale-x-100 hover:after:opacity-60',
                  )
                }
              >
                {l.label.toUpperCase()}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              aria-controls="collections-menu"
              className={cx(
                'relative z-50 inline-flex h-10 items-center gap-1.5 px-2.5 text-[11px] tracking-[0.16em] transition-colors',
                megaOpen ? 'text-[var(--color-ivory)]' : 'text-[var(--color-muted)] hover:text-[var(--color-ivory)]',
              )}
            >
              COLLECTIONS
              <ChevronDown className={cx('size-3.5 transition-transform', megaOpen && 'rotate-180')} />
            </button>
          </nav>
          <MegaMenu open={megaOpen} onClose={() => setMegaOpen(false)} categories={categories} />

          {/* RIGHT: actions */}
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="grid size-10 place-items-center rounded-control text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]"
            >
              <Search className="size-5" />
            </button>
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              className="relative grid size-10 place-items-center rounded-control text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]"
            >
              <Heart className="size-5" />
              {wishlistCount > 0 && (
                <span className="absolute right-1.5 top-1.5 grid min-w-[16px] place-items-center rounded-full bg-[var(--color-gold)] px-1 text-[9px] font-bold text-[var(--color-black)]">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              to="/login"
              aria-label="Account"
              className="grid size-10 place-items-center rounded-control text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]"
            >
              <User className="size-5" />
            </Link>
            <button
              type="button"
              aria-label={`Bag, ${cart.count} items`}
              onClick={() => cart.setOpen(true)}
              className="relative inline-flex h-10 items-center gap-2 rounded-control px-3 text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]"
            >
              <ShoppingBag className="size-5" />
              <span className="hidden text-[12px] tracking-[0.1em] sm:inline">BAG</span>
              <AnimatePresence>
                {cart.count > 0 && (
                  <motion.span
                    key={cart.count}
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.6, opacity: 0 }}
                    className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-[var(--color-gold)] px-1 text-[10px] font-bold text-[var(--color-black)]"
                  >
                    {cart.count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </header>

      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} categories={categories} />
      <BottomNav />
    </>
  )
}