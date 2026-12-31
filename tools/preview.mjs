// Writes docs/preview.svg, the picture in the README, from the meters the mod draws.
// Run from the repository root: node tools/preview.mjs   (Node 22.18 or later)
import { writeFileSync } from 'node:fs'

import { colorOf, meterSvg, PALETTES } from '../hooks/meter.ts'

const WIDTH = 960
/** A monospace character at 13px, so text can be placed without measuring it. */
const CHAR = 7.8
const GREY = '#8a8a8a'

const text = (x, y, value, color = GREY, extra = '') =>
  `<text x="${x}" y="${y}" fill="${color}"${extra} xml:space="preserve">${value}</text>`

/** One meter from `x`: label, pixels, percent, figures. Returns its drawing and where it ends. */
function meter(x, y, label, percent, blocks, colors, detail) {
  const m = { label, percent, blocks, colors, detail }
  const drawing = meterSvg(m)
  const bar = x + label.length * CHAR + 8
  const figure = bar + drawing.width + 8
  const after = figure + `${percent}%`.length * CHAR + 12
  return {
    svg:
      text(x, y, label) +
      drawing.source.replace('<svg ', `<svg x="${bar}" y="${y - 10}" `) +
      text(figure, y, `${percent}%`, colorOf(m), ' font-weight="bold"') +
      text(after, y, detail),
    end: after + detail.length * CHAR,
  }
}

/** The three meters on one line from `x`. */
function line(y, context, five, seven, figures) {
  let x = 20
  return [
    ['Context', context, 10, PALETTES.context, figures[0]],
    ['5h', five, 5, PALETTES.fiveHour, figures[1]],
    ['7d', seven, 7, PALETTES.sevenDay, figures[2]],
  ]
    .map(([label, percent, blocks, colors, detail]) => {
      const drawn = meter(x, y, label, percent, blocks, colors, detail)
      x = drawn.end + 26
      return drawn.svg
    })
    .join('')
}

const panel = (y, height) =>
  `<rect x="8" y="${y}" width="${WIDTH - 16}" height="${height}" rx="10" fill="#1f1f1f" stroke="#3a3a3a"/>`
const levels = [15, 55, 80, 95]

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="248" viewBox="0 0 ${WIDTH} 248" ` +
  `font-family="ui-monospace, 'Cascadia Mono', Consolas, monospace" font-size="13">` +
  panel(8, 84) +
  text(20, 32, '[Sonnet 5.6]', '#3b8eea') +
  text(20 + 13 * CHAR, 32, '│') +
  text(20 + 15 * CHAR, 32, 'my-project', '#cc9900') +
  text(20 + 26 * CHAR, 32, 'git:(main)') +
  line(56, 62, 35, 81, ['620k / 1.0M', 'resets in 3h 12m', 'resets in 2d 4h']) +
  text(20, 80, 'Tokens 4.8M (in: 102, out: 56k, cache: 4.7M)') +
  text(8, 116, 'Each meter has its own colors. The shade moves with the level and ends in red.') +
  panel(126, 114) +
  levels.map((level, i) => line(150 + i * 25, level, level, level, ['', '', ''])).join('') +
  '</svg>\n'

writeFileSync(new URL('../docs/preview.svg', import.meta.url), svg)
