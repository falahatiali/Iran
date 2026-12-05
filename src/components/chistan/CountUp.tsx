import { useEffect, useState } from 'react'
import { fa } from '../../lib/format'
import { reducedMotion } from './motion'

/** A number that rolls up to its value once; it simply shows the value under reduced motion. */
export function CountUp({ to, ms = 1100, className }: { to: number; ms?: number; className?: string }) {
  const [v, setV] = useState(to)
  useEffect(() => {
    if (reducedMotion() || to === 0) { setV(to); return }
    let raf = 0
    const t0 = performance.now()
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / ms)
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    setV(0); raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to, ms])
  return <span className={className} data-value={to}>{fa(v)}</span>
}
