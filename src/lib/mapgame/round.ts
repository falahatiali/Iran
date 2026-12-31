/* One round of the map game: ten questions, one point for each found at the first tap. The score (0..10) and the
 * number of questions are what the public table expects (src/lib/leaderboard/rules.ts), whatever the kind. */
import { shuffle } from '../play/rng'

export const ROUNDS = 10
export type RoundKind = 'mix' | 'province' | 'city' | 'county' | 'town' | 'village'
export interface Question {
  type: 'province' | 'city' | 'county' | 'town' | 'village'
  slug: string
  /** «مگه داریم؟»: an invented name is asked; `slug` (a real place) only says which part of the map is shown */
  fake?: string
}

/** `n` cities, easy first: from the 20 largest, from the next 30, then from the rest */
function pickCities(cities: readonly string[], n: number, random: () => number): string[] {
  const big = Math.ceil(n * 0.4), mid = Math.ceil(n * 0.4)
  return [
    ...shuffle(cities.slice(0, 20), random).slice(0, big),
    ...shuffle(cities.slice(20, 50), random).slice(0, mid),
    ...shuffle(cities.slice(50), random).slice(0, n - big - mid),
  ]
}

/** `cities` are the big cities, largest first (for a county, town or village round: the places that may be asked);
 * a mixed round alternates, province first */
export function makeRound(kind: RoundKind, provinces: readonly string[], cities: readonly string[], random: () => number = Math.random): Question[] {
  if (kind === 'county' || kind === 'town' || kind === 'village') return shuffle(cities, random).slice(0, ROUNDS).map((slug) => ({ type: kind, slug }))
  const nCity = kind === 'city' ? ROUNDS : kind === 'mix' ? ROUNDS / 2 : 0
  const p: Question[] = shuffle(provinces, random).slice(0, ROUNDS - nCity).map((slug) => ({ type: 'province', slug }))
  const c: Question[] = pickCities(cities, nCity, random).map((slug) => ({ type: 'city', slug }))
  if (kind !== 'mix') return kind === 'city' ? c : p
  return p.flatMap((q, i) => [q, c[i]])
}

/** «مگه داریم؟»: the same round with `n` of its questions (never the first) asking for a place that does not exist */
export function withFakes(round: readonly Question[], fakes: readonly string[], n: number, random: () => number = Math.random): Question[] {
  const names = shuffle(fakes, random)
  const at = new Set(shuffle(round.map((_, i) => i).slice(1), random).slice(0, Math.min(n, names.length)))
  let k = 0
  return round.map((q, i) => (at.has(i) ? { ...q, fake: names[k++] } : q))
}
