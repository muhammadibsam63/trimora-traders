import { Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import { API_BASE } from '../../lib/api'

export function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle')
  const [error, setError] = useState('')

  async function submit(event: FormEvent) {
    event.preventDefault()
    setState('sending')
    setError('')
    try {
      const response = await fetch(`${API_BASE}/api/admin/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const body = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) throw new Error(body.error || 'Sign in failed.')
      navigate('/admin/dashboard')
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Sign in failed.')
    }
  }

  return (
    <div className="grid min-h-screen bg-[var(--color-bg-0)] text-[var(--color-ivory-2)] lg:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden overflow-hidden border-r border-[var(--color-line)] lg:block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,rgba(201, 161, 90,0.16),transparent_55%),radial-gradient(ellipse_at_80%_80%,rgba(201, 161, 90,0.08),transparent_50%)]" />
        <div className="relative flex h-full flex-col justify-between p-12">
          <div>
            <p className="font-display text-[20px] tracking-[0.24em] text-[var(--color-gold)]">TRIMORA</p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.4em] text-[var(--color-ivory-5)]">Traders · Pakistan</p>
          </div>
          <div className="max-w-md">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[var(--color-gold)]">Private administration</p>
            <h1 className="mt-4 font-display text-[52px] leading-[1.03] text-[var(--color-ivory)]">
              The command centre of the house.
            </h1>
            <p className="mt-5 text-[13.5px] leading-relaxed text-[var(--color-muted)]">
              Catalogue, orders, payments, couriers and the public website — one secure source of truth. Access is restricted to authorised administrators and every sensitive action is logged.
            </p>
          </div>
          <p className="text-[10.5px] text-[var(--color-ivory-5)]">Authorised access only · HTTP-only sessions · Rate limited</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <p className="font-display text-[19px] tracking-[0.22em] text-[var(--color-gold)]">TRIMORA</p>
            <p className="text-[9px] uppercase tracking-[0.34em] text-[var(--color-ivory-5)]">Administration</p>
          </div>
          <span className="grid size-11 place-items-center rounded-full border border-[rgba(201, 161, 90,0.45)] text-[var(--color-gold)]">
            <LockKeyhole className="size-4" />
          </span>
          <h2 className="mt-5 font-display text-[32px] text-[var(--color-ivory)]">Sign in</h2>
          <p className="mt-1.5 text-[12.5px] text-[var(--color-muted)]">Administrator credentials are required. There is no public registration.</p>

          <form onSubmit={submit} className="mt-7 flex flex-col gap-4">
            <label className="block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Email</span>
              <input
                required
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 w-full rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-2)] px-3 text-[13.5px] text-[var(--color-ivory)] focus:border-[var(--color-gold)] focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-[10px] uppercase tracking-[0.16em] text-[var(--color-ivory-5)]">Password</span>
              <span className="relative block">
                <input
                  required
                  type={show ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 w-full rounded-[3px] border border-[var(--color-line-strong)] bg-[var(--color-bg-2)] px-3 pr-10 text-[13.5px] text-[var(--color-ivory)] focus:border-[var(--color-gold)] focus:outline-none"
                />
                <button type="button" onClick={() => setShow((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-ivory-5)] hover:text-[var(--color-ivory)]" aria-label="Toggle password visibility">
                  {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
            </label>

            {state === 'error' && <p className="rounded-[3px] border border-red-900/60 bg-red-950/20 px-3 py-2 text-[12px] text-[#E09A8C]">{error}</p>}

            <button
              type="submit"
              disabled={state === 'sending'}
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-[3px] bg-[var(--color-gold)] text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[var(--color-black)] transition-colors hover:bg-[var(--color-champagne)] disabled:opacity-60"
            >
              {state === 'sending' ? 'Verifying…' : 'Enter command centre'}
            </button>
          </form>

          <p className="mt-6 text-[11px] leading-relaxed text-[var(--color-ivory-5)]">
            Forgotten credentials are recovered by the store owner through the server environment. Administrators can change their password inside Settings → Security.
          </p>
          <Link to="/" className="mt-4 inline-block text-[11.5px] text-[var(--color-ivory-4)] hover:text-[var(--color-gold)]">← Return to storefront</Link>
        </div>
      </div>
    </div>
  )
}
