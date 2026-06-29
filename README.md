# ClearPath

**Decision accountability for enterprise teams.** Jira tracks tasks. ClearPath tracks *decisions* — who owns them, whether they got executed, and what's quietly falling through the cracks.

ClearPath sits on top of existing workflows. Decisions made in meetings get captured once, assigned an owner, and tracked to completion. Anything that stalls surfaces automatically before it becomes an expensive problem.

## Features

- **Decision capture** — log a decision with context (the *why*), owner, due date, status, and priority. Each gets a unique ID and timestamp.
- **Dashboard** — all decisions sorted by priority and due date, color-coded by status, with live summary stats (total, % complete, at risk, overdue) and full-text search across owner / keyword / status.
- **At-risk detection** — any decision left *Pending* or *In Progress* for more than 7 days with no status update is automatically flagged **At Risk** and surfaced in a "Needs attention" section. The auto-flag is written to the decision's audit trail.
- **Decision detail** — full context, owner, a time-stamped status history (every status change is logged), and a notes/updates thread.
- **Weekly report** — an executive-ready brief: decisions made this week, completed, at risk, and overdue, with a generated narrative summary. Export as **Markdown** (paste into email), **CSV** (full decision register for the spreadsheet crowd), or **Print / Save as PDF**.
- **Owner view** — flip the dashboard from a flat list to a per-owner roll-up: who owns what, each owner's completion %, and how many of their decisions need attention (owners with the most fires float to the top — where a PM looks first).
- **Command palette (⌘K / Ctrl+K)** — search every decision by title, owner, ID, or status; jump straight to a detail page; or type a title and hit Enter to log a decision on the spot.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open the command palette |
| `N` | Log a decision |
| `↑ ↓` / `↵` | Navigate / select in the palette |
| `Esc` | Close any dialog |

## Stack

- React 18 + Vite
- React Router (client-side routing)
- Tailwind CSS
- `localStorage` for persistence — no backend required

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
```

Build for a static demo:

```bash
npm run build
npm run preview
```

## Notes

- The app seeds a realistic enterprise dataset on first load so the dashboard is populated for demos. Data lives in `localStorage` under `clearpath.decisions.v1`.
- To start clean, clear the site's local storage in your browser.
