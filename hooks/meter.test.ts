import { expect, test } from 'claude-code/testing'

import { blockColors, colorOf, dimmed, fitMeters, litPixels, meterSvg, PALETTES } from './meter'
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

test('a terminal draws one color a block, a partly used one darker', () => {
  const lit = colorOf(meter(52))
  const off = dimmed(lit, 0.28)
  // 52% of 5 blocks: two full, 0.6 of the third.
  expect(blockColors(meter(52), null)).toEqual([lit, lit, dimmed(lit, 0.8), off, off])
  expect(blockColors(meter(0), null)).toEqual(Array(5).fill(dimmed(colorOf(meter(0)), 0.28)))
  expect(blockColors(meter(100), null)).toEqual(Array(5).fill(colorOf(meter(100))))
})

test('the wave dips a used block and the newest one blinks', () => {
  const m = meter(52)
  const lit = colorOf(m)
  expect(blockColors(m, 240)[0]).toBe(dimmed(lit, 0.45))
  expect(blockColors(m, 1_000)[0]).toBe(lit)
  expect([blockColors(m, 100)[2], blockColors(m, 600)[2]]).toEqual([dimmed(lit, 0.8), dimmed(lit, 0.35)])
  expect(blockColors(m, 240)[4]).toBe(dimmed(lit, 0.28))
})

test('figures shorten so the meters stay side by side', () => {
  const list = [
    { ...meter(52, 10), label: 'Context', detail: '520k / 1.0M' },
    { ...meter(10), detail: 'resets in 2h 45m' },
  ]
  const details = (columns: number) => fitMeters(list, columns, 3).map(m => (typeof m === 'string' ? m : m.detail))
  expect(details(68)).toEqual(['520k / 1.0M', 'resets in 2h 45m'])
  expect(details(67)).toEqual(['520k', '2h 45m'])
  expect(details(40)).toEqual(['', ''])
})
