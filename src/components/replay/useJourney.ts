/* The reader's journey in one series, for a page. Nothing is read while rendering: the first render (the server's
 * too) is "not yet known", and an effect fills in the stored start day and today's date. */
import { useCallback, useEffect, useState } from 'react'
import { isoOf } from '../../lib/replay/engine'
import { REPLAY_EVENT } from '../../lib/replay/journeys'
import { readJourneys, setJourney } from './store'

export function useJourney(series: string) {
  const [state, setState] = useState<{ ready: boolean; start: string | null; today: string }>({ ready: false, start: null, today: '' })
  const refresh = useCallback(() => setState({ ready: true, start: readJourneys()[series]?.start ?? null, today: isoOf(new Date()) }), [series])
  useEffect(() => {
    refresh()
    window.addEventListener(REPLAY_EVENT, refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => { window.removeEventListener(REPLAY_EVENT, refresh); document.removeEventListener('visibilitychange', refresh) }
  }, [refresh])
  const begin = useCallback(() => setJourney(series, isoOf(new Date())), [series])
  const forget = useCallback(() => setJourney(series, null), [series])
  return { ...state, begin, forget }
}
