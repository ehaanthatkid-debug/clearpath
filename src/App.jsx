import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import DecisionModal from './components/DecisionModal.jsx'
import CommandPalette from './components/CommandPalette.jsx'
import Dashboard from './pages/Dashboard.jsx'
import DecisionDetail from './pages/DecisionDetail.jsx'
import WeeklyReport from './pages/WeeklyReport.jsx'
import NotFound from './pages/NotFound.jsx'
import { useDecisions } from './store.jsx'

const UIContext = createContext(null)
export const useUI = () => useContext(UIContext)

export default function App() {
  const { addDecision, updateDecision } = useDecisions()
  const navigate = useNavigate()
  const [modal, setModal] = useState({ open: false, mode: 'create', initial: null, id: null })
  const [paletteOpen, setPaletteOpen] = useState(false)

  const openPalette = useCallback(() => setPaletteOpen(true), [])
  const closePalette = useCallback(() => setPaletteOpen(false), [])

  // ⌘K / Ctrl+K toggles the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openNew = useCallback(() => {
    setModal({ open: true, mode: 'create', initial: null, id: null })
  }, [])

  const openEdit = useCallback((decision) => {
    setModal({
      open: true,
      mode: 'edit',
      id: decision.id,
      initial: {
        title: decision.title,
        context: decision.context,
        owner: decision.owner,
        dueDate: decision.dueDate,
        status: decision.status,
        priority: decision.priority,
      },
    })
  }, [])

  const closeModal = useCallback(() => setModal((m) => ({ ...m, open: false })), [])

  const handleSubmit = useCallback(
    (data) => {
      if (modal.mode === 'edit' && modal.id) {
        updateDecision(modal.id, data, 'Status updated via edit.')
        closeModal()
      } else {
        const created = addDecision(data)
        closeModal()
        if (created) navigate(`/decision/${created.id}`)
      }
    },
    [modal, addDecision, updateDecision, closeModal, navigate],
  )

  return (
    <UIContext.Provider value={{ openNew, openEdit, openPalette }}>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/decision/:id" element={<DecisionDetail />} />
          <Route path="/report" element={<WeeklyReport />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Layout>

      <DecisionModal
        open={modal.open}
        mode={modal.mode}
        initial={modal.initial}
        onClose={closeModal}
        onSubmit={handleSubmit}
      />

      <CommandPalette open={paletteOpen} onClose={closePalette} onNew={openNew} />
    </UIContext.Provider>
  )
}
