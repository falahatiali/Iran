/* A patient archer that plays a siege by itself: it draws fully, waits for the true-shot window and aims where the
 * nearest soldier will be. The tests of the simulation and of the server play real runs with it. */
import type { SiegeStage } from './content'
import { recorder } from './replay'
import { CMD, createSim, resultOf, step, type RunConfig } from './sim'

export function playBot(stage: SiegeStage, c: RunConfig, opts: { type?: number; idle?: boolean } = {}) {
  const sim = createSim(stage, c), rec = recorder()
  while (!sim.over) {
    if (!opts.idle && sim.end <= 0) {
      const target = sim.ents.filter((e) => e.x < 1260).sort((p, q) => p.x - q.x)[0]
      if (sim.a.aimAt < 0 && sim.a.cool <= 0 && target) rec.push(CMD.aim)
      else if (sim.a.aimAt >= 0 && sim.tick - sim.a.aimAt >= sim.L.drawTicks + 6 && target) {
        const ox = sim.a.x + 4 * sim.a.s, oy = sim.a.gy - 96 * sim.a.s, v = 1230 * 1.25 * sim.L.speed
        let best = -200, miss = 1e9
        for (let mrad = -900; mrad <= 380; mrad += 10) {
          const vx = Math.cos(mrad / 1000) * v, vy = Math.sin(mrad / 1000) * v
          const t = (target.x - target.speed * 0.5 - ox) / vx
          const y = oy + vy * t + 0.5 * 620 * t * t
          const d = Math.abs(y - (target.y - 68 * target.s))
          if (d < miss) { miss = d; best = mrad }
        }
        rec.push(CMD.fire, best, 100 + 1000 * (opts.type ?? 0))
      }
    }
    step(sim, rec.take(sim.tick + 1))
  }
  return { sim, result: resultOf(sim), flat: rec.flat }
}
