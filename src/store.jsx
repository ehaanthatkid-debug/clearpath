import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  loadDecisions,
  makeComment,
  makeDecision,
  makeStatusEntry,
  resetToSeed,
  runRiskSweep,
  saveDecisions,
} from './lib/storage.js'
import { isOverdue, needsAttention, now } from './lib/utils.js'

const DecisionsContext = createContext(null)

export function DecisionsProvider({ children }) {
  const [decisions, setDecisions] = useState(() => {
    const loaded = loadDecisions()
    const { decisions: swept } = runRiskSweep(loaded)
    return swept
  })

  // Persist whenever the dataset changes.
  useEffect(() => {
    saveDecisions(decisions)
  }, [decisions])

  // Re-run the risk sweep on mount and once an hour, in case the app stays open.
  useEffect(() => {
    const sweep = () =>
      setDecisions((prev) => {
        const { decisions: next, changed } = runRiskSweep(prev)
        return changed ? next : prev
      })
    sweep()
    const t = setInterval(sweep, 60 * 60 * 1000)
    return () => clearInterval(t)
  }, [])

  const addDecision = useCallback((input) => {
    let created
    setDecisions((prev) => {
      created = makeDecision(input, prev)
      return [created, ...prev]
    })
    return created
  }, [])

  // Edit core fields. If the status changed, append a status-history entry.
  const updateDecision = useCallback((id, patch, statusNote) => {
    setDecisions((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d
        const next = { ...d, ...patch, updatedAt: now() }
        const statusChanged = patch.status && patch.status !== d.status
        if (statusChanged) {
          next.lastStatusChangeAt = now()
          next.statusHistory = [
            ...(d.statusHistory || []),
            makeStatusEntry({ status: patch.status, from: d.status, note: statusNote }),
          ]
        }
        return next
      }),
    )
  }, [])

  const setStatus = useCallback((id, status, note) => {
    updateDecision(id, { status }, note)
  }, [updateDecision])

  const addComment = useCallback((id, comment) => {
    setDecisions((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, comments: [...(d.comments || []), makeComment(comment)], updatedAt: now() }
          : d,
      ),
    )
  }, [])

  const deleteDecision = useCallback((id) => {
    setDecisions((prev) => prev.filter((d) => d.id !== id))
  }, [])

  const getDecision = useCallback((id) => decisions.find((d) => d.id === id), [decisions])

  const resetData = useCallback(() => {
    const seeded = resetToSeed()
    const { decisions: swept } = runRiskSweep(seeded)
    setDecisions(swept)
  }, [])

  const stats = useMemo(() => {
    const total = decisions.length
    const done = decisions.filter((d) => d.status === 'Done').length
    const atRisk = decisions.filter((d) => d.status === 'At Risk').length
    const overdue = decisions.filter(isOverdue).length
    const attention = decisions.filter(needsAttention).length
    return {
      total,
      done,
      atRisk,
      overdue,
      attention,
      pctComplete: total ? Math.round((done / total) * 100) : 0,
    }
  }, [decisions])

  const value = useMemo(
    () => ({
      decisions,
      stats,
      addDecision,
      updateDecision,
      setStatus,
      addComment,
      deleteDecision,
      getDecision,
      resetData,
    }),
    [decisions, stats, addDecision, updateDecision, setStatus, addComment, deleteDecision, getDecision, resetData],
  )

  return <DecisionsContext.Provider value={value}>{children}</DecisionsContext.Provider>
}

export function useDecisions() {
  const ctx = useContext(DecisionsContext)
  if (!ctx) throw new Error('useDecisions must be used within DecisionsProvider')
  return ctx
}
