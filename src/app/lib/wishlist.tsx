import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

import { api } from './api'

const GUEST_KEY = 'trimora-wishlist'

function readGuest(): string[] {
  try {
    const raw = localStorage.getItem(GUEST_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

function writeGuest(slugs: string[]) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(slugs))
  } catch {
    /* storage unavailable */
  }
}

interface WishlistState {
  slugs: string[]
  count: number
  signedIn: boolean
  has: (slug: string) => boolean
  toggle: (slug: string) => Promise<void>
}

const WishlistContext = createContext<WishlistState | null>(null)

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>(readGuest)
  const [signedIn, setSignedIn] = useState(false)

  // Guests keep a local list; signed-in customers are reconciled with the API.
  useEffect(() => {
    let alive = true
    api<{ user: { id: string } | null }>('/api/auth/me')
      .then(async (d) => {
        if (!alive || !d?.user) return
        setSignedIn(true)
        const local = readGuest()
        await Promise.all(
          local.map((slug) =>
            api('/api/account/wishlist', { method: 'POST', body: JSON.stringify({ productId: slug }) }).catch(() => null),
          ),
        )
        if (local.length) writeGuest([])
        const server = await api<{ products: { slug: string }[] }>('/api/account/wishlist')
        if (alive) setSlugs((server.products || []).map((p) => p.slug))
      })
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  const toggle = useCallback(
    (slug: string) => {
      const exists = slugs.includes(slug)
      const next = exists ? slugs.filter((s) => s !== slug) : [...slugs, slug]
      setSlugs(next)
      if (!signedIn) {
        writeGuest(next)
        return Promise.resolve()
      }
      const request = exists
        ? api(`/api/account/wishlist/${encodeURIComponent(slug)}`, { method: 'DELETE' })
        : api('/api/account/wishlist', { method: 'POST', body: JSON.stringify({ productId: slug }) })
      return request.catch(() => {
        // Revert the optimistic change when the server rejects it.
        setSlugs(slugs)
      })
    },
    [slugs, signedIn],
  )

  const value = useMemo<WishlistState>(
    () => ({
      slugs,
      count: slugs.length,
      signedIn,
      has: (slug: string) => slugs.includes(slug),
      toggle,
    }),
    [slugs, signedIn, toggle],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist(): WishlistState {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist outside WishlistProvider')
  return ctx
}
