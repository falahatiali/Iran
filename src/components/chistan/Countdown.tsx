import { useEffect, useState } from 'react'
import { fa } from '../../lib/format'

export function untilTehranMidnight(now = Date.now()) {
  const tehran = new Date(now + 3.5 * 3600_000)
  const next = Date.UTC(tehran.getUTCFullYear(), tehran.getUTCMonth(), tehran.getUTCDate() + 1) - 3.5 * 3600_000
  const s = Math.max(0, Math.floor((next - now) / 1000))
  return `${fa(String(Math.floor(s / 3600)).padStart(2, '0'))}:${fa(String(Math.floor((s % 3600) / 60)).padStart(2, '0'))}:${fa(String(s % 60).padStart(2, '0'))}`
}

/** Time left until the next puzzle, at Tehran midnight. */
export function Countdown() {
  const [t, setT] = useState(untilTehranMidnight())
  useEffect(() => { const i = window.setInterval(() => setT(untilTehranMidnight()), 1000); return () => window.clearInterval(i) }, [])
  return <span className="ch-count" dir="ltr">{t}</span>
}
