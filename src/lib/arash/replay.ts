/* The input log of a run and its replay. The browser records what the player did as whole numbers, four per event
 * (tick, command, a, b), in the order it happened; the server plays the same log through the same simulation and
 * keeps its own result. A log that is not well-formed is refused before a single step is made. */
import type { FlightStage, SiegeStage } from './content'
import { CMD, createSim, resultOf, step, type InputEvent, type RunConfig, type RunResult } from './sim'

/** the most events a log may carry: a ten-minute stage played frantically stays far below it */
export const MAX_EVENTS = 24_000
const MAX_CMD = CMD.breath

/** Turns the flat array a browser sends into events, or says why it cannot be one. */
export function parseLog(flat: unknown, maxTicks: number): InputEvent[] | null {
  if (!Array.isArray(flat) || flat.length % 4 !== 0 || flat.length > MAX_EVENTS * 4) return null
  const out: InputEvent[] = []
  let last = 1
  for (let i = 0; i < flat.length; i += 4) {
    const t = flat[i] as unknown, c = flat[i + 1] as unknown, a = flat[i + 2] as unknown, b = flat[i + 3] as unknown
    if (!Number.isInteger(t) || !Number.isInteger(c) || !Number.isInteger(a) || !Number.isInteger(b)) return null
    const tick = t as number, cmd = c as number
    if (tick < last || tick > maxTicks || cmd < 0 || cmd > MAX_CMD) return null
    if (Math.abs(a as number) > 100_000 || (b as number) < 0 || (b as number) > 100_000) return null
    last = tick
    out.push([tick, cmd, a as number, b as number])
  }
  return out
}

/** Plays a whole log. The run ends by itself (won, lost, or out of time); steps after the last event are made
 * without input, so a browser that stopped sending cannot keep a run open. */
export function replay(stage: SiegeStage | FlightStage, cfg: RunConfig, log: readonly InputEvent[]): RunResult {
  const sim = createSim(stage, cfg)
  let i = 0
  const none: InputEvent[] = []
  while (!sim.over) {
    const tick = sim.tick + 1
    let cmds = none
    if (i < log.length && log[i]![0] === tick) {
      const from = i
      while (i < log.length && log[i]![0] === tick) i++
      cmds = log.slice(from, i)
    }
    step(sim, cmds)
  }
  return resultOf(sim)
}

/** The recorder the page uses: it stamps each command with the tick it will act in. */
export function recorder() {
  const flat: number[] = []
  let pending: InputEvent[] = []
  return {
    flat,
    /** queue a command for the next step */
    push(cmd: number, a = 0, b = 0) { pending.push([0, cmd, a | 0, b | 0]) },
    /** the commands of the step about to be made, stamped and written to the log */
    take(tick: number): InputEvent[] {
      if (!pending.length) return pending
      const out = pending.map((e) => [tick, e[1], e[2], e[3]] as const)
      pending = []
      if (flat.length < MAX_EVENTS * 4) for (const e of out) flat.push(e[0], e[1], e[2], e[3])
      return out
    },
  }
}
export type Recorder = ReturnType<typeof recorder>
