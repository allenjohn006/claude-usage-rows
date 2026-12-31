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

/** How full each block is, 0 to 1, first to last: 52% of 5 blocks is 1, 1, 0.6, 0, 0. */
export function fills(m: Meter): number[] {
  const level = (m.percent * m.blocks) / 100
  return Array.from({ length: m.blocks }, (_, i) => Math.round(Math.max(0, Math.min(1, level - i)) * 100) / 100)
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
export function litPixels(m: Meter): number {
  const total = m.blocks * SIDE * SIDE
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
