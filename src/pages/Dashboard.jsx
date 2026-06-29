import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useDecisions } from '../store.jsx'
import { useUI } from '../App.jsx'
import DecisionRow from '../components/DecisionRow.jsx'
import { StatusDot } from '../components/Badges.jsx'
import Avatar from '../components/Avatar.jsx'
import {
  IconAlert,
  IconCheck,
  IconClock,
  IconList,
  IconPlus,
  IconReport,
  IconSearch,
  IconUsers,
} from '../components/Icons.jsx'
import {
  attentionReason,
  needsAttention,
  sortDecisions,
  STATUS_META,
} from '../lib/utils.js'

const FILTERS = ['All', 'Pending', 'In Progress', 'At Risk', 'Done']

export default function Dashboard() {
  const { decisions, stats } = useDecisions()
  const { openNew } = useUI()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('All')
  const [view, setView] = useState('list') // 'list' | 'owner'
  const searchRef = useRef(null)

  const attention = useMemo(
    () => sortDecisions(decisions.filter(needsAttention)),
    [decisions],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = decisions
    if (filter !== 'All') list = list.filter((d) => d.status === filter)
    if (q) {
      list = list.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          d.owner.toLowerCase().includes(q) ||
          d.context.toLowerCase().includes(q) ||
          d.status.toLowerCase().includes(q) ||
          d.id.toLowerCase().includes(q),
      )
    }
    return sortDecisions(list)
  }, [decisions, query, filter])

  // Group the filtered decisions by owner, with per-owner rollups. Owners with
  // the most items needing attention float to the top — that's where a PM looks.
  const ownerGroups = useMemo(() => {
    const map = new Map()
    for (const d of filtered) {
      if (!map.has(d.owner)) map.set(d.owner, [])
      map.get(d.owner).push(d)
    }
    const groups = [...map.entries()].map(([owner, items]) => {
      const done = items.filter((d) => d.status === 'Done').length
      const attention = items.filter(needsAttention).length
      const open = items.filter((d) => d.status !== 'Done').length
      return {
        owner,
        items: sortDecisions(items),
        total: items.length,
        done,
        open,
        attention,
        pct: items.length ? Math.round((done / items.length) * 100) : 0,
      }
    })
    groups.sort(
      (a, b) =>
        b.attention - a.attention ||
        b.open - a.open ||
        a.owner.localeCompare(b.owner),
    )
    return groups
  }, [filtered])

  return (
    <div className="space-y-7">
      <Header onNew={openNew} count={stats.total} />

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total decisions" value={stats.total} hint="being tracked" />
        <StatCard
          label="Complete"
          value={`${stats.pctComplete}%`}
          hint={`${stats.done} of ${stats.total} done`}
          accent="ok"
          progress={stats.pctComplete}
        />
        <StatCard
          label="At risk"
          value={stats.atRisk}
          hint={stats.atRisk ? 'needs a decision' : 'none flagged'}
          accent={stats.atRisk ? 'risk' : 'muted'}
          icon={IconAlert}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          hint={stats.overdue ? 'past due date' : 'nothing late'}
          accent={stats.overdue ? 'risk' : 'muted'}
          icon={IconClock}
        />
      </div>

      {/* Needs attention */}
      {attention.length > 0 && (
        <section className="overflow-hidden rounded-xl border border-risk/25 bg-risk/[0.04]">
          <div className="flex items-center gap-2.5 border-b border-risk/15 px-4 py-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-risk/15 text-risk">
              <IconAlert size={15} />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white">Needs attention</h2>
              <p className="text-xs text-zinc-500">
                {attention.length} {attention.length === 1 ? 'decision is' : 'decisions are'} at risk, overdue, or stalled
              </p>
            </div>
          </div>
          <ul className="divide-y divide-line">
            {attention.map((d) => (
              <li key={d.id}>
                <Link
                  to={`/decision/${d.id}`}
                  className="flex items-center gap-3 px-4 py-3 transition hover:bg-risk/[0.06]"
                >
                  <StatusDot status={d.status} className="shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-100">{d.title}</p>
                    <p className="truncate text-xs text-zinc-500">
                      {d.owner} · <span className="text-risk">{attentionReason(d)}</span>
                    </p>
                  </div>
                  <span className="hidden shrink-0 font-mono text-[11px] text-zinc-600 sm:block">{d.id}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <IconSearch
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by owner, keyword, status…"
            className="field pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => {
            const active = filter === f
            const meta = STATUS_META[f]
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-line-strong bg-ink-600 text-white'
                    : 'border-line text-zinc-400 hover:bg-ink-700 hover:text-zinc-200'
                }`}
              >
                {meta && <span className="h-1.5 w-1.5 rounded-full" style={{ background: meta.color }} />}
                {f}
              </button>
            )
          })}
        </div>
      </div>

      {/* Decisions list */}
      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              {filter === 'All' ? 'All decisions' : filter}
            </h2>
            <span className="text-xs text-zinc-600">{filtered.length} shown</span>
          </div>
          <ViewToggle view={view} onChange={setView} />
        </div>

        {filtered.length === 0 ? (
          <EmptyState query={query} filter={filter} onNew={openNew} hasAny={decisions.length > 0} />
        ) : view === 'list' ? (
          <ul className="divide-y divide-line">
            {filtered.map((d) => (
              <li key={d.id}>
                <DecisionRow decision={d} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="divide-y divide-line">
            {ownerGroups.map((g) => (
              <OwnerGroup key={g.owner} group={g} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function ViewToggle({ view, onChange }) {
  const opts = [
    { key: 'list', label: 'List', icon: IconList },
    { key: 'owner', label: 'By owner', icon: IconUsers },
  ]
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-line p-0.5">
      {opts.map((o) => {
        const active = view === o.key
        return (
          <button
            key={o.key}
            onClick={() => onChange(o.key)}
            className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition ${
              active ? 'bg-ink-600 text-white' : 'text-zinc-500 hover:text-zinc-300'
            }`}
            aria-pressed={active}
          >
            <o.icon size={14} />
            <span className="hidden sm:inline">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}

function OwnerGroup({ group }) {
  return (
    <div>
      <div className="flex items-center gap-3 bg-ink-700/40 px-4 py-2.5">
        <Avatar name={group.owner} size={26} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-zinc-100">{group.owner}</p>
          <p className="text-xs text-zinc-500">
            {group.open} open · {group.done} done
            {group.attention > 0 && <span className="text-risk"> · {group.attention} need attention</span>}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-ink-500 sm:block">
            <div className="h-full rounded-full bg-ok" style={{ width: `${group.pct}%` }} />
          </div>
          <span className="text-xs font-medium text-zinc-400">{group.pct}%</span>
        </div>
      </div>
      <ul className="divide-y divide-line">
        {group.items.map((d) => (
          <li key={d.id}>
            <DecisionRow decision={d} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Header({ onNew, count }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Decisions</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Every decision, who owns it, and whether it actually happened.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Link to="/report" className="btn-ghost">
          <IconReport size={16} />
          Weekly report
        </Link>
        <button onClick={onNew} className="btn-primary">
          <IconPlus size={16} />
          Log a decision
        </button>
      </div>
    </div>
  )
}

const accentMap = {
  ok: 'text-ok',
  risk: 'text-risk',
  muted: 'text-zinc-200',
}

function StatCard({ label, value, hint, accent = 'muted', icon: Icon, progress }) {
  return (
    <div className="panel p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">{label}</span>
        {Icon && (
          <Icon
            size={15}
            className={accent === 'risk' && value > 0 ? 'text-risk' : 'text-zinc-600'}
          />
        )}
      </div>
      <div className={`mt-2 text-3xl font-semibold tracking-tight ${accentMap[accent] || 'text-zinc-100'}`}>
        {value}
      </div>
      {progress != null ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-500">
          <div className="h-full rounded-full bg-ok transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      )}
    </div>
  )
}

function EmptyState({ query, filter, onNew, hasAny }) {
  const filtering = query || filter !== 'All'
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-ink-700 text-zinc-500">
        {filtering ? <IconSearch size={18} /> : <IconCheck size={18} />}
      </span>
      <p className="mt-4 text-sm font-medium text-zinc-300">
        {filtering ? 'No decisions match' : hasAny ? 'Nothing here' : 'No decisions yet'}
      </p>
      <p className="mt-1 max-w-xs text-xs text-zinc-500">
        {filtering
          ? 'Try a different search or clear the filter.'
          : 'Capture the first decision your team makes — who owns it and when it’s due.'}
      </p>
      {!filtering && (
        <button onClick={onNew} className="btn-primary mt-4">
          <IconPlus size={16} />
          Log a decision
        </button>
      )}
    </div>
  )
}
