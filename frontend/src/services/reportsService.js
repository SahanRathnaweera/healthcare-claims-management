import { claimsService, isClaimsApiEnabled } from './claimsService'

const PAID = ['Paid', 'Approved']
const PARTIAL = ['Partially Paid']
const DENIED = ['Denied']
const PENDING = ['Submitted', 'Pending', 'Under Review']

const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

function monthBuckets(from, to) {
  const start = new Date(`${from}T00:00:00`)
  const end = new Date(`${to}T00:00:00`)
  const cur = new Date(start.getFullYear(), start.getMonth(), 1)
  const list = []
  while (cur <= end && list.length < 24) {
    list.push({
      key: monthKey(cur),
      label: cur.toLocaleString('en-GB', { month: 'short' }),
      period: cur.toLocaleString('en-GB', { month: 'short', year: 'numeric' }),
      submitted: 0, approved: 0, denied: 0, paidAmount: 0, outstanding: 0,
    })
    cur.setMonth(cur.getMonth() + 1)
  }
  return list
}


const paidAmountOf = (c) => {
  if (PAID.includes(c.status)) return c.claimedAmount
  if (PARTIAL.includes(c.status)) return Number.isFinite(c.paidAmount) ? c.paidAmount : 0
  return 0
}
const outstandingOf = (c) =>
  PAID.includes(c.status) || DENIED.includes(c.status) ? 0 : Math.max(0, c.claimedAmount - paidAmountOf(c))

export async function getReportsData({ from, to }) {
  if (!from || !to || from > to) throw new Error('Choose a valid date range (start date must be before end date).')
  const a = new Date(`${from}T00:00:00`)
  const b = new Date(`${to}T00:00:00`)
  const spanMonths = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()) + 1
  if (spanMonths > 24) throw new Error('Please choose a date range of 24 months or less.')
  const all = await claimsService.getClaims()
  const claims = all.filter((c) => c.submittedDate >= from && c.submittedDate <= to)

  const months = monthBuckets(from, to)
  claims.forEach((c) => {
    const m = months.find((b) => b.key === String(c.submittedDate).slice(0, 7))
    if (!m) return
    m.submitted += 1
    if (PAID.includes(c.status) || PARTIAL.includes(c.status)) m.approved += 1
    if (DENIED.includes(c.status)) m.denied += 1
    m.paidAmount += paidAmountOf(c)
    m.outstanding += outstandingOf(c)
  })

  const count = (names) => claims.filter((c) => names.includes(c.status)).length
  const total = claims.length
  const denied = count(DENIED)

  const statusMix = [
    { name: 'Paid', value: count(PAID), color: 'var(--blue-strong)' },
    { name: 'Partially Paid', value: count(PARTIAL), color: 'var(--green)' },
    { name: 'Pending', value: count(PENDING), color: 'var(--amber)' },
    { name: 'Appealed', value: count(['Appealed']), color: '#7aa2f7' },
    { name: 'Denied', value: denied, color: 'var(--red)' },
  ].filter((s) => s.value > 0)

  const periodRows = [...months].reverse()
  const totals = periodRows.reduce(
    (t, r) => ({
      submitted: t.submitted + r.submitted, approved: t.approved + r.approved, denied: t.denied + r.denied,
      paidAmount: t.paidAmount + r.paidAmount, outstanding: t.outstanding + r.outstanding,
    }),
    { submitted: 0, approved: 0, denied: 0, paidAmount: 0, outstanding: 0 },
  )

  return {
    live: isClaimsApiEnabled,
    kpis: {
      total, denied,
      paidAmount: totals.paidAmount,
      outstanding: totals.outstanding,
      denialRate: total ? (denied / total) * 100 : 0,
    },
    trend: months,
    statusMix,
    periodRows,
    totals,
  }
}

export function periodRowsToCsv(rows, totals) {
  const header = ['Period', 'Claims Submitted', 'Approved', 'Denied', 'Paid Amount', 'Outstanding']
  const lines = rows.map((r) => [r.period, r.submitted, r.approved, r.denied, r.paidAmount, r.outstanding])
  lines.push(['Total', totals.submitted, totals.approved, totals.denied, totals.paidAmount, totals.outstanding])
  return [header, ...lines]
    .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
    .join('\r\n')
}