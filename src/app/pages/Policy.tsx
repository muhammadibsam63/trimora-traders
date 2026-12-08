import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { Container, LuxeLoader } from '../components/ui'
import { api } from '../lib/api'

type PolicyKey = 'shipping' | 'returns' | 'privacy' | 'terms'

const DEFAULT_COPY: Record<PolicyKey, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  shipping: {
    title: 'Shipping & delivery',
    intro: 'Every order is packed by hand in Lahore and dispatched through a tracked courier service across Pakistan.',
    sections: [
      {
        heading: 'Dispatch time',
        body: 'In-stock orders are packed within one working day. You will receive a courier name and consignment number as soon as the parcel is handed over, and the tracking timeline in your account updates from that point.',
      },
      {
        heading: 'Delivery charges',
        body: 'The exact delivery charge for your address is shown at checkout before you confirm the order. Orders above the free-delivery threshold configured by the store pay no delivery charge.',
      },
      {
        heading: 'Cash on delivery',
        body: 'Cash on delivery is available for eligible cities and order values. The option appears at checkout only when it is available for your address; any cash-handling fee is shown before you place the order.',
      },
      {
        heading: 'Tracking',
        body: 'Enter your order reference at Track order, or open My orders in your account, to see the confirmed courier events. Only events actually recorded by the courier or entered by our team are displayed — we never invent a parcel location or a guaranteed delivery date.',
      },
    ],
  },
  returns: {
    title: 'Returns & refunds',
    intro: 'If a piece is not right for your room, you can request a return from your account once the order has shipped.',
    sections: [
      {
        heading: 'Return window',
        body: 'Open the order in your account and choose Request a return within seven days of delivery. Tell us what happened and keep the original packaging until the return is approved.',
      },
      {
        heading: 'Approval and collection',
        body: 'Our team reviews each request and records the decision in your account. Approved returns are collected or shipped back at the address on the order; the return status and any administrator note appear in your account.',
      },
      {
        heading: 'Refunds',
        body: 'A refund is recorded only after the returned piece has been received and checked. The refund amount and reference are written to the order, and the payment history in your account shows the confirmed status.',
      },
      {
        heading: 'Damaged on arrival',
        body: 'Photograph the packaging and the piece as it arrived and contact the concierge the same day. We will arrange a replacement or a refund once the courier claim is confirmed.',
      },
    ],
  },
  privacy: {
    title: 'Privacy policy',
    intro: 'We collect only the information needed to take, pack, deliver and support an order.',
    sections: [
      {
        heading: 'What we store',
        body: 'Your name, email address, mobile number, delivery addresses, order history and support messages. Passwords are stored only as salted hashes; card numbers and CVVs are never stored on our servers.',
      },
      {
        heading: 'How it is used',
        body: 'Account details are used to authenticate you and show your own orders. Delivery details are shared with the courier handling your parcel. We do not sell customer data.',
      },
      {
        heading: 'Cookies and sessions',
        body: 'Sign-in uses a secure, HTTP-only session cookie. It is not readable by page scripts and is not used for advertising. Signing out ends the session.',
      },
      {
        heading: 'Your choices',
        body: 'You can update your profile and addresses in your account, unsubscribe from the newsletter at any time, and ask the concierge to close your account.',
      },
    ],
  },
  terms: {
    title: 'Terms of service',
    intro: 'These terms cover purchases made from TRIMORA TRADERS in Pakistan.',
    sections: [
      {
        heading: 'Orders and pricing',
        body: 'All prices are in Pakistani Rupees and include the amount shown at checkout. The server recalculates every total before an order is created; if a price or stock level is wrong, the order may be cancelled and any payment received is refunded.',
      },
      {
        heading: 'Payments',
        body: 'Cash on delivery is settled with the courier. Bank transfers are marked paid only after our team verifies the reference against the bank statement. Card and wallet providers are offered only when the merchant account is live.',
      },
      {
        heading: 'Accounts',
        body: 'You are responsible for keeping your password private. Do not share your session or use another person’s account. We may suspend an account used for fraudulent orders or abusive behaviour.',
      },
      {
        heading: 'Contact',
        body: 'Questions about an order, a return or these terms can be sent to the concierge address published on the contact page.',
      },
    ],
  },
}

const ALIASES: Record<string, PolicyKey> = {
  'shipping-policy': 'shipping',
  'return-policy': 'returns',
  'privacy-policy': 'privacy',
  terms: 'terms',
  shipping: 'shipping',
  returns: 'returns',
  privacy: 'privacy',
}

export function Policy({ pageKey }: { pageKey: string }) {
  const key = ALIASES[pageKey] ?? 'shipping'
  const fallback = DEFAULT_COPY[key]
  const [page, setPage] = useState<{ title: string; body: string } | null>(null)
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('care@trimoratraders.pk')

  useEffect(() => {
    setLoading(true)
    api<{ page: { title: string; body: string } }>(`/api/pages/${key}`)
      .then((d) => setPage(d.page))
      .catch(() => setPage(null))
      .finally(() => setLoading(false))
    api<any>('/api/storefront')
      .then((d) => d?.store?.support_email && setEmail(d.store.support_email))
      .catch(() => null)
  }, [key])

  if (loading) {
    return (
      <Container className="py-20">
        <LuxeLoader label="Loading policy" />
      </Container>
    )
  }

  const published = page && page.body.trim().length > 0
  const paragraphs = published ? page!.body.split(/\n{2,}/).filter(Boolean) : []

  return (
    <Container className="py-10 sm:py-14">
      <p className="eyebrow text-[var(--color-gold)]">Customer care</p>
      <h1 className="mt-3 max-w-3xl font-display text-[40px] leading-[1.05] sm:text-[56px]">
        {published ? page!.title : fallback.title}
      </h1>
      <p className="body-copy mt-5 max-w-2xl">{fallback.intro}</p>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_300px] lg:gap-16">
        <div className="min-w-0">
          {published ? (
            <div className="flex flex-col gap-6">
              {paragraphs.map((text, i) => (
                <p key={i} className="max-w-2xl whitespace-pre-line text-[14.5px] leading-[1.8] text-[var(--color-muted)]">
                  {text}
                </p>
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {fallback.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="font-display text-[24px] text-[var(--color-ivory-1)]">{section.heading}</h2>
                  <p className="mt-2.5 max-w-2xl text-[14.5px] leading-[1.8] text-[var(--color-muted)]">{section.body}</p>
                </section>
              ))}
            </div>
          )}
          <p className="mt-10 text-[12px] text-[var(--color-faint)]">
            Last reviewed {new Date().toLocaleDateString('en-PK', { dateStyle: 'medium' })}. Questions? Write to{' '}
            <a href={`mailto:${email}`} className="text-[var(--color-gold)]">
              {email}
            </a>
            .
          </p>
        </div>

        <aside className="h-fit border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6">
          <p className="eyebrow text-[var(--color-gold)]">Policies</p>
          <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px]">
            {[
              { to: '/shipping-policy', label: 'Shipping & delivery', k: 'shipping' },
              { to: '/return-policy', label: 'Returns & refunds', k: 'returns' },
              { to: '/privacy-policy', label: 'Privacy', k: 'privacy' },
              { to: '/terms', label: 'Terms of service', k: 'terms' },
            ].map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={
                    link.k === key
                      ? 'text-[var(--color-gold)]'
                      : 'text-[var(--color-muted)] transition-colors hover:text-[var(--color-ivory-1)]'
                  }
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-[var(--color-line)] pt-4 text-[12.5px] text-[var(--color-muted)]">
            <Link to="/track-order" className="transition-colors hover:text-[var(--color-gold)]">
              Track an order
            </Link>
            <br />
            <Link to="/contact" className="transition-colors hover:text-[var(--color-gold)]">
              Contact the concierge
            </Link>
          </div>
        </aside>
      </div>
    </Container>
  )
}

export function PolicyText({ children }: { children: ReactNode }) {
  return <p className="text-[14.5px] leading-[1.8] text-[var(--color-muted)]">{children}</p>
}
