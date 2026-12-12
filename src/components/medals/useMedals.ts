/* React views of the reader's medals. Both are empty until mounted, so prerendered HTML never differs from the first
 * client render (the medals live on the account and are read in the browser). */
import { useEffect, useState, useSyncExternalStore } from 'react'
import { medalStore, refreshMedals } from './medalStore'
import { useSession } from '../comments/session'
import { passportStore } from '../../lib/passport/store'
import { stampIds, type PassportState } from '../../lib/passport/state'

const none: never[] = []

/** the medals the account holds (empty for a guest). Empty until mounted, so the first client render matches the prerendered HTML. */
export function useMedals() {
  const stored = useSyncExternalStore(medalStore.subscribe, medalStore.all, () => none)
  const { me, loaded } = useSession()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  useEffect(() => { if (me) void refreshMedals() }, [me])
  return { medals: mounted ? stored : none, signedIn: mounted && !!me, ready: mounted && loaded }
}

/** the stamps of this device's passport as a set; null until mounted */
export function useHeldStamps(): ReadonlySet<string> | null {
  const [s, setS] = useState<PassportState | null>(null)
  useEffect(() => {
    setS(passportStore.read())
    return passportStore.subscribe(() => setS(passportStore.read()))
  }, [])
  return s ? new Set(stampIds(s)) : null
}
