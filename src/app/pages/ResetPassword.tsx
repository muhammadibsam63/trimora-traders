import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'

import { Button, Container, inputClass } from '../components/ui'
import { api } from '../lib/api'

export function ResetPassword() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      setState('error')
      setMessage('The two passwords do not match.')
      return
    }
    setState('sending')
    try {
      await api('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) })
      setState('done')
      setMessage('Your password has been changed. You can sign in now.')
    } catch (err) {
      setState('error')
      setMessage(err instanceof Error ? err.message : 'Could not reset the password.')
    }
  }

  return (
    <Container className="py-20">
      <div className="mx-auto max-w-md">
        <p className="eyebrow text-[var(--color-gold)]">Account recovery</p>
        <h1 className="font-display mt-3 text-[38px]">Choose a new password</h1>
        {!token ? (
          <p className="mt-4 text-[14px] text-muted">This link is missing its reset token. Request a new one from the sign-in page.</p>
        ) : state === 'done' ? (
          <div className="mt-4">
            <p className="text-[14px] text-muted">{message}</p>
            <Link to="/login" className="mt-4 inline-block text-[13px] text-[var(--color-gold)]">Sign in →</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
            <label><span className="mb-1.5 block text-[12px] text-muted">New password</span><input required minLength={8} type="password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
            <label><span className="mb-1.5 block text-[12px] text-muted">Confirm password</span><input required minLength={8} type="password" className={inputClass} value={confirm} onChange={(e) => setConfirm(e.target.value)} /></label>
            {state === 'error' && <p className="text-[13px] text-red-300">{message}</p>}
            <Button type="submit" loading={state === 'sending'}>Set new password</Button>
          </form>
        )}
      </div>
    </Container>
  )
}
