/** Vite code-split per-ghazal loader (one tiny chunk per ghazal). */
import { GHAZALIYAT_COUNT } from './paths'
import type { SaadiGhazal } from './types'

const files = import.meta.glob<{ default: SaadiGhazal }>('./text/ghazals/*.json')

export async function loadSaadiGhazal(n: number): Promise<SaadiGhazal | null> {
  if (!Number.isInteger(n) || n < 1 || n > GHAZALIYAT_COUNT) return null
  const loader = files[`./text/ghazals/${n}.json`]
  if (!loader) return null
  const mod = await loader()
  return mod.default
}
