import { ExternalLink, Search, Truck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { statusLabel } from '../../components/OrderTimeline'
import { AdminButton, adminInput, Badge, Card, EmptyRow, Field, Modal, Notice, PageHeader, Table, statusTone } from './ui'
import { LuxeLoader } from '../../components/ui'

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'returned']
const TRACKING_STATUSES = ['info_received', 'booked', 'picked_up', 'dispatched', 'in_transit', 'at_facility', 'out_for_delivery', 'delivered', 'attempted', 'exception', 'rescheduled', 'returned']

export function AdminOrders() {
  const [params] = useSearchParams()
  const [orders, setOrders] = useState<any[]>([])
  const [query, setQuery] = useState(params.get('q') || '')
  const [status, setStatus] = useState('')
  const [payment, setPayment] = useState('')
  const [total, setTotal] = useState(0)
  const [detail, setDetail] = useState<any>(null)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [couriers, setCouriers] = useState<any[]>([])
  const [shipment, setShipment] = useState({ courier: 'manual', trackingNumber: '', eta: '', etaSource: 'Store delivery window', labelUrl: '' })
  const [event, setEvent] = useState({ status: 'in_transit', message: '', location: '' })
  const [paymentRef, setPaymentRef] = useState('')
  const [refundAmount, setRefundAmount] = useState('')
  const [statusNote, setStatusNote] = useState('')

  const load = async () => {
    const data = await api<{ orders: any[]; total: number }>(
      `/api/admin/orders?q=${encodeURIComponent(query)}${status ? `&status=${status}` : ''}${payment ? `&payment=${payment}` : ''}`,
    )
    setOrders(data.orders || [])
    setTotal(data.total || 0)
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Could not load orders.'))
    api<{ couriers: any[] }>('/api/admin/couriers').then((d) => setCouriers(d.couriers || [])).catch(() => null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, payment])

  async function openOrder(order: any) {
    setOpen(true)
    setDetail(null)
    setNotice('')
    setError('')
    setPaymentRef(order.payment_ref || '')
    setRefundAmount('')
    setStatusNote('')
    try {
      setDetail(await api(`/api/admin/orders/${order.id}`))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the order.')
    }
  }

  async function refreshDetail(id: string) {
    const data = await api(`/api/admin/orders/${id}`)
    setDetail(data)
    await load()
  }

  async function act(path: string, body: any, success: string) {
    if (!detail) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api(path, { method: 'POST', body: JSON.stringify(body) })
      setNotice(success)
      await refreshDetail(detail.order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That action failed.')
    } finally {
      setBusy(false)
    }
  }

  async function updateStatus(next: string) {
    if (!detail) return
    setBusy(true)
    setError('')
    try {
      await api(`/api/admin/orders/${detail.order.id}`, { method: 'PATCH', body: JSON.stringify({ status: next, note: statusNote || undefined }) })
      setNotice(`Order marked ${next}. The customer sees this immediately.`)
      setStatusNote('')
      await refreshDetail(detail.order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the status.')
    } finally {
      setBusy(false)
    }
  }

  async function createShipment() {
    if (!detail) return
    setBusy(true)
    setError('')
    try {
      await api(`/api/admin/orders/${detail.order.id}/shipment`, { method: 'POST', body: JSON.stringify(shipment) })
      setNotice('Shipment recorded. The customer can now see the consignment number.')
      setShipment({ courier: 'manual', trackingNumber: '', eta: '', etaSource: 'Store delivery window', labelUrl: '' })
      await refreshDetail(detail.order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record the shipment.')
    } finally {
      setBusy(false)
    }
  }

  async function addEvent() {
    if (!detail) return
    setBusy(true)
    setError('')
    try {
      await api(`/api/admin/orders/${detail.order.id}/tracking`, { method: 'POST', body: JSON.stringify(event) })
      setNotice('Verified tracking event added.')
      setEvent({ status: 'in_transit', message: '', location: '' })
      await refreshDetail(detail.order.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add the event.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Sales"
        title="Orders"
        subtitle="Every order, payment and shipment in one workspace. Only verified payment events can mark an order paid."
      />

      <div className="mb-4 flex flex-wrap items-end gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-ivory-5)]" />
          <input className={adminInput + ' pl-8'} placeholder="Reference, name, email, phone, tracking" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <select className={adminInput + ' w-auto'} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className={adminInput + ' w-auto'} value={payment} onChange={(e) => setPayment(e.target.value)}>
          <option value="">All payments</option>
          {['pending', 'processing', 'paid', 'failed', 'refunded', 'partially_refunded', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <AdminButton variant="secondary" onClick={load}>Apply</AdminButton>
      </div>

      {error && !open && <div className="mb-4"><Notice tone="red">{error}</Notice></div>}

      <Card title={`${total} orders`} subtitle="Newest first">
        <Table columns={['Order', 'Customer', 'Total', 'Payment', 'Status', 'Shipment', '']}>
          {orders.length === 0 && <EmptyRow colSpan={7}>No orders match this filter.</EmptyRow>}
          {orders.map((o) => (
            <tr key={o.id} className="cursor-pointer hover:bg-[var(--color-bg-3)]/40" onClick={() => openOrder(o)}>
              <td className="px-4 py-2.5">
                <p className="text-[var(--color-gold)]">{o.reference}</p>
                <p className="text-[10px] text-[var(--color-ivory-5)]">{new Date(o.created_at).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })}</p>
              </td>
              <td className="px-4 py-2.5">
                <p className="truncate text-[var(--color-ivory-2)]">{o.name}</p>
                <p className="truncate text-[10px] text-[var(--color-ivory-5)]">{o.city || o.email}</p>
              </td>
              <td className="px-4 py-2.5 tabular-nums">{money(o.total)}</td>
              <td className="px-4 py-2.5">
                <Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge>
                <span className="mt-1 block text-[10px] capitalize text-[var(--color-ivory-5)]">{String(o.payment_method).replace(/_/g, ' ')}</span>
              </td>
              <td className="px-4 py-2.5"><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
              <td className="px-4 py-2.5 text-[11px]">
                {o.shipment ? (
                  <>
                    <span className="block capitalize text-[var(--color-ivory-3)]">{o.shipment.courier_label || o.shipment.courier}</span>
                    <span className="block text-[var(--color-ivory-5)]">{o.shipment.tracking_number}</span>
                  </>
                ) : <span className="text-[var(--color-ivory-5)]">Not booked</span>}
              </td>
              <td className="px-4 py-2.5 text-right text-[var(--color-ivory-5)]">View →</td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={open} title={detail ? detail.order.reference : 'Loading order…'} subtitle={detail ? `${detail.order.name} · ${detail.order.email}` : undefined} onClose={() => setOpen(false)} wide>
        {!detail ? (
          <LuxeLoader label="Loading order" />
        ) : (
          <div className="flex flex-col gap-5">
            {notice && <Notice>{notice}</Notice>}
            {error && <Notice tone="red">{error}</Notice>}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['Total', money(detail.order.total)],
                ['Payment', `${String(detail.order.payment_method).replace(/_/g, ' ')} · ${detail.order.payment_status}`],
                ['Order status', detail.order.status],
                ['Placed', new Date(detail.order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })],
              ].map(([label, value]) => (
                <div key={label} className="rounded-[3px] border border-[var(--color-line)] bg-[var(--color-bg-2)] px-3 py-2.5">
                  <p className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">{label}</p>
                  <p className="mt-1 text-[12.5px] capitalize text-[var(--color-ivory-2)]">{value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[3px] border border-[var(--color-line)] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Items</p>
                <ul className="mt-2 divide-y divide-[var(--color-line)]">
                  {detail.items.map((item: any) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-[12px]">
                      <span className="min-w-0"><span className="block truncate">{item.name}</span><span className="text-[10px] text-[var(--color-ivory-5)]">{item.option || '—'} · × {item.quantity}</span></span>
                      <span className="tabular-nums">{money(item.line_total)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-2 flex flex-col gap-1 border-t border-[var(--color-line)] pt-2 text-[11.5px]">
                  <div className="flex justify-between"><dt className="text-[var(--color-ivory-5)]">Subtotal</dt><dd className="tabular-nums">{money(detail.order.subtotal)}</dd></div>
                  {detail.order.discount > 0 && <div className="flex justify-between"><dt className="text-[var(--color-ivory-5)]">Discount</dt><dd className="tabular-nums">−{money(detail.order.discount)}</dd></div>}
                  <div className="flex justify-between"><dt className="text-[var(--color-ivory-5)]">Shipping</dt><dd className="tabular-nums">{money(detail.order.shipping)}</dd></div>
                  {detail.order.tax > 0 && <div className="flex justify-between"><dt className="text-[var(--color-ivory-5)]">Tax</dt><dd className="tabular-nums">{money(detail.order.tax)}</dd></div>}
                  <div className="flex justify-between text-[13px]"><dt>Total</dt><dd className="tabular-nums">{money(detail.order.total)}</dd></div>
                  {detail.order.refunded_amount > 0 && <div className="flex justify-between text-[var(--color-gold)]"><dt>Refunded</dt><dd className="tabular-nums">{money(detail.order.refunded_amount)}</dd></div>}
                </dl>
              </div>

              <div className="rounded-[3px] border border-[var(--color-line)] p-4 text-[12px]">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Delivery</p>
                <p className="mt-2 leading-relaxed text-[var(--color-ivory-3)]">
                  {detail.order.name}<br />{detail.order.phone}{detail.order.alt_phone ? ` / ${detail.order.alt_phone}` : ''}<br />{detail.order.address}<br />
                  {[detail.order.tehsil, detail.order.city, detail.order.province].filter(Boolean).join(', ')}
                </p>
                {detail.order.instructions && <p className="mt-2 text-[11px] text-[var(--color-ivory-5)]">Note: {detail.order.instructions}</p>}
                {detail.customer && <p className="mt-2 text-[11px] text-[var(--color-ivory-5)]">Registered customer · joined {new Date(detail.customer.created_at).toLocaleDateString('en-PK')}</p>}
                <p className="mt-2 break-all text-[10.5px] text-[var(--color-ivory-5)]">Internal notes: {detail.order.notes || '—'}</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[3px] border border-[var(--color-line)] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Update status</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map((s) => (
                    <button key={s} onClick={() => updateStatus(s)} disabled={busy || detail.order.status === s} className={`rounded-full border px-2.5 py-1 text-[10.5px] capitalize ${detail.order.status === s ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-[var(--color-line-strong)] text-[var(--color-ivory-4)] hover:border-[var(--color-gold)]'}`}>
                      {s}
                    </button>
                  ))}
                </div>
                <input className={adminInput + ' mt-2'} placeholder="Optional note for the customer" value={statusNote} onChange={(e) => setStatusNote(e.target.value)} />

                {detail.order.payment_status !== 'paid' && (
                  <div className="mt-4 border-t border-[var(--color-line)] pt-3">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Verify payment</p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[var(--color-ivory-5)]">Only do this after checking the gateway dashboard or the actual bank statement.</p>
                    <div className="mt-2 flex gap-2">
                      <input className={adminInput} placeholder="Verified transaction reference" value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} />
                      <AdminButton size="sm" disabled={busy || !paymentRef.trim()} onClick={() => act(`/api/admin/orders/${detail.order.id}/payment/verify`, { reference: paymentRef }, 'Payment verified.')}>Verify</AdminButton>
                    </div>
                  </div>
                )}

                {(detail.order.payment_status === 'paid' || detail.order.payment_status === 'partially_refunded') && (
                  <div className="mt-4 border-t border-[var(--color-line)] pt-3">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Record refund</p>
                    <div className="mt-2 flex gap-2">
                      <input type="number" className={adminInput} placeholder="Amount in PKR" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value)} />
                      <AdminButton size="sm" variant="danger" disabled={busy || !Number(refundAmount)} onClick={() => act(`/api/admin/orders/${detail.order.id}/refund`, { amount: Number(refundAmount) }, 'Refund recorded.')}>Refund</AdminButton>
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-[3px] border border-[var(--color-line)] p-4">
                <p className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]"><Truck className="size-3" /> Shipment</p>
                {detail.order.shipment ? (
                  <div className="mt-2 text-[11.5px]">
                    <p className="capitalize">{detail.order.shipment.courier_label || detail.order.shipment.courier} · {detail.order.shipment.tracking_number}</p>
                    <p className="text-[var(--color-ivory-5)]">Latest scan: {statusLabel(detail.order.shipment.status)}</p>
                    {detail.order.shipment.eta && <p className="text-[var(--color-ivory-5)]">ETA {new Date(detail.order.shipment.eta).toLocaleDateString('en-PK')} · {detail.order.shipment.eta_source}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {detail.order.shipment.tracking_url && <a href={detail.order.shipment.tracking_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] text-[var(--color-gold)]">Courier page <ExternalLink className="size-3" /></a>}
                      {detail.order.payment_method === 'cod' && !detail.order.shipment.cod_settled && (
                        <button onClick={() => act(`/api/admin/orders/${detail.order.id}/cod-settle`, { settled: true }, 'COD settlement recorded.')} className="text-[11px] text-[var(--color-gold)]">Mark COD settled</button>
                      )}
                    </div>
                    <div className="mt-3 border-t border-[var(--color-line)] pt-3">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Add verified scan</p>
                      <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                        <select className={adminInput} value={event.status} onChange={(e) => setEvent({ ...event, status: e.target.value })}>
                          {TRACKING_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                        </select>
                        <input className={adminInput} placeholder="Location" value={event.location} onChange={(e) => setEvent({ ...event, location: e.target.value })} />
                        <input className={adminInput + ' sm:col-span-2'} placeholder="Message from the courier" value={event.message} onChange={(e) => setEvent({ ...event, message: e.target.value })} />
                      </div>
                      <AdminButton size="sm" className="mt-2" disabled={busy} onClick={addEvent}>Add event</AdminButton>
                    </div>
                  </div>
                ) : (
                  <div className="mt-2 grid gap-2">
                    <Field label="Courier">
                      <select className={adminInput} value={shipment.courier} onChange={(e) => setShipment({ ...shipment, courier: e.target.value })}>
                        {couriers.map((c) => <option key={c.id} value={c.id}>{c.label}{c.booking === 'unavailable' ? ' (manual)' : ''}</option>)}
                      </select>
                    </Field>
                    <Field label="Consignment number" hint="Issued by the courier. Nothing is generated locally.">
                      <input className={adminInput} value={shipment.trackingNumber} onChange={(e) => setShipment({ ...shipment, trackingNumber: e.target.value })} />
                    </Field>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Field label="Estimated delivery"><input type="date" className={adminInput} value={shipment.eta} onChange={(e) => setShipment({ ...shipment, eta: e.target.value })} /></Field>
                      <Field label="Estimate source"><input className={adminInput} value={shipment.etaSource} onChange={(e) => setShipment({ ...shipment, etaSource: e.target.value })} /></Field>
                    </div>
                    <AdminButton size="sm" disabled={busy || !shipment.trackingNumber.trim()} onClick={createShipment}>Record shipment</AdminButton>
                    <p className="text-[10px] leading-relaxed text-[var(--color-ivory-5)]">
                      Courier API booking is available only where credentials have been configured and verified. Otherwise book on the courier portal and paste the number above.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-[3px] border border-[var(--color-line)] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Status history</p>
                <ol className="mt-2 flex flex-col gap-2 text-[11.5px]">
                  {(detail.order.status_history || []).map((h: any, index: number) => (
                    <li key={index} className="flex flex-wrap justify-between gap-2 border-b border-[var(--color-line)] pb-1.5 last:border-0">
                      <span className="capitalize text-[var(--color-ivory-2)]">{statusLabel(h.status)}{h.note ? <span className="text-[var(--color-ivory-5)]"> · {h.note}</span> : ''}</span>
                      <span className="text-[10px] text-[var(--color-ivory-5)]">{new Date(h.at).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })}{h.by ? ` · ${h.by}` : ''}</span>
                    </li>
                  ))}
                  {(detail.order.status_history || []).length === 0 && <li className="text-[var(--color-ivory-5)]">No history yet.</li>}
                </ol>
              </div>

              <div className="rounded-[3px] border border-[var(--color-line)] p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Courier events</p>
                <ol className="mt-2 flex flex-col gap-2 text-[11.5px]">
                  {detail.events.map((e: any) => (
                    <li key={e.id} className="flex flex-wrap justify-between gap-2 border-b border-[var(--color-line)] pb-1.5 last:border-0">
                      <span className="capitalize text-[var(--color-ivory-2)]">{e.status.replace(/_/g, ' ')}{e.location ? ` · ${e.location}` : ''}</span>
                      <span className="text-[10px] text-[var(--color-ivory-5)]">{new Date(e.occurred_at).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })} · {e.source}</span>
                    </li>
                  ))}
                  {detail.events.length === 0 && <li className="text-[var(--color-ivory-5)]">No verified courier scans yet.</li>}
                </ol>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
