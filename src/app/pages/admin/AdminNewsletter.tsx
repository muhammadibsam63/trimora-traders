import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

export function AdminNewsletter() {
  const [subs, setSubs] = useState<any[]>([])
  useEffect(() => { api<{ subscribers: any[] }>('/api/admin/newsletter').then((d) => setSubs(d.subscribers)).catch(() => {}) }, [])
  return (
    <div>
      <h1 className="font-display text-[36px] text-[var(--color-ivory)]">Newsletter</h1>
      <p className="mt-1 text-[13px] text-[var(--color-muted)]">{subs.length} subscribers</p>
      <div className="mt-6 overflow-x-auto rounded-card border border-[var(--color-line)]">
        <table className="w-full text-[13px]">
          <thead className="bg-[var(--color-surface)] text-[var(--color-muted)]">
            <tr><th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Subscribed</th><th className="px-4 py-3 text-left">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)]">
            {subs.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3">{s.email}</td>
                <td className="px-4 py-3 text-[var(--color-muted)]">{new Date(s.created_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">{s.unsubscribed ? 'Unsubscribed' : 'Active'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
