import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react'
import { Link } from 'react-router'

import { Button, ButtonLink, Container, Stepper } from '../components/ui'
import { useCart } from '../lib/cart'
import { money } from '../lib/money'

export function Cart() {
  const cart = useCart()

  if (cart.items.length === 0) {
    return (
      <Container className="py-20">
        <div className="mx-auto max-w-md border border-[var(--color-line)] bg-[var(--color-bg-2)] px-6 py-14 text-center">
          <ShoppingBag className="mx-auto size-5 text-[var(--color-faint)]" />
          <p className="mt-5 font-display text-[28px] text-[var(--color-ivory-1)]">Your bag is empty</p>
          <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
            Every order begins with a single considered piece.
          </p>
          <ButtonLink to="/shop" className="mt-7">
            Explore the collection
            <ArrowRight />
          </ButtonLink>
        </div>
      </Container>
    )
  }

  return (
    <Container className="py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow text-[var(--color-gold)]">Your selection</p>
          <h1 className="mt-2 font-display text-[40px] sm:text-[52px]">
            Shopping bag <span className="text-[22px] text-[var(--color-faint)]">{cart.count}</span>
          </h1>
        </div>
        <Link to="/shop" className="text-[13px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-gold)]">
          Continue shopping →
        </Link>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
        <ul className="divide-y divide-[var(--color-line)] border-y border-[var(--color-line)]">
          {cart.items.map((item) => (
            <li key={`${item.slug}-${item.option ?? ''}`} className="flex gap-4 py-6 sm:gap-6">
              <Link to={`/product/${item.slug}`} className="image-frame size-[96px] shrink-0 sm:size-[120px]">
                <img src={item.product.image} alt={item.product.name} className="size-full object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link to={`/product/${item.slug}`} className="text-[15px] text-[var(--color-ivory-1)] transition-colors hover:text-[var(--color-gold)]">
                      {item.product.name}
                    </Link>
                    {item.option && <p className="mt-0.5 text-[12.5px] text-[var(--color-muted)]">{item.option}</p>}
                    <p className="mt-1 text-[12.5px] text-[var(--color-faint)]">{money(item.product.price)} each</p>
                  </div>
                  <p className="shrink-0 tabular-nums text-[var(--color-ivory-1)]">{money(item.product.price * item.quantity)}</p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <Stepper
                    className="h-10 w-[132px]"
                    value={item.quantity}
                    min={1}
                    max={item.product.stock && item.product.stock > 0 ? item.product.stock : undefined}
                    onChange={(value) => cart.setQuantity(item.slug, item.option, value)}
                  />
                  <button
                    type="button"
                    onClick={() => cart.remove(item.slug, item.option)}
                    className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[#E09A8C]"
                  >
                    <Trash2 className="size-3.5" /> Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="h-fit border border-[var(--color-line)] bg-[var(--color-bg-2)] p-6">
          <p className="eyebrow text-[var(--color-gold)]">Summary</p>
          <dl className="mt-5 flex flex-col gap-3 text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted)]">Subtotal</dt>
              <dd className="tabular-nums">{money(cart.subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted)]">Delivery</dt>
              <dd className="text-[var(--color-muted)]">Calculated at checkout</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[var(--color-muted)]">Tax</dt>
              <dd className="text-[var(--color-muted)]">Calculated at checkout</dd>
            </div>
          </dl>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--color-line)] pt-4 text-[16px]">
            <span>Estimated total</span>
            <span className="tabular-nums text-[var(--color-gold)]">{money(cart.subtotal)}</span>
          </div>
          <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-faint)]">
            Delivery, cash-on-delivery fees, tax and any coupon are recalculated by the server before an order is placed.
          </p>
          <ButtonLink to="/checkout" size="lg" className="mt-5 w-full">
            Proceed to checkout
            <ArrowRight />
          </ButtonLink>
          <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => cart.clear()}>
            Empty bag
          </Button>
        </aside>
      </div>
    </Container>
  )
}
