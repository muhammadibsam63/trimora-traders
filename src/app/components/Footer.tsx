import { ArrowRight, ArrowUp, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router'

import { Container, inputClass } from './ui'
import { API_BASE } from '../lib/api'
import { Logo } from './Nav'
import { cx } from '../lib/cx'

const LINK_GROUPS = [
  {
    title: 'Explore',
    links: [
      { label: 'Shop all', to: '/shop' },
      { label: 'New arrivals', to: '/new-arrivals' },
      { label: 'Bestsellers', to: '/best-sellers' },
      { label: 'Offers', to: '/offers' },
      { label: 'Collections', to: '/collections' },
      { label: 'Our story', to: '/about' },
    ],
  },
  {
    title: 'Customer care',
    links: [
      { label: 'Contact us', to: '/contact' },
      { label: 'Track an order', to: '/track-order' },
      { label: 'Shipping & delivery', to: '/shipping-policy' },
      { label: 'Returns & refunds', to: '/return-policy' },
      { label: 'Wishlist', to: '/wishlist' },
    ],
  },
]

const SOCIAL_ICONS: Record<string, string> = {
  Instagram: 'fa-brands fa-instagram',
  Facebook: 'fa-brands fa-facebook-f',
  WhatsApp: 'fa-brands fa-whatsapp',
  TikTok: 'fa-brands fa-tiktok',
  Pinterest: 'fa-brands fa-pinterest-p',
  YouTube: 'fa-brands fa-youtube',
}

const SOCIALS = [
  { label: 'Instagram', href: 'https://instagram.com/trimoratraders', iconClass: 'fa-brands fa-instagram' },
  { label: 'Facebook', href: 'https://facebook.com/trimoratraders', iconClass: 'fa-brands fa-facebook-f' },
  { label: 'WhatsApp', href: 'https://wa.me/923001234567', iconClass: 'fa-brands fa-whatsapp' },
  { label: 'TikTok', href: 'https://tiktok.com/@trimoratraders', iconClass: 'fa-brands fa-tiktok' },
  { label: 'Pinterest', href: 'https://pinterest.com/trimoratraders', iconClass: 'fa-brands fa-pinterest-p' },
  { label: 'YouTube', href: 'https://youtube.com/@trimoratraders', iconClass: 'fa-brands fa-youtube' },
]

const FALLBACK_PAYMENTS = ['Visa', 'Mastercard', 'JazzCash', 'Easypaisa', 'COD']

export function Footer() {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [showTop, setShowTop] = useState(false)
  const [site, setSite] = useState<any>(null)
  const payments: string[] = Array.isArray(site?.payments)
    ? site.payments
        .filter((p: any) => p?.enabled && !/^(cod|cash on delivery)$/i.test(String(p.label || p.id || '')))
        .map((p: any) => p.label)
        .filter((label: string, i: number, all: string[]) => label && all.indexOf(label) === i)
        .reduce((acc: string[], label: string) => [...acc, label], ['COD'])
    : FALLBACK_PAYMENTS
  const yearRef = useRef<HTMLSpanElement>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setState('error')
      return
    }
    setState('sending')
    try {
      const response = await fetch(`${API_BASE}/api/newsletter`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setState(response.ok ? 'done' : 'error')
      if (response.ok) setEmail('')
    } catch {
      setState('error')
    }
  }

  useEffect(() => {
    fetch(`${API_BASE}/api/storefront`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSite(d))
      .catch(() => null)
  }, [])

  const groups = site?.footer
    ? [
        { title: 'Explore', links: site.footer.explore || [] },
        { title: 'Customer care', links: site.footer.care || [] },
      ]
    : LINK_GROUPS
  const socials = site?.footer?.social?.length
    ? site.footer.social.map((s: any) => ({ label: s.label, href: s.href, iconClass: SOCIAL_ICONS[s.label] || 'fa-solid fa-link' }))
    : SOCIALS

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <footer className="mt-24 border-t border-[var(--color-line)] bg-[var(--color-bg-1)]">
      {/* Newsletter */}
      <div className="border-b border-[var(--color-line)]">
        <Container className="grid gap-8 py-12 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16 lg:py-14">
          <div>
            <p className="eyebrow text-[var(--color-gold)]">The TRIMORA letter</p>
            <h2 className="display-md mt-3 max-w-md text-[clamp(1.6rem,2.6vw,2.25rem)]">
              New arrivals and quiet offers, <em className="editorial-italic text-[var(--color-gold)]">once a month.</em>
            </h2>
          </div>
          <div>
            {state === 'done' ? (
              <div className="border border-[var(--color-line)] bg-[var(--color-bg-2)] px-5 py-4">
                <p className="text-[14px] text-[var(--color-ivory-1)]">You are on the list. Thank you for joining.</p>
                <p className="mt-1 text-[12px] text-[var(--color-muted)]">We will only send what matters.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-2.5 sm:flex-row">
                <label className="sr-only" htmlFor="newsletter-email">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className={cx(inputClass, 'h-12 flex-1 text-[14px]')}
                />
                <button type="submit" disabled={state === 'sending'} className="btn-primary inline-flex h-12 shrink-0 items-center justify-center gap-2 disabled:opacity-60">
                  {state === 'sending' ? 'Subscribing…' : 'Subscribe'}
                  <ArrowRight className="size-3.5" />
                </button>
              </form>
            )}
            {state === 'error' && <p className="mt-2 text-[12px] text-[#E09A8C]">Could not subscribe. Check your email and try again.</p>}
            <p className="mt-3 text-[11.5px] text-[var(--color-faint)]">
              By subscribing you agree to our Privacy Policy. Unsubscribe anytime.
            </p>
          </div>
        </Container>
      </div>

      {/* Wordmark */}
      <div className="border-b border-[var(--color-line)]">
        <Container className="py-14 sm:py-16">
          <p className="eyebrow text-[var(--color-gold)]">The house</p>
          <p className="mt-4 font-display text-[clamp(2.4rem,8vw,6.2rem)] leading-[0.92] tracking-[-0.02em] text-[var(--color-ivory-1)]">
            TRIMORA <span className="editorial-italic text-[var(--color-gold)]">TRADERS</span>
          </p>
          <span className="mt-6 block h-px w-24 bg-[linear-gradient(90deg,rgba(201, 161, 90,0.8),transparent)]" />
        </Container>
      </div>

      {/* Main columns */}
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr] lg:gap-8 lg:py-14">
        <div>
          <Logo />
          <p className="mt-5 max-w-[30ch] text-[13.5px] leading-relaxed text-[var(--color-muted)]">
            {site?.footer?.blurb || 'A digital house for considered living — ceramics, linen, light and objects chosen for craft and longevity.'}
          </p>
          <p className="mt-4 max-w-[32ch] font-editorial text-[15px] leading-snug text-[var(--color-ivory-2)]">
            “Objects chosen with care, for rooms that feel like home.”
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {socials.map(({ label, href, iconClass }: any) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="grid size-9 place-items-center rounded-full border border-[var(--color-line)] text-[var(--color-muted)] transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
              >
                <i className={cx(iconClass, 'text-[13px]')} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>

        {groups.map((group: any) => (
          <nav key={group.title} aria-label={group.title}>
            <p className="eyebrow text-[var(--color-ivory-1)]">{group.title}</p>
            <ul className="mt-4 flex flex-col gap-2.5">
              {group.links.map(({ label, to }: any) => (
                <li key={label}>
                  <Link to={to} className="text-[13.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <p className="eyebrow text-[var(--color-ivory-1)]">Concierge</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-[var(--color-muted)]">
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-3.5 shrink-0 text-[var(--color-gold)]" />
              <a href={`mailto:${site?.store?.support_email || 'concierge@trimoratraders.com'}`} className="break-all transition-colors hover:text-[var(--color-gold)]">
                {site?.store?.support_email || 'concierge@trimoratraders.com'}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-3.5 shrink-0 text-[var(--color-gold)]" />
              <a href={`tel:${(site?.store?.support_phone || '+923001234567').replace(/\s/g, '')}`} className="transition-colors hover:text-[var(--color-gold)]">
                {site?.store?.support_phone || '+92 300 1234567'}
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-3.5 shrink-0 text-[var(--color-gold)]" />
              <span>Lahore, Pakistan</span>
            </li>
            <li className="text-[12.5px] text-[var(--color-faint)]">Mon – Sat · 10:00 – 20:00 PKT</li>
          </ul>
          <p className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] text-[var(--color-faint)]">
            <ShieldCheck className="size-3.5 text-[var(--color-gold)]" />
            Secure checkout · Authentic pieces
          </p>
        </div>
      </Container>

      {/* Signature */}
      <div className="border-t border-[var(--color-line)]">
        <Container className="flex flex-col items-center gap-3 py-9 text-center">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[var(--color-ivory-4)]">Objects chosen with care.</p>
          <span className="h-px w-10 bg-[var(--color-gold)]/70" />
        </Container>
      </div>

      {/* Legal bar */}
      <div className="border-t border-[var(--color-line)]">
        <Container className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11.5px] text-[var(--color-faint)]">
            © <span ref={yearRef}>{new Date().getFullYear()}</span> TRIMORA TRADERS®. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11.5px] text-[var(--color-faint)]">
            <Link to="/privacy-policy" className="transition-colors hover:text-[var(--color-gold)]">Privacy</Link>
            <Link to="/terms" className="transition-colors hover:text-[var(--color-gold)]">Terms</Link>
            <Link to="/shipping-policy" className="transition-colors hover:text-[var(--color-gold)]">Shipping</Link>
            <span aria-hidden className="hidden h-3 w-px bg-[var(--color-line)] sm:block" />
            <ul className="flex flex-wrap items-center gap-1.5" aria-label="Accepted payment methods">
              {payments.map((p) => (
                <li key={p} className="border border-[var(--color-line)] px-2 py-0.5 text-[10px] uppercase tracking-[0.1em]">
                  {p}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              aria-label="Back to top"
              className={cx(
                'grid size-8 place-items-center rounded-full border border-[var(--color-line)] text-[var(--color-muted)] transition-all duration-300 hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]',
                showTop ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
            >
              <ArrowUp className="size-3.5" />
            </button>
          </div>
        </Container>
      </div>
    </footer>
  )
}
