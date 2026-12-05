import { useEffect, useState } from 'react'
import { reducedMotion } from './motion'

const COLORS = ['#f2d68b', '#d9b45a', '#2ec4b6', '#9be7df', '#f6efe1', '#9b1c31']

/** A burst of gold and turquoise when the riddle is solved; nothing at all under reduced motion. */
export function Burst({ fire }: { fire: number }) {
  const [bits, setBits] = useState<{ x: number; y: number; r: number; c: string; d: number; s: number; star: boolean }[]>([])
  useEffect(() => {
    if (!fire || reducedMotion()) return
    setBits(Array.from({ length: 72 }, (_, i) => {
      const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 260
      return { x: Math.cos(a) * v, y: Math.sin(a) * v - 120, r: Math.random() * 720 - 360, c: COLORS[i % COLORS.length], d: Math.random() * 150, s: 6 + Math.random() * 8, star: i % 6 === 0 }
    }))
    const t = window.setTimeout(() => setBits([]), 2600)
    return () => window.clearTimeout(t)
  }, [fire])
  if (!bits.length) return null
  return (
    <div className="ch-burst" aria-hidden="true">
      {bits.map((b, i) => (
        <span key={`${fire}-${i}`} className={b.star ? 'is-star' : ''} style={{ ['--x' as string]: `${b.x}px`, ['--y' as string]: `${b.y}px`, ['--r' as string]: `${b.r}deg`, ['--c' as string]: b.c, ['--s' as string]: `${b.s}px`, animationDelay: `${b.d}ms` }}>{b.star ? '✦' : ''}</span>
      ))}
    </div>
  )
}
