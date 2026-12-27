import { useEffect, useState } from 'react'
import {
  Area, AreaChart, Bar, BarChart, Cell, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis,
} from 'recharts'
import {
  AlertTriangle, CalendarDays, CheckCircle2, CircleHelp, ClipboardList,
  Download, FileText, LoaderCircle, RefreshCw, Wallet,
} from 'lucide-react'
import { getReportsData, periodRowsToCsv } from '../services/reportsService'
import './dashboard.css'
import './reports.css'
import { friendlyError } from '../services/friendlyError'

const TABS = ['Claims Summary', 'Denial Analysis', 'Payment Summary', 'Operational Performance']
const money = (n) => `Rs. ${Number(n || 0).toLocaleString('en-LK', { maximumFractionDigits: 0 })}`
const moneyShort = (n) => (n >= 1_000_000 ? `Rs. ${(n / 1_000_000).toFixed(2)}M` : money(n))
const axisTick = { fontSize: 10, fill: 'var(--muted)' }
const thisYear = new Date().getFullYear()

function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((p) => <div key={p.dataKey}>{p.name}: {p.value}</div>)}
    </div>
  )
}

function RepKpi({ icon: Icon, tone, label, value, note }) {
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

const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const PRESETS = [
  { label: 'This month', get: () => { const n = new Date(); return { from: iso(new Date(n.getFullYear(), n.getMonth(), 1)), to: iso(new Date(n.getFullYear(), n.getMonth() + 1, 0)) } } },
  { label: 'Last 3 months', get: () => { const n = new Date(); return { from: iso(new Date(n.getFullYear(), n.getMonth() - 2, 1)), to: iso(new Date(n.getFullYear(), n.getMonth() + 1, 0)) } } },
  { label: 'Last 12 months', get: () => { const n = new Date(); return { from: iso(new Date(n.getFullYear(), n.getMonth() - 11, 1)), to: iso(new Date(n.getFullYear(), n.getMonth() + 1, 0)) } } },
  { label: 'This year', get: () => { const y = new Date().getFullYear(); return { from: `${y}-01-01`, to: `${y}-12-31` } } },
]

export default function Reports() {
  const [range, setRange] = useState({ from: `${thisYear}-01-01`, to: `${thisYear}-12-31` })
  const [tab, setTab] = useState(TABS[0])
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let active = true
    setData(null)
    setError('')
    getReportsData(range)
      .then((d) => { if (active) setData(d) })
      .catch((e) => { if (active) setError(friendlyError(e, 'report')) })
    return () => { active = false }
  }, [range, reload])

  const exportCsv = () => {
    if (!data) return
    const csv = periodRowsToCsv(data.periodRows, data.totals)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    link.download = `claims-report-${range.from}_to_${range.to}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const header = (
    <div className="page-heading">
      <div>
        <div className="overline">INSIGHTS &amp; ADMIN <span>•</span> REPORTS</div>
        <h1>Reports &amp; Analytics</h1>
        <p className="subheading">Claims volume, settlement status, denial distribution, and financial metrics.</p>
      </div>
            <div className="rep-controls">
        <select
          aria-label="Quick date range"
          className="rep-preset"
          defaultValue=""
          onChange={(e) => {
            const preset = PRESETS.find((p) => p.label === e.target.value)
            if (preset) setRange(preset.get())
            e.target.value = ''
          }}
        >
          <option value="" disabled>Quick range</option>
          {PRESETS.map((p) => <option key={p.label} value={p.label}>{p.label}</option>)}
        </select>
        <label className="date-filter">
          <CalendarDays size={15} />
          <input aria-label="Report start date" type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} />
          <span>to</span>
          <input aria-label="Report end date" type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} />
        </label>
        <button className="button button-outline" onClick={exportCsv} disabled={!data}><Download size={16} /> Export CSV</button>
        <button className="button button-outline" onClick={() => window.print()} disabled={!data}><FileText size={16} /> Export PDF</button>
        <button className="button button-primary" onClick={() => setReload((n) => n + 1)}><RefreshCw size={16} /> Generate Report</button>
      </div>
    </div>
  )

  if (error) {
    return (
      <>
        {header}
        <section className="page-state" role="alert">
          <CircleHelp size={22} />
          <h1>Report could not be generated</h1>
          <p>{error}</p>
          <div className="page-state-actions">
            <button className="button button-primary" onClick={() => setReload((n) => n + 1)}>Try again</button>
          </div>
        </section>
      </>
    )
  }

  if (!data) {
    return (
      <>
        {header}
        <section className="page-state page-state-loading" role="status">
          <LoaderCircle size={22} className="state-spinner" />
          <h1>Generating report</h1>
          <p>Retrieving claims data...</p>
        </section>
      </>
    )
  }

  const { kpis, trend, statusMix, periodRows, totals } = data
  const mixTotal = statusMix.reduce((s, d) => s + d.value, 0)
  const empty = kpis.total === 0

  const trendCard = (
    <section className="panel dash-panel">
      <div className="panel-heading"><div><h2>Claim Submission Trends</h2><p>Monthly submissions vs approvals</p></div></div>
      <div className="dash-body chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
            <Tooltip content={<ChartTip />} />
            <Area type="monotone" name="Approvals" dataKey="approved" stroke="var(--muted)" strokeDasharray="4 4" fill="none" strokeWidth={1.5} />
            <Area type="monotone" name="Submissions" dataKey="submitted" stroke="var(--blue-strong)" strokeWidth={2.5} fill="var(--blue-soft)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )

  const statusCard = (
    <section className="panel dash-panel">
      <div className="panel-heading"><div><h2>Claims by Status</h2><p>Portfolio distribution for the period</p></div></div>
      <div className="dash-body">
        <div className="donut-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusMix} dataKey="value" innerRadius={55} outerRadius={82} paddingAngle={2} stroke="none">
                {statusMix.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center"><div><strong>{mixTotal.toLocaleString()}</strong><small>Claims</small></div></div>
        </div>
        <div className="legend-grid">
          {statusMix.map((d) => (
            <div className="legend-item" key={d.name}>
              <span><i style={{ background: d.color }} />{d.name} ({Math.round((d.value / mixTotal) * 100)}%)</span>
              <strong>{d.value}</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  )

  const paymentCard = (
    <section className="panel dash-panel">
      <div className="panel-heading"><div><h2>Paid vs Outstanding by Month</h2><p>Estimated from claim amounts (Rs.)</p></div></div>
      <div className="dash-body chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={trend} barGap={6} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
            <Tooltip content={<ChartTip />} cursor={{ fill: 'transparent' }} />
            <Bar name="Paid" dataKey="paidAmount" fill="var(--blue-strong)" radius={[4, 4, 0, 0]} barSize={22} />
            <Bar name="Outstanding" dataKey="outstanding" fill="var(--subtle)" fillOpacity={0.5} radius={[4, 4, 0, 0]} barSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )

  const denialsByMonthCard = (
    <section className="panel dash-panel">
      <div className="panel-heading"><div><h2>Denied Claims by Month</h2><p>Count of denied claims per submission month</p></div></div>
      <div className="dash-body chart-box">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={trend} margin={{ top: 10, right: 8, left: 8, bottom: 0 }}>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={axisTick} />
            <Tooltip content={<ChartTip />} cursor={{ fill: 'transparent' }} />
            <Bar name="Denied" dataKey="denied" fill="var(--red)" radius={[4, 4, 0, 0]} barSize={22} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )

  return (
    <>
      {header}

      <section className="dash-kpi-grid rep-kpi-4" aria-label="Report summary">
        <RepKpi icon={ClipboardList} tone="blue" label="Total Claims" value={kpis.total.toLocaleString()} note="Submitted in period" />
        <RepKpi icon={CheckCircle2} tone="green" label="Paid Amount" value={moneyShort(kpis.paidAmount)} note="Estimated from claim amounts" />
        <RepKpi icon={Wallet} tone="blue" label="Outstanding Balance" value={moneyShort(kpis.outstanding)} note="Estimated, unpaid and not denied" />
        <RepKpi icon={AlertTriangle} tone="red" label="Denial Rate" value={`${kpis.denialRate.toFixed(1)}%`} note={`${kpis.denied} denied claims`} />
      </section>

      <div className="rep-tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`rep-tab ${tab === t ? 'rep-tab-active' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {empty && <p className="rep-note">No claims were submitted in this date range. Charts below are empty.</p>}

      {tab === 'Claims Summary' && <div className="rep-grid rep-grid-2">{trendCard}{statusCard}</div>}
      {tab === 'Denial Analysis' && <div className="rep-grid rep-grid-2">{denialsByMonthCard}{statusCard}</div>}
      {tab === 'Payment Summary' && <div className="rep-grid rep-grid-2">{paymentCard}</div>}
      {tab === 'Operational Performance' && <div className="rep-grid rep-grid-2">{trendCard}</div>}

      <section className="panel dash-panel">
        <div className="panel-heading">
          <div><h2>Detailed Period Performance</h2><p>Monthly claim volume and estimated financial figures</p></div>
        </div>
        <div className="table-scroll">
          <table className="mini-table period-table">
            <thead>
              <tr>
                <th>PERIOD</th>
                <th className="align-right">CLAIMS SUBMITTED</th>
                <th className="align-right">APPROVED</th>
                <th className="align-right">DENIED</th>
                <th className="align-right">PAID AMOUNT</th>
                <th className="align-right">OUTSTANDING</th>
              </tr>
            </thead>
            <tbody>
              {periodRows.map((r) => (
                <tr key={r.key}>
                  <td>{r.period}</td>
                  <td className="align-right">{r.submitted}</td>
                  <td className="align-right num-good">{r.approved}</td>
                  <td className="align-right num-bad">{r.denied}</td>
                  <td className="align-right money-cell">{moneyShort(r.paidAmount)}</td>
                  <td className="align-right">{moneyShort(r.outstanding)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>Total (period)</td>
                <td className="align-right">{totals.submitted}</td>
                <td className="align-right num-good">{totals.approved}</td>
                <td className="align-right num-bad">{totals.denied}</td>
                <td className="align-right">{moneyShort(totals.paidAmount)}</td>
                <td className="align-right">{moneyShort(totals.outstanding)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>

      <p className="page-footnote">REPORTS <span>•</span> {data.live ? 'LIVE CLAIMS API' : 'MOCK CLAIMS'}</p>
    </>
  )
}