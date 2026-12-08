import { motion } from 'motion/react'
import { Heart } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'

import { money, useCart } from '../lib/cart'
import { useWishlist } from '../lib/wishlist'
import { cx } from '../lib/cx'
import type { Product } from '../../data/products'

export function ProductCard({ product, index = 0, priority }: { product: Product; index?: number; priority?: boolean }) {
  const cart = useCart()
  const wishlist = useWishlist()
  const [added, setAdded] = useState(false)
  const saved = wishlist.has(product.slug)
  const href = `/product/${product.slug}`

  function quickAdd() {
    cart.add(product, product.options?.values[0])
    setAdded(true)
    window.setTimeout(() => setAdded(false), 1400)
  }

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -6% 0px' }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <div className="image-frame relative aspect-[3/4] rounded-image">
        <Link to={href} className="block size-full" aria-label={product.name}>
          <img
            src={product.image}
            alt={product.name}
            loading={priority ? 'eager' : 'lazy'}
            className="size-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
          />
          {product.hoverImage && (
            <img
              src={product.hoverImage}
              alt=""
              aria-hidden
              loading="lazy"
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          <span className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        </Link>

        {product.badge && (
          <span
            className={cx(
              'pointer-events-none absolute left-3 top-3 rounded-[2px] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur',
              product.badge === 'Low stock' ? 'bg-[var(--color-gold-1)]/90 text-[var(--color-bg-0)]' : 'bg-[var(--color-bg-1)]/80 text-[var(--color-ivory-1)]',
            )}
          >
            {product.badge}
          </span>
        )}

        <button
          type="button"
          onClick={() => void wishlist.toggle(product.slug)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className={cx(
            'absolute right-3 top-3 z-10 grid size-9 place-items-center rounded-full border backdrop-blur transition-colors',
            saved
              ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-bg-0)]'
              : 'border-[var(--color-line-strong)] bg-[var(--color-bg-1)]/70 text-[var(--color-ivory-1)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]',
          )}
        >
          <Heart className={cx('size-4', saved && 'fill-current')} />
        </button>

        <button
          type="button"
          onClick={quickAdd}
          className={cx(
            'absolute inset-x-3 bottom-3 h-10 translate-y-2 rounded-[2px] border border-[rgba(201, 161, 90,0.35)] bg-[rgba(8,8,8,0.86)] text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-ivory-1)] opacity-0 backdrop-blur transition-[opacity,transform,border-color,color] duration-400 hover:border-[rgba(201, 161, 90,0.65)] hover:text-[var(--color-gold)] group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100',
            added && 'border-[var(--color-gold)] text-[var(--color-gold)]',
          )}
        >
          {added ? 'Added to bag' : 'Add to bag'}
        </button>
      </div>

      <Link to={href} className="mt-4 block">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-medium text-[var(--color-ivory-1)] transition-colors group-hover:text-[var(--color-gold)]">{product.name}</h3>
            <p className="mt-0.5 truncate text-[12px] text-[var(--color-muted)]">{product.short}</p>
          </div>
          <p className="shrink-0 price">
            {product.compareAt && <span className="mr-2 text-[var(--color-ivory-5)] line-through">{money(product.compareAt)}</span>}
            {money(product.price)}
          </p>
        </div>
        <span className="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-[var(--color-ivory-5)] transition-colors group-hover:text-[var(--color-gold)]">
          <span className="h-px w-5 bg-[rgba(201, 161, 90,0.5)] transition-all duration-500 group-hover:w-8" />
          View piece
        </span>
      </Link>
    </motion.article>
  )
}
