import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

export function AdminCoupons() {
  const [coupons, setCoupons] = useState<any[]>([])
  const [form, setForm] = useState({ code: '', type: 'percent', value: 10, minOrder: 0, usageLimit: '' })
  async function load() { const d = await api<{ coupons: any[] }>('/api/admin/coupons'); setCoupons(d.coupons) }
  useEffect(() => { load().catch(() => {}) }, [])
  async function add(e: React.FormEvent) {
    e.preventDefault()
    await api('/api/admin/coupons', { method: 'POST', body: JSON.stringify({ code: form.code, type: form.type, value: Number(form.value), minOrder: Number(form.minOrder), usageLimit: form.usageLimit ? Number(form.usageLimit) : null }) })
    setForm({ code: '', type: 'percent', value: 10, minOrder: 0, usageLimit: '' })
    load()
  }
  async function remove(id: string) { await api(`/api/admin/coupons/${id}`, { method: 'DELETE' }); load() }
  return (
    <div>
      <h1 className="font-display text-[36px] text-[var(--color-ivory)]">Coupons</h1>
      <form onSubmit={add} className="mt-6 flex flex-wrap gap-3 rounded-card border border-[var(--color-line)] bg-[var(--color-surface)] p-5">
        <input placeholder="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="h-10 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[13px]" required />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="h-10 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[13px]">
          <option value="percent">Percent</option>
          <option value="fixed">Fixed</option>
        </select>
        <input type="number" placeholder="Value" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} className="h-10 w-24 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[13px]" />
        <input type="number" placeholder="Min order" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className="h-10 w-24 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[13px]" />
        <input type="number" placeholder="Usage limit" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="h-10 w-28 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[13px]" />
        <button type="submit" className="rounded-control bg-[var(--color-gold)] px-4 py-2 text-[13px] font-semibold text-[var(--color-black)]">Add</button>
      </form>
      <div className="mt-6 overflow-x-auto rounded-card border border-[var(--color-line)]">
        <table className="w-full text-[13px]">
          <thead className="bg-[var(--color-surface)] text-[var(--color-muted)]">
            <tr><th className="px-4 py-3 text-left">Code</th><th className="px-4 py-3 text-left">Type</th><th className="px-4 py-3 text-left">Value</th><th className="px-4 py-3 text-left">Used</th><th className="px-4 py-3 text-left">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)]">
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3 text-[var(--color-gold)]">{c.code}</td>
                <td className="px-4 py-3">{c.type}</td>
                <td className="px-4 py-3">{c.value}</td>
                <td className="px-4 py-3">{c.usage_count}{c.usage_limit ? `/${c.usage_limit}` : ''}</td>
                <td className="px-4 py-3"><button onClick={() => remove(c.id)} className="text-[var(--color-muted)] hover:text-red-400">Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
