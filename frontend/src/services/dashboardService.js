import { claimsService, isClaimsApiEnabled } from './claimsService'
import { paymentOverviewSample, denialCategoriesSample, upcomingTasksSample } from '../data/dashboardMock'


const GROUPS = {
  paid: ['Paid', 'Approved'],
  partial: ['Partially Paid'],
  pending: ['Submitted', 'Pending', 'Under Review'],
  appealed: ['Appealed'],
  denied: ['Denied'],
}

const countIn = (claims, names) => claims.filter((c) => names.includes(c.status)).length

function buildTrend(claims) {
  const now = new Date()
  const buckets = []
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    buckets.push({ key, label: d.toLocaleString('en-GB', { month: 'short' }), submitted: 0, paid: 0 })
  }
  claims.forEach((c) => {
    const bucket = buckets.find((b) => b.key === String(c.submittedDate || '').slice(0, 7))
    if (!bucket) return
    bucket.submitted += 1
    if (GROUPS.paid.includes(c.status)) bucket.paid += 1
  })
  return buckets
}

export async function getDashboardData() {
  const claims = await claimsService.getClaims()

  const paid = countIn(claims, GROUPS.paid)
  const partial = countIn(claims, GROUPS.partial)
  const pending = countIn(claims, GROUPS.pending)
  const appealed = countIn(claims, GROUPS.appealed)
  const denied = countIn(claims, GROUPS.denied)

  
  const outstanding = claims.reduce((sum, c) => {
    if (GROUPS.paid.includes(c.status) || GROUPS.denied.includes(c.status)) return sum
    const paidSoFar = Number.isFinite(c.paidAmount) ? c.paidAmount : 0
    return sum + Math.max(0, c.claimedAmount - paidSoFar)
  }, 0)

  const statusDistribution = [
    { name: 'Paid', value: paid, color: 'var(--blue-strong)' },
    { name: 'Partially Paid', value: partial, color: 'var(--green)' },
    { name: 'Pending', value: pending, color: 'var(--amber)' },
    { name: 'Appealed', value: appealed, color: '#7aa2f7' },
    { name: 'Denied', value: denied, color: 'var(--red)' },
  ].filter((s) => s.value > 0)

  const recentClaims = [...claims]
    .sort((a, b) =>
      String(b.submittedDate).localeCompare(String(a.submittedDate)) ||
      String(b.id).localeCompare(String(a.id)))
    .slice(0, 6)

  return {
    live: isClaimsApiEnabled,
    totals: { total: claims.length, paid: paid + partial, pending, denied, outstanding },
    statusDistribution,
    trend: buildTrend(claims),
    recentClaims,
    // Sample data until the backend provides these
    paymentOverview: paymentOverviewSample,
    denialCategories: denialCategoriesSample,
    upcomingTasks: upcomingTasksSample,
  }
}