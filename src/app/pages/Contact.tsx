import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'

import { Button, Container, inputClass } from '../components/ui'
import { api } from '../lib/api'

export function Contact() {
  const [store, setStore] = useState<any>(null)
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    api<any>('/api/storefront')
      .then((d) => setStore(d))
      .catch(() => null)
  }, [])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setState('sending')
    try {
      await api('/api/contact', { method: 'POST', body: JSON.stringify(form) })
      setState('sent')
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message.')
      setState('error')
    }
  }

  const email = store?.store?.support_email || 'care@trimoratraders.pk'
  const phone = store?.store?.support_phone || '+92 300 0000000'

  return (
    <Container className="py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="eyebrow text-[var(--color-gold)]">Concierge</p>
        <h1 className="mt-3 font-display text-[44px] leading-[1.02] sm:text-[60px]">Talk to the house</h1>
        <p className="body-copy mt-5">
          Questions about a piece, an order or a delivery? Write to us and a real person will answer during store hours.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-16">
        <div className="min-w-0">
          {state === 'sent' ? (
            <div className="border border-[var(--color-line)] bg-[var(--color-bg-2)] px-6 py-12">
              <p className="font-display text-[28px] text-[var(--color-ivory-1)]">Message received</p>
              <p className="mt-2 max-w-md text-[13.5px] leading-relaxed text-[var(--color-muted)]">
                Your enquiry is now in the admin inbox. We reply to the email address you gave, usually within one working
                day.
              </p>
              <Button variant="secondary" className="mt-6" onClick={() => setState('idle')}>
                Send another message
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">Your name</span>
                  <input
                    required
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoComplete="name"
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">Email</span>
                  <input
                    required
                    type="email"
                    className={inputClass}
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    autoComplete="email"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-1.5 block text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  Mobile or WhatsApp <span className="normal-case tracking-normal text-[var(--color-faint)]">(optional)</span>
                </span>
                <input
                  className={inputClass}
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+92 300 1234567"
                  autoComplete="tel"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[12px] uppercase tracking-[0.12em] text-[var(--color-muted)]">How can we help?</span>
                <textarea
                  required
                  minLength={10}
                  className={`${inputClass} h-36 resize-y py-3`}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </label>
              {error && <p className="text-[13px] text-[#E09A8C]">{error}</p>}
              <div className="flex flex-wrap items-center gap-4">
                <Button type="submit" loading={state === 'sending'}>
                  Send message <Send />
                </Button>
                <p className="text-[11.5px] text-[var(--color-faint)]">
                  Your message is recorded in the admin notification inbox.
                </p>
              </div>
            </form>
          )}
        </div>

        <aside className="h-fit border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6">
          <p className="eyebrow text-[var(--color-gold)]">Direct lines</p>
          <ul className="mt-5 flex flex-col gap-4 text-[13.5px] text-[var(--color-muted)]">
            <li className="flex items-start gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
              <a className="break-all transition-colors hover:text-[var(--color-gold)]" href={`mailto:${email}`}>
                {email}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
              <a className="transition-colors hover:text-[var(--color-gold)]" href={`tel:${String(phone).replace(/\s/g, '')}`}>
                {phone}
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
              <a
                className="transition-colors hover:text-[var(--color-gold)]"
                href={`https://wa.me/${String(phone).replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp the concierge
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
              <span>Lahore, Pakistan</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
              <span>Mon – Sat · 10:00 – 20:00 PKT</span>
            </li>
          </ul>
        </aside>
      </div>
    </Container>
  )
}
