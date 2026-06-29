import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDecisions } from '../store.jsx'
import { StatusDot } from './Badges.jsx'
import { IconDashboard, IconPlus, IconReport, IconSearch } from './Icons.jsx'

export default function CommandPalette({ open, onClose, onNew }) {
  const { decisions, addDecision } = useDecisions()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      const t = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(t)
    }
  }, [open])

  const go = (path) => {
    onClose()
    navigate(path)
  }

  const items = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = []

    if (q) {
      list.push({
        group: 'Create',
        key: 'add',
        icon: <IconPlus size={15} />,
        label: `Create “${query.trim()}”`,
        hint: 'New decision · Pending',
        run: () => {
          const created = addDecision({ title: query.trim() })
          onClose()
          if (created) navigate(`/decision/${created.id}`)
        },
      })
    }

    const actions = [
      { key: 'new', icon: <IconPlus size={15} />, label: 'Log a decision…', hint: 'Open the full form', run: () => { onClose(); onNew() } },
      { key: 'report', icon: <IconReport size={15} />, label: 'Weekly report', hint: 'Executive summary', run: () => go('/report') },
      { key: 'dash', icon: <IconDashboard size={15} />, label: 'Dashboard', hint: 'All decisions', run: () => go('/') },
    ].filter((a) => !q || a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
    actions.forEach((a) => list.push({ ...a, group: 'Actions' }))

    const matches = (q
      ? decisions.filter(
          (d) =>
            d.title.toLowerCase().includes(q) ||
            d.owner.toLowerCase().includes(q) ||
            d.id.toLowerCase().includes(q) ||
            d.status.toLowerCase().includes(q),
        )
      : decisions.slice(0, 6)
    ).slice(0, 8)
    matches.forEach((d) =>
      list.push({
        group: q ? 'Decisions' : 'Recent decisions',
        key: 'd-' + d.id,
        icon: <StatusDot status={d.status} />,
        label: d.title,
        hint: `${d.id} · ${d.owner} · ${d.status}`,
        run: () => go(`/decision/${d.id}`),
      }),
    )

    return list
  }, [query, decisions]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (active >= items.length) setActive(Math.max(0, items.length - 1))
  }, [items.length, active])

  useEffect(() => {
    listRef.current?.querySelector('[data-active="true"]')?.scrollIntoView({ block: 'nearest' })
  }, [active])

  if (!open) return null

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(items.length - 1, i + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      items[active]?.run()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    }
  }

  let lastGroup = null

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center p-4 pt-[12vh]">
      <div className="fixed inset-0 bg-black/70 animate-fade-in" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="panel relative z-10 w-full max-w-lg animate-scale-in overflow-hidden bg-ink-700 shadow-modal"
      >
        <div className="flex items-center gap-2.5 border-b border-line px-4">
          <IconSearch size={16} className="text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="Search decisions, or type to add one…"
            className="w-full bg-transparent py-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
          />
          <kbd className="hidden rounded border border-line px-1.5 py-0.5 text-[10px] text-zinc-500 sm:block">Esc</kbd>
        </div>

        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-1.5">
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-zinc-500">No matches.</p>
          ) : (
            items.map((it, i) => {
              const header = it.group !== lastGroup ? it.group : null
              lastGroup = it.group
              return (
                <div key={it.key}>
                  {header && (
                    <div className="px-2.5 pb-1 pt-2.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-600">
                      {header}
                    </div>
                  )}
                  <button
                    data-active={i === active}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => it.run()}
                    className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition ${
                      i === active ? 'bg-accent/15' : 'hover:bg-ink-600'
                    }`}
                  >
                    <span className="flex h-5 w-5 items-center justify-center text-zinc-400">{it.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-zinc-100">{it.label}</span>
                      {it.hint && <span className="block truncate text-xs text-zinc-500">{it.hint}</span>}
                    </span>
                    {i === active && <span className="text-[11px] text-zinc-500">↵</span>}
                  </button>
                </div>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line px-4 py-2 text-[11px] text-zinc-600">
          <span className="flex items-center gap-3">
            <span><kbd className="font-sans">↑↓</kbd> navigate</span>
            <span><kbd className="font-sans">↵</kbd> select</span>
          </span>
          <span>ClearPath</span>
        </div>
      </div>
    </div>
  )
}
