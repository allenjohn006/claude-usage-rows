// Writes the pictures in the README from the meters the mod draws: docs/preview.svg (the IDE panel)
// and docs/preview-terminal.svg (a terminal).
// Run from the repository root: node tools/preview.mjs   (Node 22.18 or later)
import { writeFileSync } from 'node:fs'

import { blockColors, colorOf, meterSvg, PALETTES } from '../hooks/meter.ts'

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

// The terminal draws text: one column a character, and each block of a meter is the character
// U+25A6, drawn here as a ruled square so the picture does not depend on the reader's fonts.
const at = column => 20 + column * CHAR
const TERMINAL = '#0c0c0c'

function block(column, y, color, animation) {
  const x = at(column) + 0.4
  const rules = [1, 2]
    .map(i => `M${x + (7 * i) / 3} ${y - 8}v7M${x} ${y - 8 + (7 * i) / 3}h7`)
    .join('')
  return `<g${animation}><rect x="${x}" y="${y - 8}" width="7" height="7" fill="${color}"/>` +
    `<path d="${rules}" stroke="${TERMINAL}" stroke-width="0.6"/></g>`
}

function terminalLine(y, meters) {
  let column = 0
  let svg = ''
  for (const m of meters) {
    const used = Math.ceil((m.percent * m.blocks) / 100)
    svg += text(at(column), y, m.label)
    column += m.label.length + 1
    blockColors(m, null).forEach((color, i) => {
      const animation =
        i >= used ? '' : i === used - 1 ? ' class="tip"' : ` class="wave" style="animation-delay:${(i * 120) / 1000}s"`
      svg += block(column + i, y, color, animation)
    })
    column += m.blocks + 1
    svg += text(at(column), y, `${m.percent}%`, colorOf(m), ' font-weight="bold"')
    column += `${m.percent}%`.length + 2
    svg += text(at(column), y, m.detail)
    column += m.detail.length + 3
  }
  return svg
}

const rule = y => `<path d="M16 ${y}H${WIDTH - 16}" stroke="#777"/>`
const terminal =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="140" viewBox="0 0 ${WIDTH} 140" ` +
  `font-family="ui-monospace, 'Cascadia Mono', Consolas, monospace" font-size="13">` +
  '<style>.wave{animation:wave 3s linear infinite}.tip{animation:tip 1s steps(1) infinite}' +
  '@keyframes wave{0%,16%,100%{opacity:1}8%{opacity:.45}}@keyframes tip{50%{opacity:.35}}' +
  '@media (prefers-reduced-motion:reduce){.wave,.tip{animation:none}}</style>' +
  `<rect x="8" y="8" width="${WIDTH - 16}" height="124" rx="8" fill="${TERMINAL}" stroke="#3a3a3a"/>` +
  text(at(0), 32, '[Sonnet 5.6]', '#3b8eea') +
  text(at(13), 32, '│') +
  text(at(15), 32, 'my-project', '#cc9900') +
  text(at(26), 32, 'git:(main)') +
  terminalLine(52, [
    { label: 'Context', percent: 62, blocks: 10, colors: PALETTES.context, detail: '620k / 1.0M' },
    { label: '5h', percent: 35, blocks: 5, colors: PALETTES.fiveHour, detail: 'resets in 3h 12m' },
    { label: '7d', percent: 81, blocks: 7, colors: PALETTES.sevenDay, detail: 'resets in 2d 4h' },
  ]) +
  text(at(0), 72, 'Tokens 4.8M (in: 102, out: 56k, cache: 4.7M)') +
  rule(88) +
  text(at(0), 104, '❯', '#ddd') +
  rule(114) +
  '</svg>\n'

writeFileSync(new URL('../docs/preview-terminal.svg', import.meta.url), terminal)
