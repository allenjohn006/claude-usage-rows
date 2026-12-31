import { expect, test } from 'claude-code/testing'

import { EMPTY, plain, readSettings } from './format'
import { draw } from './hud'

const now = Date.parse('2026-12-25T12:00:00Z')
const snapshot = {
  ...EMPTY,
  now,
  model: 'claude-sonnet-5-6',
  cwd: '/home/allen',
  window: 1_000_000,
  tokens: 170_000,
  limits: [
    { kind: 'five_hour', percentUsed: 4, resetsAt: '2026-12-25T15:16:00Z' },
    { kind: 'seven_day', percentUsed: 4, resetsAt: '2026-12-30T05:00:00Z' },
  ],
  totals: {
    session: { input: 102, output: 56_000, cacheRead: 4_600_000, cacheWrite: 100_000, usd: 0 },
    today: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, usd: 0 },
  },
}
const set = readSettings({ layout: 'hud', context_window: 'model' })

test('the hud layout shows 10, 5 and 7 blocks with the figures', () => {
  expect(draw(snapshot, set, {}).map(plain)).toEqual([
    '[Sonnet 5.6] │ allen',
    'Context ▰▰▱▱▱▱▱▱▱▱ 17% (170k / 1.0M) │ 5h ▰▱▱▱▱ 4% (resets in 3h 16m) │ 7d ▰▱▱▱▱▱▱ 4% (resets in 4d 17h)',
    'Tokens 4.8M (in: 102, out: 56k, cache: 4.7M)',
  ])
})

test('a limit past its reset is not shown', () => {
  const later = { ...snapshot, now: Date.parse('2026-12-25T16:00:00Z') }
  expect(plain(draw(later, set, {})[1])).toContain('5h after next reply')
})
