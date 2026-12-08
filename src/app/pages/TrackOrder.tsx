import { ExternalLink, PackageSearch, Search } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'

import { OrderTimeline } from '../components/OrderTimeline'
import { Button, Container, inputClass } from '../components/ui'
import { api } from '../lib/api'
import { money } from '../lib/money'
import { statusLabel } from '../components/OrderTimeline'

export function TrackOrder() {
  const [params] = useSearchParams()
  const [reference, setReference] = useState(params.get('reference') || '')
  const [email, setEmail] = useState('')
  const [order, setOrder] = useState<any>(null)
  const [items, setItems] = useState<any[]>([])
  const [events, setEvents] = useState<any[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [bankRef, setBankRef] = useState('')
  const [bankState, setBankState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [bankMessage, setBankMessage] = useState('')

  async function lookup(event?: FormEvent) {
    event?.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await api<any>(`/api/orders/${encodeURIComponent(reference.trim().toUpperCase())}?email=${encodeURIComponent(email.trim())}`)
      if (!data.verified) throw new Error('That email does not match this order.')
      setOrder(data.order)
      setItems(data.items || [])
      setEvents(data.events || [])
    } catch (err) {
      setOrder(null)
      setError(err instanceof Error ? err.message : 'Order not found.')
    } finally {
      setLoading(false)
    }
  }

  // If the page is opened from the confirmation screen, prefill and search.
  useEffect(() => {
    const ref = params.get('reference')
    if (ref) setReference(ref)
  }, [params])

  async function submitBankRef(e: FormEvent) {
    e.preventDefault()
    setBankState('saving')
    try {
      const data = await api<{ message?: string }>(`/api/orders/${encodeURIComponent(order.reference)}/bank-reference`, {
        method: 'POST',
        body: JSON.stringify({ email, bankReference: bankRef }),
      })
      setBankState('saved')
      setBankMessage(data.message || 'Reference submitted.')
    } catch (err) {
      setBankState('error')
      setBankMessage(err instanceof Error ? err.message : 'Could not submit the reference.')
    }
  }

  return (
    <Container className="pt-12 sm:pt-16">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow text-[var(--color-gold)]">Parcel tracking</p>
        <h1 className="font-display mt-3 text-[42px] leading-[1.04] sm:text-[54px]">Where is my order?</h1>
        <p className="mt-3 max-w-xl text-[14.5px] leading-relaxed text-muted">
          Enter your order reference and the email used at checkout. Updates are shown exactly as the courier or the store has provided them — nothing is invented.
        </p>

        <form onSubmit={lookup} className="mt-8 grid gap-3 rounded-card border border-line bg-surface p-5 sm:grid-cols-[1fr_1fr_auto]">
          <label>
            <span className="mb-1.5 block text-[12px] text-muted">Order reference</span>
            <input required className={inputClass} value={reference} onChange={(e) => setReference(e.target.value.toUpperCase())} placeholder="TM-XXXXXX-XXX" />
          </label>
          <label>
            <span className="mb-1.5 block text-[12px] text-muted">Email</span>
            <input required type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <div className="flex items-end">
            <Button type="submit" loading={loading} className="w-full sm:w-auto">
              <Search className="size-4" /> Track
            </Button>
          </div>
        </form>

        {error && <p className="mt-4 text-[14px] text-[var(--color-gold)]">{error}</p>}

        {!order && !error && (
          <div className="mt-10 flex items-start gap-4 rounded-card border border-line p-6 text-[13.5px] text-muted">
            <PackageSearch className="mt-0.5 size-5 shrink-0 text-[var(--color-ivory-5)]" />
            <p>
              Tracking covers the order number, payment status, courier, consignment number and every verified scan. If the courier has not sent a scan yet, the timeline stops at the last confirmed step.
            </p>
          </div>
        )}

        {order && (
          <div className="mt-10 flex flex-col gap-6">
            <section className="rounded-card border border-line bg-surface p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-muted">Order</p>
                  <p className="mt-1 font-display text-[26px]">{order.reference}</p>
                  <p className="mt-1 text-[12.5px] text-muted">Placed {new Date(order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-full border border-[var(--color-gold)] px-3 py-1 text-[11.5px] capitalize text-[var(--color-gold)]">
                    {statusLabel(order.status)}
                  </span>
                  <p className="mt-2 tabular-nums text-[18px]">{money(order.total)}</p>
                  <p className="text-[11.5px] capitalize text-muted">Payment · {statusLabel(order.payment_status)}</p>
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t border-line pt-5 text-[13.5px] sm:grid-cols-2">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Delivery address</p>
                  <p className="mt-1 leading-relaxed">{order.name}<br />{order.address}<br />{[order.tehsil, order.city, order.province].filter(Boolean).join(', ')}<br />{order.phone}</p>
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Courier</p>
                  {order.shipment ? (
                    <div className="mt-1 leading-relaxed">
                      <p>{order.shipment.courier_label || order.shipment.courier}</p>
                      <p className="tabular-nums">{order.shipment.tracking_number}</p>
                      {order.shipment.eta && (
                        <p className="text-muted">
                          Estimated {new Date(order.shipment.eta).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                          {order.shipment.eta_source ? ` · ${order.shipment.eta_source}` : ''}
                        </p>
                      )}
                      {order.shipment.tracking_url && (
                        <a href={order.shipment.tracking_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-[12.5px] text-[var(--color-gold)]">
                          Open courier tracking <ExternalLink className="size-3.5" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 text-muted">The courier has not been assigned yet.</p>
                  )}
                </div>
              </div>

              <div className="mt-5 border-t border-line pt-5 text-[13.5px]">
                <p className="text-[11px] uppercase tracking-[0.14em] text-muted">Items</p>
                <ul className="mt-2 divide-y divide-line">
                  {items.map((item, index) => (
                    <li key={index} className="flex items-center justify-between gap-4 py-2">
                      <span className="min-w-0 flex-1 truncate">{item.name} <span className="text-muted">× {item.quantity}</span></span>
                      <span className="tabular-nums">{money(item.line_total ?? item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {order.payment_method === 'bank_transfer' && order.payment_status !== 'paid' && (
              <form onSubmit={submitBankRef} className="rounded-card border border-[rgba(201, 161, 90,0.4)] bg-[rgba(201, 161, 90,0.05)] p-6">
                <h2 className="text-[15px] font-medium text-[var(--color-gold)]">Submit bank transfer reference</h2>
                <p className="mt-1 text-[12.5px] text-muted">A reference does not mark the order paid. The store verifies it against the bank statement first.</p>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input className={inputClass} value={bankRef} onChange={(e) => setBankRef(e.target.value)} placeholder="Bank transaction ID" required />
                  <Button type="submit" loading={bankState === 'saving'}>Submit reference</Button>
                </div>
                {bankState === 'saved' && <p className="mt-2 text-[12.5px] text-[var(--color-gold)]">{bankMessage}</p>}
                {bankState === 'error' && <p className="mt-2 text-[12.5px] text-red-300">{bankMessage}</p>}
              </form>
            )}

            <section className="rounded-card border border-line bg-surface p-6">
              <h2 className="text-[15px] font-medium">Delivery progress</h2>
              <p className="mb-4 mt-1 text-[12px] text-muted">Only verified store or courier events appear below.</p>
              <OrderTimeline order={order} events={events} />
            </section>

            <p className="text-[12px] text-muted">
              Need help? Email <a className="text-[var(--color-gold)]" href="mailto:care@trimoratraders.pk">care@trimoratraders.pk</a> with your order reference.
            </p>
          </div>
        )}
      </div>
    </Container>
  )
}
