/** Vite code-split chunked loader for Nezami's Khamseh (22 compact chunks across 6 parts / 5 Ganj). */
import { isValidKhamsehRef } from './paths'
import type { KhamsehSection } from './types'

const CHUNK_SIZE = 20
const chunks = import.meta.glob<{ default: Record<string, KhamsehSection> }>('./text/chunks/*.json')
const cache = new Map<string, Record<string, KhamsehSection>>()

export async function loadKhamsehSection(g: number, n: number): Promise<KhamsehSection | null> {
  if (!isValidKhamsehRef(g, n)) return null
  const cIdx = Math.floor((n - 1) / CHUNK_SIZE)
  const key = `./text/chunks/g${g}-c${cIdx}.json`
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
