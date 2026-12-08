import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../lib/api'
import { useWishlist } from '../lib/wishlist'
import type { Product as ProductType } from '../../data/products'
import { ProductCard } from '../components/ProductCard'
import { ButtonLink, Container, Reveal } from '../components/ui'

export function Wishlist() {
  const wishlist = useWishlist()
  const [catalogue, setCatalogue] = useState<ProductType[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api<{ products: ProductType[] }>('/api/products?limit=48')
      .then((d) => setCatalogue(d.products || []))
      .catch(() => setCatalogue([]))
      .finally(() => setLoading(false))
  }, [])

  const items = wishlist.slugs
    .map((slug) => catalogue.find((p) => p.slug === slug))
    .filter((p): p is ProductType => Boolean(p))

  return (
    <Container className="pt-12 sm:pt-16">
      <p className="eyebrow text-[var(--color-gold)]">Your selection</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display-md">
          Wishlist{' '}
          <span className="font-sans text-[15px] font-normal tracking-normal text-[var(--color-muted)]">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'}
          </span>
        </h1>
        {items.length > 0 && (
          <Link to="/shop" className="text-[13px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]">
            Continue shopping →
          </Link>
        )}
      </div>

      {loading ? (
        <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] rounded-image bg-[var(--color-bg-3)]" />
              <div className="mt-4 h-3 w-2/3 rounded bg-[var(--color-bg-3)]" />
              <div className="mt-2 h-3 w-1/3 rounded bg-[var(--color-bg-3)]" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-16 flex flex-col items-center border border-[var(--color-line)] bg-[var(--color-bg-2)] px-6 py-20 text-center">
          <Heart className="size-6 text-[var(--color-faint)]" />
          <p className="display-md mt-6 text-[clamp(1.5rem,3vw,2rem)]">Nothing saved yet.</p>
          <p className="body-copy mt-3 max-w-sm">
            Keep the pieces you love close. Tap the heart on any piece and it will wait for you here.
          </p>
          <ButtonLink to="/shop" size="lg" className="mt-8">
            Discover the collection
          </ButtonLink>
        </div>
      ) : (
        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
          {items.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 4) * 0.06}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
      )}
    </Container>
  )
}
