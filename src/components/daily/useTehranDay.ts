import { useEffect, useState } from 'react'
import { dayNumber, tehranToday, type YMD } from '../../lib/daily/calendar'

/** Today in Tehran, known only after hydration (pages are prerendered, so the server cannot know the reader's day).
 * Re-reads the clock when the tab comes back, so a page left open past midnight moves on. */
export function useTehranDay(): { today: YMD; dayNum: number } | null {
  const [v, setV] = useState<{ today: YMD; dayNum: number } | null>(null)
  useEffect(() => {
    const read = () => {
      const today = tehranToday()
      setV((old) => (old && old.today.d === today.d && old.today.m === today.m && old.today.y === today.y ? old : { today, dayNum: dayNumber(today) }))
    }
    read()
    const onVis = () => { if (document.visibilityState === 'visible') read() }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])
  return v
}
