import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { Container, LuxeLoader, Reveal } from '../components/ui'
import { api } from '../lib/api'

type Collection = { key: string; label: string; image?: string | null; blurb?: string | null }

const fallback: Collection[] = [
  { key: 'ceramics', label: 'Ceramics', image: '/images/carafe.jpg', blurb: 'Thrown and glazed by hand' },
  { key: 'textiles', label: 'Textiles', image: '/images/throw.jpg', blurb: 'Washed linen and cotton' },
  { key: 'lighting', label: 'Lighting', image: '/images/lamp.jpg', blurb: 'Warm, low and quiet' },
  { key: 'kitchen', label: 'Kitchen', image: '/images/board.jpg', blurb: 'Solid wood and glass' },
]

export function Collections() {
  const [collections, setCollections] = useState<Collection[]>(fallback)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api<{ categories: Collection[] }>('/api/categories')
      .then((d) => d.categories?.length && setCollections(d.categories))
      .catch(() => null)
      .finally(() => setLoading(false))
  }, [])

  return (
    <Container className="py-10 sm:py-14">
      <div className="max-w-2xl">
        <p className="eyebrow text-[var(--color-gold)]">The house edit</p>
        <h1 className="mt-3 font-display text-[44px] leading-[1.02] sm:text-[64px]">Collections</h1>
        <p className="body-copy mt-5 max-w-xl">
          Four small worlds — clay, cloth, light and wood — each chosen for how it ages in a real home rather than how it
          photographs in a studio.
        </p>
      </div>

      {loading ? (
        <div className="py-20">
          <LuxeLoader label="Opening the collections" />
        </div>
      ) : (
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {collections.map((c, i) => (
            <Reveal key={c.key} delay={i * 0.06}>
              <Link to={`/collections/${c.key}`} className="group image-frame relative block aspect-[4/3] rounded-image">
                {c.image ? (
                  <img
                    src={c.image}
                    alt={c.label}
                    loading={i < 2 ? 'eager' : 'lazy'}
                    className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                ) : (
                  <span className="block size-full bg-[var(--color-bg-2)]" />
                )}
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
                <div className="absolute inset-x-6 bottom-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="font-display text-[26px] text-[var(--color-ivory-1)]">{c.label}</p>
                    {c.blurb && <p className="mt-1 text-[12.5px] text-[var(--color-ivory-3)]">{c.blurb}</p>}
                  </div>
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--color-line-strong)] text-[var(--color-ivory-1)] transition-all duration-300 group-hover:border-[var(--color-gold)] group-hover:text-[var(--color-gold)]">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      )}

      <div className="mt-12 border-t border-[var(--color-line)] pt-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[var(--color-gold)]">
          Shop every piece <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Container>
  )
}
