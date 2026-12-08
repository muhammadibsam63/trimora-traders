import { AlertTriangle, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'

import { api } from '../../lib/api'
import { money } from '../../lib/money'
import { AdminButton, BarChart, Card, PageHeader, StatCard, Table, EmptyRow, statusTone, Badge } from './ui'

export function AdminDashboard() {
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')
  const [approving, setApproving] = useState(false)

  async function load() {
    try {
      setData(await api('/api/admin/dashboard'))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the dashboard.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function approvePrices() {
    if (!confirm('Confirm that every catalogue price is an approved PKR selling price?')) return
    setApproving(true)
    await api('/api/admin/products/approve-prices', { method: 'POST', body: JSON.stringify({}) }).catch(() => null)
    setApproving(false)
    load()
  }

  if (error) return <p className="text-[13px] text-[#E09A8C]">{error}</p>
  if (!data) return <p className="text-[13px] text-[var(--color-muted)]">Loading command centre…</p>

  const s = data.stats
  const growth = s.prevNewCustomers > 0 ? Math.round(((s.newCustomers - s.prevNewCustomers) / s.prevNewCustomers) * 100) : null

  return (
    <div>
      <PageHeader
        eyebrow="Command centre"
        title="Good day, administrator"
        subtitle="Every figure below is calculated from live database records in PKR. Pending and failed payments are never counted as revenue."
        actions={
          <>
            <Link to="/admin/orders" className="rounded-[3px] border border-[var(--color-line-strong)] px-3 py-2 text-[11.5px] text-[var(--color-ivory-3)] hover:border-[var(--color-gold)]">Orders in queue</Link>
            <Link to="/admin/products" className="rounded-[3px] bg-[var(--color-gold)] px-3 py-2 text-[11.5px] font-medium text-[var(--color-black)]">Add a product</Link>
          </>
        }
      />

      {data.awaitingPriceApproval > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-[4px] border border-[rgba(201, 161, 90,0.45)] bg-[rgba(201, 161, 90,0.06)] px-4 py-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--color-gold)]" />
            <p className="text-[12.5px] leading-relaxed text-[var(--color-gold)]">
              {data.awaitingPriceApproval} product{data.awaitingPriceApproval === 1 ? '' : 's'} have a seeded PKR price that no administrator has approved yet. Checkout refuses unapproved prices.
            </p>
          </div>
          <AdminButton size="sm" onClick={approvePrices} disabled={approving}>
            <CheckCircle2 className="size-3.5" /> {approving ? 'Approving…' : 'Approve catalogue prices'}
          </AdminButton>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Gross sales" value={money(s.grossSales)} note="Non-cancelled order value, including unpaid" tone="default" />
        <StatCard label="Paid revenue" value={money(s.paidRevenue)} note="Verified payments minus refunds" tone="good" />
        <StatCard label="Outstanding" value={money(s.outstanding)} note={`${s.pendingPayments} payments awaiting verification`} tone="warn" />
        <StatCard label="Refunds recorded" value={money(s.refunds)} note="From verified refund records" tone="default" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <StatCard label="Orders" value={s.orders} note={`${s.paidOrders} paid`} />
        <StatCard label="COD orders" value={s.codOrders} note="Separate from verified revenue" />
        <StatCard label="Customers" value={s.customers} note={growth === null ? `${s.newCustomers} new in 14 days` : `${growth >= 0 ? '+' : ''}${growth}% vs previous 14 days`} />
        <StatCard label="Products" value={s.products} note={`${s.publishedProducts} published`} />
        <StatCard label="Low / out of stock" value={`${s.lowStock} / ${s.outOfStock}`} note="At or below threshold" tone={s.outOfStock > 0 ? 'warn' : 'default'} />
        <StatCard label="Awaiting shipment" value={s.awaitingShipment} note={`${s.inTransit} in transit · ${s.delivered} delivered`} />
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card title="Sales, last 14 days" subtitle="Order value per day (PKR)" actions={<span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-ivory-5)]">Live data</span>}>
          <BarChart data={data.daily} valueKey="sales" labelKey="date" format={money} />
          <div className="mt-4 flex justify-between text-[10px] text-[var(--color-ivory-5)]">
            <span>{data.daily[0]?.date}</span>
            <span>{data.daily[data.daily.length - 1]?.date}</span>
          </div>
        </Card>

        <Card title="Payment mix" subtitle="Orders grouped by method">
          {data.paymentMethods.length === 0 && <p className="text-[12px] text-[var(--color-muted)]">No orders yet.</p>}
          <div className="flex flex-col gap-2.5">
            {data.paymentMethods.map((p: any) => {
              const share = s.orders > 0 ? Math.round((p.orders / s.orders) * 100) : 0
              return (
                <div key={p.method}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="capitalize text-[var(--color-ivory-2)]">{String(p.method).replace(/_/g, ' ')}</span>
                    <span className="tabular-nums text-[var(--color-ivory-4)]">{money(p.total)} · {p.orders}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-[var(--color-bg-3)]">
                    <div className="h-full rounded-full bg-[var(--color-gold)]" style={{ width: `${share}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <Card title="Recent orders" subtitle="Newest first" actions={<Link to="/admin/orders" className="text-[11px] text-[var(--color-gold)]">All orders <ArrowUpRight className="inline size-3" /></Link>}>
          <Table columns={['Order', 'Customer', 'Total', 'Status', 'Payment']}>
            {data.recentOrders.length === 0 && <EmptyRow colSpan={5}>No orders yet.</EmptyRow>}
            {data.recentOrders.map((o: any) => (
              <tr key={o.id} className="hover:bg-[var(--color-bg-3)]/40">
                <td className="px-4 py-2.5">
                  <Link to={`/admin/orders?q=${o.reference}`} className="text-[var(--color-gold)]">{o.reference}</Link>
                  <span className="block text-[10px] text-[var(--color-ivory-5)]">{new Date(o.created_at).toLocaleDateString('en-PK')}</span>
                </td>
                <td className="px-4 py-2.5">
                  <span className="block truncate text-[var(--color-ivory-2)]">{o.name}</span>
                  <span className="block truncate text-[10px] text-[var(--color-ivory-5)]">{o.city || o.email}</span>
                </td>
                <td className="px-4 py-2.5 tabular-nums">{money(o.total)}</td>
                <td className="px-4 py-2.5"><Badge tone={statusTone(o.status)}>{o.status}</Badge></td>
                <td className="px-4 py-2.5"><Badge tone={statusTone(o.payment_status)}>{o.payment_status}</Badge></td>
              </tr>
            ))}
          </Table>
        </Card>

        <Card title="Payments awaiting verification" subtitle="Non-COD orders not yet confirmed">
          {data.pendingPaymentRows.length === 0 ? (
            <p className="text-[12px] text-[var(--color-muted)]">Nothing outstanding.</p>
          ) : (
            <ul className="divide-y divide-[var(--color-line)]">
              {data.pendingPaymentRows.map((o: any) => (
                <li key={o.id}>
                  <Link to="/admin/payments" className="flex items-center justify-between gap-3 py-2.5 hover:text-[var(--color-gold)]">
                    <span className="min-w-0">
                      <span className="block text-[12px] text-[var(--color-ivory-2)]">{o.reference}</span>
                      <span className="block text-[10.5px] capitalize text-[var(--color-ivory-5)]">{String(o.payment_method).replace(/_/g, ' ')} · {o.payment_status}</span>
                    </span>
                    <span className="shrink-0 tabular-nums text-[12px]">{money(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-3">
        <Card title="Top products" subtitle="By units sold">
          <ul className="flex flex-col gap-2.5">
            {data.topProducts.length === 0 && <li className="text-[12px] text-[var(--color-muted)]">No sales yet.</li>}
            {data.topProducts.map((p: any) => (
              <li key={p.slug} className="flex items-center justify-between gap-3 text-[12px]">
                <span className="min-w-0 truncate text-[var(--color-ivory-2)]">{p.name}</span>
                <span className="shrink-0 text-[var(--color-ivory-5)]">{p.sold} sold · {money(p.revenue)}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Low stock" subtitle="Reorder soon">
          <ul className="flex flex-col gap-2.5">
            {data.lowStockRows.length === 0 && <li className="text-[12px] text-[var(--color-muted)]">Stock levels look healthy.</li>}
            {data.lowStockRows.map((p: any) => (
              <li key={p.id} className="flex items-center justify-between gap-3 text-[12px]">
                <Link to={`/admin/products?q=${encodeURIComponent(p.slug)}`} className="min-w-0 truncate text-[var(--color-ivory-2)] hover:text-[var(--color-gold)]">{p.name}</Link>
                <Badge tone={p.stock === 0 ? 'red' : 'amber'}>{p.stock} left</Badge>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Newest customers" subtitle={`${s.newCustomers} joined in the last 14 days`}>
          <ul className="flex flex-col gap-2.5">
            {data.recentCustomers.length === 0 && <li className="text-[12px] text-[var(--color-muted)]">No customers yet.</li>}
            {data.recentCustomers.map((c: any) => (
              <li key={c.id} className="min-w-0 text-[12px]">
                <span className="block truncate text-[var(--color-ivory-2)]">{c.name}</span>
                <span className="block truncate text-[10.5px] text-[var(--color-ivory-5)]">{c.email}</span>
              </li>
            ))}
          </ul>
          <Link to="/admin/customers" className="mt-3 inline-block text-[11px] text-[var(--color-gold)]">All customers →</Link>
        </Card>
      </div>

      {data.openReturns.length > 0 && (
        <div className="mt-5">
          <Card title="Open return requests" subtitle="Awaiting a decision" actions={<Link to="/admin/returns" className="text-[11px] text-[var(--color-gold)]">Manage</Link>}>
            <ul className="divide-y divide-[var(--color-line)]">
              {data.openReturns.map((r: any) => (
                <li key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-[12px]">
                  <span className="min-w-0">
                    <span className="block text-[var(--color-ivory-2)]">{r.order_reference}</span>
                    <span className="block truncate text-[10.5px] text-[var(--color-ivory-5)]">{r.reason}</span>
                  </span>
                  <Badge tone="amber">requested</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}
    </div>
  )
}
