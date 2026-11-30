// replce with real data 

export async function getDashboardSummary() {
  return {
    totalClaims: { value: 1248, change: 8.2, note: 'vs last month' },
    paidClaims: { value: 764, change: 5.1, note: '61.2% resolution rate' },
    pendingClaims: { value: 312, change: -2.4, note: 'Avg 4.8 days cycle' },
    deniedClaims: { value: 96, change: 1.3, note: '7.6% rejection rate' },
    outstandingPayments: { value: 4860000, change: -3.7, note: 'Rs. 4,860,000 total' },
  }
}