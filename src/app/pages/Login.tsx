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
  PasswordInput,
} from '../components/Auth'
import { API_BASE } from '../lib/api'

export function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  function validate() {
    const e: { email?: string; password?: string } = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Enter a valid email address.'
    if (password.length < 6) e.password = 'Password must be at least 6 characters.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    setError('')
    if (!validate()) return
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data: any = await res.json()
      if (!res.ok) throw new Error(data.error || 'Invalid email or password.')
      navigate('/account')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthPageLayout
      brand={
        <AuthBrandPanel
          image="/images/throw.jpg"
          eyebrow="Your account"
          title="CRAFTED FOR YOU."
          body="Premium lifestyle and home essentials, chosen with care."
        />
      }
    >
      <AuthFormContainer>
        <div>
          <AuthEyebrow>YOUR ACCOUNT</AuthEyebrow>
          <AuthHeading>WELCOME BACK.</AuthHeading>
          <div className="mt-3">
            <AuthSub>Your TRIMORA TRADERS experience continues here.</AuthSub>
          </div>
        </div>

        {error && <FormErrorMessage>{error}</FormErrorMessage>}

        <form onSubmit={submit} className="flex flex-col gap-4">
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
          <PasswordInput
            label="PASSWORD"
            name="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={setPassword}
            error={errors.password}
          />

          <div className="flex items-center justify-between text-[13px]">
            <label className="flex items-center gap-2 text-[var(--color-muted)]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="size-4 rounded border-[var(--color-line)] bg-[var(--color-surface)] accent-[var(--color-gold)]"
              />
              Remember me
            </label>
            <Link to="/forgot-password" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
              Forgot password?
            </Link>
          </div>

          <AuthSubmitButton loading={loading}>SIGN IN</AuthSubmitButton>
        </form>

        <AuthDivider />

        <AuthFooterLinks>
          New to TRIMORA TRADERS?{' '}
          <Link to="/signup" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
            Create an account
          </Link>
        </AuthFooterLinks>

        <AuthFooterLinks>
          <Link to="/" className="text-[var(--color-muted)] hover:text-[var(--color-ivory)]">
            ← Continue shopping as guest
          </Link>
        </AuthFooterLinks>
      </AuthFormContainer>
    </AuthPageLayout>
  )
}