import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useUI } from '../App.jsx'
import { useDecisions } from '../store.jsx'
import {
  IconDashboard,
  IconLogo,
  IconMenu,
  IconPlus,
  IconReport,
  IconSearch,
  IconX,
} from './Icons.jsx'

const nav = [
  { to: '/', label: 'Dashboard', icon: IconDashboard, end: true },
  { to: '/report', label: 'Weekly Report', icon: IconReport },
]

export default function Layout({ children }) {
  const { openNew, openPalette } = useUI()
  const { stats } = useDecisions()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  // Global "N" shortcut to log a decision (ignored while typing).
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement?.isContentEditable
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        openNew()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openNew])

  return (
    <div className="min-h-full">
      <div className="topline fixed inset-x-0 top-0 z-30 h-px" />

      {/* Sidebar — desktop */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-line bg-ink-800 px-3 py-5 md:flex">
        <SidebarContent stats={stats} onNew={openNew} onSearch={openPalette} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-ink-900/95 px-4 py-3 md:hidden">
        <Brand />
        <div className="flex items-center gap-1.5">
          <button onClick={openPalette} className="btn-ghost p-2" aria-label="Search">
            <IconSearch size={18} />
          </button>
          <button onClick={openNew} className="btn-primary px-2.5 py-1.5" aria-label="Log decision">
            <IconPlus size={16} />
          </button>
          <button
            onClick={() => setMobileOpen(true)}
            className="btn-ghost p-2"
            aria-label="Open menu"
          >
            <IconMenu size={18} />
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/80 animate-fade-in" onClick={() => setMobileOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col border-r border-line bg-ink-800 px-3 py-5 animate-scale-in">
            <button
              onClick={() => setMobileOpen(false)}
              className="btn-subtle absolute right-2 top-3 p-1.5"
              aria-label="Close menu"
            >
              <IconX size={18} />
            </button>
            <SidebarContent stats={stats} onNew={openNew} onSearch={openPalette} />
          </div>
        </div>
      )}

      {/* Main */}
      <main className="md:pl-60">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">{children}</div>
      </main>
    </div>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <IconLogo size={26} />
      <div className="leading-none">
        <div className="text-[15px] font-semibold tracking-tight text-white">ClearPath</div>
      </div>
    </div>
  )
}

function SidebarContent({ stats, onNew, onSearch }) {
  return (
    <>
      <div className="px-2">
        <Brand />
        <p className="mt-2 px-0.5 text-[11px] leading-relaxed text-zinc-500">
          Decision accountability for teams that ship.
        </p>
      </div>

      <button onClick={onNew} className="btn-primary mt-5 w-full justify-start">
        <IconPlus size={16} />
        Log a decision
        <kbd className="ml-auto rounded border border-white/25 px-1.5 py-0.5 text-[10px] font-normal text-white/70">N</kbd>
      </button>

      <button
        onClick={onSearch}
        className="mt-2 flex w-full items-center gap-2.5 rounded-lg border border-line px-2.5 py-2 text-sm text-zinc-500 transition hover:bg-ink-700 hover:text-zinc-300"
      >
        <IconSearch size={16} />
        Search…
        <kbd className="ml-auto rounded border border-line px-1.5 py-0.5 text-[10px] font-normal text-zinc-500">⌘K</kbd>
      </button>

      <nav className="mt-5 space-y-0.5">
        {nav.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                isActive
                  ? 'bg-ink-600 text-white'
                  : 'text-zinc-400 hover:bg-ink-700 hover:text-zinc-200'
              }`
            }
          >
            <item.icon size={17} />
            {item.label}
            {item.to === '/' && stats.attention > 0 && (
              <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-risk/15 px-1.5 text-[11px] font-semibold text-risk">
                {stats.attention}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-3 px-1 pt-6">
        <div className="rounded-lg border border-line bg-ink-700/60 p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-500">Completion</span>
            <span className="font-semibold text-zinc-200">{stats.pctComplete}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-500">
            <div
              className="h-full rounded-full bg-ok transition-all duration-500"
              style={{ width: `${stats.pctComplete}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>{stats.total} decisions</span>
            {stats.attention > 0 ? (
              <span className="text-risk">{stats.attention} need attention</span>
            ) : (
              <span className="text-ok">all on track</span>
            )}
          </div>
        </div>
        <div className="px-1 text-[11px] text-zinc-600">
          Demo workspace · data stored locally
        </div>
      </div>
    </>
  )
}
