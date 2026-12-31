import { expect, test } from 'claude-code/testing'

import { colorOf, dimmed, inlineColumns, litPixels, meterSvg, pixelColor, pixelRows, PALETTES } from './meter'
import type { Meter } from './meter'

const meter = (percent: number, blocks = 5): Meter => ({ label: '5h', percent, blocks, detail: '', colors: PALETTES.fiveHour })

test('the shade moves with the percent, through each color of the palette', () => {
  const [calm, busy, high, critical] = PALETTES.fiveHour
  expect([0, 50, 75, 90, 100].map(p => colorOf(meter(p)))).toEqual([calm, busy, high, critical, critical])
  expect(colorOf(meter(25))).toBe('#7b64ff')
  expect(new Set([10, 20, 30].map(p => colorOf(meter(p)))).size).toBe(3)
})

test('each meter has its own colors until red', () => {
  const all = Object.values(PALETTES)
  for (const stage of [0, 1, 2] as const) expect(new Set(all.map(p => p[stage])).size).toBe(all.length)
  expect(new Set(all.map(p => p[3])).size).toBe(1)
})

test('any use lights a pixel, and only 100% lights them all', () => {
  expect([0, 1, 52, 99, 100].map(p => litPixels(meter(p)))).toEqual([0, 1, 23, 44, 45])
})

test('the drawing has every pixel, and the newest one blinks', () => {
  const { source, width, height } = meterSvg(meter(52))
  expect([width, height]).toEqual([67, 11])
  expect(source.split('<rect').length - 1).toBe(45)
  expect(source.split('fill-opacity').length - 1).toBe(45 - 23)
  expect(source.split('class="tip"').length - 1).toBe(1)
  expect(meterSvg(meter(0)).source).not.toContain('class=')
  expect(meterSvg(meter(100)).source).not.toContain('class="tip"')
})

test('a terminal draws the same pixels, three rows of blocks', () => {
  const rows = pixelRows(meter(52), null)
  const text = rows.map(runs => runs.map(run => run.text).join(''))
  expect(text).toEqual(Array(3).fill('■■■ ■■■ ■■■ ■■■ ■■■'))
  // 23 of 45 lit: seven whole columns, then two pixels from the bottom of the eighth.
  const lit = colorOf(meter(52))
  const count = rows.map(runs => runs.filter(r => r.color === lit).reduce((n, r) => n + r.text.split('■').length - 1, 0))
  expect(count).toEqual([7, 8, 8])
})

test('the wave dips a lit column and the newest pixel blinks', () => {
  const m = meter(52)
  const lit = colorOf(m)
  expect(pixelColor(m, 0, 0, 240)).toBe(dimmed(lit, 0.45))
  expect(pixelColor(m, 0, 0, 1_000)).toBe(lit)
  expect([pixelColor(m, 7, 1, 100), pixelColor(m, 7, 1, 600)]).toEqual([lit, dimmed(lit, 0.35)])
  expect(pixelColor(m, 14, 0, 240)).toBe(dimmed(lit, 0.28))
})

test('the width of the meters side by side', () => {
  const m = { ...meter(52), detail: 'resets in 1h 2m' }
  expect(inlineColumns([m], 3)).toBe('5h '.length + 19 + ' 52%  resets in 1h 2m'.length)
  expect(inlineColumns([m, '7d after next reply'], 3)).toBe(inlineColumns([m], 3) + 3 + 19)
})
