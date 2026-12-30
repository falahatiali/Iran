import { useEffect } from 'react'

/** Joins the daily games with the account while signed in (./sync). Renders nothing; the sync code loads after the
 * page, so it adds nothing to the first paint. */
export function GameSync() {
  useEffect(() => {
    void import('./sync').then((m) => m.installGameSync()).catch(() => {})
    // «دفتر من» joins the account the same way (notebook/sync.ts)
    void import('../notebook/sync').then((m) => m.installNotebookSync()).catch(() => {})
    void import('../replay/sync').then((m) => m.installReplaySync()).catch(() => {})
  }, [])
  return null
}
