import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, ResponsiveContainer } from 'recharts'
import { getPaymentOverview } from '../../api/dashboardApi'

export default function PaymentOverviewChart() {
  const [data, setData] = useState(null)

  useEffect(() => {
    getPaymentOverview().then(setData)
  }, [])

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-surface-dark">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-lg font-bold">Payment Overview</h2>
          <p className="text-xs text-gray-500">Received vs Outstanding comparison by billing cycle</p>
        </div>
        <div className="flex gap-3 text-xs">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-brand" />Received</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-gray-300 dark:bg-gray-600" />Outstanding</span>
        </div>
      </div>

      <div className="mt-4 h-56">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data?.quarters || []} barGap={8}>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
            <Bar dataKey="received" fill="#d4ff3a" radius={[4, 4, 0, 0]} barSize={28} />
            <Bar dataKey="outstanding" fill="#9ca3af" fillOpacity={0.5} radius={[4, 4, 0, 0]} barSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {data && (
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>Total Collected YTD: <b className="text-gray-900 dark:text-white">Rs. {data.totalCollectedYtd.toLocaleString()}</b></span>
          <span>Target Achievement: <b className="rounded bg-brand-soft px-1.5 py-0.5 text-ink dark:bg-brand/10 dark:text-brand">{data.targetAchievement}%</b></span>
        </div>
      )}
    </div>
  )
}