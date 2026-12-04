import { useEffect, useState } from 'react'
import { track } from '../../../lib/engagement'
import { getCandles, lightCandle } from '../../../server/memorialApi'
import { faN } from '../../../lib/memorial/anniversary'

const KEY = 'iiraan-candles'
const litSet = (): Set<string> => { try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]) } catch { return new Set() } }
const remember = (id: string) => { try { const s = litSet(); s.add(id); localStorage.setItem(KEY, JSON.stringify([...s].slice(-500))) } catch { /* private mode */ } }

/** «شمعی روشن کن»: one candle per person per visitor per day, counted on the server with no personal data. */
export function CandleButton({ personId, name }: { personId: string; name: string }) {
  const [count, setCount] = useState<number | null>(null)
  const [lit, setLit] = useState(false)
  const [state, setState] = useState<'idle' | 'busy' | 'error' | 'limited'>('idle')
  useEffect(() => {
    let live = true
    setLit(litSet().has(personId))
    getCandles({ data: { ids: [personId] } }).then((r) => { if (live && r.ok) setCount(r.counts[personId] ?? 0) }).catch(() => undefined)
    return () => { live = false }
  }, [personId])
  const light = async () => {
    setState('busy')
    try {
      const r = await lightCandle({ data: { id: personId } })
      if (r.ok) { setCount(r.count); setLit(true); remember(personId); setState('idle'); track('memorial_candle', { added: r.added ? 1 : 0 }) }
      else setState(r.error === 'rate_limited' ? 'limited' : 'error')
    } catch { setState('error') }
  }
  return (
    <div className="dey-candle-box" data-candle={personId}>
      <span className={`dey-candle ${lit ? 'is-lit' : 'is-out'}`} aria-hidden="true"><span className="dey-flame dey-flame-lg" /></span>
      {lit
        ? <p className="mt-3 text-rose-100">شمعی به یاد {name} روشن کردید.</p>
        : <button type="button" onClick={light} disabled={state === 'busy'} className="dey-candle-btn mt-3">{state === 'busy' ? '…' : 'شمعی روشن کن'}</button>}
      {count !== null && count > 0 && <p className="mt-2 text-sm text-ivory/55" aria-live="polite">{faN(count)} شمع به یادش روشن است</p>}
      {state === 'limited' && <p className="mt-2 text-xs text-rose-200/80">کمی بعد دوباره امتحان کنید.</p>}
      {state === 'error' && <p className="mt-2 text-xs text-rose-200/80">روشن کردن شمع ممکن نشد؛ دوباره امتحان کنید.</p>}
    </div>
  )
}
