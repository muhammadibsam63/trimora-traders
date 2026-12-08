import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Check, Heart, Maximize2, Minus, Plus, Star, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'

import { api } from '../lib/api'
import { ProductCard } from '../components/ProductCard'
import type { Product } from '../../data/products'
import { Button, Container, Stepper } from '../components/ui'
import { money, useCart } from '../lib/cart'
import { useWishlist } from '../lib/wishlist'
import { cx } from '../lib/cx'

interface Review {
  id: string
  author: string
  rating: number
  title?: string | null
  body?: string | null
  created_at?: string
}

export function Product() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const cart = useCart()
  const wishlist = useWishlist()
  const [option, setOption] = useState<string | undefined>(undefined)
  const [quantity, setQuantity] = useState(1)
  const [view, setView] = useState(0)
  const [added, setAdded] = useState(false)
  const [open, setOpen] = useState<number | null>(0)
  const [lightbox, setLightbox] = useState(false)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    api<{ product: Product; related: Product[]; reviews: Review[] }>(`/api/products/${slug}`)
      .then((d) => {
        setProduct(d.product)
        setRelated(d.related || [])
        setReviews(d.reviews || [])
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false))
    window.scrollTo({ top: 0 })
  }, [slug])

  useEffect(() => {
    if (product) setOption(product.options?.values?.[0])
    setQuantity(1)
    setView(0)
  }, [product])

  useEffect(() => {
    if (!lightbox) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setLightbox(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [lightbox])

  if (loading) {
    return (
      <Container className="pt-10">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="aspect-[3/4] animate-pulse rounded-image bg-[var(--color-bg-3)]" />
          <div className="space-y-4 pt-4">
            <div className="h-3 w-24 animate-pulse rounded bg-[var(--color-bg-3)]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[var(--color-bg-3)]" />
            <div className="h-3 w-20 animate-pulse rounded bg-[var(--color-bg-3)]" />
            <div className="h-24 w-full animate-pulse rounded bg-[var(--color-bg-3)]" />
          </div>
        </div>
      </Container>
    )
  }
  if (!product) return <Navigate to="/shop" replace />

  // One photo, three framings: a full view and two closer crops read as a
  // small gallery until you add real detail shots.
  const views = [
    { label: 'Front', style: {} },
    { label: 'Detail', style: { transform: 'scale(1.8)', transformOrigin: '50% 35%' } },
    { label: 'Texture', style: { transform: 'scale(2.4)', transformOrigin: '50% 70%' } },
  ]
  const stock = product.stock
  const inStock = stock === undefined || stock > 0
  const maxQuantity = stock !== undefined && stock > 0 ? Math.min(stock, 10) : 10
  const saved = wishlist.has(product.slug)
  const rating = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : null

  const sections = [
    { title: 'Details', body: product.details },
    { title: 'Materials and care', body: [product.materials] },
    {
      title: 'Shipping and returns',
      body: ['Ships in 2 to 4 days from our studio. Free over Rs. 10,000.', 'Returns accepted within 30 days in original condition.'],
    },
  ]

  const linePrice = product.price * quantity

  function add() {
    cart.add(product!, option, quantity)
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1600)
  }

  function buyNow() {
    cart.add(product!, option, quantity)
    cart.setOpen(false)
    navigate('/checkout')
  }

  return (
    <>
      <Container className="pt-6 sm:pt-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
          <Link to="/" className="transition-colors hover:text-[var(--color-gold)]">Home</Link>
          <span aria-hidden>/</span>
          <Link to="/shop" className="transition-colors hover:text-[var(--color-gold)]">Shop</Link>
          <span aria-hidden>/</span>
          <Link to={`/shop?category=${product.category}`} className="capitalize transition-colors hover:text-[var(--color-gold)]">
            {product.category}
          </Link>
          <span aria-hidden>/</span>
          <span className="text-[var(--color-ivory-2)]">{product.name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div className="grid grid-cols-[64px_1fr] gap-3 sm:gap-4">
            <div className="flex flex-col gap-3">
              {views.map((v, i) => (
                <button
                  key={v.label}
                  type="button"
                  aria-label={v.label}
                  aria-pressed={view === i}
                  onClick={() => setView(i)}
                  className={cx('image-frame aspect-[3/4] rounded-[2px] border transition-colors', view === i ? 'border-[var(--color-gold)]' : 'border-transparent')}
                >
                  <img src={product.image} alt="" className="size-full object-cover" style={v.style} />
                </button>
              ))}
            </div>
            <div className="image-frame group relative aspect-[3/4] rounded-image">
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={view}
                  src={product.image}
                  alt={product.name}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 size-full object-cover"
                  style={views[view].style}
                />
              </AnimatePresence>
              {product.badge && (
                <span className="absolute left-4 top-4 rounded-[2px] bg-[var(--color-bg-1)]/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur">
                  {product.badge}
                </span>
              )}
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setLightbox(true)}
                  className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--color-line-strong)] bg-[var(--color-bg-1)]/80 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
                >
                  <Maximize2 className="size-3.5" />
                  View full
                </button>
                <span className="text-[10px] uppercase tracking-[0.18em] text-[var(--color-ivory-3)]">
                  {views[view].label}
                </span>
              </div>
            </div>
          </div>

          <div className="min-w-0 lg:pt-2">
            <div className="flex items-center justify-between gap-4">
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-muted)]">{product.category}</p>
              {product.sku && <p className="text-[11px] tracking-[0.12em] text-[var(--color-faint)]">SKU {product.sku}</p>}
            </div>
            <h1 className="display-md mt-3 text-[clamp(2rem,4vw,3.25rem)]">{product.name}</h1>

            {rating !== null && (
              <div className="mt-4 flex items-center gap-2">
                <span className="flex items-center gap-0.5 text-[var(--color-gold)]" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={cx('size-3.5', i < Math.round(rating) ? 'fill-current' : 'opacity-30')} />
                  ))}
                </span>
                <span className="text-[12.5px] text-[var(--color-muted)]">
                  {rating.toFixed(1)} · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </span>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <p className="price-xl">{money(product.price)}</p>
              {product.compareAt && <p className="text-[16px] text-[var(--color-ivory-5)] line-through">{money(product.compareAt)}</p>}
              {product.compareAt && (
                <span className="rounded-[2px] border border-[var(--color-gold)]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--color-gold)]">
                  Save {money(product.compareAt - product.price)}
                </span>
              )}
            </div>

            <p className="mt-3 flex items-center gap-2 text-[12.5px] text-[var(--color-muted)]">
              <span className={cx('size-1.5 rounded-full', inStock ? 'bg-[var(--color-gold)]' : 'bg-[#C97A6A]')} />
              {inStock ? (stock !== undefined ? `In stock — ${stock} available` : 'In stock') : 'Currently sold out'}
            </p>

            <p className="body-copy mt-6 text-pretty">{product.description}</p>

            {product.options && (
              <div className="mt-8">
                <p className="text-[12px] uppercase tracking-[0.18em] text-[var(--color-muted)]">
                  {product.options.name} <span className="ml-1.5 normal-case tracking-normal text-[var(--color-ivory-1)]">{option}</span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {product.options.values.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setOption(v)}
                      aria-pressed={option === v}
                      className={cx(
                        'h-10 rounded-[2px] border px-4 text-[13px] transition-colors',
                        option === v ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-bg-0)]' : 'border-[var(--color-line-strong)] text-[var(--color-ivory-1)] hover:border-[var(--color-gold)]',
                      )}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 grid grid-cols-[96px_1fr_44px] gap-2 sm:grid-cols-[132px_1fr_48px] sm:gap-2.5">
              <Stepper value={quantity} onChange={setQuantity} max={maxQuantity} />
              <Button size="md" onClick={add} disabled={!inStock} className={cx('h-12 w-full uppercase tracking-[0.14em]', added && 'bg-[var(--color-champagne)]')}>
                {added ? (
                  <>
                    <Check />
                    Added
                  </>
                ) : (
                  <>
                    <span className="sm:hidden">Add to bag</span>
                    <span className="hidden sm:inline">Add to bag · {money(linePrice)}</span>
                  </>
                )}
              </Button>
              <button
                type="button"
                onClick={() => void wishlist.toggle(product.slug)}
                aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
                aria-pressed={saved}
                className={cx(
                  'grid h-12 place-items-center rounded-[2px] border transition-colors',
                  saved ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-[var(--color-line-strong)] text-[var(--color-muted)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]',
                )}
              >
                <Heart className={cx('size-4.5', saved && 'fill-current')} />
              </button>
            </div>
            <Button variant="secondary" size="md" onClick={buyNow} disabled={!inStock} className="mt-2.5 h-12 w-full uppercase tracking-[0.14em]">
              Buy it now
            </Button>
            <p className="mt-3 text-[12px] text-[var(--color-faint)]">Free delivery over Rs. 10,000 · 30 day returns · Cash on delivery available</p>

            <ul className="mt-10 divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
              {sections.map((s, i) => {
                const isOpen = open === i
                return (
                  <li key={s.title}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : i)} className="flex h-14 w-full items-center justify-between text-left text-[14px] text-[var(--color-ivory-1)]">
                      {s.title}
                      {isOpen ? <Minus className="size-4 text-[var(--color-muted)]" /> : <Plus className="size-4 text-[var(--color-muted)]" />}
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
                          <ul className="flex flex-col gap-1.5 pb-5 text-[14px] leading-relaxed text-[var(--color-muted)]">
                            {s.body.map((line) => (
                              <li key={line}>{line}</li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>

        <section className="pt-20 sm:pt-28">
          <div className="flex items-end justify-between gap-4 border-b border-[var(--color-line)] pb-5">
            <h2 className="font-display text-[28px] sm:text-[34px]">Customer reviews</h2>
            <span className="text-[12px] text-[var(--color-muted)]">
              {reviews.length === 0 ? 'No reviews yet' : `${reviews.length} verified ${reviews.length === 1 ? 'review' : 'reviews'}`}
            </span>
          </div>
          {reviews.length === 0 ? (
            <p className="body-copy mt-6 max-w-xl">
              This piece has not been reviewed yet. Reviews appear here once a customer has received and rated it.
            </p>
          ) : (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2">
              {reviews.map((r) => (
                <li key={r.id} className="border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6">
                  <span className="flex items-center gap-0.5 text-[var(--color-gold)]" aria-label={`${r.rating} out of 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={cx('size-3', i < r.rating ? 'fill-current' : 'opacity-25')} />
                    ))}
                  </span>
                  {r.title && <p className="mt-3 font-display text-[19px] text-[var(--color-ivory-1)]">{r.title}</p>}
                  {r.body && <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-muted)]">{r.body}</p>}
                  <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-[var(--color-faint)]">
                    {r.author}
                    {r.created_at ? ` · ${new Date(r.created_at).toLocaleDateString()}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {related.length > 0 && (
          <section className="pt-20 sm:pt-28">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[32px] sm:text-[40px]">You may also like</h2>
              <Link to={`/shop?category=${product.category}`} className="text-[13px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]">
                More in {product.category} →
              </Link>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {related.map((p, i) => (
                <ProductCard key={p.slug} product={p} index={i} />
              ))}
            </div>
          </section>
        )}

        <div className="mt-16 border-t border-[var(--color-line)] pt-6">
          <Link to="/shop" className="inline-flex h-9 items-center gap-1.5 text-[13px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]">
            <ArrowLeft className="size-4" />
            Back to the shop
          </Link>
        </div>
      </Container>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightbox(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${product.name} full image`}
          >
            <button
              type="button"
              aria-label="Close image"
              className="absolute right-5 top-5 grid size-11 place-items-center rounded-full border border-white/20 text-white transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
            >
              <X className="size-5" />
            </button>
            <motion.img
              src={product.image}
              alt={product.name}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[86vh] max-w-[92vw] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
