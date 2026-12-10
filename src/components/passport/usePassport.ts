/* React views of the passport. Both are null until mounted, so prerendered HTML never differs from the first
 * client render (the passport lives only in the browser). */
import { useEffect, useState } from 'react'
import { passportStore } from '../../lib/passport/store'
import type { PassportState } from '../../lib/passport/state'
import type { PassportCatalog } from '../../lib/passport/catalog'
import { loadCatalog } from './catalogClient'

/** this device's passport, live across writes and tabs */
export function usePassport(): PassportState | null {
  const [s, setS] = useState<PassportState | null>(null)
  useEffect(() => {
    setS(passportStore.read())
    return passportStore.subscribe(() => setS(passportStore.read()))
  }, [])
  return s
}

/** the catalog: the one given (a route loader's), or fetched once per page load when `enabled`; null until then,
 * and when it could not be fetched */
export function useCatalog(enabled: boolean, given?: PassportCatalog): PassportCatalog | null {
  const [fetched, setFetched] = useState<PassportCatalog | null>(null)
  useEffect(() => {
    if (given || !enabled) return
    let live = true
    loadCatalog().then((x) => { if (live) setFetched(x) }).catch(() => undefined)
    return () => { live = false }
  }, [enabled, given])
  return given ?? fetched
}
