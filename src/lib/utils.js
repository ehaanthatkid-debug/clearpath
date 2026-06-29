// ── Constants ────────────────────────────────────────────────────────────────
export const STATUSES = ['Pending', 'In Progress', 'Done', 'At Risk']
export const PRIORITIES = ['High', 'Medium', 'Low']

export const STATUS_META = {
  Pending: { color: '#8b949e', label: 'Pending', dot: 'bg-pending', text: 'text-pending' },
  'In Progress': { color: '#d8a531', label: 'In Progress', dot: 'bg-progress', text: 'text-progress' },
  Done: { color: '#3fb950', label: 'Done', dot: 'bg-ok', text: 'text-ok' },
  'At Risk': { color: '#f0533f', label: 'At Risk', dot: 'bg-risk', text: 'text-risk' },
}

export const PRIORITY_META = {
  High: { rank: 0, label: 'High' },
  Medium: { rank: 1, label: 'Medium' },
  Low: { rank: 2, label: 'Low' },
}

export const STALE_DAYS = 7
export const DAY_MS = 24 * 60 * 60 * 1000

// ── Time helpers ──────────────────────────────────────────────────────────────
export const now = () => Date.now()

export function daysBetween(a, b) {
  return Math.floor((b - a) / DAY_MS)
}

export function startOfToday() {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

// Days remaining until a due date (negative = overdue). Compares date-only.
export function daysUntilDue(dueISO) {
  if (!dueISO) return null
  const due = new Date(dueISO + 'T00:00:00')
  return Math.round((due.getTime() - startOfToday()) / DAY_MS)
}

export function isOverdue(decision) {
  if (!decision.dueDate || decision.status === 'Done') return false
  const d = daysUntilDue(decision.dueDate)
  return d !== null && d < 0
}

// ── Risk detection ──────────────────────────────────────────────────────────
// A decision needs attention when it is At Risk, or it is overdue, or it has
// been Pending / In Progress with no status update for more than STALE_DAYS.
export function staleDays(decision) {
  return daysBetween(decision.lastStatusChangeAt ?? decision.createdAt, now())
}

export function isStale(decision) {
  return (
    (decision.status === 'Pending' || decision.status === 'In Progress') &&
    staleDays(decision) >= STALE_DAYS
  )
}

export function needsAttention(decision) {
  return decision.status === 'At Risk' || isOverdue(decision) || isStale(decision)
}

export function attentionReason(decision) {
  const reasons = []
  if (isOverdue(decision)) {
    const d = Math.abs(daysUntilDue(decision.dueDate))
    reasons.push(`Overdue by ${d} ${d === 1 ? 'day' : 'days'}`)
  }
  if (decision.status === 'At Risk') reasons.push('Flagged at risk')
  if (isStale(decision) && decision.status !== 'At Risk') {
    reasons.push(`No update in ${staleDays(decision)} days`)
  }
  return reasons.join(' · ')
}

// ── Formatting ────────────────────────────────────────────────────────────────
export function formatDate(value, opts = {}) {
  if (!value) return '—'
  const d = typeof value === 'number' ? new Date(value) : new Date(value.length <= 10 ? value + 'T00:00:00' : value)
  if (Number.isNaN(d.getTime())) return '—'
  const { year, ...rest } = opts
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: year === false ? undefined : 'numeric',
    ...rest,
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  return d.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function relativeTime(value) {
  if (!value) return '—'
  const ts = typeof value === 'number' ? value : new Date(value).getTime()
  const diff = now() - ts
  const mins = Math.round(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.round(hrs / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(ts)
}

export function dueLabel(decision) {
  if (!decision.dueDate) return { text: 'No due date', tone: 'muted' }
  const d = daysUntilDue(decision.dueDate)
  if (decision.status === 'Done') return { text: formatDate(decision.dueDate, { year: false }), tone: 'muted' }
  if (d < 0) return { text: `${Math.abs(d)}d overdue`, tone: 'risk' }
  if (d === 0) return { text: 'Due today', tone: 'warn' }
  if (d === 1) return { text: 'Due tomorrow', tone: 'warn' }
  if (d <= 3) return { text: `Due in ${d} days`, tone: 'warn' }
  return { text: formatDate(decision.dueDate, { year: false }), tone: 'muted' }
}

// ── Sorting ───────────────────────────────────────────────────────────────────
// Open decisions first, ordered by priority then soonest due date; Done last.
export function sortDecisions(list) {
  return [...list].sort((a, b) => {
    const aDone = a.status === 'Done'
    const bDone = b.status === 'Done'
    if (aDone !== bDone) return aDone ? 1 : -1

    const aRank = PRIORITY_META[a.priority]?.rank ?? 1
    const bRank = PRIORITY_META[b.priority]?.rank ?? 1
    if (aRank !== bRank) return aRank - bRank

    const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Infinity
    const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Infinity
    if (aDue !== bDue) return aDue - bDue

    return b.createdAt - a.createdAt
  })
}
