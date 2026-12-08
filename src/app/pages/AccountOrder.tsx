import { ArrowLeft, Download, ExternalLink, Package } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'

import { OrderTimeline, statusLabel } from '../components/OrderTimeline'
import { Button, Container, inputClass } from '../components/ui'
import { api } from '../lib/api'
import { money } from '../lib/money'

export function AccountOrder({ mode = 'order' }: { mode?: 'order' | 'tracking' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')
  const [reason, setReason] = useState('')
  const [returnState, setReturnState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [returnMessage, setReturnMessage] = useState('')

  useEffect(() => {
    api<any>(`/api/account/orders/${id}`)
      .then(setData)
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Order not found.')
        navigate('/login')
      })
  }, [id, navigate])

  if (error) return <Container className="py-20 text-[14px] text-muted">{error}</Container>
  if (!data) return <Container className="py-20 text-[14px] text-muted">Loading order…</Container>

  const { order, items, events, returns } = data
  const openReturn = (returns || []).find((r: any) => ['requested', 'approved', 'received'].includes(r.status))

  async function submitReturn() {
    setReturnState('sending')
    try {
      await api(`/api/account/orders/${id}/returns`, { method: 'POST', body: JSON.stringify({ reason }) })
      setReturnState('sent')
      setReturnMessage('Return requested. The store will review it and update your notifications.')
    } catch (err) {
      setReturnState('error')
      setReturnMessage(err instanceof Error ? err.message : 'Could not request a return.')
    }
  }

  return (
    <Container className="py-10 sm:py-14">
      <Link to="/account" className="inline-flex items-center gap-2 text-[12.5px] text-muted hover:text-fg">
        <ArrowLeft className="size-3.5" /> Back to account
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-[var(--color-gold)]">{mode === 'tracking' ? 'Live parcel tracking' : 'Order details'}</p>
          <h1 className="font-display mt-2 text-[36px] sm:text-[44px]">{order.reference}</h1>
          <p className="mt-1 text-[12.5px] text-muted">
            Placed {new Date(order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Download className="size-3.5" /> Invoice / print
          </Button>
          {order.shipment?.tracking_url && (
            <a href={order.shipment.tracking_url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-[12px] border border-line-strong px-4 text-[13px] text-muted hover:text-fg">
              Courier tracking <ExternalLink className="size-3.5" />
            </a>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="flex flex-col gap-6">
          <section className="rounded-card border border-line bg-surface p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-[15px] font-medium">Status</h2>
              <div className="flex gap-2">
                <span className="rounded-full border border-[var(--color-gold)] px-3 py-1 text-[11.5px] capitalize text-[var(--color-gold)]">{statusLabel(order.status)}</span>
                <span className="rounded-full border border-line-strong px-3 py-1 text-[11.5px] capitalize text-muted">Payment · {statusLabel(order.payment_status)}</span>
              </div>
            </div>
            <div className="mt-5">
              <OrderTimeline order={order} events={events || []} />
            </div>
          </section>

          <section className="rounded-card border border-line bg-surface p-6">
            <h2 className="text-[15px] font-medium">Items</h2>
            <ul className="mt-3 divide-y divide-line">
              {(items || []).map((item: any) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  {item.image ? (
                    <img src={item.image} alt="" className="size-14 rounded-[10px] object-cover" />
                  ) : (
                    <span className="grid size-14 place-items-center rounded-[10px] bg-[var(--color-bg-3)]"><Package className="size-4 text-muted" /></span>
                  )}
                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${item.slug}`} className="block truncate text-[14px] font-medium hover:text-[var(--color-gold)]">{item.name}</Link>
                    <p className="text-[12px] text-muted">{item.option ? `${item.option} · ` : ''}Qty {item.quantity}</p>
                  </div>
                  <span className="tabular-nums text-[13.5px]">{money(item.line_total)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-4 flex flex-col gap-1.5 border-t border-line pt-4 text-[13.5px]">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</dt><dd className="tabular-nums">−{money(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd className="tabular-nums">{order.shipping ? money(order.shipping) : 'Free'}</dd></div>
              {order.cod_fee > 0 && <div className="flex justify-between"><dt className="text-muted">COD handling</dt><dd className="tabular-nums">{money(order.cod_fee)}</dd></div>}
              {order.tax > 0 && <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd className="tabular-nums">{money(order.tax)}</dd></div>}
              <div className="flex justify-between border-t border-line pt-2 text-[15px] font-medium"><dt>Total</dt><dd className="tabular-nums">{money(order.total)}</dd></div>
              {order.refunded_amount > 0 && <div className="flex justify-between text-[var(--color-gold)]"><dt>Refunded</dt><dd className="tabular-nums">{money(order.refunded_amount)}</dd></div>}
            </dl>
          </section>

          {['shipped', 'delivered'].includes(order.status) && (
            <section className="rounded-card border border-line bg-surface p-6">
              <h2 className="text-[15px] font-medium">Returns</h2>
              {openReturn ? (
                <p className="mt-2 text-[13.5px] text-muted">A return is open for this order · status <span className="capitalize text-fg">{openReturn.status}</span>. {openReturn.admin_note}</p>
              ) : (returns || []).length ? (
                <p className="mt-2 text-[13.5px] text-muted">Closed return · <span className="capitalize">{returns[0].status}</span>. {returns[0].admin_note}</p>
              ) : (
                <div className="mt-3">
                  <p className="text-[13px] text-muted">Request a return within 7 days of delivery. The store reviews every request.</p>
                  <textarea className={inputClass + ' mt-3 h-24 py-3'} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Tell us what went wrong" />
                  <Button className="mt-3" size="sm" loading={returnState === 'sending'} onClick={submitReturn} disabled={reason.trim().length < 5}>
                    Request return
                  </Button>
                </div>
              )}
              {returnState === 'sent' && <p className="mt-2 text-[12.5px] text-[var(--color-gold)]">{returnMessage}</p>}
              {returnState === 'error' && <p className="mt-2 text-[12.5px] text-red-300">{returnMessage}</p>}
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-6">
          <section className="rounded-card border border-line bg-surface p-6 text-[13.5px]">
            <h2 className="text-[15px] font-medium">Delivery</h2>
            <p className="mt-2 leading-relaxed">
              {order.name}<br />{order.address}<br />
              {[order.tehsil, order.city, order.province].filter(Boolean).join(', ')}<br />
              {order.phone}
            </p>
            {order.instructions && <p className="mt-2 text-[12.5px] text-muted">Instructions: {order.instructions}</p>}
          </section>

          <section className="rounded-card border border-line bg-surface p-6 text-[13.5px]">
            <h2 className="text-[15px] font-medium">Shipment</h2>
            {order.shipment ? (
              <dl className="mt-2 flex flex-col gap-2">
                <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Courier</dt><dd>{order.shipment.courier_label || order.shipment.courier}</dd></div>
                <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Consignment</dt><dd className="tabular-nums">{order.shipment.tracking_number}</dd></div>
                <div><dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Latest scan</dt><dd className="capitalize">{statusLabel(order.shipment.status)}</dd></div>
                {order.shipment.eta && (
                  <div>
                    <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">Estimated delivery</dt>
                    <dd>{new Date(order.shipment.eta).toLocaleDateString('en-PK', { dateStyle: 'long' })}</dd>
                    <dd className="text-[11.5px] text-muted">Source: {order.shipment.eta_source || 'store delivery window'}</dd>
                  </div>
                )}
              </dl>
            ) : (
              <p className="mt-2 text-muted">Not booked with a courier yet.</p>
            )}
          </section>

          <section className="rounded-card border border-line bg-surface p-6 text-[13.5px]">
            <h2 className="text-[15px] font-medium">Payment</h2>
            <p className="mt-2 capitalize">{String(order.payment_method).replace(/_/g, ' ')} · {statusLabel(order.payment_status)}</p>
            {order.payment_ref && <p className="mt-1 break-all text-[12px] text-muted">Reference {order.payment_ref}</p>}
            {order.payment_verified_at && <p className="mt-1 text-[12px] text-muted">Verified {new Date(order.payment_verified_at).toLocaleString('en-PK')}</p>}
          </section>
        </aside>
      </div>

      <div className="mt-8 hidden print:block">
        <p className="text-[11px]">TRIMORA TRADERS · Invoice {order.reference} · {money(order.total)} PKR</p>
      </div>
    </Container>
  )
}
