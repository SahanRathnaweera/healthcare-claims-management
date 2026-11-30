import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { getDenialCategories } from '../../api/dashboardApi'

export default function DenialCategories() {
  const [items, setItems] = useState([])

  useEffect(() => {
    getDenialCategories().then(setItems)
  }, [])

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-surface-dark">
      <h2 className="text-lg font-bold">Denial Categories</h2>
      <p className="text-xs text-gray-500">Top root causes for claim rejections</p>

      <div className="mt-5 space-y-4">
        {items.map((c, i) => (
          <div key={c.name}>
            <div className="flex items-center justify-between text-sm">
              <span>{i + 1}. {c.name}</span>
              <span><b>{c.percent}%</b> <span className="text-gray-500">(Rs. {c.amount.toLocaleString()})</span></span>
            </div>
            <div className="mt-1 h-2 rounded-full bg-gray-100 dark:bg-white/10">
              <div className="h-2 rounded-full" style={{ width: `${c.percent * 2}%`, background: c.color }} />
            </div>
          </div>
        ))}
      </div>

      <button className="mt-5 ml-auto flex items-center gap-1 text-sm font-semibold">
        Automate denial resubmissions <ArrowRight size={14} />
      </button>
    </div>
  )
}