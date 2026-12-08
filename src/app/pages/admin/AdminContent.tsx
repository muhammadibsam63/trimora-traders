import { useEffect, useState } from 'react'

import { api } from '../../lib/api'
import { AdminButton, adminInput, adminTextarea, Badge, Card, Field, Notice, PageHeader } from './ui'

export function AdminContent() {
  const [data, setData] = useState<any>(null)
  const [homepage, setHomepage] = useState<any>(null)
  const [announcement, setAnnouncement] = useState('')
  const [footer, setFooter] = useState('')
  const [selected, setSelected] = useState<any>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function load() {
    try {
      const payload = await api<any>('/api/admin/cms')
      setData(payload)
      setHomepage(payload.homepage)
      setAnnouncement(payload.announcement || '')
      setFooter(JSON.stringify(payload.footer, null, 2))
      setSelected(payload.pages[0])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load content.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function saveSite() {
    setMessage('')
    setError('')
    let parsedFooter: any
    try {
      parsedFooter = JSON.parse(footer)
    } catch {
      setError('Footer JSON is not valid. Fix the syntax before saving.')
      return
    }
    try {
      await api('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify({ settings: { homepage, announcement, footer: parsedFooter } }),
      })
      setMessage('Storefront content saved. The public website reads this immediately.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save content.')
    }
  }

  async function savePage(status?: string) {
    if (!selected) return
    setMessage('')
    setError('')
    try {
      await api(`/api/admin/cms/pages/${selected.key}`, {
        method: 'PUT',
        body: JSON.stringify({ title: selected.title, body: selected.body, status: status || selected.status }),
      })
      setMessage(`${selected.title} saved${status === 'published' ? ' and published' : ''}.`)
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the page.')
    }
  }

  if (!data) return <p className="text-[13px] text-[var(--color-muted)]">{error || 'Loading content…'}</p>

  return (
    <div>
      <PageHeader
        eyebrow="Website"
        title="Content"
        subtitle="Homepage, announcement bar, footer and policy pages. Publishing writes to the database the storefront reads from — there is no separate admin copy."
        actions={<AdminButton onClick={saveSite}>Save storefront content</AdminButton>}
      />

      {message && <div className="mb-3"><Notice>{message}</Notice></div>}
      {error && <div className="mb-3"><Notice tone="red">{error}</Notice></div>}

      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Homepage hero" subtitle="Shown at the top of the storefront">
          <div className="flex flex-col gap-3">
            <Field label="Eyebrow"><input className={adminInput} value={homepage.eyebrow || ''} onChange={(e) => setHomepage({ ...homepage, eyebrow: e.target.value })} /></Field>
            <Field label="Headline"><input className={adminInput} value={homepage.headline || ''} onChange={(e) => setHomepage({ ...homepage, headline: e.target.value })} /></Field>
            <Field label="Supporting text"><textarea className={adminTextarea} value={homepage.subheadline || ''} onChange={(e) => setHomepage({ ...homepage, subheadline: e.target.value })} /></Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Button label"><input className={adminInput} value={homepage.ctaLabel || ''} onChange={(e) => setHomepage({ ...homepage, ctaLabel: e.target.value })} /></Field>
              <Field label="Button link"><input className={adminInput} value={homepage.ctaHref || ''} onChange={(e) => setHomepage({ ...homepage, ctaHref: e.target.value })} /></Field>
            </div>
            <Field label="Hero image URL"><input className={adminInput} value={homepage.heroImage || ''} onChange={(e) => setHomepage({ ...homepage, heroImage: e.target.value })} /></Field>
          </div>
        </Card>

        <Card title="Announcement & footer" subtitle="Announcement appears site-wide; footer is structured JSON">
          <div className="flex flex-col gap-3">
            <Field label="Announcement bar"><input className={adminInput} value={announcement} onChange={(e) => setAnnouncement(e.target.value)} /></Field>
            <Field label="Footer (JSON)" hint="Brand blurb, explore and care links, social links.">
              <textarea className={adminTextarea + ' h-64 font-mono text-[11px]'} value={footer} onChange={(e) => setFooter(e.target.value)} />
            </Field>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[240px_1fr]">
        <Card title="Pages">
          <div className="flex flex-col gap-1">
            {data.pages.map((page: any) => (
              <button
                key={page.key}
                onClick={() => setSelected(page)}
                className={`flex items-center justify-between gap-2 rounded-[3px] px-2.5 py-2 text-left text-[12px] ${selected?.key === page.key ? 'bg-[var(--color-bg-3)] text-[var(--color-ivory)]' : 'text-[var(--color-ivory-4)] hover:bg-[var(--color-bg-3)]'}`}
              >
                <span className="truncate">{page.title}</span>
                <Badge tone={page.status === 'published' ? 'green' : 'neutral'}>{page.status}</Badge>
              </button>
            ))}
          </div>
        </Card>

        <Card title={selected ? selected.title : 'Select a page'} subtitle={selected ? `Updated ${selected.updated_at ? new Date(selected.updated_at).toLocaleString('en-PK') : 'never'}` : undefined}>
          {selected && (
            <div className="flex flex-col gap-3">
              <Field label="Title"><input className={adminInput} value={selected.title} onChange={(e) => setSelected({ ...selected, title: e.target.value })} /></Field>
              <Field label="Body" hint="Plain text or Markdown. Published pages are served to the storefront.">
                <textarea className={adminTextarea + ' h-72'} value={selected.body} onChange={(e) => setSelected({ ...selected, body: e.target.value })} />
              </Field>
              <div className="flex flex-wrap gap-2">
                <AdminButton size="sm" variant="secondary" onClick={() => savePage()}>Save draft</AdminButton>
                <AdminButton size="sm" onClick={() => savePage('published')}>Save & publish</AdminButton>
                {selected.status === 'published' && <AdminButton size="sm" variant="danger" onClick={() => savePage('draft')}>Unpublish</AdminButton>}
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
