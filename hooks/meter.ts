// The pixel battery meters of the hud layout: what each one shows, its colors, and its drawing.

/** One meter: `percent` used, over `blocks` equal blocks. `detail` is the written figure after the percent. */
export type Meter = { label: string; percent: number; blocks: number; detail: string; colors: Palette }

/** The colors a meter blends through as it fills, one for each of `STOPS`. */
type Palette = readonly [calm: string, busy: string, high: string, critical: string]

/** The percent at which the meter is exactly each color of its palette; past the last it stays there. */
const STOPS = [0, 50, 75, 90] as const

// Flat, bright colors, a family for each meter; all end in red, so red always means nearly out.
export const PALETTES = {
  context: ['#d4f53c', '#ffd60a', '#ff8a1f', '#ff3b30'],
  fiveHour: ['#5b6cff', '#9b5cff', '#ff4fa3', '#ff3b30'],
  sevenDay: ['#efe8dc', '#ffc49b', '#ff5a1f', '#ff3b30'],
} as const satisfies Record<string, Palette>

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + 2 * i, 3 + 2 * i), 16)

/** The meter's color at its percent: the shade moves with every step between two stops. */
export function colorOf(m: Meter): string {
  const next = STOPS.findIndex(stop => stop > m.percent)
  if (next === -1) return m.colors[3]
  const from = m.colors[next - 1] ?? m.colors[0]
  const to = m.colors[next] ?? m.colors[3]
  const start = STOPS[next - 1] ?? 0
  const share = Math.max(0, (m.percent - start) / ((STOPS[next] ?? 100) - start))
  const mixed = [0, 1, 2].map(i => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * share))
  return `#${mixed.map(v => v.toString(16).padStart(2, '0')).join('')}`
}

/** A block is a square grid of pixels, `SIDE` by `SIDE`. */
const SIDE = 3
const PIXEL = 3
const PIXEL_GAP = 1
const BLOCK_GAP = 3
const BLOCK_WIDTH = SIDE * (PIXEL + PIXEL_GAP) - PIXEL_GAP

// A dip in brightness travels along the lit columns, and the newest pixel blinks.
const STYLE =
  '<style>.wave{animation:wave 3s linear infinite}.tip{animation:tip 1s steps(1) infinite}' +
  '@keyframes wave{0%,16%,100%{opacity:1}8%{opacity:.45}}@keyframes tip{50%{opacity:.25}}' +
  '@media (prefers-reduced-motion:reduce){.wave,.tip{animation:none}}</style>'

/** The pixels to light: any use shows at least one, and only 100% lights them all. */
export function litPixels(m: Meter, perBlock = SIDE * SIDE): number {
  const total = m.blocks * perBlock
  if (m.percent <= 0) return 0
  if (m.percent >= 100) return total
  return Math.max(1, Math.min(total - 1, Math.round((m.percent * total) / 100)))
}

/** The meter as an SVG: blocks of pixels that light column by column, each column from the bottom. */
export function meterSvg(m: Meter): { source: string; width: number; height: number } {
  const color = colorOf(m)
  const lit = litPixels(m)
  const width = m.blocks * (BLOCK_WIDTH + BLOCK_GAP) - BLOCK_GAP
  const height = BLOCK_WIDTH
  const pixel = (x: number, y: number, attributes: string) =>
    `<rect x="${x}" y="${y}" width="${PIXEL}" height="${PIXEL}" fill="${color}"${attributes}/>`
  const columns = Array.from({ length: m.blocks * SIDE }, (_, column) => {
    const x = Math.floor(column / SIDE) * (BLOCK_WIDTH + BLOCK_GAP) + (column % SIDE) * (PIXEL + PIXEL_GAP)
    const on: string[] = []
    const rest: string[] = []
    for (let row = 0; row < SIDE; row++) {
      const y = (SIDE - 1 - row) * (PIXEL + PIXEL_GAP)
      const index = column * SIDE + row
      if (index >= lit) rest.push(pixel(x, y, ' fill-opacity="0.18"'))
      else if (index === lit - 1 && lit < m.blocks * SIDE * SIDE) rest.push(pixel(x, y, ' class="tip"'))
      else on.push(pixel(x, y, ''))
    }
    const delay = Math.round(column * 40) / 1000
    const wave = on.length === 0 ? '' : `<g class="wave" style="animation-delay:${delay}s">${on.join('')}</g>`
    return wave + rest.join('')
  })
  const source =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    STYLE +
    columns.join('') +
    '</svg>'
  return { source, width, height }
}

/** A color at part of its brightness: what a terminal shows for a see-through pixel. */
export function dimmed(hex: string, share: number): string {
  const scaled = [0, 1, 2].map(i => Math.round(channel(hex, i) * share))
  return `#${scaled.map(v => v.toString(16).padStart(2, '0')).join('')}`
}

// The same timing as the SVG's CSS; a block is as wide as three of its columns.
const WAVE_MS = 3_000
const WAVE_STEP_MS = 120
const DIP_MS = 480
const BLINK_MS = 1_000

/**
 * A terminal meter's color block by block, `ms` into the animation, or at rest when `ms` is null. A block
 * partly used is darker than a full one; a dip travels along the used blocks and the newest one blinks.
 */
export function blockColors(m: Meter, ms: number | null): string[] {
  const color = colorOf(m)
  const level = (Math.max(0, Math.min(100, m.percent)) * m.blocks) / 100
  const used = Math.ceil(level)
  return Array.from({ length: m.blocks }, (_, i) => {
    if (i >= used) return dimmed(color, 0.28)
    const share = Math.min(1, level - i)
    const still = share === 1 ? color : dimmed(color, 0.5 + 0.5 * share)
    if (ms === null) return still
    if (i === used - 1 && m.percent < 100) return ms % BLINK_MS < BLINK_MS / 2 ? still : dimmed(color, 0.35)
    const phase = (((ms - i * WAVE_STEP_MS) % WAVE_MS) + WAVE_MS) % WAVE_MS
    if (phase >= DIP_MS) return still
    return dimmed(still, 1 - 0.55 * (1 - Math.abs(phase - DIP_MS / 2) / (DIP_MS / 2)))
  })
}

/** The columns a terminal meter's line takes: label, blocks, percent and figures. */
function columnsOf(m: Meter | string): number {
  if (typeof m === 'string') return m.length
  const detail = m.detail === '' ? 0 : m.detail.length + 2
  return m.label.length + 1 + m.blocks + 1 + `${m.percent}%`.length + detail
}

/**
 * The meters with as much of their figures as lets them stand side by side in `columns`, `gap` between
 * them: all of them, then the bare time and token count, then none.
 */
export function fitMeters(meters: readonly (Meter | string)[], columns: number, gap: number): (Meter | string)[] {
  const figures = (change: (detail: string) => string) =>
    meters.map(m => (typeof m === 'string' ? m : { ...m, detail: change(m.detail) }))
  const fits = (list: (Meter | string)[]) =>
    list.reduce((sum, m) => sum + columnsOf(m), gap * Math.max(0, list.length - 1)) <= columns
  const short = figures(detail => detail.replace(/^resets in /, '').replace(/ \/ .*$/, ''))
  return [figures(detail => detail), short].find(fits) ?? figures(() => '')
}
