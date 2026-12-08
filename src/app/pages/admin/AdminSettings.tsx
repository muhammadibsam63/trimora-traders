import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { AdminButton, adminInput, Badge, Card, Field, Notice, PageHeader } from './ui'

export function AdminSettings() {
  const [data, setData] = useState<any>(null)
  const [form, setForm] = useState<any>(null)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [password, setPassword] = useState({ current: '', next: '' })
  const [passwordMessage, setPasswordMessage] = useState('')

  async function load() {
    try {
      const payload = await api<any>('/api/admin/settings')
      setData(payload)
      setForm({
        store_name: payload.settings.store_name,
        announcement: payload.settings.announcement,
        support_email: payload.settings.support_email,
        support_phone: payload.settings.support_phone,
        shipping: { ...payload.settings.shipping },
        cod: { ...payload.settings.cod },
        bank: { ...payload.settings.bank },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load settings.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function save() {
    setMessage('')
    setError('')
    try {
      await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify({ settings: form }) })
      setMessage('Settings saved. Shipping and payment availability update at checkout immediately.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save settings.')
    }
  }

  async function changePassword() {
    setPasswordMessage('')
    try {
      await api('/api/admin/password', { method: 'POST', body: JSON.stringify(password) })
      setPassword({ current: '', next: '' })
      setPasswordMessage('Password changed.')
    } catch (err) {
      setPasswordMessage(err instanceof Error ? err.message : 'Could not change the password.')
    }
  }

  if (!form) return <p className="text-[13px] text-[var(--color-muted)]">{error || 'Loading settings…'}</p>

  const shipping = form.shipping
  const bank = form.bank
  const cod = form.cod

  return (
    <div>
      <PageHeader
        eyebrow="System"
        title="Settings"
        subtitle="Store identity, PKR shipping rules, payment configuration and administrator security."
        actions={<AdminButton onClick={save}>Save changes</AdminButton>}
      />

      {message && <div className="mb-3"><Notice>{message}</Notice></div>}
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Store information">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Store name"><input className={adminInput} value={form.store_name} onChange={(e) => setForm({ ...form, store_name: e.target.value })} /></Field>
            <Field label="Support email"><input className={adminInput} value={form.support_email} onChange={(e) => setForm({ ...form, support_email: e.target.value })} /></Field>
            <Field label="Support phone"><input className={adminInput} value={form.support_phone} onChange={(e) => setForm({ ...form, support_phone: e.target.value })} /></Field>
            <Field label="Currency"><input className={adminInput} value="PKR (Pakistani Rupee)" readOnly /></Field>
            <Field label="Announcement bar" className="sm:col-span-2"><input className={adminInput} value={form.announcement} onChange={(e) => setForm({ ...form, announcement: e.target.value })} /></Field>
          </div>
        </Card>

        <Card title="Shipping & tax" subtitle="All amounts in PKR">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Flat delivery"><input type="number" className={adminInput} value={shipping.flat} onChange={(e) => setForm({ ...form, shipping: { ...shipping, flat: Number(e.target.value) } })} /></Field>
            <Field label="Free delivery over"><input type="number" className={adminInput} value={shipping.freeThreshold} onChange={(e) => setForm({ ...form, shipping: { ...shipping, freeThreshold: Number(e.target.value) } })} /></Field>
            <Field label="Express delivery"><input type="number" className={adminInput} value={shipping.expressFee} onChange={(e) => setForm({ ...form, shipping: { ...shipping, expressFee: Number(e.target.value) } })} /></Field>
            <Field label="COD handling fee"><input type="number" className={adminInput} value={shipping.codFee} onChange={(e) => setForm({ ...form, shipping: { ...shipping, codFee: Number(e.target.value) } })} /></Field>
            <Field label="Tax percent"><input type="number" className={adminInput} value={shipping.taxPercent} onChange={(e) => setForm({ ...form, shipping: { ...shipping, taxPercent: Number(e.target.value) } })} /></Field>
            <Field label="Remote-area surcharge"><input type="number" className={adminInput} value={shipping.remoteSurcharge} onChange={(e) => setForm({ ...form, shipping: { ...shipping, remoteSurcharge: Number(e.target.value) } })} /></Field>
          </div>
          <p className="mt-2 text-[10.5px] text-[var(--color-ivory-5)]">Checkout recalculates every order with these values on the server.</p>
        </Card>

        <Card title="Cash on delivery">
          <div className="flex flex-col gap-3">
            <label className="flex items-center gap-2 text-[12px]"><input type="checkbox" checked={cod.enabled !== false} onChange={(e) => setForm({ ...form, cod: { ...cod, enabled: e.target.checked } })} /> COD enabled</label>
            <Field label="Maximum COD order (PKR)"><input type="number" className={adminInput} value={cod.maxOrder} onChange={(e) => setForm({ ...form, cod: { ...cod, maxOrder: Number(e.target.value) } })} /></Field>
            <Field label="Blocked cities" hint="Comma separated; checkout refuses COD for these cities.">
              <input className={adminInput} value={Array.isArray(cod.blockedCities) ? cod.blockedCities.join(', ') : ''} onChange={(e) => setForm({ ...form, cod: { ...cod, blockedCities: e.target.value.split(',').map((s: string) => s.trim()).filter(Boolean) } })} />
            </Field>
          </div>
        </Card>

        <Card title="Bank transfer account">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Bank name"><input className={adminInput} value={bank.bank_name} onChange={(e) => setForm({ ...form, bank: { ...bank, bank_name: e.target.value } })} /></Field>
            <Field label="Account title"><input className={adminInput} value={bank.account_title} onChange={(e) => setForm({ ...form, bank: { ...bank, account_title: e.target.value } })} /></Field>
            <Field label="Account number"><input className={adminInput} value={bank.account_number} onChange={(e) => setForm({ ...form, bank: { ...bank, account_number: e.target.value } })} /></Field>
            <Field label="IBAN"><input className={adminInput} value={bank.iban} onChange={(e) => setForm({ ...form, bank: { ...bank, iban: e.target.value } })} /></Field>
            <Field label="Instructions" className="sm:col-span-2"><input className={adminInput} value={bank.instructions} onChange={(e) => setForm({ ...form, bank: { ...bank, instructions: e.target.value } })} /></Field>
            <label className="flex items-center gap-2 text-[12px] sm:col-span-2"><input type="checkbox" checked={bank.enabled !== false} onChange={(e) => setForm({ ...form, bank: { ...bank, enabled: e.target.checked } })} /> Bank transfer enabled</label>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Payment provider readiness" subtitle="Disabled methods are hidden from checkout">
          <div className="flex flex-col gap-2">
            {data.paymentProviders.map((p: any) => (
              <div key={p.id} className="rounded-[3px] border border-[var(--color-line)] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[12px] text-[var(--color-ivory-2)]">{p.label}</p>
                  <Badge tone={p.enabled ? 'green' : 'red'}>{p.enabled ? p.mode : 'not configured'}</Badge>
                </div>
                {!p.enabled && <p className="mt-1 text-[10.5px] text-[var(--color-gold)]/80">{p.requirements.join(' · ')}</p>}
              </div>
            ))}
          </div>
        </Card>

        <Card title="Administrator security">
          <div className="flex flex-col gap-3">
            <Field label="Current password"><input type="password" className={adminInput} value={password.current} onChange={(e) => setPassword({ ...password, current: e.target.value })} /></Field>
            <Field label="New password" hint="Minimum 10 characters."><input type="password" className={adminInput} value={password.next} onChange={(e) => setPassword({ ...password, next: e.target.value })} /></Field>
            <AdminButton size="sm" onClick={changePassword} disabled={!password.current || password.next.length < 10}>Change password</AdminButton>
            {passwordMessage && <p className="text-[11.5px] text-[var(--color-gold)]">{passwordMessage}</p>}
            <p className="text-[10.5px] leading-relaxed text-[var(--color-ivory-5)]">
              Sessions are HTTP-only and expire. Templates, order confirmations and password resets use the configured transactional email provider; until it is configured the store clearly reports that email could not be sent.
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-4 flex justify-end">
        <AdminButton onClick={save}>Save all settings</AdminButton>
      </div>
    </div>
  )
}
