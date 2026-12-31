import { expect, test } from 'claude-code/testing'

import { colorOf, fills, meterSvg, PALETTES } from './meter'
import type { Meter } from './meter'

const meter = (percent: number, blocks = 5): Meter => ({ label: '5h', percent, blocks, detail: '', colors: PALETTES.fiveHour })

test('blocks fill one after another, the last in part', () => {
  expect(fills(meter(0))).toEqual([0, 0, 0, 0, 0])
  expect(fills(meter(52))).toEqual([1, 1, 0.6, 0, 0])
  expect(fills(meter(100, 7))).toEqual([1, 1, 1, 1, 1, 1, 1])
})

test('the color changes at 50, 75 and 90 percent', () => {
  const [calm, busy, high, critical] = PALETTES.fiveHour
  expect([0, 49, 50, 74, 75, 89, 90, 100].map(p => colorOf(meter(p)))).toEqual([
    calm, calm, busy, busy, high, high, critical, critical,
  ])
})

test('each meter has its own colors until red', () => {
  const all = Object.values(PALETTES)
  for (const stage of [0, 1, 2] as const) expect(new Set(all.map(p => p[stage])).size).toBe(all.length)
  expect(new Set(all.map(p => p[3])).size).toBe(1)
})

test('the drawing has a case, a glow, every block, and a sliver at 1%', () => {
  const rects = (percent: number) => meterSvg(meter(percent)).source.split('<rect').length - 1
  expect(rects(0)).toBe(2 + 5)
  expect(rects(1)).toBe(2 + 5 + 1)
  expect(meterSvg(meter(1)).source).toContain('height="3"')
  // With no full block yet, the sliver keeps the meter's own color.
  expect(meterSvg(meter(17)).source).not.toContain(PALETTES.fiveHour[1])
})
