import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

export function AdminInventory() {
  const [items, setItems] = useState<any[]>([])
  async function load() { const d = await api<{ items: any[] }>('/api/admin/inventory'); setItems(d.items) }
  useEffect(() => { load().catch(() => {}) }, [])
  async function update(id: string, stock: number) { await api(`/api/admin/inventory/${id}`, { method: 'PATCH', body: JSON.stringify({ stock }) }); load() }
  return (
    <div>
      <h1 className="font-display text-[36px] text-[var(--color-ivory)]">Inventory</h1>
      <div className="mt-6 overflow-x-auto rounded-card border border-[var(--color-line)]">
        <table className="w-full text-[13px]">
          <thead className="bg-[var(--color-surface)] text-[var(--color-muted)]">
            <tr><th className="px-4 py-3 text-left">Product</th><th className="px-4 py-3 text-left">SKU</th><th className="px-4 py-3 text-left">Stock</th><th className="px-4 py-3 text-left">Update</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-line)]">
            {items.map((i) => (
              <tr key={i.id}>
                <td className="px-4 py-3">{i.name}</td>
                <td className="px-4 py-3 text-[var(--color-muted)]">{i.sku || '—'}</td>
                <td className={`px-4 py-3 tabular-nums ${i.stock <= 5 ? 'text-[var(--color-gold)]' : ''}`}>{i.stock}</td>
                <td className="px-4 py-3">
                  <input type="number" defaultValue={i.stock} onBlur={(e) => update(i.id, Number(e.target.value))} className="h-8 w-20 rounded-control border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-2 text-[13px]" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
