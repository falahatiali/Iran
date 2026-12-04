/* Deterministic "of the day" choices: the same date gives every reader the same pick, a new date a new one. */

/** A small integer hash (FNV-1a over the string), stable across runtimes. */
export function hash(s: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) }
  return h >>> 0
}

/** Index into a list of `n` items for a given day and purpose ("fal", "bayt", …). */
export const pickIndex = (n: number, dayNum: number, salt: string) => (n <= 0 ? -1 : hash(`${salt}:${dayNum}`) % n)
