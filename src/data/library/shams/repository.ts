/** Vite code-split chunked loader for Divan-e Shams (65 compact chunks of 50 ghazals each). */
import { SHAMS_COUNT } from './paths'
import type { ShamsGhazal } from './types'

const CHUNK_SIZE = 50
const chunks = import.meta.glob<{ default: Record<string, ShamsGhazal> }>('./text/chunks/*.json')
const cache = new Map<string, Record<string, ShamsGhazal>>()

export async function loadShamsGhazal(n: number): Promise<ShamsGhazal | null> {
  if (!Number.isInteger(n) || n < 1 || n > SHAMS_COUNT) return null
  const cIdx = Math.floor((n - 1) / CHUNK_SIZE) + 1
  const key = `./text/chunks/c${String(cIdx).padStart(2, '0')}.json`
  let bucket = cache.get(key)
  if (!bucket) {
    const loader = chunks[key]
    if (!loader) return null
    const mod = await loader()
    bucket = mod.default
    cache.set(key, bucket)
  }
  return bucket[String(n)] ?? null
}
