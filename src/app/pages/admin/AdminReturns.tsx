import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { AdminButton, adminInput, Badge, Card, EmptyRow, Modal, Notice, PageHeader, Table, statusTone } from './ui'

export function AdminReturns() {
  const [returns, setReturns] = useState<any[]>([])
  const [selected, setSelected] = useState<any>(null)
  const [note, setNote] = useState('')
  const [refund, setRefund] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api<{ returns: any[] }>('/api/admin/returns')
      setReturns(data.returns || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load returns.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function update(status: string) {
    if (!selected) return
    try {
      await api(`/api/admin/returns/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, adminNote: note || undefined, refundAmount: refund ? Number(refund) : undefined }),
      })
      setSelected(null)
      setNote('')
      setRefund('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the return.')
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Sales" title="Returns & refunds" subtitle="Customer return requests, reviewed and recorded. A refund is only stored as a record — no gateway refund is claimed without the provider confirming it." />
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}
      <Card title={`${returns.length} requests`}>
        <Table columns={['Order', 'Customer', 'Reason', 'Status', 'Refund', 'Requested', '']}>
          {returns.length === 0 && <EmptyRow colSpan={7}>No return requests.</EmptyRow>}
          {returns.map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-2.5 text-[var(--color-gold)]">{r.order_reference}</td>
              <td className="px-4 py-2.5">{r.email}</td>
              <td className="max-w-[220px] truncate px-4 py-2.5 text-[var(--color-ivory-4)]">{r.reason}</td>
              <td className="px-4 py-2.5"><Badge tone={statusTone(r.status)}>{r.status}</Badge></td>
              <td className="px-4 py-2.5 tabular-nums">{r.refund_amount ? money(r.refund_amount) : '—'}</td>
              <td className="px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{new Date(r.created_at).toLocaleDateString('en-PK')}</td>
              <td className="px-4 py-2.5 text-right"><button onClick={() => { setSelected(r); setNote(r.admin_note || ''); setRefund(r.refund_amount || '') }} className="text-[11px] text-[var(--color-gold)]">Review</button></td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={!!selected} title={selected ? `Return · ${selected.order_reference}` : ''} onClose={() => setSelected(null)}>
        {selected && (
          <div className="flex flex-col gap-4 text-[12.5px]">
            <p><span className="text-[var(--color-ivory-5)]">Customer:</span> {selected.email}</p>
            <p><span className="text-[var(--color-ivory-5)]">Reason:</span> {selected.reason}</p>
            {selected.items && <p><span className="text-[var(--color-ivory-5)]">Items:</span> {selected.items}</p>}
            <label className="block">
              <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Administrator note</span>
              <textarea className={adminInput + ' h-20 py-2'} value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Refund amount (PKR)</span>
              <input type="number" className={adminInput} value={refund} onChange={(e) => setRefund(e.target.value)} />
            </label>
            <div className="flex flex-wrap gap-2">
              <AdminButton size="sm" onClick={() => update('approved')}>Approve</AdminButton>
              <AdminButton size="sm" variant="secondary" onClick={() => update('received')}>Mark received</AdminButton>
              <AdminButton size="sm" variant="secondary" onClick={() => update('refunded')}>Mark refunded</AdminButton>
              <AdminButton size="sm" variant="danger" onClick={() => update('rejected')}>Reject</AdminButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
