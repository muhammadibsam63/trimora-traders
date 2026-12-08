import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { bySlug, type Product } from '../../data/products'

export interface CartLine {
  slug: string
  option?: string
  quantity: number
  /** Snapshot so a line still renders if the catalogue changes. */
  name?: string
  image?: string
  price?: number
}

interface CartState {
  lines: CartLine[]
  open: boolean
  add: (product: Product, option?: string, quantity?: number) => void
  setQuantity: (slug: string, option: string | undefined, quantity: number) => void
  remove: (slug: string, option?: string) => void
  clear: () => void
  setOpen: (open: boolean) => void
  count: number
  subtotal: number
  items: (CartLine & { product: Product })[]
}

const CartContext = createContext<CartState | null>(null)
const KEY = 'your-store-cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try {
      const raw = localStorage.getItem(KEY)
      const parsed = raw ? (JSON.parse(raw) as CartLine[]) : []
      return parsed.filter((l) => l && typeof l.slug === 'string' && (bySlug(l.slug) || typeof l.price === 'number'))
    } catch {
      return []
    }
  })
  const [open, setOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines))
  }, [lines])

  const same = (a: CartLine, slug: string, option?: string) => a.slug === slug && (a.option ?? '') === (option ?? '')

  const add = useCallback((product: Product, option?: string, quantity = 1) => {
    setLines((prev) => {
      const existing = prev.find((l) => same(l, product.slug, option))
      const snapshot = { name: product.name, image: product.image, price: product.price }
      if (existing) return prev.map((l) => (l === existing ? { ...l, ...snapshot, quantity: l.quantity + quantity } : l))
      return [...prev, { slug: product.slug, option, quantity, ...snapshot }]
    })
    setOpen(true)
  }, [])

  const setQuantity = useCallback((slug: string, option: string | undefined, quantity: number) => {
    setLines((prev) => (quantity <= 0 ? prev.filter((l) => !same(l, slug, option)) : prev.map((l) => (same(l, slug, option) ? { ...l, quantity } : l))))
  }, [])

  const remove = useCallback((slug: string, option?: string) => setLines((prev) => prev.filter((l) => !same(l, slug, option))), [])
  const clear = useCallback(() => setLines([]), [])

  const value = useMemo<CartState>(() => {
    const items = lines.map((l) => {
      const catalogue = bySlug(l.slug)
      // The line snapshot is the price the shopper saw; the bundled catalogue
      // is only a presentation fallback, never a competing price.
      const product: Product = {
        ...(catalogue ?? {
          slug: l.slug,
          name: l.name ?? l.slug,
          price: 0,
          category: 'home',
          image: l.image ?? '/images/carafe.jpg',
          short: '',
          description: '',
          details: [],
          materials: '',
        }),
        slug: l.slug,
        name: l.name ?? catalogue?.name ?? l.slug,
        image: l.image ?? catalogue?.image ?? '/images/carafe.jpg',
        price: typeof l.price === 'number' ? l.price : (catalogue?.price ?? 0),
      }
      return { ...l, product }
    })
    return {
      lines,
      open,
      add,
      setQuantity,
      remove,
      clear,
      setOpen,
      items,
      count: items.reduce((n, l) => n + l.quantity, 0),
      subtotal: items.reduce((n, l) => n + l.quantity * l.product.price, 0),
    }
  }, [lines, open, add, setQuantity, remove, clear])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartState {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart outside CartProvider')
  return ctx
}

export { money } from './money'
