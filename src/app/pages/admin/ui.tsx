import type { ReactNode } from 'react'

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ')

export function PageHeader({ eyebrow, title, subtitle, actions }: { eyebrow?: string; title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-line)] pb-5">
      <div className="min-w-0">
        {eyebrow && <p className="text-[10px] uppercase tracking-[0.24em] text-[var(--color-gold)]">{eyebrow}</p>}
        <h1 className="mt-1.5 font-display text-[30px] leading-tight text-[var(--color-ivory)] sm:text-[34px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[13px] leading-relaxed text-[var(--color-muted)]">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Card({ title, subtitle, actions, children, className }: { title?: string; subtitle?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('rounded-[4px] border border-[var(--color-line)] bg-[var(--color-bg-2)]', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-line)] px-5 py-4">
          <div>
            {title && <h2 className="text-[13.5px] font-medium tracking-[0.02em] text-[var(--color-ivory)]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[11.5px] text-[var(--color-muted)]">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  )
}

export function StatCard({ label, value, note, tone = 'default', to }: { label: string; value: ReactNode; note?: string; tone?: 'default' | 'gold' | 'warn' | 'good'; to?: string }) {
  const toneClass =
    tone === 'gold' || tone === 'warn'
      ? 'text-[var(--color-gold)]'
      : tone === 'good'
        ? 'text-[var(--color-ivory-1)]'
        : 'text-[var(--color-ivory)]'
  const Wrapper: any = to ? 'a' : 'div'
  return (
    <Wrapper
      {...(to ? { href: to } : {})}
      className={cx(
        'block rounded-[4px] border border-[var(--color-line)] bg-[var(--color-bg-2)] p-4 transition-colors',
        to && 'hover:border-[var(--color-line-strong)]',
      )}
    >
      <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">{label}</p>
      <p className={cx('mt-2 font-display text-[24px] leading-none tabular-nums sm:text-[26px]', toneClass)}>{value}</p>
      {note && <p className="mt-2 text-[11px] leading-snug text-[var(--color-muted)]">{note}</p>}
    </Wrapper>
  )
}

export function Badge({ children, tone = 'neutral' }: { children: ReactNode; tone?: 'neutral' | 'gold' | 'green' | 'red' | 'amber' | 'blue' }) {
  const tones: Record<string, string> = {
    neutral: 'border-[var(--color-line-strong)] text-[var(--color-ivory-4)]',
    gold: 'border-[rgba(201, 161, 90,0.5)] text-[var(--color-gold)]',
    green: 'border-[rgba(255,255,255,0.16)] text-[var(--color-ivory-2)]',
    red: 'border-[rgba(201,122,106,0.45)] text-[#E09A8C]',
    amber: 'border-[rgba(201, 161, 90,0.4)] text-[var(--color-gold)]',
    blue: 'border-[rgba(255,255,255,0.12)] text-[var(--color-ivory-3)]',
  }
  return <span className={cx('inline-flex items-center whitespace-nowrap rounded-[2px] border px-2 py-0.5 text-[10.5px] capitalize', tones[tone])}>{children}</span>
}

export const statusTone = (status: string): 'neutral' | 'gold' | 'green' | 'red' | 'amber' | 'blue' => {
  if (['paid', 'delivered', 'confirmed', 'active'].includes(status)) return 'green'
  if (['failed', 'cancelled', 'rejected', 'suspended', 'refunded'].includes(status)) return 'red'
  if (['pending', 'processing', 'requested', 'partially_refunded', 'authorized'].includes(status)) return 'amber'
  if (['shipped', 'packed', 'in_transit', 'out_for_delivery', 'booked', 'picked_up', 'dispatched'].includes(status)) return 'blue'
  return 'neutral'
}

export function Field({ label, children, hint, className }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[var(--color-ivory-5)]">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-[var(--color-ivory-5)]">{hint}</span>}
    </label>
  )
}

export const adminInput =
  'h-10 w-full min-w-0 rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-1)] px-3 text-[13px] text-[var(--color-ivory)] placeholder:text-[var(--color-ivory-5)] transition-colors focus:border-[var(--color-gold)] focus:outline-none'

export const adminTextarea = adminInput + ' h-24 py-2 leading-relaxed'

export function AdminButton({ children, variant = 'primary', size = 'md', className, ...rest }: any) {
  const variants: Record<string, string> = {
    primary: 'bg-[var(--color-gold)] text-[var(--color-black)] hover:bg-[var(--color-champagne)]',
    secondary: 'border border-[var(--color-line-strong)] text-[var(--color-ivory-3)] hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]',
    danger: 'border border-red-900/70 text-[#E09A8C] hover:bg-red-950/40',
    ghost: 'text-[var(--color-muted)] hover:text-[var(--color-ivory)]',
  }
  return (
    <button
      type="button"
      className={cx(
        'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[3px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-8 px-3 text-[11.5px]' : 'h-10 px-4 text-[12.5px]',
        variants[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Table({ columns, children, empty }: { columns: string[]; children: ReactNode; empty?: ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-[12.5px]">
        <thead>
          <tr className="border-b border-[var(--color-line)] text-left text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">
            {columns.map((c) => <th key={c} className="whitespace-nowrap px-4 py-2.5 font-normal">{c}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-line)]">
          {children}
          {empty}
        </tbody>
      </table>
    </div>
  )
}

export function EmptyRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-10 text-center text-[12.5px] text-[var(--color-muted)]">{children}</td>
    </tr>
  )
}

export function Modal({ open, title, subtitle, onClose, children, wide }: { open: boolean; title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/75 p-3 sm:p-6">
      <div className={cx('my-auto w-full rounded-[4px] border border-[var(--color-line-strong)] bg-[var(--color-bg-1)]', wide ? 'max-w-5xl' : 'max-w-2xl')}>
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[var(--color-line)] bg-[var(--color-bg-1)] px-5 py-4">
          <div>
            <h2 className="font-display text-[22px] text-[var(--color-ivory)]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[11.5px] text-[var(--color-muted)]">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-[20px] leading-none text-[var(--color-muted)] hover:text-[var(--color-ivory)]" aria-label="Close">×</button>
        </header>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export function Notice({ tone = 'gold', children }: { tone?: 'gold' | 'red' | 'muted'; children: ReactNode }) {
  const tones = {
    gold: 'border-[rgba(201, 161, 90,0.4)] bg-[rgba(201, 161, 90,0.06)] text-[var(--color-gold)]',
    red: 'border-red-900/60 bg-red-950/20 text-[#E09A8C]',
    muted: 'border-[var(--color-line)] bg-[var(--color-bg-2)] text-[var(--color-muted)]',
  }
  return <div className={cx('rounded-[3px] border px-4 py-3 text-[12px] leading-relaxed', tones[tone])}>{children}</div>
}

export function BarChart({ data, valueKey = 'sales', labelKey = 'date', format }: { data: any[]; valueKey?: string; labelKey?: string; format?: (v: number) => string }) {
  const max = Math.max(1, ...data.map((d) => Number(d[valueKey]) || 0))
  return (
    <div className="flex h-[140px] items-end gap-1.5" role="img" aria-label="Trend chart">
      {data.map((d) => {
        const value = Number(d[valueKey]) || 0
        return (
          <div key={String(d[labelKey])} className="group relative flex h-full flex-1 items-end">
            <div
              className="w-full rounded-t-[2px] bg-[linear-gradient(180deg,var(--color-gold),rgba(122,69,37,0.35))] transition-opacity hover:opacity-80"
              style={{ height: `${Math.max(2, (value / max) * 100)}%` }}
            />
            <div className="pointer-events-none absolute -top-9 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded border border-[var(--color-line-strong)] bg-[var(--color-bg-0)] px-2 py-1 text-[10px] text-[var(--color-ivory-2)] group-hover:block">
              {String(d[labelKey]).slice(5)} · {format ? format(value) : value}
            </div>
          </div>
        )
      })}
    </div>
  )
}
