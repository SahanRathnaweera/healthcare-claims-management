import { useEffect, useState } from 'react'
import {
  Area, AreaChart, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis,
} from 'recharts'
import {
  AlertTriangle, CheckCircle2, ChevronRight, ClipboardList, Clock3,
  LoaderCircle, ListChecks, Plus, Wallet, WalletCards, CircleHelp,
} from 'lucide-react'
import { getDashboardData } from '../services/dashboardService'
import './dashboard.css'
import { friendlyError } from '../services/friendlyError'
import { getCurrentUser } from '../services/userService'

const money = (n) => `Rs. ${Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 0 })}`
const moneyShort = (n) => (n >= 1_000_000 ? `Rs. ${(n / 1_000_000).toFixed(2)}M` : money(n))
const statusClass = (s) => `badge badge-${String(s).toLowerCase().replace(/\s+/g, '-')}`
const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const axisTick = { fontSize: 10, fill: 'var(--muted)' }

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((p) => <div key={p.dataKey}>{p.name}: {p.value}</div>)}
    </div>
  )
}

function DashKpi({ icon: Icon, tone, label, value, note }) {
  return (
    <article className="kpi-card">
      <div className="kpi-top">
        <div className={`kpi-icon kpi-${tone}`}><Icon size={17} /></div>
        <div className="kpi-label">{label}</div>
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-meta"><span>{note}</span></div>
      <div className={`kpi-accent accent-${tone}`} />
    </article>
  )
}

export default function Dashboard({ onNavigate }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [range, setRange] = useState(12)
  const [userName, setUserName] = useState('')

  useEffect(() => {
    let active = true
    setData(null)
    setError('')
    getDashboardData()
      .then((d) => { if (active) setData(d) })
      .catch((e) => { if (active) setError(friendlyError(e, 'dashboard')) })
    return () => { active = false }
  }, [reload])

    useEffect(() => {
    let active = true
    getCurrentUser()
      .then((u) => { if (active && u?.fullName) setUserName(u.fullName.trim().split(/\s+/)[0]) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  if (error) {
    return (
      <section className="page-state" role="alert">
        <CircleHelp size={22} />
        <h1>Dashboard could not be loaded</h1>
        <p>{error}</p>
        <div className="page-state-actions">
          <button className="button button-primary" onClick={() => setReload((n) => n + 1)}>Try again</button>
        </div>
      </section>
    )
  }

  if (!data) {
    return (
      <section className="page-state page-state-loading" role="status">
        <LoaderCircle size={22} className="state-spinner" />
        <h1>Loading dashboard</h1>
        <p>Retrieving claims data...</p>
      </section>
    )
  }

  const { totals, statusDistribution, trend, recentClaims } = data
  const donutTotal = statusDistribution.reduce((s, d) => s + d.value, 0)

  return (
    <>
      <div className="page-heading">
        <div>
          <div className="overline">REVENUE CYCLE MANAGEMENT <span>•</span> OVERVIEW</div>
                    <h1>{greeting()}{userName ? `, ${userName}` : ''}</h1>
          <p className="subheading">Here is what is happening with your claims today.</p>
        </div>
        <div className="page-heading-actions">
          <button className="button button-outline" onClick={() => onNavigate('Payment Tracking')}><WalletCards size={16} /> Record Payment</button>
          <button className="button button-outline" onClick={() => onNavigate('Follow-up Tasks')}><ListChecks size={16} /> Create Task</button>
          <button className="button button-primary" onClick={() => onNavigate('Claims Management')}><Plus size={16} /> New Claim</button>
        </div>
      </div>

      <section className="dash-kpi-grid" aria-label="Claims summary">
        <DashKpi icon={ClipboardList} tone="blue" label="Total Claims" value={totals.total.toLocaleString()} note="All submitted claims" />
        <DashKpi icon={CheckCircle2} tone="green" label="Paid Claims" value={totals.paid.toLocaleString()} note="Paid + partially paid" />
        <DashKpi icon={Clock3} tone="amber" label="Pending Claims" value={totals.pending.toLocaleString()} note="Submitted + pending" />
        <DashKpi icon={AlertTriangle} tone="red" label="Denied Claims" value={totals.denied.toLocaleString()} note={totals.total ? `${((totals.denied / totals.total) * 100).toFixed(1)}% of all claims` : '—'} />
        <DashKpi icon={Wallet} tone="blue" label="Outstanding Payments" value={moneyShort(totals.outstanding)} note="Estimated from unpaid claims" />
      </section>

      <div className="dash-row dash-row-2-1">
        <section className="panel dash-panel">
          <div className="panel-heading">
            <div><h2>Claims Trend</h2><p>Claims submitted vs paid, by submission month</p></div>
            <div className="range-toggle">
              {[3, 6, 12].map((m) => (
                <button key={m} className={range === m ? 'range-active' : ''} onClick={() => setRange(m)}>{m}M</button>
              ))}
            </div>
          </div>
          <div className="dash-body chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend.slice(-range)} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
                <defs>
                  <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--blue-strong)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--blue-strong)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
                <Tooltip content={<ChartTip />} />
                <Area type="monotone" name="Paid" dataKey="paid" stroke="var(--muted)" strokeDasharray="4 4" strokeWidth={1.5} fill="none" />
                <Area type="monotone" name="Submitted" dataKey="submitted" stroke="var(--blue-strong)" strokeWidth={2.5} fill="url(#trendFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel dash-panel">
          <div className="panel-heading"><div><h2>Claim Status Distribution</h2><p>Overall portfolio categorization</p></div></div>
          <div className="dash-body">
            <div className="donut-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusDistribution} dataKey="value" innerRadius={58} outerRadius={85} paddingAngle={2} stroke="none">
                    {statusDistribution.map((d) => <Cell key={d.name} fill={d.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="donut-center"><div><strong>{donutTotal.toLocaleString()}</strong><small>Total</small></div></div>
            </div>
            <div className="legend-grid">
              {statusDistribution.map((d) => (
                <div className="legend-item" key={d.name}>
                  <span><i style={{ background: d.color }} />{d.name} ({Math.round((d.value / donutTotal) * 100)}%)</span>
                  <strong>{d.value}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <div className="dash-row">
        <section className="panel dash-panel">
          <div className="panel-heading">
            <div><h2>Recent Claims</h2><p>Latest claims submitted</p></div>
            <button className="dash-link" onClick={() => onNavigate('Claims Management')}>View all ({totals.total.toLocaleString()}) <ChevronRight size={13} /></button>
          </div>
          <div className="table-scroll">
            <table className="mini-table">
              <thead><tr><th>CLAIM ID</th><th>CUSTOMER</th><th>INSURER</th><th>AMOUNT</th><th>STATUS</th></tr></thead>
              <tbody>
                {recentClaims.length === 0 ? (
                  <tr><td colSpan="5" className="empty-row">No claims yet.</td></tr>
                ) : recentClaims.map((c) => (
                  <tr key={c.id} className="row-click" onClick={() => onNavigate('Claims Management')}>
                    <td><span className="claim-reference">{c.id}</span></td>
                    <td>{c.customer || (c.memberId ? `Patient ref ${c.memberId}` : '—')}</td>
                    <td>{c.insurer || '—'}</td>
                    <td className="money-cell">{money(c.claimedAmount)}</td>
                    <td><span className={statusClass(c.status)}><i />{c.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <p className="page-footnote">DASHBOARD <span>•</span> {data.live ? 'LIVE CLAIMS API' : 'MOCK CLAIMS'}</p>
    </>
  )
}