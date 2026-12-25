import { expect, test } from 'claude-code/testing'

import { add, dayOf, sum, ZERO } from './totals'

const usage = { input_tokens: 10, output_tokens: 5, cache_creation_input_tokens: 3, cache_read_input_tokens: 100 }

  test('add counts the tokens and only the cost since last seen', () => {
    const one = add({ ...ZERO, seenUsd: 1 }, usage, 1.5)
    expect(one).toEqual({ input: 10, output: 5, cacheRead: 100, cacheWrite: 3, usd: 0.5, seenUsd: 1.5 })
  })

  test('a cost that started over counts in full', () => {
    expect(add({ ...ZERO, seenUsd: 4 }, null, 0.25).usd).toBe(0.25)
  })

  test('an unknown cost changes nothing', () => {
    expect(add({ ...ZERO, seenUsd: 4 }, null, null).seenUsd).toBe(4)
  })

  test('sum adds entries', () => {
    const entry = add({ ...ZERO, seenUsd: 0 }, usage, 1)
    expect(sum([entry, entry]).cacheRead).toBe(200)
  })

  test('dayOf gives the local day', () => {
    expect(dayOf(new Date(2026, 11, 25, 23, 59).getTime())).toBe('2026-12-25')
  })
