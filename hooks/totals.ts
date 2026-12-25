// Token and cost totals, for this session and for today across sessions.
// Each session writes only its own keys in `$.store`, so two sessions never overwrite each other.
import type { EngineInterface } from 'claude-code'

import type { Tally, Totals } from '../types'

export type Entry = Tally & { seenUsd: number }

export type StepUsage = {
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens: number
  cache_read_input_tokens: number
}

const PREFIX = 'day:'
/** Days kept in the store, which holds 4 MiB at most. */
export const KEEP_DAYS = 30
const DAY_MS = 86_400_000
export const ZERO: Tally = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, usd: 0 }

/** The local calendar day, `2026-12-25`. */
export function dayOf(ms: number): string {
  const d = new Date(ms)
  const two = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

export function sum(entries: readonly Tally[]): Tally {
  return entries.reduce<Tally>(
    (a, b) => ({
      input: a.input + b.input,
      output: a.output + b.output,
      cacheRead: a.cacheRead + b.cacheRead,
      cacheWrite: a.cacheWrite + b.cacheWrite,
      usd: a.usd + b.usd,
    }),
    ZERO,
  )
}

/**
 * Adds one request's tokens, and the cost since `seenUsd`, to an entry. The session's cost is a
 * running total: a lower value than last seen means it started over, so all of it is new.
 */
export function add(entry: Entry, usage: StepUsage | null, usd: number | null): Entry {
  const spent = usd === null ? 0 : usd >= entry.seenUsd ? usd - entry.seenUsd : usd
  return {
    input: entry.input + (usage?.input_tokens ?? 0),
    output: entry.output + (usage?.output_tokens ?? 0),
    cacheRead: entry.cacheRead + (usage?.cache_read_input_tokens ?? 0),
    cacheWrite: entry.cacheWrite + (usage?.cache_creation_input_tokens ?? 0),
    usd: entry.usd + spent,
    seenUsd: usd ?? entry.seenUsd,
  }
}

let queue: Promise<unknown> = Promise.resolve()

/**
 * Records a request (or, with `usage` null, just the cost so far) and resolves the new totals,
 * or null when the store or the session could not be read. Calls run one at a time, as parallel
 * subagents finish together. `isBaseline` marks the current cost as already counted: a resumed
 * session's earlier spend is not today's. Never throws.
 */
export function record($: EngineInterface, usage: StepUsage | null, isBaseline = false): Promise<Totals | null> {
  const run = async (): Promise<Totals | null> => {
    try {
      const id = await $.session.id()
      const now = await $.clock.now()
      const usd = (await $.session.usage()).cost?.usd ?? null
      const key = `${PREFIX}${dayOf(now)}:${id}`
      const all = (await $.store.keys()).filter(k => k.startsWith(PREFIX))
      const mine = all.filter(k => k.endsWith(`:${id}`)).sort()
      const held = (await $.store.get(key)) as Entry | undefined
      // A new day starts from the cost the session's last day saw.
      const last = held ?? (mine.length > 0 ? ((await $.store.get(mine[mine.length - 1]!)) as Entry) : undefined)
      const start: Entry = held ?? { ...ZERO, seenUsd: last?.seenUsd ?? (isBaseline ? (usd ?? 0) : 0) }
      const entry = add(start, usage, isBaseline && last === undefined ? null : usd)
      await $.store.set(key, entry)

      const oldest = `${PREFIX}${dayOf(now - KEEP_DAYS * DAY_MS)}`
      for (const k of all) if (k < oldest) await $.store.delete(k)

      const read = async (keys: string[]) =>
        sum(await Promise.all(keys.map(async k => (k === key ? entry : ((await $.store.get(k)) as Entry)))))
      const keys = all.includes(key) ? all : [...all, key]
      return {
        session: await read(keys.filter(k => k.endsWith(`:${id}`) && k >= oldest)),
        today: await read(keys.filter(k => k.startsWith(`${PREFIX}${dayOf(now)}:`))),
      }
    } catch {
      return null
    }
  }
  const next = queue.then(run)
  queue = next
  return next
}
