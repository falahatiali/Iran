/* A share card's image, fetched as a file so the system share sheet can open straight from the tap (Safari needs
 * that); a busy drawing room (503) is asked again a few times before giving up. */
import { useEffect, useState } from 'react'

export interface CardFile { src: string; file: File | null; url: string | null; failed: boolean }

export function useCardFile(src: string, name: string): CardFile {
  const [state, setState] = useState<CardFile>({ src, file: null, url: null, failed: false })
  useEffect(() => {
    let live = true
    let made: string | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    setState({ src, file: null, url: null, failed: false })
    const load = (left: number) => {
      fetch(src).then(async (r) => {
        if (!live) return
        if (r.status === 503 && left > 0) { timer = setTimeout(() => load(left - 1), 2500); return }
        if (!r.ok) { setState({ src, file: null, url: null, failed: true }); return }
        const b = await r.blob()
        if (!live) return
        made = URL.createObjectURL(b)
        setState({ src, file: new File([b], name, { type: 'image/png' }), url: made, failed: false })
      }).catch(() => { if (live) setState({ src, file: null, url: null, failed: true }) })
    }
    load(4)
    return () => { live = false; clearTimeout(timer); if (made) URL.revokeObjectURL(made) }
  }, [src, name])
  return state.src === src ? state : { src, file: null, url: null, failed: false }
}

/** a value that settles a moment after the last change (a name being typed) */
export function useSettled<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value)
  useEffect(() => { const t = setTimeout(() => setSettled(value), ms); return () => clearTimeout(t) }, [value, ms])
  return settled
}
