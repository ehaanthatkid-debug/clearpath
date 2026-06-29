import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDecisions } from '../store.jsx'
import { useUI } from '../App.jsx'
import { PriorityBadge, StatusBadge, StatusDot } from '../components/Badges.jsx'
import Avatar from '../components/Avatar.jsx'
import {
  IconAlert,
  IconArrowLeft,
  IconCalendar,
  IconCheck,
  IconChevronDown,
  IconClock,
  IconFlag,
  IconPencil,
  IconSpark,
  IconTrash,
  IconUser,
} from '../components/Icons.jsx'
import {
  attentionReason,
  dueLabel,
  formatDate,
  formatDateTime,
  needsAttention,
  relativeTime,
  STATUSES,
  STATUS_META,
} from '../lib/utils.js'

export default function DecisionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getDecision, setStatus, addComment, deleteDecision } = useDecisions()
  const { openEdit } = useUI()
  const decision = getDecision(id)

  if (!decision) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-sm font-medium text-zinc-300">Decision not found</p>
        <p className="mt-1 text-xs text-zinc-500">It may have been deleted.</p>
        <Link to="/" className="btn-ghost mt-4">
          <IconArrowLeft size={16} /> Back to dashboard
        </Link>
      </div>
    )
  }

  const attention = needsAttention(decision)
  const due = dueLabel(decision)

  function handleDelete() {
    if (window.confirm(`Delete “${decision.title}”? This can’t be undone.`)) {
      deleteDecision(decision.id)
      navigate('/')
    }
  }

  return (
    <div className="space-y-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-zinc-200">
        <IconArrowLeft size={16} /> Dashboard
      </Link>

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono text-zinc-600">{decision.id}</span>
            <span className="text-zinc-700">·</span>
            <PriorityBadge priority={decision.priority} />
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-2xl">
            {decision.title}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button onClick={() => openEdit(decision)} className="btn-ghost">
            <IconPencil size={15} /> Edit
          </button>
          <button onClick={handleDelete} className="btn-subtle px-2.5 text-zinc-500 hover:text-risk" aria-label="Delete decision">
            <IconTrash size={16} />
          </button>
        </div>
      </div>

      {attention && (
        <div className="flex items-start gap-2.5 rounded-lg border border-risk/25 bg-risk/[0.05] px-4 py-3 text-sm">
          <IconAlert size={16} className="mt-0.5 shrink-0 text-risk" />
          <p className="text-zinc-300">
            <span className="font-medium text-risk">Needs attention.</span> {attentionReason(decision)}.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main column */}
        <div className="space-y-6 lg:col-span-2">
          <Section title="Context" subtitle="Why this was decided">
            {decision.context ? (
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">{decision.context}</p>
            ) : (
              <p className="text-sm italic text-zinc-600">No context recorded.</p>
            )}
          </Section>

          <Timeline history={decision.statusHistory} />

          <Comments
            comments={decision.comments}
            onAdd={(c) => addComment(decision.id, c)}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="panel p-4">
            <span className="field-label">Status</span>
            <StatusPicker
              value={decision.status}
              onChange={(s) => setStatus(decision.id, s, `Status moved to ${s}.`)}
            />
          </div>

          <div className="panel divide-y divide-line">
            <MetaRow icon={IconUser} label="Owner" value={decision.owner} />
            <MetaRow
              icon={IconCalendar}
              label="Due date"
              value={decision.dueDate ? formatDate(decision.dueDate) : 'No due date'}
              tone={due.tone === 'risk' ? 'risk' : due.tone === 'warn' ? 'warn' : undefined}
              hint={decision.dueDate ? due.text : undefined}
            />
            <MetaRow icon={IconFlag} label="Priority" value={<PriorityBadge priority={decision.priority} />} />
            <MetaRow icon={IconClock} label="Last update" value={relativeTime(decision.lastStatusChangeAt)} />
            <MetaRow icon={IconSpark} label="Logged" value={formatDate(decision.createdAt)} hint={relativeTime(decision.createdAt)} />
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, subtitle, children }) {
  return (
    <section className="panel p-5">
      <div className="mb-3">
        <h2 className="text-sm font-semibold text-white">{title}</h2>
        {subtitle && <p className="text-xs text-zinc-500">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}

function MetaRow({ icon: Icon, label, value, hint, tone }) {
  const toneClass = tone === 'risk' ? 'text-risk' : tone === 'warn' ? 'text-progress' : 'text-zinc-200'
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
        <Icon size={15} className="text-zinc-600" />
        {label}
      </span>
      <span className={`text-right text-sm font-medium ${toneClass}`}>
        {value}
        {hint && <span className="ml-1.5 text-xs font-normal text-zinc-600">{hint}</span>}
      </span>
    </div>
  )
}

function StatusPicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const meta = STATUS_META[value]

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <div className="relative mt-1" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition hover:bg-ink-600"
        style={{ borderColor: meta.color + '40', background: meta.color + '12', color: meta.color }}
      >
        <span className="inline-flex items-center gap-2">
          <StatusDot status={value} />
          {meta.label}
        </span>
        <IconChevronDown size={15} className={`transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute z-20 mt-1.5 w-full overflow-hidden rounded-lg border border-line bg-ink-700 p-1 shadow-modal animate-scale-in">
          {STATUSES.map((s) => {
            const m = STATUS_META[s]
            const active = s === value
            return (
              <button
                key={s}
                onClick={() => {
                  if (s !== value) onChange(s)
                  setOpen(false)
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-zinc-300 transition hover:bg-ink-600"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
                <span className={active ? 'font-medium text-white' : ''}>{m.label}</span>
                {active && <IconCheck size={15} className="ml-auto text-zinc-400" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Timeline({ history = [] }) {
  const entries = [...history].reverse()
  return (
    <Section title="Status history" subtitle="Every status change, time-stamped">
      <ol className="relative space-y-4 pl-1">
        {entries.map((e, i) => {
          const meta = STATUS_META[e.status] || STATUS_META.Pending
          const last = i === entries.length - 1
          return (
            <li key={e.id} className="relative flex gap-3">
              <div className="relative flex flex-col items-center">
                <span className="mt-1 h-2.5 w-2.5 rounded-full ring-4 ring-ink-800" style={{ background: meta.color }} />
                {!last && <span className="w-px flex-1 bg-line" />}
              </div>
              <div className="-mt-0.5 pb-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                  <span className="font-medium text-zinc-200">
                    {e.from ? (
                      <>
                        <span className="text-zinc-500">{e.from}</span>
                        <span className="mx-1 text-zinc-600">→</span>
                      </>
                    ) : null}
                    <span style={{ color: meta.color }}>{e.status}</span>
                  </span>
                  {e.auto && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-risk/12 px-1.5 py-0.5 text-[10px] font-medium text-risk">
                      <IconSpark size={10} /> Auto
                    </span>
                  )}
                </div>
                {e.note && <p className="mt-0.5 text-xs text-zinc-500">{e.note}</p>}
                <p className="mt-0.5 text-[11px] text-zinc-600">{formatDateTime(e.at)} · {relativeTime(e.at)}</p>
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}

function Comments({ comments = [], onAdd }) {
  const [text, setText] = useState('')
  const [author, setAuthor] = useState('')

  function submit(e) {
    e.preventDefault()
    if (!text.trim()) return
    onAdd({ author: author.trim() || 'You', text })
    setText('')
  }

  const sorted = [...comments].sort((a, b) => b.at - a.at)

  return (
    <Section title="Notes & updates" subtitle="Keep the thread in one place">
      <form onSubmit={submit} className="space-y-2.5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add an update, a blocker, or a decision rationale…"
          className="field min-h-[72px] resize-y leading-relaxed"
        />
        <div className="flex items-center justify-between gap-3">
          <input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Your name"
            className="field max-w-[180px] py-1.5 text-xs"
          />
          <button type="submit" disabled={!text.trim()} className="btn-primary">
            Post update
          </button>
        </div>
      </form>

      {sorted.length > 0 ? (
        <ul className="mt-5 space-y-4">
          {sorted.map((c) => (
            <li key={c.id} className="flex gap-3">
              <Avatar name={c.author} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-medium text-zinc-200">{c.author}</span>
                  <span className="text-[11px] text-zinc-600">{relativeTime(c.at)}</span>
                </div>
                <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-zinc-400">{c.text}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs italic text-zinc-600">No updates yet.</p>
      )}
    </Section>
  )
}

