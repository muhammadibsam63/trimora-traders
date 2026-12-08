import { useState } from 'react'
import { Link, useNavigate } from 'react-router'

import {
  AuthBrandPanel,
  AuthDivider,
  AuthEyebrow,
  AuthFooterLinks,
  AuthFormContainer,
  AuthHeading,
  AuthInput,
  AuthPageLayout,
  AuthSubmitButton,
  AuthSub,
  FormErrorMessage,
  FormSuccessMessage,
  PasswordInput,
  PasswordStrengthIndicator,
} from '../components/Auth'
import { API_BASE } from '../lib/api'

function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  if (digits.startsWith('92') && digits.length === 12) return `+${digits}`
  if (digits.startsWith('0') && digits.length === 11) return `+92${digits.slice(1)}`
  if (digits.length === 10 && digits.startsWith('3')) return `+92${digits}`
  return raw.trim()
}

function validPhone(raw: string): boolean {
  const n = normalizePhone(raw)
  return /^\+923\d{9}$/.test(n)
}

export function Signup() {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [terms, setTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  function validate() {
    const e: Record<string, string> = {}
    if (name.trim().length < 2) e.name = 'Enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.'
    if (!validPhone(phone)) e.phone = 'Enter a valid Pakistani mobile number (03XX XXXXXXX).'
    if (password.length < 8) e.password = 'Password must be at least 8 characters.'
    if (confirm !== password) e.confirm = 'Passwords do not match.'
    if (!terms) e.terms = 'You must accept the terms and privacy policy.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/signup`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email, phone: normalizePhone(phone), password }),
      })
      const data: any = await res.json()
      if (!res.ok) throw new Error(data.error || 'Signup failed.')
      setSuccess(true)
      setTimeout(() => navigate('/account'), 1400)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPageLayout
      brand={
        <AuthBrandPanel
          image="/images/carafe.jpg"
          eyebrow="Join Trimora"
          title="JOIN THE HOUSE."
          body="Create your account and discover a more personal way to shop."
        />
      }
    >
      <AuthFormContainer>
        <div>
          <AuthEyebrow>JOIN TRIMORA</AuthEyebrow>
          <AuthHeading>MAKE YOUR EXPERIENCE YOURS.</AuthHeading>
          <div className="mt-3">
            <AuthSub>Create your account and discover a more personal way to shop.</AuthSub>
          </div>
        </div>

        {error && <FormErrorMessage>{error}</FormErrorMessage>}
        {success && <FormSuccessMessage>Account created. Redirecting…</FormSuccessMessage>}

        <form onSubmit={submit} className="flex flex-col gap-4">
          <AuthInput
            label="FULL NAME"
            name="name"
            autoComplete="name"
            placeholder="Enter your full name"
            value={name}
            onChange={setName}
            error={errors.name}
          />
          <AuthInput
            label="EMAIL ADDRESS"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="Enter your email address"
            value={email}
            onChange={setEmail}
            error={errors.email}
          />
          <AuthInput
            label="MOBILE NUMBER"
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="03XX XXXXXXX"
            value={phone}
            onChange={setPhone}
            error={errors.phone}
          />
          <div className="flex flex-col gap-2">
            <PasswordInput
              label="PASSWORD"
              name="password"
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={setPassword}
              error={errors.password}
            />
            <PasswordStrengthIndicator password={password} />
          </div>
          <PasswordInput
            label="CONFIRM PASSWORD"
            name="confirm"
            autoComplete="new-password"
            placeholder="Confirm your password"
            value={confirm}
            onChange={setConfirm}
            error={errors.confirm}
          />

          <label className="flex items-start gap-3 text-[13px] text-[var(--color-muted)]">
            <input
              type="checkbox"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="mt-0.5 size-4 rounded border-[var(--color-line)] bg-[var(--color-surface)] accent-[var(--color-gold)]"
            />
            <span>
              I agree to the{' '}
              <Link to="/about" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
                Terms & Conditions
              </Link>{' '}
              and{' '}
              <Link to="/about" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          {errors.terms && <p className="text-[12px] text-[#E09A8C]">{errors.terms}</p>}

          <AuthSubmitButton loading={loading} disabled={!terms}>CREATE ACCOUNT</AuthSubmitButton>
        </form>

        <AuthDivider />

        <AuthFooterLinks>
          Already have an account?{' '}
          <Link to="/login" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
            Sign in
          </Link>
        </AuthFooterLinks>
      </AuthFormContainer>
    </AuthPageLayout>
  )
}