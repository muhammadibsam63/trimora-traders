import { Check, Copy } from 'lucide-react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'

import { Button, ButtonLink, Container, inputClass } from '../components/ui'
import { api } from '../lib/api'
import { money, useCart } from '../lib/cart'
import { toRupees } from '../lib/money'

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={className}>
      <span className="mb-1.5 block text-[13px] font-medium">{label}</span>
      {children}
    </label>
  )
}

const provinces = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Azad Kashmir', 'Islamabad Capital Territory']

interface PaymentOption {
  id: string
  label: string
  description: string
  enabled: boolean
  requirements: string[]
  instructions?: string
  mode: string
}

export function Checkout() {
  const cart = useCart()
  const navigate = useNavigate()
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')
  const [storefront, setStorefront] = useState<any>(null)
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [form, setForm] = useState({
    name: '', email: '', phone: '', altPhone: '', province: 'Punjab', city: '', district: '', tehsil: '', address: '', landmark: '', instructions: '', paymentMethod: 'cod', coupon: '',
  })
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))
  const idempotencyKey = useMemo(() => `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, [])

  useEffect(() => {
    api('/api/storefront').then(setStorefront).catch(() => null)
  }, [])

  if (cart.items.length === 0) return <Navigate to="/shop" replace />

  const shipping = storefront?.shipping || { flat: 350, freeThreshold: 10000, expressFee: 650, codFee: 0, taxPercent: 0 }
  const subtotal = cart.subtotal
  const shippingCost = shippingMethod === 'express' ? toRupees(shipping.expressFee) : subtotal >= toRupees(shipping.freeThreshold) ? 0 : toRupees(shipping.flat)
  const codFee = form.paymentMethod === 'cod' ? toRupees(shipping.codFee) : 0
  const tax = Math.round(((subtotal * (shipping.taxPercent || 0)) / 100))
  const total = subtotal + shippingCost + codFee + tax

  const payments: PaymentOption[] = storefront?.payments || [
    { id: 'cod', label: 'Cash on delivery', description: 'Pay the courier on arrival.', enabled: true, requirements: [], mode: 'always' },
  ]

  async function submit(e: FormEvent) {
    e.preventDefault()
    setState('sending')
    setError('')
    try {
      const body = await api<{ reference?: string; total?: number; error?: string; payment?: any; payment_status?: string }>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          idempotencyKey,
          email: form.email,
          name: form.name,
          phone: form.phone,
          altPhone: form.altPhone,
          province: form.province,
          city: form.city,
          district: form.district,
          tehsil: form.tehsil,
          address: form.address,
          landmark: form.landmark,
          instructions: form.instructions,
          paymentMethod: form.paymentMethod,
          shippingMethod,
          coupon: form.coupon || undefined,
          items: cart.items.map((i) => ({ id: i.slug, option: i.option, quantity: i.quantity })),
        }),
      })
      if (!body.reference) throw new Error(body.error ?? 'Something went wrong.')

      const payment = body.payment || {}
      // Only a real, configured gateway gets a redirect form.
      if (payment.kind === 'redirect' && payment.actionUrl && payment.fields) {
        const gateway = document.createElement('form')
        gateway.method = 'POST'
        gateway.action = payment.actionUrl
        for (const [key, value] of Object.entries(payment.fields as Record<string, string>)) {
          const input = document.createElement('input')
          input.type = 'hidden'
          input.name = key
          input.value = String(value)
          gateway.appendChild(input)
        }
        document.body.appendChild(gateway)
        cart.clear()
        gateway.submit()
        return
      }

      const summary = {
        reference: body.reference,
        email: form.email,
        total: body.total ?? total,
        paymentMethod: form.paymentMethod,
        paymentMessage: payment.message,
        bank: form.paymentMethod === 'bank_transfer' ? storefront?.bank : null,
        paymentStatus: body.payment_status,
      }
      cart.clear()
      navigate(`/order/${body.reference}`, { state: summary })
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    }
  }

  return (
    <Container className="pt-10 sm:pt-14">
      <h1 className="font-display text-[44px] sm:text-[56px]">Checkout</h1>
      <p className="mt-2 text-[13px] text-muted">All amounts are in Pakistani Rupees. Totals are recalculated on the server before your order is created.</p>
      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_420px] lg:gap-20">
        <form onSubmit={submit} className="flex flex-col gap-8">
          <section>
            <h2 className="text-[16px] font-medium">1 · Contact</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Full name">
                <input required className={inputClass} value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
              </Field>
              <Field label="Email">
                <input type="email" required className={inputClass} value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
              </Field>
              <Field label="Mobile">
                <input required className={inputClass} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="03XXXXXXXXX" inputMode="tel" />
              </Field>
              <Field label="Alternative mobile">
                <input className={inputClass} value={form.altPhone} onChange={(e) => set('altPhone', e.target.value)} inputMode="tel" />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-[16px] font-medium">2 · Delivery address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Province">
                <select className={inputClass} value={form.province} onChange={(e) => set('province', e.target.value)}>
                  {provinces.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Field>
              <Field label="City">
                <input required className={inputClass} value={form.city} onChange={(e) => set('city', e.target.value)} />
              </Field>
              <Field label="District">
                <input className={inputClass} value={form.district} onChange={(e) => set('district', e.target.value)} />
              </Field>
              <Field label="Tehsil / area">
                <input className={inputClass} value={form.tehsil} onChange={(e) => set('tehsil', e.target.value)} />
              </Field>
              <Field label="Complete address" className="sm:col-span-2">
                <textarea required className={inputClass + ' h-24 py-3'} value={form.address} onChange={(e) => set('address', e.target.value)} />
              </Field>
              <Field label="Landmark">
                <input className={inputClass} value={form.landmark} onChange={(e) => set('landmark', e.target.value)} />
              </Field>
              <Field label="Delivery instructions">
                <input className={inputClass} value={form.instructions} onChange={(e) => set('instructions', e.target.value)} />
              </Field>
            </div>
          </section>

          <section>
            <h2 className="text-[16px] font-medium">3 · Shipping</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { id: 'standard' as const, label: 'Standard delivery', detail: '3–5 working days in major cities', price: subtotal >= toRupees(shipping.freeThreshold) ? 0 : toRupees(shipping.flat) },
                { id: 'express' as const, label: 'Express delivery', detail: '1–2 working days where the courier supports it', price: toRupees(shipping.expressFee) },
              ].map((option) => (
                <label
                  key={option.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-control border px-4 py-3 text-[14px] ${shippingMethod === option.id ? 'border-[var(--color-gold)]' : 'border-line-strong'}`}
                >
                  <input type="radio" name="shipping" checked={shippingMethod === option.id} onChange={() => setShippingMethod(option.id)} className="mt-1" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-3">
                      <span className="font-medium">{option.label}</span>
                      <span className="tabular-nums">{option.price === 0 ? 'Free' : money(option.price)}</span>
                    </span>
                    <span className="mt-0.5 block text-[12px] text-muted">{option.detail}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-2 text-[12px] text-muted">Delivery estimates come from the courier. They are estimates, not guaranteed dates.</p>
          </section>

          <section>
            <h2 className="text-[16px] font-medium">4 · Payment</h2>
            <div className="mt-4 flex flex-col gap-2">
              {payments.map((option) => (
                <label
                  key={option.id}
                  className={`flex items-start gap-3 rounded-control border px-4 py-3 text-[14px] ${
                    option.enabled ? 'cursor-pointer' : 'cursor-not-allowed opacity-55'
                  } ${form.paymentMethod === option.id ? 'border-[var(--color-gold)]' : 'border-line-strong'}`}
                >
                  <input
                    type="radio"
                    name="pm"
                    value={option.id}
                    disabled={!option.enabled}
                    checked={form.paymentMethod === option.id}
                    onChange={() => set('paymentMethod', option.id)}
                    className="mt-1"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{option.label}</span>
                    <span className="mt-0.5 block text-[12.5px] text-muted">{option.description}</span>
                    {option.instructions && <span className="mt-1 block text-[12px] text-[var(--color-gold)]">{option.instructions}</span>}
                    {!option.enabled && (
                      <span className="mt-1 block text-[11.5px] text-[var(--color-ivory-5)]">
                        Unavailable — merchant setup required: {option.requirements.join(', ')}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-[16px] font-medium">5 · Coupon</h2>
            <Field label="Code">
              <input className={inputClass} value={form.coupon} onChange={(e) => set('coupon', e.target.value.toUpperCase())} />
            </Field>
          </section>

          {state === 'error' && <p className="text-[14px] text-[var(--color-gold)]">{error}</p>}
          <Button type="submit" size="lg" loading={state === 'sending'} className="w-full sm:w-auto">
            Place order · {money(total)}
          </Button>
          <p className="text-[12px] text-muted">No payment is ever marked successful without verification by the gateway or the store administrator.</p>
        </form>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-[16px] font-medium">Order summary</h2>
            <ul className="mt-4 divide-y divide-line">
              {cart.items.map((item) => (
                <li key={`${item.slug}-${item.option ?? ''}`} className="flex items-center gap-4 py-3">
                  <span className="image-frame relative size-16 shrink-0 rounded-[14px]">
                    <img src={item.product.image} alt="" className="size-full object-cover" />
                    <span className="round absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-fg px-1.5 text-[11px] font-semibold tabular-nums text-bg">{item.quantity}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-medium">{item.product.name}</span>
                    {item.option && <span className="block text-[13px] text-muted">{item.option}</span>}
                  </span>
                  <span className="tabular-nums">{money(item.product.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-[14.5px]">
              <div className="flex justify-between">
                <dt className="text-muted">Subtotal</dt>
                <dd className="tabular-nums">{money(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Shipping</dt>
                <dd className="tabular-nums">{shippingCost === 0 ? 'Free' : money(shippingCost)}</dd>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">COD handling</dt>
                  <dd className="tabular-nums">{money(codFee)}</dd>
                </div>
              )}
              {tax > 0 && (
                <div className="flex justify-between">
                  <dt className="text-muted">Tax ({shipping.taxPercent}%)</dt>
                  <dd className="tabular-nums">{money(tax)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-line pt-3 text-[16px] font-medium">
                <dt>Total</dt>
                <dd className="tabular-nums">{money(total)}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </Container>
  )
}

export function OrderConfirmed() {
  const { state } = useLocation() as {
    state?: { reference: string; email: string; total: number; paymentMethod?: string; paymentMessage?: string; bank?: any; paymentStatus?: string }
  }
  const [copied, setCopied] = useState(false)
  if (!state) {
    return (
      <Container className="pt-16 sm:pt-24">
        <div className="mx-auto max-w-md text-center">
          <h1 className="font-display text-[40px]">Order placed</h1>
          <p className="mt-3 text-[14px] text-muted">Open your account or track the order with your reference and email.</p>
          <ButtonLink to="/track-order" className="mt-6">Track an order</ButtonLink>
        </div>
      </Container>
    )
  }
  const copy = async () => {
    await navigator.clipboard?.writeText(state.reference).catch(() => null)
    setCopied(true)
  }

  return (
    <Container className="pt-14 sm:pt-20">
      <div className="mx-auto max-w-2xl">
        <span className="grid size-14 place-items-center rounded-full border border-[var(--color-gold)] text-[var(--color-gold)]">
          <Check className="size-6" />
        </span>
        <h1 className="font-display mt-6 text-[42px] leading-[1.02] sm:text-[52px]">Order received</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">
          {state.paymentStatus === 'paid'
            ? 'Your payment is confirmed.'
            : state.paymentMethod === 'bank_transfer'
              ? 'Your order is reserved. Complete the bank transfer below and submit the reference for verification.'
              : 'Your order has been received. Payment will only show as confirmed once it is actually verified.'}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface p-5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Order reference</p>
            <p className="mt-1 font-display text-[26px] tracking-[0.04em] text-[var(--color-gold)]">{state.reference}</p>
          </div>
          <button onClick={copy} className="flex items-center gap-2 rounded-control border border-line-strong px-3 py-2 text-[12px] text-muted hover:text-fg">
            <Copy className="size-3.5" /> {copied ? 'Copied' : 'Copy'}
          </button>
          <span className="tabular-nums text-[15px]">{money(state.total)}</span>
        </div>

        {state.paymentMethod === 'bank_transfer' && state.bank && (
          <div className="mt-6 rounded-card border border-[rgba(201, 161, 90,0.4)] bg-[rgba(201, 161, 90,0.06)] p-5">
            <h2 className="text-[15px] font-medium text-[var(--color-gold)]">Bank transfer instructions</h2>
            <dl className="mt-3 grid gap-2 text-[14px] sm:grid-cols-2">
              <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Bank</dt><dd>{state.bank.bank_name}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Account title</dt><dd>{state.bank.account_title}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Account number</dt><dd>{state.bank.account_number}</dd></div>
              <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">IBAN</dt><dd>{state.bank.iban}</dd></div>
            </dl>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">{state.bank.instructions}</p>
            <p className="mt-2 text-[12.5px] text-[var(--color-ivory-4)]">Use your order reference as the transfer note, then submit the bank reference on your tracking page.</p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to={`/track-order?reference=${encodeURIComponent(state.reference)}`} size="md">Track this order</ButtonLink>
          <ButtonLink to="/shop" variant="secondary" size="md">Continue shopping</ButtonLink>
        </div>
        <p className="mt-4 text-[12px] text-muted">A confirmation is shown to {state.email}. Transactional email is only sent when an email provider is configured.</p>
      </div>
    </Container>
  )
}
