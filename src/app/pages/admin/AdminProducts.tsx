import { Check, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { AdminButton, adminInput, adminTextarea, Badge, Card, EmptyRow, Field, Modal, Notice, PageHeader, Table } from './ui'

const blank = {
  name: '', slug: '', price: 0, compareAt: '', costPrice: '', category: 'ceramics', collection: '', image: '/images/carafe.jpg',
  short: '', description: '', materials: '', stock: 0, sku: '', badge: '', lowStockThreshold: 5, weightGrams: 500,
  seoTitle: '', seoDescription: '', featured: false, newArrival: false, bestSeller: false, published: true,
}

export function AdminProducts() {
  const [params] = useSearchParams()
  const [products, setProducts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [query, setQuery] = useState(params.get('q') || '')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(blank)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function load() {
    const [productData, categoryData] = await Promise.all([
      api<{ products: any[] }>(`/api/admin/products?q=${encodeURIComponent(query)}${status ? `&status=${status}` : ''}`),
      api<{ categories: any[] }>('/api/admin/categories'),
    ])
    setProducts(productData.products || [])
    setCategories(categoryData.categories || [])
  }

  useEffect(() => {
    load().catch((err) => setError(err instanceof Error ? err.message : 'Could not load products.'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status])

  const pending = useMemo(() => products.filter((p) => !p.price_approved).length, [products])

  function openNew() {
    setEditing(null)
    setForm({ ...blank })
    setOpen(true)
    setError('')
  }

  function openEdit(product: any) {
    setEditing(product)
    setForm({
      ...product,
      compareAt: product.compare_at ?? '',
      costPrice: product.cost_price ?? '',
      lowStockThreshold: product.low_stock_threshold ?? 5,
      weightGrams: product.weight_grams ?? 500,
      seoTitle: product.seo_title ?? '',
      seoDescription: product.seo_description ?? '',
      newArrival: !!product.new_arrival,
      bestSeller: !!product.best_seller,
      badge: product.badge ?? '',
      collection: product.collection ?? '',
    })
    setOpen(true)
    setError('')
  }

  async function save() {
    setBusy(true)
    setError('')
    try {
      const body = {
        ...form,
        price: Number(form.price),
        compareAt: form.compareAt === '' ? null : Number(form.compareAt),
        costPrice: form.costPrice === '' ? undefined : Number(form.costPrice),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        weightGrams: Number(form.weightGrams),
      }
      if (editing) await api(`/api/admin/products/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) })
      else await api('/api/admin/products', { method: 'POST', body: JSON.stringify({ ...body, price_approved: true }) })
      setOpen(false)
      setNotice(editing ? 'Product updated.' : 'Product created.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the product.')
    } finally {
      setBusy(false)
    }
  }

  async function archive(product: any) {
    if (!confirm(`Archive ${product.name}? Order history keeps its purchased snapshot.`)) return
    await api(`/api/admin/products/${product.id}`, { method: 'DELETE' }).catch(() => null)
    await load()
  }

  async function approve(product: any) {
    await api(`/api/admin/products/${product.id}`, { method: 'PUT', body: JSON.stringify({ price_approved: true }) }).catch(() => null)
    await load()
  }

  async function approveAll() {
    if (!confirm('Approve every seeded PKR price as a valid selling price?')) return
    await api('/api/admin/products/approve-prices', { method: 'POST', body: JSON.stringify({}) }).catch(() => null)
    await load()
  }

  const set = (key: string, value: any) => setForm((f: any) => ({ ...f, [key]: value }))

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        subtitle="Every price is stored in whole Pakistani Rupees. Unapproved prices are visible to you but blocked at checkout."
        actions={
          <>
            {pending > 0 && <AdminButton variant="secondary" size="sm" onClick={approveAll}><Check className="size-3.5" /> Approve all prices</AdminButton>}
            <AdminButton onClick={openNew}><Plus className="size-3.5" /> New product</AdminButton>
          </>
        }
      />

      {notice && <div className="mb-4"><Notice>{notice}</Notice></div>}

      <div className="mb-4 flex flex-wrap items-end gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-[var(--color-ivory-5)]" />
          <input className={adminInput + ' pl-8'} placeholder="Search name, slug or SKU" value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && load()} />
        </div>
        <select className={adminInput + ' w-auto'} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="low">Low stock</option>
        </select>
        <AdminButton variant="secondary" size="md" onClick={() => load()}>Search</AdminButton>
      </div>

      <Card title={`${products.length} products`} subtitle="Prices in PKR">
        <Table columns={['Product', 'Category', 'Price', 'Stock', 'Visibility', 'Price approval', '']}>
          {products.length === 0 && <EmptyRow colSpan={7}>No products match this filter.</EmptyRow>}
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-[var(--color-bg-3)]/40">
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2.5">
                  {p.image ? <img src={p.image} alt="" className="size-9 rounded-[2px] object-cover" /> : <span className="size-9 rounded-[2px] bg-[var(--color-bg-3)]" />}
                  <div className="min-w-0">
                    <p className="truncate text-[var(--color-ivory-2)]">{p.name}</p>
                    <p className="truncate text-[10px] text-[var(--color-ivory-5)]">{p.sku || p.slug}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-2.5 capitalize text-[var(--color-ivory-4)]">{p.category}</td>
              <td className="px-4 py-2.5 tabular-nums">
                {money(p.price)}
                {p.compare_at && <span className="ml-1 text-[10px] text-[var(--color-ivory-5)] line-through">{money(p.compare_at)}</span>}
              </td>
              <td className="px-4 py-2.5 tabular-nums">
                <span className={p.stock === 0 ? 'text-[#E09A8C]' : p.stock <= (p.low_stock_threshold ?? 5) ? 'text-[var(--color-gold)]' : ''}>{p.stock}</span>
              </td>
              <td className="px-4 py-2.5"><Badge tone={p.published ? 'green' : 'neutral'}>{p.published ? 'live' : 'draft'}</Badge></td>
              <td className="px-4 py-2.5">
                {p.price_approved ? <Badge tone="green">approved</Badge> : (
                  <button onClick={() => approve(p)} className="text-[11px] text-[var(--color-gold)] underline-offset-2 hover:underline">Approve price</button>
                )}
              </td>
              <td className="px-4 py-2.5">
                <div className="flex items-center justify-end gap-2">
                  <button onClick={() => openEdit(p)} className="text-[var(--color-ivory-4)] hover:text-[var(--color-gold)]" aria-label="Edit"><Pencil className="size-3.5" /></button>
                  <button onClick={() => archive(p)} className="text-[var(--color-ivory-5)] hover:text-[#E09A8C]" aria-label="Archive"><Trash2 className="size-3.5" /></button>
                </div>
              </td>
            </tr>
          ))}
        </Table>
      </Card>

      <Modal open={open} title={editing ? `Edit ${editing.name}` : 'New product'} subtitle="Amounts in PKR" onClose={() => setOpen(false)} wide>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Name" className="sm:col-span-2"><input className={adminInput} value={form.name} onChange={(e) => set('name', e.target.value)} /></Field>
          <Field label="Slug"><input className={adminInput} value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder="auto from name" /></Field>
          <Field label="Price (PKR)"><input type="number" min={0} className={adminInput} value={form.price} onChange={(e) => set('price', e.target.value)} /></Field>
          <Field label="Compare-at price (PKR)"><input type="number" min={0} className={adminInput} value={form.compareAt} onChange={(e) => set('compareAt', e.target.value)} /></Field>
          <Field label="Cost price (admin only)"><input type="number" min={0} className={adminInput} value={form.costPrice} onChange={(e) => set('costPrice', e.target.value)} /></Field>
          <Field label="Category">
            <select className={adminInput} value={form.category} onChange={(e) => set('category', e.target.value)}>
              {categories.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Collection"><input className={adminInput} value={form.collection} onChange={(e) => set('collection', e.target.value)} /></Field>
          <Field label="SKU"><input className={adminInput} value={form.sku} onChange={(e) => set('sku', e.target.value)} /></Field>
          <Field label="Stock"><input type="number" min={0} className={adminInput} value={form.stock} onChange={(e) => set('stock', e.target.value)} /></Field>
          <Field label="Low-stock threshold"><input type="number" min={0} className={adminInput} value={form.lowStockThreshold} onChange={(e) => set('lowStockThreshold', e.target.value)} /></Field>
          <Field label="Weight (grams)"><input type="number" min={1} className={adminInput} value={form.weightGrams} onChange={(e) => set('weightGrams', e.target.value)} /></Field>
          <Field label="Badge"><input className={adminInput} value={form.badge} onChange={(e) => set('badge', e.target.value)} /></Field>
          <Field label="Image URL" className="sm:col-span-2"><input className={adminInput} value={form.image} onChange={(e) => set('image', e.target.value)} /></Field>
          <Field label="Short description" className="sm:col-span-3"><input className={adminInput} value={form.short} onChange={(e) => set('short', e.target.value)} /></Field>
          <Field label="Description" className="sm:col-span-3"><textarea className={adminTextarea} value={form.description} onChange={(e) => set('description', e.target.value)} /></Field>
          <Field label="Materials" className="sm:col-span-3"><textarea className={adminTextarea + ' h-16'} value={form.materials} onChange={(e) => set('materials', e.target.value)} /></Field>
          <Field label="SEO title" className="sm:col-span-2"><input className={adminInput} value={form.seoTitle} onChange={(e) => set('seoTitle', e.target.value)} /></Field>
          <Field label="SEO description"><input className={adminInput} value={form.seoDescription} onChange={(e) => set('seoDescription', e.target.value)} /></Field>
        </div>

        <div className="mt-4 flex flex-wrap gap-4 border-t border-[var(--color-line)] pt-4 text-[12px]">
          {[['featured', 'Featured'], ['newArrival', 'New arrival'], ['bestSeller', 'Best seller'], ['published', 'Published']].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2">
              <input type="checkbox" checked={!!(form as any)[key]} onChange={(e) => set(key, e.target.checked)} /> {label}
            </label>
          ))}
          <span className="text-[11px] text-[var(--color-ivory-5)]">A new product is created with its price approved by you. Editing a price keeps the current approval.</span>
        </div>

        {error && <div className="mt-4"><Notice tone="red">{error}</Notice></div>}

        <div className="mt-5 flex justify-end gap-2">
          <AdminButton variant="secondary" onClick={() => setOpen(false)}>Cancel</AdminButton>
          <AdminButton onClick={save} disabled={busy}>{busy ? 'Saving…' : 'Save product'}</AdminButton>
        </div>
      </Modal>
    </div>
  )
}
