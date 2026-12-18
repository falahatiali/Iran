/** Vite code-split chunked loader for Masnavi-ye Ma'navi (50 compact chunks across 6 Daftars). */
import { isValidMasnaviRef } from './paths'
import type { MasnaviSection } from './types'

const CHUNK_SIZE = 20
const chunks = import.meta.glob<{ default: Record<string, MasnaviSection> }>('./text/chunks/*.json')
const cache = new Map<string, Record<string, MasnaviSection>>()

export async function loadMasnaviSection(d: number, n: number): Promise<MasnaviSection | null> {
  if (!isValidMasnaviRef(d, n)) return null
  const cIdx = Math.floor((n - 1) / CHUNK_SIZE)
  const key = `./text/chunks/d${d}-c${cIdx}.json`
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
