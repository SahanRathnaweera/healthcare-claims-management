// Mock data for now. When Member 9's endpoints are ready,
// only this file changes (swap in axios calls).

export async function getDashboardSummary() {
  return {
    totalClaims: { value: 1248, change: 8.2, note: 'vs last month' },
    paidClaims: { value: 764, change: 5.1, note: '61.2% resolution rate' },
    pendingClaims: { value: 312, change: -2.4, note: 'Avg 4.8 days cycle' },
    deniedClaims: { value: 96, change: 1.3, note: '7.6% rejection rate' },
    outstandingPayments: { value: 4860000, change: -3.7, note: 'Rs. 4,860,000 total' },
  }
}

const trendData = {
  '12M': ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m, i) => ({
    label: m,
    submitted: [60, 85, 110, 120, 105, 80, 70, 150, 185, 200, 160, 190][i],
    resolved: [50, 70, 95, 105, 98, 75, 60, 130, 170, 180, 150, 175][i],
  })),
  '90D': ['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12'].map((w, i) => ({
    label: w,
    submitted: [40, 52, 48, 60, 66, 58, 72, 80, 76, 88, 92, 98][i],
    resolved: [35, 45, 44, 52, 60, 55, 64, 70, 70, 80, 84, 90][i],
  })),
  '30D': ['D1','D5','D10','D15','D20','D25','D30'].map((d, i) => ({
    label: d,
    submitted: [12, 18, 15, 22, 25, 21, 28][i],
    resolved: [10, 14, 14, 18, 22, 19, 24][i],
  })),
}

export async function getClaimsTrend(range = '12M') {
  return trendData[range]
}

export async function getStatusDistribution() {
  return [
    { name: 'Paid', value: 764, color: '#d4ff3a' },
    { name: 'Processing', value: 225, color: '#3b82f6' },
    { name: 'Pending', value: 163, color: '#f59e0b' },
    { name: 'Denied', value: 96, color: '#ef4444' },
  ]
}

export async function getPaymentOverview() {
  return {
    quarters: [
      { label: 'Q1-2025', received: 78, outstanding: 35 },
      { label: 'Q2-2025', received: 92, outstanding: 25 },
      { label: 'Q3-2025', received: 70, outstanding: 42 },
      { label: 'Q4-2025', received: 98, outstanding: 22 },
    ],
    totalCollectedYtd: 14100000,
    targetAchievement: 94.8,
  }
}

export async function getDenialCategories() {
  return [
    { name: 'Missing Documents', percent: 38, amount: 1420000, color: '#ef4444' },
    { name: 'Coverage Exclusion', percent: 26, amount: 980000, color: '#f59e0b' },
    { name: 'Coding Error', percent: 18, amount: 670000, color: '#3b82f6' },
    { name: 'Late Submission', percent: 11, amount: 410000, color: '#6b7280' },
    { name: 'Duplicate Claim', percent: 7, amount: 260000, color: '#9ca3af' },
  ]
}