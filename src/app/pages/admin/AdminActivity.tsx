import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { AdminButton, adminInput, Badge, Card, EmptyRow, PageHeader, Table } from './ui'

export function AdminActivity() {
  const [logs, setLogs] = useState<any[]>([])
  const [action, setAction] = useState('')
  const [actor, setActor] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api<{ logs: any[] }>(`/api/admin/activity?action=${encodeURIComponent(action)}&actor=${encodeURIComponent(actor)}`)
      setLogs(data.logs || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load activity.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <PageHeader eyebrow="Command centre" title="Activity logs" subtitle="Administrator and system actions with actor, target, outcome and time. Secrets and tokens are never logged." />

      <div className="mb-3 flex flex-wrap gap-2">
        <input className={adminInput + ' max-w-[220px]'} placeholder="Filter by action" value={action} onChange={(e) => setAction(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <input className={adminInput + ' max-w-[220px]'} placeholder="Filter by actor email" value={actor} onChange={(e) => setActor(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        <AdminButton variant="secondary" onClick={load}>Apply</AdminButton>
      </div>

      {error && <p className="mb-3 text-[12.5px] text-[#E09A8C]">{error}</p>}

      <Card title={`${logs.length} entries`}>
        <Table columns={['When', 'Actor', 'Action', 'Target', 'Outcome', 'Metadata']}>
          {logs.length === 0 && <EmptyRow colSpan={6}>No activity for this filter.</EmptyRow>}
          {logs.map((l) => (
            <tr key={l.id}>
              <td className="whitespace-nowrap px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{new Date(l.created_at).toLocaleString('en-PK', { dateStyle: 'short', timeStyle: 'short' })}</td>
              <td className="px-4 py-2.5">{l.actor}</td>
              <td className="px-4 py-2.5 capitalize">{String(l.action).replace(/_/g, ' ')}</td>
              <td className="max-w-[200px] truncate px-4 py-2.5 text-[var(--color-ivory-4)]">{l.target || '—'}</td>
              <td className="px-4 py-2.5"><Badge tone={l.outcome === 'success' ? 'green' : 'red'}>{l.outcome}</Badge></td>
              <td className="max-w-[220px] truncate px-4 py-2.5 text-[10px] text-[var(--color-ivory-5)]">{l.metadata ? JSON.stringify(l.metadata) : '—'}</td>
            </tr>
          ))}
        </Table>
      </Card>
    </div>
  )
}
