import { Search } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { AdminButton, adminInput, Badge, Card, EmptyRow, Modal, Notice, PageHeader, Table, statusTone } from './ui'

export function AdminCustomers() {
  const [customers, setCustomers] = useState<any[]>([])
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState<any>(null)
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load() {
    try {
      const data = await api<{ customers: any[] }>(`/api/admin/customers?q=${encodeURIComponent(query)}`)
      setCustomers(data.customers || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load customers.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function openCustomer(customer: any) {
    setError('')
    setNotice('')
    try {
      const data = await api(`/api/admin/customers/${customer.id}`)
      setDetail(data)
      setNotes(data.customer.notes || '')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the customer.')
    }
  }

  async function save(status?: string) {
    if (!detail) return
    try {
      await api(`/api/admin/customers/${detail.customer.id}`, { method: 'PATCH', body: JSON.stringify({ notes, status }) })
      setNotice(status ? `Account ${status}.` : 'Notes saved.')
      await load()
      const refreshed = await api(`/api/admin/customers/${detail.customer.id}`)
      setDetail(refreshed)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save.')
    }
  }

  return (
    <div>
      <PageHeader eyebrow="Customers" title="Customers" subtitle="Profiles, order history and verified spend. Passwords and authentication secrets are never exposed here." />
      {notice && <div className="mb-3"><Notice>{notice}</Notice></div>}
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="mb-3 flex flex-wrap gap-2">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-ivory-5)]" />
          <input className={adminInput + ' pl-8'} placeholder="Name, email or phone" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <AdminButton variant="secondary" onClick={load}>Search</AdminButton>
      </div>

      <Card title={`${customers.length} customers`}>
        <Table columns={['Customer', 'Phone', 'Orders', 'Verified spend', 'Status', 'Joined', '']}>
          {customers.length === 0 && <EmptyRow colSpan={7}>No customers yet.</EmptyRow>}
          {customers.map((c) => (
            <tr key={c.id}>
              <td className="px-4 py-2.5">
                <p className="text-[var(--color-ivory-2)]">{c.name}</p>
                <p className="text-[10px] text-[var(--color-ivory-5)]">{c.email}</p>
              </td>
              <td className="px-4 py-2.5 text-[var(--color-ivory-4)]">{c.phone || '—'}</td>
              <td className="px-4 py-2.5 tabular-nums">{c.orders}</td>
              <td className="px-4 py-2.5 tabular-nums">{money(c.spent)}</td>
              <td className="px-4 py-2.5"><Badge tone={statusTone(c.status)}>{c.status}</Badge></td>
              <td className="px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{new Date(c.created_at).toLocaleDateString('en-PK')}</td>
              <td className="px-4 py-2.5 text-right"><button onClick={() => openCustomer(c)} className="text-[11px] text-[var(--color-gold)]">Open</button></td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={!!detail} title={detail ? detail.customer.name : ''} subtitle={detail?.customer.email} onClose={() => setDetail(null)} wide>
        {detail && (
          <div className="flex flex-col gap-4">
            <div className="grid gap-2 sm:grid-cols-3">
              <div className="rounded-[3px] border border-[var(--color-line)] p-3 text-[12px]"><p className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Orders</p><p className="mt-1 font-display text-[20px]">{detail.orders.length}</p></div>
              <div className="rounded-[3px] border border-[var(--color-line)] p-3 text-[12px]"><p className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Verified spend</p><p className="mt-1 font-display text-[20px]">{money(detail.orders.filter((o: any) => o.payment_status === 'paid').reduce((s: number, o: any) => s + o.total, 0))}</p></div>
              <div className="rounded-[3px] border border-[var(--color-line)] p-3 text-[12px]"><p className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Status</p><p className="mt-1 capitalize">{detail.customer.status} · {detail.customer.verified ? 'email verified' : 'email unverified'}</p></div>
            </div>

            <div>
              <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Orders</p>
              <Table columns={['Reference', 'Date', 'Total', 'Payment', 'Status']}>
                {detail.orders.length === 0 && <EmptyRow colSpan={5}>No orders.</EmptyRow>}
                {detail.orders.map((o: any) => (
                  <tr key={o.id}>
                    <td className="px-4 py-2"><Link to={`/admin/orders?q=${o.reference}`} className="text-[var(--color-gold)]">{o.reference}</Link></td>
                    <td className="px-4 py-2 text-[10.5px]">{new Date(o.created_at).toLocaleDateString('en-PK')}</td>
                    <td className="px-4 py-2 tabular-nums">{money(o.total)}</td>
                    <td className="px-4 py-2"><Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge></td>
                    <td className="px-4 py-2"><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
                  </tr>
                ))}
              </Table>
            </div>

            <label className="block">
              <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Internal notes</span>
              <textarea className={adminInput + ' h-20 py-2'} value={notes} onChange={(e) => setNotes(e.target.value)} />
            </label>

            <div className="flex flex-wrap gap-2">
              <AdminButton size="sm" onClick={() => save()}>Save notes</AdminButton>
              {detail.customer.status === 'active' ? (
                <AdminButton size="sm" variant="danger" onClick={() => save('suspended')}>Suspend account</AdminButton>
              ) : (
                <AdminButton size="sm" variant="secondary" onClick={() => save('active')}>Reactivate account</AdminButton>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

export function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([])
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api<{ reviews: any[] }>('/api/admin/reviews')
      setReviews(data.reviews || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load reviews.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function toggle(review: any) {
    await api(`/api/admin/reviews/${review.id}`, { method: 'PATCH', body: JSON.stringify({ approved: !review.approved }) }).catch(() => null)
    await load()
  }

  return (
    <div>
      <PageHeader eyebrow="Customers" title="Product reviews" subtitle="Guest reviews wait for moderation; signed-in customer reviews publish immediately." />
      {error && <Notice tone="red">{error}</Notice>}
      <div className="mt-4">
        <Card title={`${reviews.length} reviews`}>
          <Table columns={['Product', 'Author', 'Rating', 'Review', 'Published', '']}>
            {reviews.length === 0 && <EmptyRow colSpan={6}>No reviews yet.</EmptyRow>}
            {reviews.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5">{r.product_id}</td>
                <td className="px-4 py-2.5">{r.author}</td>
                <td className="px-4 py-2.5">{r.rating} / 5</td>
                <td className="max-w-[280px] px-4 py-2.5 text-[var(--color-ivory-4)]"><span className="line-clamp-2">{r.body || r.title || '—'}</span></td>
                <td className="px-4 py-2.5"><Badge tone={r.approved ? 'green' : 'neutral'}>{r.approved ? 'published' : 'pending'}</Badge></td>
                <td className="px-4 py-2.5 text-right"><button onClick={() => toggle(r)} className="text-[11px] text-[var(--color-gold)]">{r.approved ? 'Unpublish' : 'Approve'}</button></td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </div>
  )
}

export function AdminCategories() {
  const [categories, setCategories] = useState<any[]>([])
  const [form, setForm] = useState({ key: '', label: '', blurb: '', image: '/images/carafe.jpg' })
  const [error, setError] = useState('')

  async function load() {
    try {
      const data = await api<{ categories: any[] }>('/api/admin/categories')
      setCategories(data.categories || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load categories.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function create() {
    try {
      await api('/api/admin/categories', { method: 'POST', body: JSON.stringify(form) })
      setForm({ key: '', label: '', blurb: '', image: '/images/carafe.jpg' })
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the category.')
    }
  }

  async function toggle(category: any) {
    await api(`/api/admin/categories/${category.id}`, { method: 'PUT', body: JSON.stringify({ visible: !category.visible }) }).catch(() => null)
    await load()
  }

  return (
    <div>
      <PageHeader eyebrow="Catalogue" title="Categories" subtitle="Visible categories appear in the storefront navigation and shop filters immediately." />
      {error && <Notice tone="red">{error}</Notice>}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card title={`${categories.length} categories`}>
          <Table columns={['Key', 'Label', 'Blurb', 'Visible', '']}>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-2.5 text-[var(--color-ivory-4)]">{c.key}</td>
                <td className="px-4 py-2.5">{c.label}</td>
                <td className="max-w-[220px] truncate px-4 py-2.5 text-[var(--color-ivory-5)]">{c.blurb}</td>
                <td className="px-4 py-2.5"><Badge tone={c.visible ? 'green' : 'neutral'}>{c.visible ? 'live' : 'hidden'}</Badge></td>
                <td className="px-4 py-2.5 text-right"><button onClick={() => toggle(c)} className="text-[11px] text-[var(--color-gold)]">{c.visible ? 'Hide' : 'Show'}</button></td>
              </tr>
            ))}
          </Table>
        </Card>
        <Card title="Add a category">
          <div className="flex flex-col gap-2.5">
            {[['key', 'Key (lowercase)'], ['label', 'Label'], ['blurb', 'Short blurb'], ['image', 'Image URL']].map(([key, label]) => (
              <label key={key} className="block">
                <span className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">{label}</span>
                <input className={adminInput} value={(form as any)[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
              </label>
            ))}
            <AdminButton size="sm" onClick={create} disabled={!form.key || !form.label}>Create category</AdminButton>
          </div>
        </Card>
      </div>
    </div>
  )
}
