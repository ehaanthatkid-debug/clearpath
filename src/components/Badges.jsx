import { STATUS_META } from '../lib/utils.js'

export function StatusDot({ status, className = '' }) {
  const meta = STATUS_META[status] || STATUS_META.Pending
  const ring = status === 'At Risk'
  return (
    <span className={`relative inline-flex h-2 w-2 ${className}`}>
      <span
        className="relative inline-flex h-2 w-2 rounded-full"
        style={{
          background: meta.color,
          boxShadow: ring ? `0 0 0 3px ${meta.color}22` : undefined,
        }}
      />
    </span>
  )
}

export function StatusBadge({ status, size = 'sm' }) {
  const meta = STATUS_META[status] || STATUS_META.Pending
  const pad = size === 'md' ? 'px-2.5 py-1 text-xs' : 'px-2 py-0.5 text-[11px]'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${pad}`}
      style={{
        color: meta.color,
        borderColor: meta.color + '40',
        background: meta.color + '14',
      }}
    >
      <StatusDot status={status} />
      {meta.label}
    </span>
  )
}

export function PriorityBadge({ priority }) {
  const map = {
    High: { color: '#f0533f', label: 'High' },
    Medium: { color: '#d8a531', label: 'Medium' },
    Low: { color: '#8b949e', label: 'Low' },
  }
  const meta = map[priority] || map.Medium
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
      <span className="inline-flex gap-0.5" aria-hidden>
        <Bar on color={meta.color} />
        <Bar on={priority !== 'Low'} color={meta.color} />
        <Bar on={priority === 'High'} color={meta.color} />
      </span>
      {meta.label}
    </span>
  )
}

function Bar({ on, color }) {
  return (
    <span
      className="block h-3 w-1 rounded-[1px]"
      style={{ background: on ? color : 'rgba(255,255,255,0.14)' }}
    />
  )
}
