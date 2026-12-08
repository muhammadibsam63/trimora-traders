import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { Container } from '../components/ui'
import { api } from '../lib/api'

export function VerifyEmail() {
  const [params] = useSearchParams()
  const [state, setState] = useState<'working' | 'done' | 'error'>('working')
  const [message, setMessage] = useState('Verifying your email…')

  useEffect(() => {
    const token = params.get('token')
    if (!token) {
      setState('error')
      setMessage('This link is missing its verification token.')
      return
    }
    api('/api/auth/verify-email', { method: 'POST', body: JSON.stringify({ token }) })
      .then(() => {
        setState('done')
        setMessage('Your email is verified.')
      })
      .catch((err) => {
        setState('error')
        setMessage(err instanceof Error ? err.message : 'Verification failed.')
      })
  }, [params])

  return (
    <Container className="py-24">
      <div className="mx-auto max-w-md text-center">
        <p className={`eyebrow ${state === 'error' ? 'text-red-300' : 'text-[var(--color-gold)]'}`}>
          {state === 'done' ? 'Email verified' : state === 'error' ? 'Verification problem' : 'Please wait'}
        </p>
        <h1 className="font-display mt-3 text-[38px]">TRIMORA TRADERS</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">{message}</p>
        <Link to="/account" className="mt-6 inline-block text-[13px] text-[var(--color-gold)]">Go to your account →</Link>
      </div>
    </Container>
  )
}
