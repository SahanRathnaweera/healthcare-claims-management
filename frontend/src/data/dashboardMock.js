export const paymentOverviewSample = {
  quarters: [
    { label: 'Q1', received: 78, outstanding: 35 },
    { label: 'Q2', received: 92, outstanding: 25 },
    { label: 'Q3', received: 70, outstanding: 42 },
    { label: 'Q4', received: 98, outstanding: 22 },
  ],
  totalCollectedYtd: 14100000,
  targetAchievement: 94.8,
}

export const denialCategoriesSample = [
  { name: 'Missing Documents', percent: 38, amount: 1420000, color: 'var(--red)' },
  { name: 'Coverage Exclusion', percent: 26, amount: 980000, color: 'var(--amber)' },
  { name: 'Coding Error', percent: 18, amount: 670000, color: 'var(--blue)' },
  { name: 'Late Submission', percent: 11, amount: 410000, color: 'var(--muted)' },
  { name: 'Duplicate Claim', percent: 7, amount: 260000, color: 'var(--subtle)' },
]

export const upcomingTasksSample = {
  pendingCount: 4,
  tasks: [
    { title: 'Request clinical summary records', claimId: 'CLM-2026-0003', priority: 'High', due: 'Due Today' },
    { title: 'Resubmit revised diagnosis code', claimId: 'CLM-2026-0005', priority: 'Medium', due: 'Due Tomorrow' },
    { title: 'Verify policy active status', claimId: 'CLM-2026-0007', priority: 'Low', due: 'Due in 7 days' },
    { title: 'Call Ceylon Shield adjudicator', claimId: 'CLM-2026-0010', priority: 'High', due: 'Due in 5 days' },
  ],
}