import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { AdminButton, adminInput, Badge, Card, Field, Notice, PageHeader, Table } from './ui'

export function AdminAdmins() {
  const [admins, setAdmins] = useState<any[]>([])
  const [roles, setRoles] = useState<any>({})
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'order_manager' })
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  async function load() {
    try {
      const data = await api<{ admins: any[]; roles: any }>('/api/admin/admins')
      setAdmins(data.admins || [])
      setRoles(data.roles || {})
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load administrators.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function create() {
    setError('')
    setMessage('')
    try {
      await api('/api/admin/admins', { method: 'POST', body: JSON.stringify(form) })
      setForm({ name: '', email: '', password: '', role: 'order_manager' })
      setMessage('Administrator created.')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the administrator.')
    }
  }

  async function update(admin: any, payload: any) {
    await api(`/api/admin/admins/${admin.id}`, { method: 'PATCH', body: JSON.stringify(payload) }).catch((err) => setError(err.message))
    await load()
  }

  return (
    <div>
      <PageHeader eyebrow="System" title="Administrators" subtitle="Role permissions are enforced on the server for every admin route. Passwords are hashed and never returned." />
      {message && <div className="mb-3"><Notice>{message}</Notice></div>}
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
        <Card title={`${admins.length} administrators`}>
          <Table columns={['Name', 'Email', 'Role', 'Status', 'Last login', '']}>
            {admins.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-2.5">{a.name}</td>
                <td className="px-4 py-2.5 text-[var(--color-ivory-4)]">{a.email}</td>
                <td className="px-4 py-2.5">
                  <select className="h-8 rounded-[2px] border border-[var(--color-line-strong)] bg-[var(--color-bg-1)] px-2 text-[11px]" value={a.role} onChange={(e) => update(a, { role: e.target.value })}>
                    {Object.entries(roles).map(([key, role]: any) => <option key={key} value={key}>{role.label}</option>)}
                  </select>
                </td>
                <td className="px-4 py-2.5"><Badge tone={a.active ? 'green' : 'red'}>{a.active ? 'active' : 'disabled'}</Badge></td>
                <td className="px-4 py-2.5 text-[10.5px] text-[var(--color-ivory-5)]">{a.last_login_at ? new Date(a.last_login_at).toLocaleString('en-PK') : 'never'}</td>
                <td className="px-4 py-2.5 text-right"><button onClick={() => update(a, { active: !a.active })} className="text-[11px] text-[var(--color-gold)]">{a.active ? 'Disable' : 'Enable'}</button></td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="Add an administrator">
          <div className="flex flex-col gap-3">
            <Field label="Name"><input className={adminInput} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Email"><input type="email" className={adminInput} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Temporary password" hint="At least 10 characters."><input type="password" className={adminInput} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
            <Field label="Role">
              <select className={adminInput} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                {Object.entries(roles).map(([key, role]: any) => <option key={key} value={key}>{role.label}</option>)}
              </select>
            </Field>
            <AdminButton size="sm" onClick={create} disabled={!form.name || !form.email || form.password.length < 10}>Create administrator</AdminButton>
            <p className="text-[10.5px] leading-relaxed text-[var(--color-ivory-5)]">Every sensitive action performed by an administrator is written to the activity log with the actor and target.</p>
          </div>
        </Card>
      </div>
    </div>
  )
}
