import { useEffect, useRef, useState } from 'react'
import { PRIORITIES, STATUSES, STATUS_META } from '../lib/utils.js'
import { IconX } from './Icons.jsx'

const empty = {
  title: '',
  context: '',
  owner: '',
  dueDate: '',
  status: 'Pending',
  priority: 'Medium',
}

export default function DecisionModal({ open, onClose, onSubmit, initial, mode = 'create' }) {
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const titleRef = useRef(null)

  useEffect(() => {
    if (open) {
      setForm(initial ? { ...empty, ...initial } : empty)
      setError('')
      // focus after the open animation begins
      const t = setTimeout(() => titleRef.current?.focus(), 60)
      return () => clearTimeout(t)
    }
  }, [open, initial])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') submit()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form])

  if (!open) return null

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  function submit() {
    if (!form.title.trim()) {
      setError('Give the decision a clear title.')
      titleRef.current?.focus()
      return
    }
    onSubmit({ ...form, title: form.title.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-black/80 animate-fade-in"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'edit' ? 'Edit decision' : 'Log a decision'}
        className="panel relative z-10 my-auto w-full max-w-xl animate-scale-in bg-ink-700 shadow-modal"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 className="text-[15px] font-semibold text-white">
              {mode === 'edit' ? 'Edit decision' : 'Log a decision'}
            </h2>
            <p className="mt-0.5 text-xs text-zinc-500">
              {mode === 'edit'
                ? 'Update the details of this decision.'
                : 'Capture what was decided and who owns making it real.'}
            </p>
          </div>
          <button onClick={onClose} className="btn-subtle -mr-1.5 p-1.5" aria-label="Close">
            <IconX size={18} />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          <div>
            <label className="field-label" htmlFor="d-title">Decision</label>
            <input
              id="d-title"
              ref={titleRef}
              className="field"
              placeholder="e.g. Consolidate on a single design system"
              value={form.title}
              onChange={set('title')}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="d-context">Context — why was this decided?</label>
            <textarea
              id="d-context"
              className="field min-h-[88px] resize-y leading-relaxed"
              placeholder="The reasoning, the alternatives considered, what this unblocks…"
              value={form.context}
              onChange={set('context')}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="d-owner">Owner</label>
              <input
                id="d-owner"
                className="field"
                placeholder="Who is accountable?"
                value={form.owner}
                onChange={set('owner')}
              />
            </div>
            <div>
              <label className="field-label" htmlFor="d-due">Due date</label>
              <input id="d-due" type="date" className="field" value={form.dueDate} onChange={set('dueDate')} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="field-label">Status</span>
              <div className="flex flex-wrap gap-1.5">
                {STATUSES.map((s) => {
                  const active = form.status === s
                  const meta = STATUS_META[s]
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, status: s }))}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        active ? '' : 'border-line text-zinc-400 hover:bg-ink-600 hover:text-zinc-200'
                      }`}
                      style={active ? { color: meta.color, borderColor: meta.color + '55', background: meta.color + '18' } : undefined}
                    >
                      {meta.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <div>
              <span className="field-label">Priority</span>
              <div className="flex gap-1.5">
                {PRIORITIES.map((p) => {
                  const active = form.priority === p
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, priority: p }))}
                      className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        active
                          ? 'border-accent/55 bg-accent/15 text-white'
                          : 'border-line text-zinc-400 hover:bg-ink-600 hover:text-zinc-200'
                      }`}
                    >
                      {p}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {error && <p className="text-xs text-risk">{error}</p>}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-4">
          <span className="hidden text-xs text-zinc-600 sm:block">
            <kbd className="rounded border border-line px-1.5 py-0.5 font-sans text-[10px] text-zinc-400">⌘ Enter</kbd> to save
          </span>
          <div className="flex w-full justify-end gap-2 sm:w-auto">
            <button onClick={onClose} className="btn-ghost">Cancel</button>
            <button onClick={submit} className="btn-primary">
              {mode === 'edit' ? 'Save changes' : 'Log decision'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
