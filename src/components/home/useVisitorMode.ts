import { useEffect, useState } from 'react'
import { browserStorage } from '../../lib/safeStorage'
import { visitorMode, type VisitorMode } from '../../lib/home/visitor'

/** null until hydrated (the server and the first render always say "new" by not saying anything), then decided
 * once for the visit: a reader who finishes the first stop keeps seeing it until the next visit. */
export function useVisitorMode(): VisitorMode | null {
  const [mode, setMode] = useState<VisitorMode | null>(null)
  useEffect(() => {
    const m = visitorMode(browserStorage())
    // a visit reached by a link inside the site never ran the boot script: keep CSS and React in step
    if (m === 'returning') document.documentElement.setAttribute('data-visitor', 'returning')
    setMode(m)
  }, [])
  return mode
}
