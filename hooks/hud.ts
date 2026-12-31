// The hud layout: model and folder, pixel battery meters for context and plan limits, session tokens.
import type { Limit, Snapshot } from '../types'
import { denominator, directoryDisplay, modelName, percent, rows } from './format'
import type { Rows, Run, Settings, Windows } from './format'
import { colorOf, fills, PALETTES } from './meter'
import type { Meter } from './meter'

const rgb = (r: number, g: number, b: number) => `38;2;${r};${g};${b}`
const MODEL = rgb(59, 142, 234)
const FOLDER = rgb(204, 153, 0)
const LABEL = rgb(128, 128, 128)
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

const sgrOf = (hex: string) => rgb(...([1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]))

function planMeter(label: string, blocks: number, colors: Meter['colors'], limit: Limit | undefined, now: number): Meter | string {
  if (limit === undefined) return `${label} after next reply`
  const reset = limit.resetsAt === undefined ? NaN : Date.parse(limit.resetsAt)
  const percent = Math.round(Math.max(0, Math.min(100, limit.percentUsed)))
  return { label, percent, blocks, colors, detail: Number.isNaN(reset) ? '' : `resets in ${until(reset - now)}` }
}

/** The meters to draw; a string stands for one with no reading yet. */
function metersOf(s: Snapshot, set: Settings, windows: Windows): (Meter | string)[] {
  const out: (Meter | string)[] = []
  const window = denominator(set.contextWindow, s.window, windows)
  const used = s.tokens ?? 0
  const pct = percent(used, window)
  if (set.shown.bar && pct !== null && window !== null) {
    const detail = `${short(used)} / ${short(window.tokens)}`
    out.push({ label: 'Context', percent: pct, blocks: 10, colors: PALETTES.context, detail })
  }
  if (set.shown.rate) {
    const now = s.now ?? 0
    const limits = current(s.limits, now)
    const find = (kind: string) => limits.find(l => l.kind === kind)
    out.push(planMeter('5h', 5, PALETTES.fiveHour, find('five_hour'), now))
    out.push(planMeter('7d', 7, PALETTES.sevenDay, find('seven_day'), now))
  }
  return out
}

/** A meter in characters, for a terminal. */
function meterRuns(m: Meter | string): Run[] {
  if (typeof m === 'string') return [{ text: m, sgr: LABEL }]
  const on = fills(m).filter(fill => fill > 0).length
  const sgr = sgrOf(colorOf(m))
  const runs: Run[] = [
    { text: `${m.label} `, sgr: LABEL },
    { text: '▰'.repeat(on), sgr },
    { text: '▱'.repeat(m.blocks - on), sgr: LABEL },
    { text: ` ${m.percent}%`, sgr },
  ]
  if (m.detail !== '') runs.push({ text: ` (${m.detail})`, sgr: LABEL })
  return runs
}

function line(parts: Run[][]): Run[] {
  return parts.filter(part => part.length > 0).flatMap((part, i) => (i === 0 ? part : [{ text: ' │ ', sgr: LABEL }, ...part]))
}

/** The hud layout in parts: a graphical surface draws the meters as pictures between the two text rows. */
export function hudParts(s: Snapshot, set: Settings, windows: Windows): { head: Run[]; meters: (Meter | string)[]; tokens: Run[] } {
  const on = set.shown

  const name = modelName(s.model)
  const git = on.branch && s.branch ? ` git:(${s.branch}${s.isDirty ? '*' : ''})` : ''
  const head = line([
    on.model && name !== null ? [{ text: `[${name}]`, sgr: MODEL }] : [],
    on.dir ? [{ text: directoryDisplay(s.cwd, s.dirRoot), sgr: FOLDER }, { text: git, sgr: LABEL }] : [],
  ])

  const tokens: Run[] = []
  const t = s.totals?.session
  if (on.totals && t !== undefined) {
    const cache = t.cacheRead + t.cacheWrite
    const all = t.input + t.output + cache
    tokens.push({
      text: `Tokens ${short(all)} (in: ${short(t.input)}, out: ${short(t.output)}, cache: ${short(cache)})`,
      sgr: LABEL,
    })
  }
  return { head, meters: metersOf(s, set, windows), tokens }
}

function hudRows(s: Snapshot, set: Settings, windows: Windows): Rows {
  const { head, meters, tokens } = hudParts(s, set, windows)
  const drawn: Rows = [head, line(meters.map(meterRuns))]
  if (tokens.length > 0) drawn.push(tokens)
  return drawn
}

/** The rows of whichever layout the settings pick. */
export function draw(s: Snapshot, set: Settings, windows: Windows): Rows {
  return set.layout === 'hud' ? hudRows(s, set, windows) : rows(s, set, windows)
}
