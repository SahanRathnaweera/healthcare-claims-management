export default function KpiCard({ icon: Icon, label, value, change, note, tone = 'neutral', goodWhenUp = true }) {
  const isGood = change >= 0 === goodWhenUp
  const badge = isGood
    ? 'bg-lime-100 text-lime-800 dark:bg-brand/10 dark:text-brand'
    : 'bg-red-100 text-red-700 dark:bg-red-500/10 dark:text-red-400'

  const iconTone = {
    neutral: 'text-gray-700 dark:text-brand',
    danger: 'text-red-600 dark:text-red-400',
    warning: 'text-amber-600 dark:text-amber-400',
  }[tone]

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-surface-dark">
      <div className="flex items-start justify-between">
        <div className={`grid h-10 w-10 place-items-center rounded-lg border border-gray-200 dark:border-white/10 ${iconTone}`}>
          <Icon size={18} />
        </div>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${badge}`}>
          {change > 0 ? '+' : ''}{change}%
        </span>
      </div>
      <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-gray-500">{note}</p>
    </div>
  )
}