import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { AdminButton, adminInput, Badge, Card, EmptyRow, Field, Notice, PageHeader, Table, statusTone } from './ui'

export function AdminPayments() {
  const [data, setData] = useState<any>(null)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [reference, setReference] = useState('')

  async function load() {
    try {
      setData(await api(`/api/admin/payments${status ? `?status=${status}` : ''}`))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load payments.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  async function verify() {
    if (!selected) return
    try {
      await api(`/api/admin/orders/${selected.id}/payment/verify`, { method: 'POST', body: JSON.stringify({ reference }) })
      setNotice(`Payment verified for ${selected.reference}.`)
      setSelected(null)
      setReference('')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.')
    }
  }

  if (!data) return <p className="text-[13px] text-[var(--color-muted)]">{error || 'Loading payments…'}</p>

  const settled = data.aggregates.filter((a: any) => a.status === 'paid').reduce((sum: number, a: any) => sum + a.total, 0)
  const pending = data.aggregates.filter((a: any) => ['pending', 'processing', 'unpaid', 'authorized'].includes(a.status)).reduce((sum: number, a: any) => sum + a.total, 0)

  return (
    <div>
      <PageHeader eyebrow="Finance" title="Payments" subtitle="Provider readiness, transaction verification and refunds. A payment only becomes revenue after it is verified here or by a signed gateway callback." />

      {notice && <div className="mb-3"><Notice>{notice}</Notice></div>}
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Verified payments</p><p className="mt-2 font-display text-[24px] text-[var(--color-ivory-2)]">{money(settled)}</p></Card>
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Awaiting verification</p><p className="mt-2 font-display text-[24px] text-[var(--color-gold)]">{money(pending)}</p></Card>
        <Card><p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Provider methods enabled</p><p className="mt-2 font-display text-[24px]">{data.providers.filter((p: any) => p.enabled).length} / {data.providers.length}</p></Card>
      </div>

      <div className="mt-4">
        <Card title="Provider status" subtitle="Methods stay disabled until the merchant setup is complete">
          <div className="grid gap-2 sm:grid-cols-2">
            {data.providers.map((p: any) => (
              <div key={p.id} className="rounded-[3px] border border-[var(--color-line)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12.5px] text-[var(--color-ivory-2)]">{p.label}</p>
                  <Badge tone={p.enabled ? 'green' : 'red'}>{p.enabled ? p.mode : 'not configured'}</Badge>
                </div>
                <p className="mt-1 text-[11px] text-[var(--color-ivory-5)]">{p.description}</p>
                {!p.enabled && p.requirements.length > 0 && <p className="mt-1 text-[10.5px] text-[var(--color-gold)]/80">Requires: {p.requirements.join(', ')}</p>}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 flex items-end gap-2">
        <select className={adminInput + ' w-auto'} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All payment statuses</option>
          {['pending', 'processing', 'paid', 'failed', 'refunded', 'partially_refunded', 'cancelled'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <AdminButton variant="secondary" onClick={load}>Refresh</AdminButton>
      </div>

      <div className="mt-3">
        <Card title={`${data.orders.length} orders`}>
          <Table columns={['Order', 'Customer', 'Method', 'Amount', 'Status', 'Reference', '']}>
            {data.orders.length === 0 && <EmptyRow colSpan={7}>No payments for this filter.</EmptyRow>}
            {data.orders.map((o: any) => (
              <tr key={o.id}>
                <td className="px-4 py-2.5"><span className="text-[var(--color-gold)]">{o.reference}</span><span className="block text-[10px] text-[var(--color-ivory-5)]">{new Date(o.created_at).toLocaleDateString('en-PK')}</span></td>
                <td className="px-4 py-2.5">{o.name}</td>
                <td className="px-4 py-2.5 capitalize">{String(o.payment_method).replace(/_/g, ' ')}</td>
                <td className="px-4 py-2.5 tabular-nums">{money(o.total)}</td>
                <td className="px-4 py-2.5"><Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge></td>
                <td className="max-w-[160px] truncate px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{o.payment_ref || '—'}</td>
                <td className="px-4 py-2.5 text-right">
                  {o.payment_status !== 'paid' ? (
                    <button onClick={() => { setSelected(o); setReference(o.payment_ref || '') }} className="text-[11px] text-[var(--color-gold)]">Verify</button>
                  ) : <span className="text-[10.5px] text-[var(--color-ivory-5)]">verified</span>}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>

      {selected && (
        <div className="mt-4">
          <Card title={`Verify payment · ${selected.reference}`} subtitle="Confirm this against the gateway dashboard or the actual bank statement before recording it.">
            <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
              <Field label="Verified transaction reference"><input className={adminInput} value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Bank / gateway transaction ID" /></Field>
              <div className="flex items-end gap-2">
                <AdminButton onClick={verify} disabled={!reference.trim()}>Record verified payment</AdminButton>
                <AdminButton variant="secondary" onClick={() => setSelected(null)}>Cancel</AdminButton>
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="mt-4">
        <Card title="Recent payment events" subtitle="Webhook and administrator actions, deduplicated">
          <Table columns={['Reference', 'Provider', 'Status', 'Amount', 'Source', 'At']}>
            {data.events.length === 0 && <EmptyRow colSpan={6}>No payment events recorded yet.</EmptyRow>}
            {data.events.map((e: any) => (
              <tr key={e.id}>
                <td className="px-4 py-2.5">{e.reference}</td>
                <td className="px-4 py-2.5 capitalize">{String(e.provider).replace(/_/g, ' ')}</td>
                <td className="px-4 py-2.5"><Badge tone={statusTone(e.status)}>{e.status}</Badge></td>
                <td className="px-4 py-2.5 tabular-nums">{money(e.amount)}</td>
                <td className="px-4 py-2.5">{e.source}</td>
                <td className="px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{new Date(e.created_at).toLocaleString('en-PK')}</td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  )
}
