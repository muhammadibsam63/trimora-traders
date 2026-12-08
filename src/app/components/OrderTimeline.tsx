const STATUS_LABELS: Record<string, string> = {
  pending: 'Order placed',
  confirmed: 'Order confirmed',
  payment_verified: 'Payment confirmed',
  payment_submitted: 'Payment reference submitted',
  payment_failed: 'Payment failed',
  processing: 'Processing',
  packed: 'Packed',
  shipped: 'Shipment booked',
  booked: 'Shipment booked',
  picked_up: 'Picked up by courier',
  dispatched: 'Dispatched',
  in_transit: 'In transit',
  at_facility: 'At sorting facility',
  out_for_delivery: 'Out for delivery',
  delivered: 'Delivered',
  attempted: 'Delivery attempted',
  exception: 'Delivery exception',
  rescheduled: 'Rescheduled',
  returned: 'Returned to origin',
  refunded: 'Refund recorded',
  cancelled: 'Cancelled',
  info_received: 'Courier received shipment details',
}

const label = (status: string) => STATUS_LABELS[status] || status.replace(/_/g, ' ')

export interface TimelineEntry {
  status: string
  message?: string | null
  location?: string | null
  occurred_at: string
  source?: string
}

export function OrderTimeline({ order, events }: { order: any; events: TimelineEntry[] }) {
  const merged: TimelineEntry[] = [
    { status: 'pending', message: 'Order placed', occurred_at: order.created_at, source: 'system' },
    ...(order.status_history || [])
      .filter((h: any) => h.status !== 'pending')
      .map((h: any) => ({ status: h.status, message: h.note, occurred_at: h.at, source: h.by || 'system' })),
    ...events.map((e) => ({ ...e, status: e.status })),
  ]
    .filter((entry, index, all) => entry.status && all.findIndex((e) => e.status === entry.status && e.occurred_at === entry.occurred_at) === index)
    .sort((a, b) => new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime())

  if (!merged.length) return <p className="text-[14px] text-[var(--color-muted)]">No status updates yet.</p>

  return (
    <ol className="relative ml-2 border-l border-[var(--color-line)]">
      {merged.map((entry, index) => {
        const courier = entry.source === 'courier'
        const admin = entry.source === 'admin'
        return (
          <li key={`${entry.status}-${entry.occurred_at}-${index}`} className="relative pb-6 pl-6 last:pb-0">
            <span
              className={`absolute -left-[5px] top-1.5 size-2.5 rounded-full ${
                courier ? 'bg-[var(--color-gold)]' : admin ? 'bg-[var(--color-ivory-3)]' : 'bg-[var(--color-ivory-5)]'
              }`}
            />
            <p className="text-[14px] font-medium capitalize text-[var(--color-ivory)]">{label(entry.status)}</p>
            {entry.message && <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-muted)]">{entry.message}</p>}
            <p className="mt-1 text-[11.5px] text-[var(--color-ivory-5)]">
              {new Date(entry.occurred_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}
              {entry.location ? ` · ${entry.location}` : ''}
              {courier ? ' · courier confirmed' : admin ? ' · store update' : ''}
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export const statusLabel = label
