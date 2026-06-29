import { DAY_MS, isStale, now } from './utils.js'

const KEY = 'clearpath.decisions.v1'
const SEED_FLAG = 'clearpath.seeded.v1'

// ── ID generation ─────────────────────────────────────────────────────────────
export function generateId(existing = []) {
  const taken = new Set(existing.map((d) => d.id))
  let id
  do {
    const code = Math.random().toString(36).slice(2, 6).toUpperCase()
    id = `DEC-${code}`
  } while (taken.has(id))
  return id
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

// ── Persistence ───────────────────────────────────────────────────────────────
export function loadDecisions() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw)
  } catch (e) {
    console.warn('ClearPath: failed to read storage', e)
  }
  // First run — seed with a realistic enterprise dataset.
  const seeded = buildSeed()
  saveDecisions(seeded)
  try {
    localStorage.setItem(SEED_FLAG, '1')
  } catch {}
  return seeded
}

export function saveDecisions(decisions) {
  try {
    localStorage.setItem(KEY, JSON.stringify(decisions))
  } catch (e) {
    console.warn('ClearPath: failed to write storage', e)
  }
}

// ── At-risk sweep ─────────────────────────────────────────────────────────────
// Promote any Pending / In Progress decision that has gone stale (no status
// update in over 7 days) to "At Risk", and record it in the status history so
// the audit trail shows the system intervened. Returns { decisions, changed }.
export function runRiskSweep(decisions) {
  let changed = false
  const ts = now()
  const next = decisions.map((d) => {
    if (isStale(d)) {
      changed = true
      return {
        ...d,
        status: 'At Risk',
        lastStatusChangeAt: ts,
        updatedAt: ts,
        statusHistory: [
          ...(d.statusHistory || []),
          {
            id: uid(),
            status: 'At Risk',
            from: d.status,
            at: ts,
            auto: true,
            note: 'Automatically flagged — no status update in over 7 days.',
          },
        ],
      }
    }
    return d
  })
  return { decisions: next, changed }
}

// ── Factory ───────────────────────────────────────────────────────────────────
export function makeDecision(input, existing = []) {
  const ts = now()
  return {
    id: generateId(existing),
    title: input.title?.trim() || 'Untitled decision',
    context: input.context?.trim() || '',
    owner: input.owner?.trim() || 'Unassigned',
    dueDate: input.dueDate || '',
    status: input.status || 'Pending',
    priority: input.priority || 'Medium',
    createdAt: ts,
    updatedAt: ts,
    lastStatusChangeAt: ts,
    statusHistory: [
      {
        id: uid(),
        status: input.status || 'Pending',
        from: null,
        at: ts,
        note: 'Decision logged.',
      },
    ],
    comments: [],
  }
}

export function makeComment({ author, text }) {
  return {
    id: uid(),
    author: author?.trim() || 'You',
    text: text.trim(),
    at: now(),
  }
}

export function makeStatusEntry({ status, from, note }) {
  return {
    id: uid(),
    status,
    from,
    at: now(),
    note: note?.trim() || '',
  }
}

// ── Seed dataset ────────────────────────────────────────────────────────────
// Dates are anchored relative to "now" so the demo always looks current.
function ago(days) {
  return now() - days * DAY_MS
}
function dateInDays(days) {
  const d = new Date(now() + days * DAY_MS)
  return d.toISOString().slice(0, 10)
}

function seedRecord(r) {
  const created = ago(r.createdDaysAgo)
  const lastChange = ago(r.lastChangeDaysAgo ?? r.createdDaysAgo)
  const history = [
    { id: uid(), status: 'Pending', from: null, at: created, note: 'Decision logged.' },
  ]
  // Synthesize a plausible status trail toward the current status.
  if (r.status === 'In Progress' || r.status === 'Done' || r.status === 'At Risk') {
    const mid = created + Math.floor((lastChange - created) / 2)
    history.push({ id: uid(), status: 'In Progress', from: 'Pending', at: mid, note: r.midNote || 'Kicked off — owner assigned and scoped.' })
  }
  if (r.status === 'Done') {
    history.push({ id: uid(), status: 'Done', from: 'In Progress', at: lastChange, note: r.doneNote || 'Completed and confirmed with stakeholders.' })
  }
  if (r.status === 'At Risk') {
    history.push({ id: uid(), status: 'At Risk', from: 'In Progress', at: lastChange, note: r.riskNote || 'Blocked — escalated for review.' })
  }
  if (r.status === 'Pending' && history.length === 1) {
    // leave as logged
  }

  return {
    id: r.id,
    title: r.title,
    context: r.context,
    owner: r.owner,
    dueDate: r.due,
    status: r.status,
    priority: r.priority,
    createdAt: created,
    updatedAt: lastChange,
    lastStatusChangeAt: lastChange,
    statusHistory: history,
    comments: r.comments || [],
  }
}

function buildSeed() {
  const records = [
    {
      id: 'DEC-7K2P',
      title: 'Consolidate on a single design system across Platform org',
      context:
        'Three teams ship overlapping component libraries, creating inconsistent UX and duplicated maintenance. Leadership agreed in the Q2 review to standardize on Fluent 2 tokens and deprecate the two internal forks by end of half.',
      owner: 'Priya Nair',
      due: dateInDays(9),
      status: 'In Progress',
      priority: 'High',
      createdDaysAgo: 12,
      lastChangeDaysAgo: 3,
      midNote: 'Audit of the three libraries complete; migration plan drafted.',
      comments: [
        { id: uid(), author: 'Marcus Lee', text: 'Component inventory is done — 41 components, 12 are near-duplicates. Sharing the mapping doc today.', at: ago(2) },
        { id: uid(), author: 'Priya Nair', text: 'Aligned with the Fluent team on token naming. Greenlit to start migration on the checkout flow first.', at: ago(1) },
      ],
    },
    {
      id: 'DEC-3M8X',
      title: 'Move telemetry ingestion off the legacy pipeline',
      context:
        'The legacy ingestion path is hitting throughput limits during peak and is the root cause of two recent SEV2s. Decision: migrate to the new Kusto-based pipeline and retire the old one before the holiday traffic ramp.',
      owner: 'David Okafor',
      due: dateInDays(-2),
      status: 'In Progress',
      priority: 'High',
      createdDaysAgo: 20,
      lastChangeDaysAgo: 11, // stale -> will be swept to At Risk
      midNote: 'New pipeline stood up in staging; dual-write enabled.',
      comments: [
        { id: uid(), author: 'David Okafor', text: 'Dual-write is live but cutover is blocked on a schema approval from the data governance team.', at: ago(11) },
      ],
    },
    {
      id: 'DEC-9QH4',
      title: 'Adopt quarterly OKRs for the Enterprise Mobility team',
      context:
        'The team has been operating on ad-hoc goals with no shared scoreboard. Director decided to roll out quarterly OKRs starting next cycle, with a single owner per objective.',
      owner: 'Sarah Whitfield',
      due: dateInDays(4),
      status: 'Pending',
      priority: 'Medium',
      createdDaysAgo: 9,
      lastChangeDaysAgo: 9, // stale -> swept to At Risk
    },
    {
      id: 'DEC-5T1R',
      title: 'Standardize incident severity definitions org-wide',
      context:
        'Different teams define SEV1/SEV2 differently, which muddies exec reporting and on-call expectations. Agreed to adopt a single rubric authored by the Reliability guild.',
      owner: 'James Park',
      due: dateInDays(14),
      status: 'In Progress',
      priority: 'Medium',
      createdDaysAgo: 6,
      lastChangeDaysAgo: 1,
      midNote: 'Draft rubric circulated; collecting feedback from four teams.',
    },
    {
      id: 'DEC-2BW9',
      title: 'Sunset the on-prem build agents',
      context:
        'On-prem agents are expensive to maintain and frequently flaky. Decision to fully migrate CI to cloud-hosted runners and decommission the on-prem fleet.',
      owner: 'David Okafor',
      due: dateInDays(-6),
      status: 'In Progress',
      priority: 'High',
      createdDaysAgo: 24,
      lastChangeDaysAgo: 2,
      midNote: '80% of pipelines migrated; two legacy jobs remain.',
      comments: [
        { id: uid(), author: 'David Okafor', text: 'Pushed the date — the two remaining jobs depend on a signing cert that lives on-prem. Working with security to relocate it.', at: ago(2) },
      ],
    },
    {
      id: 'DEC-8FD3',
      title: 'Require design review sign-off before GA',
      context:
        'Two recent launches shipped with accessibility gaps that required hotfixes. Decision: design review sign-off becomes a hard gate in the release checklist.',
      owner: 'Priya Nair',
      due: dateInDays(-12),
      status: 'Done',
      priority: 'Medium',
      createdDaysAgo: 18,
      lastChangeDaysAgo: 4,
      doneNote: 'Gate added to the release checklist and announced in the eng all-hands.',
    },
    {
      id: 'DEC-6YK0',
      title: 'Centralize vendor contract renewals under Procurement',
      context:
        'Renewals are scattered across teams and we have missed two cost-saving negotiation windows this year. Decision to route all renewals through a single Procurement calendar with 60-day lead alerts.',
      owner: 'Sarah Whitfield',
      due: dateInDays(2),
      status: 'At Risk',
      priority: 'High',
      createdDaysAgo: 15,
      lastChangeDaysAgo: 2,
      riskNote: 'Procurement is short-staffed this month; owner flagged risk to the timeline.',
      comments: [
        { id: uid(), author: 'Sarah Whitfield', text: 'We can hit the date if we deprioritize the low-value renewals for now. Need a call from the director.', at: ago(2) },
      ],
    },
    {
      id: 'DEC-1AC7',
      title: 'Adopt a 30-minute default for internal meetings',
      context:
        'Calendar load is hurting maker time across the org. Decision: 30 minutes becomes the default meeting length, 60 requires a stated reason.',
      owner: 'James Park',
      due: dateInDays(-3),
      status: 'Done',
      priority: 'Low',
      createdDaysAgo: 10,
      lastChangeDaysAgo: 3,
      doneNote: 'Rolled out via calendar policy and manager comms.',
    },
    {
      id: 'DEC-4RP2',
      title: 'Pause the partner integrations roadmap for one quarter',
      context:
        'Engineering capacity is overcommitted and reliability work is slipping. Decision to pause net-new partner integrations for a quarter and reallocate to reliability.',
      owner: 'Marcus Lee',
      due: dateInDays(21),
      status: 'Pending',
      priority: 'Medium',
      createdDaysAgo: 2,
      lastChangeDaysAgo: 2,
    },
    {
      id: 'DEC-0XN5',
      title: 'Establish a single source of truth for headcount planning',
      context:
        'Finance, recruiting, and eng leadership are tracking headcount in separate spreadsheets that disagree. Decision to consolidate into one approved planning model owned by Finance.',
      owner: 'Sarah Whitfield',
      due: dateInDays(7),
      status: 'In Progress',
      priority: 'High',
      createdDaysAgo: 5,
      lastChangeDaysAgo: 0,
      midNote: 'Template approved; importing the three existing trackers this week.',
    },
    {
      id: 'DEC-3HJ8',
      title: 'Deprecate the v1 public API',
      context:
        'The v1 API is unsupported and a growing security liability. Decision to announce deprecation with a 6-month sunset and migrate remaining internal consumers first.',
      owner: 'Marcus Lee',
      due: dateInDays(30),
      status: 'Pending',
      priority: 'Low',
      createdDaysAgo: 1,
      lastChangeDaysAgo: 1,
    },
  ]

  return records.map(seedRecord)
}

export function resetToSeed() {
  const seeded = buildSeed()
  saveDecisions(seeded)
  return seeded
}
