// The battery-style meters of the hud layout: what each one shows, its colors, and its drawing.

/** One meter: `percent` used, over `blocks` equal blocks. `detail` is the written figure after the percent. */
export type Meter = { label: string; percent: number; blocks: number; detail: string; colors: Palette }

/** The color at each stage of filling up. */
type Palette = readonly [calm: string, busy: string, high: string, critical: string]

/** The percent each stage after the first starts at. */
const STAGES = [50, 75, 90] as const

// Each meter has its own family of colors; all end in red, so red always means nearly out.
export const PALETTES = {
  context: ['#34d399', '#a3e635', '#fbbf24', '#f43f5e'],
  fiveHour: ['#a78bfa', '#d15cf5', '#fb6fa9', '#f43f5e'],
  sevenDay: ['#22d3ee', '#4f8dff', '#fb923c', '#f43f5e'],
} as const satisfies Record<string, Palette>

const stageOf = (percent: number) => STAGES.filter(from => percent >= from).length

/** The color of the meter's percent and full blocks. */
export function colorOf(m: Meter): string {
  return m.colors[stageOf(m.percent)] ?? m.colors[3]
}

/** How full each block is, 0 to 1, first to last: 52% of 5 blocks is 1, 1, 0.6, 0, 0. */
export function fills(m: Meter): number[] {
  const level = (m.percent * m.blocks) / 100
  return Array.from({ length: m.blocks }, (_, i) => Math.round(Math.max(0, Math.min(1, level - i)) * 100) / 100)
}

const BLOCK = { width: 11, height: 18, gap: 2, radius: 3 }
/** From the drawing's edge to the blocks: the glow, then the case. */
const GLOW = 2
const INSET = GLOW + 3
/** A block in use shows at least this many pixels, so 1% is not an empty meter. */
const MIN_FILL = 3

/** The meter as an SVG: a tinted case, dim blocks, and each block filled from the bottom. */
export function meterSvg(m: Meter): { source: string; width: number; height: number } {
  const color = colorOf(m)
  // After a full block, the one being filled takes the next stage's color, to stand out.
  const hasFull = m.percent * m.blocks >= 100
  const leading = hasFull ? (m.colors[Math.min(3, stageOf(m.percent) + 1)] ?? color) : color
  const width = m.blocks * (BLOCK.width + BLOCK.gap) - BLOCK.gap + 2 * INSET
  const height = BLOCK.height + 2 * INSET
  const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, opacity = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" fill-opacity="${opacity}"/>`
  const blocks = fills(m).map((fill, i) => {
    const x = INSET + i * (BLOCK.width + BLOCK.gap)
    const empty = rect(x, INSET, BLOCK.width, BLOCK.height, BLOCK.radius, color, 0.14)
    if (fill === 0) return empty
    const h = Math.max(MIN_FILL, Math.round(fill * BLOCK.height * 10) / 10)
    const y = Math.round((INSET + BLOCK.height - h) * 10) / 10
    return empty + rect(x, y, BLOCK.width, h, Math.min(BLOCK.radius, h / 2), fill === 1 ? color : leading)
  })
  const source =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
    rect(0, 0, width, height, 8, color, 0.1) +
    rect(GLOW, GLOW, width - 2 * GLOW, height - 2 * GLOW, 6, color, 0.18) +
    blocks.join('') +
    '</svg>'
  return { source, width, height }
}
