import { motion } from 'motion/react'
import { Loader2 } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { Link } from 'react-router'

import { cx } from '../lib/cx'

type Variant = 'primary' | 'secondary' | 'ghost'
type Size = 'md' | 'lg' | 'sm'

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,color,transform,border-color] duration-200 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0'
const variants: Record<Variant, string> = {
  primary:
    'bg-[linear-gradient(135deg,#8B6128_0%,#C9A15A_52%,#D9B876_100%)] text-[#080808] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_14px_40px_-18px_rgba(201, 161, 90,0.5)] hover:brightness-110 hover:-translate-y-0.5',
  secondary:
    'border border-[rgba(201, 161, 90,0.45)] bg-transparent text-[var(--color-ivory)] hover:border-[rgba(201, 161, 90,0.7)] hover:bg-[rgba(201, 161, 90,0.07)] hover:text-[var(--color-ivory)]',
  ghost: 'text-[var(--color-muted)] hover:text-[var(--color-ivory)]',
}
// Heights pair with inputs: sm 40, md 48, lg 56.
const sizes: Record<Size, string> = {
  sm: 'h-10 rounded-[2px] px-4 text-[14px]',
  md: 'h-12 rounded-[2px] px-6 text-[15px]',
  lg: 'h-14 rounded-[2px] px-7 text-[16px]',
}

type Props = { variant?: Variant; size?: Size; className?: string; children: ReactNode; loading?: boolean }

export function Button({ variant = 'primary', size = 'md', className, children, loading, ...rest }: Props & ComponentPropsWithoutRef<'button'>) {
  return (
    <button type="button" className={cx(base, variants[variant], sizes[size], className)} disabled={loading || rest.disabled} {...rest}>
      {loading ? <Loader2 className="animate-spin" /> : children}
    </button>
  )
}

export function ButtonLink({ variant = 'primary', size = 'md', className, children, to, ...rest }: Props & { to: string } & Omit<ComponentPropsWithoutRef<typeof Link>, 'to'>) {
  return (
    <Link to={to} className={cx(base, variants[variant], sizes[size], className)} {...rest}>
      {children}
    </Link>
  )
}

export const inputClass =
  'h-12 w-full min-w-0 rounded-[2px] border border-[rgba(255,255,255,0.08)] bg-[#0B0B0B] px-4 text-[15px] text-[var(--color-ivory)] placeholder:text-[#6F6A65] transition-[border-color,box-shadow] duration-300 focus:border-[rgba(201, 161, 90,0.55)] focus:shadow-[0_0_0_1px_rgba(201, 161, 90,0.18),0_0_24px_-10px_rgba(201, 161, 90,0.45)] focus:outline-none'

export function LuxeLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="luxe-loader" role="status" aria-live="polite">
      <span className="luxe-loader__label">{label}</span>
      <span className="luxe-loader__track" />
    </div>
  )
}

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('mx-auto w-full max-w-[1280px] px-5 sm:px-8', className)}>{children}</div>
}

export function Reveal({ children, delay = 0, className, y = 20 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function SectionTitle({ eyebrow, title, action, className }: { eyebrow?: string; title: string; action?: ReactNode; className?: string }) {
  return (
    <div className={cx('flex items-end justify-between gap-6', className)}>
      <div>
        {eyebrow && <p className="mb-2 text-[13px] text-muted">{eyebrow}</p>}
        <h2 className="font-display text-balance text-[36px] sm:text-[44px]">{title}</h2>
      </div>
      {action}
    </div>
  )
}

export function Stepper({ value, onChange, min = 1, max, className }: { value: number; onChange: (v: number) => void; min?: number; max?: number; className?: string }) {
  return (
    <div className={cx('grid h-12 grid-cols-[48px_1fr_48px] items-center rounded-control border border-line-strong text-[15px]', className)}>
      <button type="button" aria-label="Decrease" onClick={() => onChange(Math.max(min, value - 1))} className="h-full rounded-l-control text-muted transition-colors hover:text-fg">
        −
      </button>
      <span className="text-center tabular-nums">{value}</span>
      <button
        type="button"
        aria-label="Increase"
        disabled={max !== undefined && value >= max}
        onClick={() => onChange(max !== undefined ? Math.min(max, value + 1) : value + 1)}
        className="h-full rounded-r-control text-muted transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
      >
        +
      </button>
    </div>
  )
}
