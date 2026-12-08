import { useState } from 'react'
import { Link } from 'react-router'

import {
  AuthBrandPanel,
  AuthEyebrow,
  AuthFooterLinks,
  AuthFormContainer,
  AuthHeading,
  AuthInput,
  AuthPageLayout,
  AuthSubmitButton,
  AuthSub,
  FormSuccessMessage,
} from '../components/Auth'

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function submit(ev: React.FormEvent) {
    ev.preventDefault()
    setError('')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Enter a valid email address.')
      return
    }
    setLoading(true)
    try {
      await new Promise((r) => setTimeout(r, 900))
      setSent(true)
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
          image="/images/lamp.jpg"
          eyebrow="Account recovery"
          title="SECURE ACCESS."
          body="We will send a secure link to your email if an account exists."
        />
      }
    >
      <AuthFormContainer>
        <div>
          <AuthEyebrow>ACCOUNT RECOVERY</AuthEyebrow>
          <AuthHeading>FORGOT YOUR PASSWORD?</AuthHeading>
          <div className="mt-3">
            <AuthSub>Enter your email and we will send a reset link if an account exists.</AuthSub>
          </div>
        </div>

        {sent && (
          <FormSuccessMessage>
            If an account exists for that email, a reset link has been sent. Check your inbox.
          </FormSuccessMessage>
        )}

        {!sent && (
          <form onSubmit={submit} className="flex flex-col gap-4">
            <AuthInput
              label="EMAIL ADDRESS"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Enter your email address"
              value={email}
              onChange={setEmail}
            />
            {error && <p className="text-[12px] text-[#E09A8C]">{error}</p>}
            <AuthSubmitButton loading={loading}>SEND RESET LINK</AuthSubmitButton>
          </form>
        )}

        <AuthFooterLinks>
          <Link to="/login" className="text-[var(--color-gold)] hover:text-[var(--color-champagne)]">
            ← Back to sign in
          </Link>
        </AuthFooterLinks>
      </AuthFormContainer>
    </AuthPageLayout>
  )
}