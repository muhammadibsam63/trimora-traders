import { ExternalLink } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { statusLabel } from '../../components/OrderTimeline'
import { Badge, Card, EmptyRow, Notice, PageHeader, Table, statusTone } from './ui'

export function AdminShipping() {
  const [data, setData] = useState<any>(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      setData(await api(`/api/admin/shipments${status ? `?status=${status}` : ''}`))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load shipments.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  if (!data) return <p className="text-[13px] text-[var(--color-muted)]">{error || 'Loading shipments…'}</p>

  const inTransit = data.counts.filter((c: any) => ['booked', 'picked_up', 'dispatched', 'in_transit', 'at_facility', 'out_for_delivery'].includes(c.status)).reduce((n: number, c: any) => n + c.count, 0)
  const delivered = data.counts.find((c: any) => c.status === 'delivered')?.count || 0
  const exceptions = data.counts.filter((c: any) => ['exception', 'attempted', 'returned'].includes(c.status)).reduce((n: number, c: any) => n + c.count, 0)
  const codPending = data.shipments.filter((o: any) => o.payment_method === 'cod' && !o.shipment?.cod_settled && o.payment_status !== 'paid').reduce((n: number, o: any) => n + o.total, 0)

  return (
    <div>
      <PageHeader eyebrow="Logistics" title="Shipments" subtitle="Consignments, courier scans and COD settlement. Parcel events appear only when the courier or an administrator has verified them." />

      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Awaiting booking</p><p className="mt-2 font-display text-[24px]">{data.awaiting}</p></Card>
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">In transit</p><p className="mt-2 font-display text-[24px] text-[var(--color-ivory-3)]">{inTransit}</p></Card>
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Delivered</p><p className="mt-2 font-display text-[24px] text-[var(--color-ivory-2)]">{delivered}</p></Card>
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Exceptions / returns</p><p className="mt-2 font-display text-[24px] text-[var(--color-gold)]">{exceptions}</p></Card>
      </div>

      <div className="mt-3">
        <Notice tone="muted">
          COD to reconcile: <span className="text-[var(--color-ivory-2)]">{money(codPending)}</span>. COD is only counted as paid revenue after settlement is recorded on the order.
        </Notice>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <select className="h-10 rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-1)] px-3 text-[12px]" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All courier statuses</option>
          {['booked', 'picked_up', 'dispatched', 'in_transit', 'at_facility', 'out_for_delivery', 'delivered', 'attempted', 'exception', 'returned'].map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
        </select>
      </div>

      <div className="mt-3">
        <Card title={`${data.shipments.length} shipments`}>
          <Table columns={['Order', 'Courier', 'Consignment', 'Latest scan', 'ETA', 'COD', '']}>
            {data.shipments.length === 0 && <EmptyRow colSpan={7}>No shipments booked yet. Create one from an order.</EmptyRow>}
            {data.shipments.map((o: any) => (
              <tr key={o.id}>
                <td className="px-4 py-2.5">
                  <Link to={`/admin/orders?q=${o.reference}`} className="text-[var(--color-gold)]">{o.reference}</Link>
                  <span className="block text-[10px] text-[var(--color-ivory-5)]">{o.city} · {o.name}</span>
                </td>
                <td className="px-4 py-2.5">{o.shipment.courier_label || o.shipment.courier}</td>
                <td className="px-4 py-2.5">
                  <span className="tabular-nums">{o.shipment.tracking_number}</span>
                  {o.shipment.tracking_url && <a href={o.shipment.tracking_url} target="_blank" rel="noreferrer" className="ml-1 inline-block align-middle text-[var(--color-gold)]"><ExternalLink className="size-3" /></a>}
                </td>
                <td className="px-4 py-2.5"><Badge tone={statusTone(o.shipment.status)}>{statusLabel(o.shipment.status)}</Badge></td>
                <td className="px-4 py-2.5 text-[11px]">{o.shipment.eta ? new Date(o.shipment.eta).toLocaleDateString('en-PK') : <span className="text-[var(--color-ivory-5)]">Not provided</span>}</td>
                <td className="px-4 py-2.5">
                  {o.shipment.cod_amount > 0 ? (
                    <span className={o.shipment.cod_settled ? 'text-[var(--color-ivory-2)]' : 'text-[var(--color-gold)]'}>{money(o.shipment.cod_amount)} · {o.shipment.cod_settled ? 'settled' : 'pending'}</span>
                  ) : <span className="text-[var(--color-ivory-5)]">—</span>}
                </td>
                <td className="px-4 py-2.5 text-right"><Link to={`/admin/orders?q=${o.reference}`} className="text-[11px] text-[var(--color-gold)]">Manage</Link></td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  )
}

export function AdminCouriers() {
  const [couriers, setCouriers] = useState<any[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    api<{ couriers: any[] }>('/api/admin/couriers')
      .then((d) => setCouriers(d.couriers || []))
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load couriers.'))
  }, [])

  return (
    <div>
      <PageHeader eyebrow="Logistics" title="Couriers" subtitle="Every provider below is supported through the manual fallback. Live API booking and webhook ingestion switch on only when verified credentials are present." />
      {error && <Notice tone="red">{error}</Notice>}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {couriers.map((c) => (
          <Card key={c.id} title={c.label}>
            <div className="flex items-center justify-between gap-2">
              <Badge tone={c.booking === 'api' ? 'green' : c.booking === 'manual' ? 'gold' : 'red'}>{c.booking}</Badge>
              {c.portal && <a href={c.portal} target="_blank" rel="noreferrer" className="text-[11px] text-[var(--color-gold)]">Portal ↗</a>}
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-ivory-5)]">{c.notes}</p>
            {c.requirements.length > 0 && <p className="mt-2 text-[10.5px] text-[var(--color-gold)]/80">Needs: {c.requirements.join(', ')}</p>}
          </Card>
        ))}
      </div>
      <div className="mt-4">
        <Notice>
          Courier webhooks are received at <span className="text-[var(--color-ivory-2)]">/api/webhooks/courier/&lt;courier&gt;</span> and verified with the per-courier secret before any event is stored.
        </Notice>
      </div>
    </div>
  )
}
