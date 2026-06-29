import { formatDate, isOverdue, staleDays } from './utils.js'

// Trigger a client-side file download.
export function download(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {}
    ta.remove()
    return ok
  }
}

function csvCell(v) {
  const s = String(v ?? '')
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
}

export function decisionsToCSV(decisions) {
  const headers = [
    'ID',
    'Title',
    'Owner',
    'Status',
    'Priority',
    'Due date',
    'Created',
    'Last update',
    'Overdue',
    'Days since update',
    'Context',
  ]
  const rows = decisions.map((d) => [
    d.id,
    d.title,
    d.owner,
    d.status,
    d.priority,
    d.dueDate || '',
    formatDate(d.createdAt),
    formatDate(d.lastStatusChangeAt),
    isOverdue(d) ? 'Yes' : 'No',
    staleDays(d),
    d.context || '',
  ])
  return [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
}

export function timestampSlug(d = new Date()) {
  return d.toISOString().slice(0, 10)
}
