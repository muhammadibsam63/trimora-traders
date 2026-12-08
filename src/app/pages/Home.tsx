import { motion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Leaf, RefreshCcw, Truck } from 'lucide-react'
import { Link } from 'react-router'

import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { ProductCard } from '../components/ProductCard'
import type { Product } from '../../data/products'
import { ButtonLink, Container, Reveal, SectionTitle } from '../components/ui'

const ease = [0.22, 1, 0.36, 1] as const

export function Home() {
  const [featured, setFeatured] = useState<Product[]>([])
  const [newArrivals, setNewArrivals] = useState<Product[]>([])
  const [categories, setCategories] = useState<{ key: string; label: string; image: string; blurb: string }[]>([])
  const [site, setSite] = useState<any>(null)
  const [reviews, setReviews] = useState<{ id: string; author: string; rating: number; title: string | null; body: string | null }[]>([])

  useEffect(() => {
    api<{ homepage: any }>('/api/storefront')
      .then((d) => setSite(d))
      .catch(() => null)
    api<{ products: Product[] }>('/api/products?limit=50')
      .then((d) => {
        const all = d.products || []
        setFeatured(all.filter((p: any) => p.featured).slice(0, 6))
        setNewArrivals(all.slice(0, 4))
      })
      .catch(() => {})
    api<{ categories: any[] }>('/api/categories')
      .then((d) => setCategories(d.categories || []))
      .catch(() => {})
    api<{ reviews: any[] }>('/api/reviews?limit=3')
      .then((d) => setReviews(d.reviews || []))
      .catch(() => {})
  }, [])

  return (
    <>
      {/* HERO — cinematic, asymmetrical */}
      <section className="relative overflow-hidden pt-6 sm:pt-10">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -right-20 top-10 h-[560px] w-[560px] rounded-full bg-[radial-gradient(circle,rgba(217, 184, 118,0.10),transparent_65%)]" />
          <div className="absolute -left-40 bottom-0 h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(43,41,37,0.55),transparent_70%)]" />
          <div className="absolute -bottom-12 -right-6 select-none opacity-[0.035]">
            <span className="display-xl whitespace-nowrap text-[var(--color-ivory-1)]" style={{ fontSize: 'clamp(8rem, 24vw, 24rem)', lineHeight: 0.8 }}>
              TRIMORA
            </span>
          </div>
        </div>
        <Container>
          <div className="grid items-end gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div className="relative pb-4">
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease }}
                className="eyebrow text-[var(--color-gold)]"
              >
                {site?.homepage?.eyebrow || 'TRIMORA TRADERS® · Considered Living'}
              </motion.p>
              <h1 className="display-xl mt-6">
                {(() => {
                  const words = String(site?.homepage?.headline || 'Objects for considered living.').split(' ')
                  const half = Math.ceil(words.length / 2)
                  const lines = [words.slice(0, half).join(' '), words.slice(half).join(' ')]
                  return lines.map((line, i) => {
                    const lastSpace = line.lastIndexOf(' ')
                    const lead = lastSpace === -1 ? '' : line.slice(0, lastSpace + 1)
                    const tail = lastSpace === -1 ? line : line.slice(lastSpace + 1)
                    return (
                      <span key={`${line}-${i}`} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                        <motion.span
                          className="block"
                          initial={{ y: '110%' }}
                          animate={{ y: 0 }}
                          transition={{ duration: 1, delay: 0.15 + i * 0.14, ease }}
                        >
                          {lead}
                          <em className="editorial-italic gold-text">{tail}</em>
                        </motion.span>
                      </span>
                    )
                  })
                })()}
              </h1>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.5, ease }}
                className="body-large mt-8 max-w-md"
              >
                {site?.homepage?.subheadline || 'Ceramics, linen and light, made in small batches by people we know. Things that get better the longer you keep them.'}
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.6, ease }}
                className="mt-10 flex flex-col gap-3 sm:flex-row"
              >
                <ButtonLink to={site?.homepage?.ctaHref || '/shop'} size="lg" className="w-full sm:w-auto">
                  {site?.homepage?.ctaLabel || 'Shop the collection'}
                  <ArrowRight />
                </ButtonLink>
                <ButtonLink to="/about" size="lg" variant="secondary" className="w-full sm:w-auto">
                  Our studio
                  <ArrowUpRight />
                </ButtonLink>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.25, ease }}
              className="image-frame relative aspect-[4/5] rounded-image lg:aspect-[3/4]"
            >
              <img
                src={site?.homepage?.heroImage || '/images/hero.jpg'}
                alt="Ceramic carafe and mugs on a linen cloth in morning light"
                className="size-full object-cover"
                fetchPriority="high"
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(5,5,5,0.42))]"
              />
              <Link
                to="/product/pour-over-carafe"
                className="absolute bottom-5 left-5 flex items-center gap-3 rounded-[4px] bg-[var(--color-bg-2)]/90 px-3 py-2.5 backdrop-blur transition-colors hover:bg-[var(--color-bg-2)]"
              >
                <span className="image-frame size-10">
                  <img src="/images/carafe.jpg" alt="" className="size-full object-cover" />
                </span>
                <span>
                  <span className="block text-[13px] text-[var(--color-ivory-1)]">Pour-over carafe</span>
                  <span className="price">View piece</span>
                </span>
                <ArrowRight className="size-4 text-[var(--color-muted)]" />
              </Link>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* MARQUEE — editorial */}
      <section className="overflow-hidden border-y border-[var(--color-line)] py-6 sm:py-8">
        <div className="flex animate-marquee whitespace-nowrap">
          {Array.from({ length: 2 }).map((_, k) => (
            <div key={k} className="flex shrink-0 items-center gap-10 pr-10">
              {[
                'TRIMORA TRADERS',
                '•',
                'CONSIDERED LIVING',
                '•',
                'TIMELESS OBJECTS',
                '•',
                'CRAFTED WITH INTENTION',
                '•',
                'THE TRIMORA EDIT',
                '•',
              ].map((t, i) => (
                <span
                  key={i}
                  className={t === '•' ? 'text-[var(--color-gold)]' : 'font-display text-[14px] tracking-[0.28em] text-[var(--color-ivory-2)]'}
                >
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="pt-28 sm:pt-40">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[0.4fr_1fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow text-[var(--color-gold)]">01 — Manifesto</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="display-lg max-w-3xl">
                We buy small. We pay fairly. We only stock what we would <em className="editorial-italic text-[var(--color-gold)]">keep ourselves.</em>
              </h2>
              <p className="body-large mt-6 max-w-2xl">
                Every piece starts as a conversation with a maker we have worked with for years. Craft, longevity, and quiet confidence — chosen for rooms that feel like home.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* NEW ARRIVALS */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle
              eyebrow="Just in"
              title="New arrivals"
              action={
                <Link to="/shop" className="hidden items-center gap-1.5 text-[13px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)] sm:inline-flex">
                  View all
                  <ArrowRight className="size-4" />
                </Link>
              }
            />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-4 lg:gap-x-6">
            {newArrivals.map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} priority={i < 2} />
            ))}
          </div>
        </Container>
      </section>

      {/* CATEGORY WORLDS */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle eyebrow="Worlds" title="Shop by category" />
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-3 lg:gap-6">
            {categories.map((c, i) => (
              <Reveal key={c.key} delay={i * 0.08}>
                <Link to={`/shop?category=${c.key}`} className="group image-frame relative block aspect-[4/5] rounded-image">
                  <img
                    src={c.image}
                    alt={c.label}
                    className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5 flex items-end justify-between">
                    <div>
                      <p className="display-md text-[var(--color-ivory-1)]" style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2rem)' }}>
                        {c.label}
                      </p>
                      <p className="caption mt-1.5 text-[var(--color-ivory-3)]">{c.blurb}</p>
                    </div>
                    <span className="grid size-10 place-items-center rounded-full border border-[var(--color-line-strong)] text-[var(--color-ivory-1)] transition-all duration-300 group-hover:border-[var(--color-gold)] group-hover:text-[var(--color-gold)]">
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* EDITORIAL PROMOTION */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <div className="overflow-hidden border border-[var(--color-line)] bg-[var(--color-bg-2)]">
              <div className="grid lg:grid-cols-[1.05fr_1fr]">
                <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:py-16">
                  <p className="eyebrow text-[var(--color-gold)]">The house edit · No. 03</p>
                  <h2 className="display-md mt-4 max-w-lg">
                    A quieter table, set with things that <em className="editorial-italic text-[var(--color-gold)]">last.</em>
                  </h2>
                  <p className="body-copy mt-5 max-w-md">
                    Walnut, stoneware and washed flax — the pieces we reach for every day, chosen for how they wear rather than how they photograph.
                  </p>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <ButtonLink to="/shop?category=kitchen">Shop the table</ButtonLink>
                    <ButtonLink to="/shop?category=ceramics" variant="secondary">
                      Ceramics
                    </ButtonLink>
                  </div>
                </div>
                <div className="image-frame aspect-[4/3] lg:aspect-auto lg:min-h-[420px]">
                  <img src="/images/board.jpg" alt="A walnut serving board and linen on a table in daylight" className="size-full object-cover" loading="lazy" />
                </div>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* CRAFTSMANSHIP */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <div className="grid items-center gap-10 rounded-[4px] border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-16">
            <Reveal className="image-frame aspect-[4/3] rounded-image">
              <img src="/images/lookbook.jpg" alt="A sunlit corner with a linen throw and brass lamp" className="size-full object-cover" loading="lazy" />
            </Reveal>
            <Reveal delay={0.1} className="lg:pr-6">
              <p className="eyebrow text-[var(--color-gold)]">02 — Studio</p>
              <h2 className="display-md mt-4 max-w-xl">
                Made slowly, in rooms that look a lot like <em className="editorial-italic text-[var(--color-gold)]">yours.</em>
              </h2>
              <p className="body-copy mt-6 max-w-lg">
                Every piece starts as a conversation with a maker we have worked with for years. We buy small, we pay fairly, and we only stock what we would keep ourselves.
              </p>
              <ButtonLink to="/about" variant="secondary" className="mt-8">
                Read our story
                <ArrowRight />
              </ButtonLink>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* BESTSELLERS */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <Reveal>
            <SectionTitle eyebrow="Loved for a reason" title="Bestsellers" />
          </Reveal>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 lg:grid-cols-3 lg:gap-x-6">
            {featured.slice(0, 6).map((p, i) => (
              <ProductCard key={p.slug} product={p} index={i} />
            ))}
          </div>
          <div className="mt-14 flex justify-center">
            <ButtonLink to="/shop" variant="secondary" size="lg">
              Shop everything
              <ArrowRight />
            </ButtonLink>
          </div>
        </Container>
      </section>

      {/* TESTIMONIALS — only reviews that were actually submitted and approved */}
      {reviews.length > 0 && (
        <section className="pt-24 sm:pt-32">
          <Container>
            <Reveal>
              <SectionTitle eyebrow="In their words" title="From the people who kept them" />
            </Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {reviews.map((review, i) => (
                <Reveal key={review.id} delay={i * 0.08}>
                  <figure className="flex h-full flex-col border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6">
                    <p className="text-[12px] tracking-[0.2em] text-[var(--color-gold)]" aria-label={`${review.rating} out of 5`}>
                      {'★'.repeat(review.rating)}
                      <span className="text-[var(--color-ivory-5)]">{'☆'.repeat(Math.max(0, 5 - review.rating))}</span>
                    </p>
                    {review.title && (
                      <p className="mt-4 font-display text-[21px] leading-snug text-[var(--color-ivory-1)]">{review.title}</p>
                    )}
                    {review.body && (
                      <blockquote className="mt-3 text-[13.5px] leading-relaxed text-[var(--color-muted)]">{review.body}</blockquote>
                    )}
                    <figcaption className="mt-auto pt-5 text-[10px] uppercase tracking-[0.22em] text-[var(--color-ivory-4)]">
                      {review.author}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* PROMISES */}
      <section className="pt-24 sm:pt-32">
        <Container>
          <ul className="grid gap-6 border-y border-[var(--color-line)] py-12 sm:grid-cols-3">
            {[
              { icon: Truck, title: 'Free delivery over Rs. 10,000', body: 'Carbon-neutral, in recycled packaging.' },
              { icon: RefreshCcw, title: '30 day returns', body: 'Change your mind, no questions asked.' },
              { icon: Leaf, title: 'Made in small batches', body: 'By makers we know by name.' },
            ].map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 0.08}>
                <li className="flex items-start gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-[4px] border border-[var(--color-line)] text-[var(--color-gold)]">
                    <Icon className="size-4.5" />
                  </span>
                  <div>
                    <p className="text-[15px] font-medium text-[var(--color-ivory-1)]">{title}</p>
                    <p className="caption mt-1">{body}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </Container>
      </section>
    </>
  )
}