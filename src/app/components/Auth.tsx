import { Eye, EyeOff } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { cx } from '../lib/cx'

export function AuthPageLayout({ children, brand }: { children: ReactNode; brand: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-rich-black)] lg:grid lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden lg:block">{brand}</div>
      <div className="flex min-h-screen items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-[440px]">{children}</div>
      </div>
    </div>
  )
}

export function AuthBrandPanel({
  image,
  eyebrow,
  title,
  body,
}: {
  image: string
  eyebrow: string
  title: string
  body: string
}) {
  return (
    <div className="relative h-full min-h-screen">
      <img src={image} alt="" className="absolute inset-0 size-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-black)] via-[var(--color-black)]/55 to-[var(--color-black)]/20" />
      <div className="relative flex h-full flex-col justify-between p-12">
        <div>
          <span className="font-display tracking-[0.18em] text-[18px] text-[var(--color-gold)]">TRIMORA</span>
          <span className="ml-2 font-sans text-[10px] tracking-[0.32em] text-[var(--color-ivory)]">TRADERS</span>
        </div>
        <div>
          <p className="label-caps text-[var(--color-gold)]">{eyebrow}</p>
          <h1 className="mt-4 font-display text-[clamp(44px,5vw,72px)] leading-[0.95] text-[var(--color-ivory)]">{title}</h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[var(--color-champagne)]">{body}</p>
        </div>
      </div>
    </div>
  )
}

export function AuthFormContainer({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-6">{children}</div>
}

export function AuthEyebrow({ children }: { children: ReactNode }) {
  return <p className="label-caps text-[var(--color-gold)]">{children}</p>
}

export function AuthHeading({ children }: { children: ReactNode }) {
  return <h1 className="font-display text-[clamp(32px,4vw,48px)] leading-[1] text-[var(--color-ivory)]">{children}</h1>
}

export function AuthSub({ children }: { children: ReactNode }) {
  return <p className="text-[14px] leading-relaxed text-[var(--color-muted)]">{children}</p>
}

export function AuthInput({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  autoComplete,
  name,
}: {
  label: string
  type?: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  error?: string
  autoComplete?: string
  name?: string
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[12px] font-medium tracking-[0.06em] text-[var(--color-muted)]">{label}</label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={cx(
          'h-12 w-full rounded-control border bg-[var(--color-surface)] px-4 text-[15px] text-[var(--color-ivory)] placeholder:text-[var(--color-faint)] transition-colors focus:outline-none',
          error ? 'border-[#E09A8C]' : 'border-[var(--color-line)] focus:border-[var(--color-gold)]',
        )}
      />
      {error && <p className="text-[12px] text-[#E09A8C]">{error}</p>}
    </div>
  )
}

export function PasswordInput({
  label,
  placeholder,
  value,
  onChange,
  error,
  autoComplete,
  name,
}: {
  label: string
  placeholder?: string
  value: string
  onChange: (v: string) => void
  error?: string
  autoComplete?: string
  name?: string
}) {
  const [show, setShow] = useState(false)
  return (
    <div className="flex flex-col gap-2">
      <label className="text-[12px] font-medium tracking-[0.06em] text-[var(--color-muted)]">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className={cx(
            'h-12 w-full rounded-control border bg-[var(--color-surface)] px-4 pr-12 text-[15px] text-[var(--color-ivory)] placeholder:text-[var(--color-faint)] transition-colors focus:outline-none',
            error ? 'border-[#E09A8C]' : 'border-[var(--color-line)] focus:border-[var(--color-gold)]',
          )}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)] hover:text-[var(--color-gold)]"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error && <p className="text-[12px] text-[#E09A8C]">{error}</p>}
    </div>
  )
}

export function AuthSubmitButton({
  children,
  loading,
  disabled,
}: {
  children: ReactNode
  loading?: boolean
  disabled?: boolean
}) {
  return (
    <button
      type="submit"
      disabled={loading || disabled}
      className="group mt-2 flex h-14 w-full items-center justify-center gap-3 rounded-control bg-[var(--color-gold)] text-[12px] font-semibold tracking-[0.18em] text-[var(--color-black)] transition-colors hover:bg-[var(--color-champagne)] disabled:opacity-60"
    >
      {loading ? 'PLEASE WAIT…' : children}
      {!loading && <span className="transition-transform group-hover:translate-x-1">→</span>}
    </button>
  )
}

export function PasswordStrengthIndicator({ password }: { password: string }) {
  const score = (() => {
    let s = 0
    if (password.length >= 8) s++
    if (/[A-Z]/.test(password)) s++
    if (/[0-9]/.test(password)) s++
    if (/[^A-Za-z0-9]/.test(password)) s++
    return s
  })()
  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong']
  const colors = ['#6B6B6B', '#C97A6A', '#8E6229', '#C9A15A', '#D9B876']
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1 flex-1 rounded-full transition-colors"
            style={{ background: i < score ? colors[score] : 'var(--color-line)' }}
          />
        ))}
      </div>
      <p className="text-[11px] tracking-[0.08em] text-[var(--color-muted)]">{labels[score]}</p>
    </div>
  )
}

export function FormErrorMessage({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-control border border-[#E09A8C]/40 bg-[#E09A8C]/10 px-4 py-3 text-[13px] text-[#E09A8C]">
      {children}
    </div>
  )
}

export function FormSuccessMessage({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-control border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/10 px-4 py-3 text-[13px] text-[var(--color-champagne)]">
      {children}
    </div>
  )
}

export function AuthDivider({ label = 'or' }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] tracking-[0.12em] text-[var(--color-faint)]">
      <span className="h-px flex-1 bg-[var(--color-line)]" />
      {label.toUpperCase()}
      <span className="h-px flex-1 bg-[var(--color-line)]" />
    </div>
  )
}

export function AuthFooterLinks({ children }: { children: ReactNode }) {
  return <div className="text-[13px] text-[var(--color-muted)]">{children}</div>
}