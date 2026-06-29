import { Link } from 'react-router-dom'
import { PriorityBadge, StatusBadge } from './Badges.jsx'
import { dueLabel } from '../lib/utils.js'
import { IconUser } from './Icons.jsx'

const toneClass = {
  risk: 'text-risk',
  warn: 'text-progress',
  muted: 'text-zinc-500',
}

export default function DecisionRow({ decision }) {
  const due = dueLabel(decision)
  const done = decision.status === 'Done'
  return (
    <Link
      to={`/decision/${decision.id}`}
      className={`group flex items-center gap-4 px-4 py-3.5 transition hover:bg-ink-700/70 ${
        done ? 'opacity-60 hover:opacity-100' : ''
      }`}
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-zinc-600">{decision.id}</span>
          <h3 className={`truncate text-sm font-medium text-zinc-100 ${done ? 'line-through decoration-zinc-600' : ''}`}>
            {decision.title}
          </h3>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <IconUser size={13} className="text-zinc-600" />
            {decision.owner}
          </span>
          <span className={`inline-flex items-center gap-1 ${toneClass[due.tone] || 'text-zinc-500'}`}>
            {due.text}
          </span>
        </div>
      </div>

      <div className="hidden shrink-0 sm:block">
        <PriorityBadge priority={decision.priority} />
      </div>
      <div className="w-[112px] shrink-0 text-right">
        <StatusBadge status={decision.status} />
      </div>
    </Link>
  )
}
