import { useEffect, useState } from 'react'
import { FolderOpen, CheckCircle2, Clock, AlertTriangle, Wallet, CreditCard, ClipboardPlus, Plus } from 'lucide-react'
import { getDashboardSummary } from '../api/dashboardApi'
import KpiCard from '../components/dashboard/KpiCard'
import PaymentOverviewChart from '../components/dashboard/PaymentOverviewChart'
import DenialCategories from '../components/dashboard/DenialCategories'

const rs = (n) => `Rs. ${(n / 1_000_000).toFixed(2)}M`

export default function Dashboard() {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    getDashboardSummary().then(setData).catch(() => setError('Failed to load dashboard data'))
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Good morning, Nimal</h1>
          <p className="text-sm text-gray-500">Here is what is happening with your claims today.</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium dark:border-white/10 dark:bg-surface-dark">
            <CreditCard size={16} /> Record Payment
          </button>
          <button className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-medium dark:border-white/10 dark:bg-surface-dark">
            <ClipboardPlus size={16} /> Create Task
          </button>
          <button className="flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ink">
            <Plus size={16} /> New Claim
          </button>
        </div>
      </div>

      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {!data && !error
          ? Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-gray-200 dark:bg-white/5" />
            ))
          : data && (
              <>
                <KpiCard icon={FolderOpen} label="Total Claims" value={data.totalClaims.value.toLocaleString()} change={data.totalClaims.change} note={data.totalClaims.note} />
                <KpiCard icon={CheckCircle2} label="Paid Claims" value={data.paidClaims.value.toLocaleString()} change={data.paidClaims.change} note={data.paidClaims.note} />
                <KpiCard icon={Clock} tone="warning" label="Pending Claims" value={data.pendingClaims.value.toLocaleString()} change={data.pendingClaims.change} note={data.pendingClaims.note} goodWhenUp={false} />
                <KpiCard icon={AlertTriangle} tone="danger" label="Denied Claims" value={data.deniedClaims.value.toLocaleString()} change={data.deniedClaims.change} note={data.deniedClaims.note} goodWhenUp={false} />
                <KpiCard icon={Wallet} label="Outstanding Payments" value={rs(data.outstandingPayments.value)} change={data.outstandingPayments.change} note={data.outstandingPayments.note} goodWhenUp={false} />
              </>
            )}
      </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <PaymentOverviewChart />
        <DenialCategories />
      </div>
    </div>
  )
}