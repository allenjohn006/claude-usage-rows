// The layout of the claude-hud status line: model and folder, context and plan bars, session tokens.
import type { Limit, Snapshot } from '../types'
import { denominator, directoryDisplay, modelName, percent, rows } from './format'
import type { Rows, Run, Settings, Windows } from './format'

const rgb = (r: number, g: number, b: number) => `38;2;${r};${g};${b}`
const MODEL = rgb(59, 142, 234)
const FOLDER = rgb(204, 153, 0)
const LABEL = rgb(128, 128, 128)
type Color = { on: string; off: string }
const GREEN: Color = { on: rgb(19, 161, 14), off: rgb(30, 80, 30) }
const YELLOW: Color = { on: rgb(204, 153, 0), off: rgb(90, 72, 20) }
const RED: Color = { on: rgb(231, 72, 86), off: rgb(100, 40, 45) }
const BLUE: Color = { on: rgb(59, 120, 255), off: rgb(35, 55, 110) }

/** `102`, `56k`, `4.8M`. */
export function short(n: number): string {
  if (n < 1_000) return String(n)
  if (n < 999_500) return `${Math.round(n / 1_000)}k`
  return `${(n / 1_000_000).toFixed(1)}M`
}

/** `3h 16m`, `4d 17h`, `5m`. */
export function until(ms: number): string {
  const min = Math.max(0, Math.floor(ms / 60_000))
  const hours = Math.floor(min / 60)
  if (hours >= 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`
  return hours > 0 ? `${hours}h ${min % 60}m` : `${min}m`
}

/** The limits whose window has not reset yet: a kept reading past its reset says nothing. */
export function current(limits: readonly Limit[], now: number): Limit[] {
  return limits.filter(l => l.resetsAt === undefined || Date.parse(l.resetsAt) > now)
}

function meter(pct: number, color: Color): Run[] {
  const filled = pct <= 0 ? 0 : Math.max(1, Math.min(10, Math.round(pct / 10)))
  return [
    { text: '█'.repeat(filled), sgr: color.on },
    { text: '░'.repeat(10 - filled), sgr: color.off },
    { text: ` ${pct}%`, sgr: color.on },
  ]
}

function plan(label: string, limit: Limit | undefined, now: number): Run[] {
  const head: Run = { text: `${label} `, sgr: LABEL }
  if (limit === undefined) return [head, { text: 'after next reply', sgr: LABEL }]
  const pct = Math.round(Math.max(0, Math.min(100, limit.percentUsed)))
  const runs = [head, ...meter(pct, pct >= 90 ? RED : BLUE)]
  const reset = limit.resetsAt === undefined ? NaN : Date.parse(limit.resetsAt)
  if (!Number.isNaN(reset)) runs.push({ text: ` (resets in ${until(reset - now)})`, sgr: LABEL })
  return runs
}

function line(parts: Run[][]): Run[] {
  return parts.filter(part => part.length > 0).flatMap((part, i) => (i === 0 ? part : [{ text: ' │ ', sgr: LABEL }, ...part]))
}

function hudRows(s: Snapshot, set: Settings, windows: Windows): Rows {
  const on = set.shown
  const now = s.now ?? 0

  const name = modelName(s.model)
  const git = on.branch && s.branch ? ` git:(${s.branch}${s.isDirty ? '*' : ''})` : ''
  const head = line([
    on.model && name !== null ? [{ text: `[${name}]`, sgr: MODEL }] : [],
    on.dir ? [{ text: directoryDisplay(s.cwd, s.dirRoot), sgr: FOLDER }, { text: git, sgr: LABEL }] : [],
  ])

  const pct = percent(s.tokens ?? 0, denominator(set.contextWindow, s.window, windows))
  const limits = current(s.limits, now)
  const usage = line([
    on.bar && pct !== null
      ? [{ text: 'Context ', sgr: LABEL }, ...meter(pct, pct >= 90 ? RED : pct >= 70 ? YELLOW : GREEN)]
      : [],
    on.rate ? plan('Usage 5h', limits.find(l => l.kind === 'five_hour'), now) : [],
    on.rate ? plan('Weekly', limits.find(l => l.kind === 'seven_day'), now) : [],
  ])

  const drawn: Rows = [head, usage]
  const t = s.totals?.session
  if (on.totals && t !== undefined) {
    const cache = t.cacheRead + t.cacheWrite
    const all = t.input + t.output + cache
    drawn.push([
      { text: `Tokens ${short(all)} (in: ${short(t.input)}, out: ${short(t.output)}, cache: ${short(cache)})`, sgr: LABEL },
    ])
  }
  return drawn
}

/** The rows of whichever layout the settings pick. */
export function draw(s: Snapshot, set: Settings, windows: Windows): Rows {
  return set.layout === 'hud' ? hudRows(s, set, windows) : rows(s, set, windows)
}
