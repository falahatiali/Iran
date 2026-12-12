/* One shared clock for everything on the page: it ticks on the second (not near it), only while some part of the
 * almanac is on screen and the tab is visible, and it is `null` on the server and in the first client render, so the
 * prerendered HTML and the first hydration agree. */
import { useEffect, useState } from 'react'

type Listener = (t: number) => void
const listeners = new Set<Listener>()
let timer: ReturnType<typeof setTimeout> | undefined

function tick() {
  timer = undefined
  const now = Date.now()
  listeners.forEach((l) => l(now))
  if (listeners.size && document.visibilityState === 'visible') schedule()
}
function schedule() {
  if (timer !== undefined) return
  // wake just after the next whole second, so the digits change when the real second does
  timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 15)
}
function onVisible() {
  if (document.visibilityState === 'visible' && listeners.size) { listeners.forEach((l) => l(Date.now())); schedule() }
}

/** the current instant, refreshed every second while `active`; null until the first client effect */
export function useNow(active = true): Date | null {
  const [t, setT] = useState<number | null>(null)
  useEffect(() => {
    setT(Date.now())
    if (!active) return
    listeners.add(setT)
    if (listeners.size === 1) document.addEventListener('visibilitychange', onVisible)
    schedule()
    return () => {
      listeners.delete(setT)
      if (!listeners.size) {
        document.removeEventListener('visibilitychange', onVisible)
        if (timer !== undefined) { clearTimeout(timer); timer = undefined }
      }
    }
  }, [active])
  return t === null ? null : new Date(t)
}
