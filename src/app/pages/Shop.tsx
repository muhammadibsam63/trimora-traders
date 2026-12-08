import { AnimatePresence, motion } from 'motion/react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'

import { api } from '../lib/api'
import { ProductCard } from '../components/ProductCard'
import type { Product } from '../../data/products'
import { Button, Container } from '../components/ui'
import { cx } from '../lib/cx'

const fallbackCategories: { key: string; label: string }[] = [
  { key: 'ceramics', label: 'Ceramics' },
  { key: 'textiles', label: 'Textiles' },
  { key: 'lighting', label: 'Lighting' },
  { key: 'kitchen', label: 'Kitchen' },
  { key: 'home', label: 'Home' },
]

const ROUTE_META: Record<string, { eyebrow: string; title: string; sort: string }> = {
  '/new-arrivals': { eyebrow: 'Just in', title: 'New arrivals', sort: 'new' },
  '/best-sellers': { eyebrow: 'Loved for a reason', title: 'Best sellers', sort: 'featured' },
  '/offers': { eyebrow: 'Genuine markdowns only', title: 'Offers', sort: 'offers' },
  '/search': { eyebrow: 'Search the house', title: 'Search', sort: 'newest' },
}
const priceOptions = [
  { key: '', label: 'Any price' },
  { key: '0-10000', label: 'Under Rs. 10,000' },
  { key: '10000-25000', label: 'Rs. 10,000 to Rs. 25,000' },
  { key: '25000-', label: 'Over Rs. 25,000' },
]
const sortOptions = [
  { key: 'featured', label: 'Featured' },
  { key: 'new', label: 'Newest' },
  { key: 'offers', label: 'On offer' },
  { key: 'price-asc', label: 'Price, low to high' },
  { key: 'price-desc', label: 'Price, high to low' },
]

export function Shop() {
  const location = useLocation()
  const [params, setParams] = useSearchParams()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [list, setList] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState(fallbackCategories)
  const collectionMatch = location.pathname.match(/^\/collections\/(.+)$/)
  const collection = collectionMatch ? decodeURIComponent(collectionMatch[1]) : ''
  const meta = ROUTE_META[location.pathname]
  const category = params.get('category') ?? collection
  const price = params.get('price') ?? ''
  const sort = params.get('sort') ?? meta?.sort ?? 'featured'
  const query = params.get('q') ?? ''
  const inStockOnly = params.get('stock') === '1'
  const [term, setTerm] = useState(query)

  useEffect(() => {
    api<{ categories: { key: string; label: string }[] }>('/api/categories')
      .then((d) => d.categories?.length && setCategories(d.categories.map(({ key, label }) => ({ key, label }))))
      .catch(() => null)
  }, [])

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) v ? merged.set(k, v) : merged.delete(k)
    setParams(merged, { replace: true })
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      if (term !== query) {
        const merged = new URLSearchParams(window.location.search)
        term ? merged.set('q', term) : merged.delete('q')
        setParams(merged, { replace: true })
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [term, query, setParams])

  useEffect(() => {
    setLoading(true)
    api<{ products: Product[] }>(
      `/api/products?category=${encodeURIComponent(category)}&q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sort)}&stock=${inStockOnly ? 1 : 0}&limit=48`,
    )
      .then((d) => {
        let items = d.products || []
        if (price) {
          const [min, max] = price.split('-').map((v) => (v === '' ? undefined : Number(v)))
          items = items.filter((p) => (min === undefined || p.price >= min) && (max === undefined || p.price < max))
        }
        setList(items)
      })
      .catch(() => setList([]))
      .finally(() => setLoading(false))
  }, [category, price, sort, query, inStockOnly])

  const title = query
    ? `Results for “${query}”`
    : (categories.find((c) => c.key === category)?.label ?? meta?.title ?? 'All products')
  const eyebrow = collection ? 'Collection' : (meta?.eyebrow ?? 'Shop')
  const activeCount = (category ? 1 : 0) + (price ? 1 : 0) + (query ? 1 : 0) + (inStockOnly ? 1 : 0)

  const filters = (
    <div className="flex flex-col gap-7">
      <FilterGroup label="Category">
        {[{ key: '', label: 'Everything' }, ...categories].map((c) => (
          <FilterOption key={c.key} active={category === c.key} onClick={() => update({ category: c.key })}>
            {c.label}
          </FilterOption>
        ))}
      </FilterGroup>
      <FilterGroup label="Price">
        {priceOptions.map((p) => (
          <FilterOption key={p.key} active={price === p.key} onClick={() => update({ price: p.key })}>
            {p.label}
          </FilterOption>
        ))}
      </FilterGroup>
      <FilterGroup label="Availability">
        <FilterOption active={!inStockOnly} onClick={() => update({ stock: '' })}>
          All pieces
        </FilterOption>
        <FilterOption active={inStockOnly} onClick={() => update({ stock: '1' })}>
          In stock only
        </FilterOption>
      </FilterGroup>
    </div>
  )

  return (
    <Container className="pt-10 sm:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[14px] text-muted">{eyebrow}</p>
          <h1 className="font-display mt-2 text-[44px] sm:text-[56px]">
            {title} <span className="text-[24px] text-faint">{list.length}</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-faint)]" />
            <input
              id="shop-search"
              type="search"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="Search pieces"
              className="h-10 w-[170px] rounded-[2px] border border-[var(--color-line-strong)] bg-transparent pl-9 pr-3 text-[13.5px] text-[var(--color-ivory-1)] placeholder:text-[var(--color-faint)] focus:border-[var(--color-gold)] focus:outline-none sm:w-[230px]"
            />
          </div>
          <Button variant="secondary" size="sm" className="xl:hidden" onClick={() => setMobileOpen(true)}>
            <SlidersHorizontal />
            Filters{activeCount > 0 && ` (${activeCount})`}
          </Button>
          <label className="relative">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => update({ sort: e.target.value })} className="h-10 appearance-none rounded-[12px] border border-line-strong bg-transparent pl-4 pr-9 text-[14px] focus:border-fg focus:outline-none">
              {sortOptions.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <svg className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </label>
        </div>
      </div>

      <div className="mt-10 grid gap-10 xl:grid-cols-[220px_1fr] xl:gap-14">
        <aside className="hidden xl:block">
          <div className="sticky top-24">{filters}</div>
        </aside>
        <div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 xl:grid-cols-3 xl:gap-x-6">
            {loading &&
              Array.from({ length: 6 }).map((_, i) => (
                <div key={`skeleton-${i}`} className="animate-pulse">
                  <div className="aspect-[3/4] rounded-image bg-[var(--color-bg-3)]" />
                  <div className="mt-4 h-3 w-2/3 rounded bg-[var(--color-bg-3)]" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-[var(--color-bg-3)]" />
                </div>
              ))}
            {!loading && list.map((p, i) => <ProductCard key={p.slug} product={p} index={i} />)}
          </div>
          {list.length === 0 && (
            <div className="py-24 text-center">
              <p className="font-display text-[32px]">Nothing in this range yet</p>
              <Button variant="secondary" className="mt-6" onClick={() => update({ category: '', price: '', q: '', stock: '' })}>
                Clear filters
              </Button>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div className="fixed inset-0 z-50 bg-black/60 xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)}>
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-2 bottom-2 rounded-dialog bg-bg p-6 shadow-drawer"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <p className="font-display text-[26px]">Filters</p>
                <button type="button" aria-label="Close" onClick={() => setMobileOpen(false)} className="grid size-10 place-items-center rounded-control hover:bg-surface-2">
                  <X className="size-5" />
                </button>
              </div>
              <div className="mt-6 max-h-[65vh] overflow-y-auto pr-1">{filters}</div>
              <Button className="mt-8 w-full" onClick={() => setMobileOpen(false)}>
                Show {list.length} {list.length === 1 ? 'product' : 'products'}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Container>
  )
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[13px] font-medium">{label}</p>
      <ul className="mt-3 flex flex-col gap-0.5">{children}</ul>
    </div>
  )
}

function FilterOption({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={cx(
          'flex h-9 w-full items-center gap-2 border-l px-3 text-left text-[13px] transition-colors',
          active
            ? 'border-[var(--color-gold)] text-[var(--color-gold)]'
            : 'border-transparent text-muted hover:border-[rgba(201, 161, 90,0.3)] hover:text-fg',
        )}
      >
        {children}
      </button>
    </li>
  )
}
