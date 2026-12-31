import { expect, test } from 'claude-code/testing'

import { colorOf, fills, litPixels, meterSvg, PALETTES } from './meter'
import type { Meter } from './meter'

const meter = (percent: number, blocks = 5): Meter => ({ label: '5h', percent, blocks, detail: '', colors: PALETTES.fiveHour })

test('blocks fill one after another, the last in part', () => {
  expect(fills(meter(0))).toEqual([0, 0, 0, 0, 0])
  expect(fills(meter(52))).toEqual([1, 1, 0.6, 0, 0])
  expect(fills(meter(100, 7))).toEqual([1, 1, 1, 1, 1, 1, 1])
})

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
