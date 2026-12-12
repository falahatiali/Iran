import { useEffect } from 'react'

/** Joins the daily games with the account while signed in (./sync). Renders nothing; the sync code loads after the
 * page, so it adds nothing to the first paint. */
export function GameSync() {
  useEffect(() => { void import('./sync').then((m) => m.installGameSync()).catch(() => {}) }, [])
  return null
}
