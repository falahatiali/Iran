import { Link, useNavigate } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { GHAZAL_COUNT } from '../../../data/library/hafez/paths'
import { divan } from '../../../data/library/hafez/repository'
import { fa } from './num'
import { FAL, FAL_GUEST_KEY } from '../../../lib/gates'
import { isoDate, tehranToday } from '../../../lib/daily/calendar'
import { logStep } from '../../../lib/featureSteps'
import { logFal } from '../../../server/membershipApi'
import { mutate } from '../../comments/call'
import { useSession } from '../../comments/session'
import { MemberWall, useWalled } from '../../join/MemberGate'
import './fal.css'

/** The tradition's own words, said before the book is opened. */
const PRAYER = ['ای حافظ شیرازی،', 'تو محرم هر رازی،', 'تو را به خدا و به خاک پاکت سوگند،', 'هر آنچه صلاح من است، برایم بیاور.']

type Stage = 'prayer' | 'spin' | 'reveal'

/** a guest's draws of today, kept in the browser only: { day, n } */
function guestDrawsToday(): number {
  try {
    const v = JSON.parse(localStorage.getItem(FAL_GUEST_KEY) ?? 'null') as { day?: string; n?: number } | null
    return v && v.day === isoDate(tehranToday()) && typeof v.n === 'number' ? v.n : 0
  } catch { return 0 }
}
function countGuestDraw() {
  try { localStorage.setItem(FAL_GUEST_KEY, JSON.stringify({ day: isoDate(tehranToday()), n: guestDrawsToday() + 1 })) } catch { /* private mode */ }
}

function pickGhazal() {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return 1 + (a[0] % GHAZAL_COUNT)
}

/** Fal-e Hafez as the tradition does it: first the prayer, then the book turns and gives one ghazal.
 * Without JavaScript the link opens the index. */
export function FalButton({ className = 'hf-btn' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Link
        className={className}
        to="/library/hafez/ghazals"
        onClick={(e) => {
          e.preventDefault()
          setOpen(true)
        }}
      >
        فال حافظ
      </Link>
      {open && <FalRitual onClose={() => setOpen(false)} />}
    </>
  )
}

function FalRitual({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate()
  const [stage, setStage] = useState<Stage>('prayer')
  const [shown, setShown] = useState<readonly [string, string] | null>(null)
  const [num, setNum] = useState(1)
  const [pick, setPick] = useState<{ n: number; first: readonly [string, string] } | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const timers = useRef<number[]>([])
  const { me } = useSession()
  // «دفتر فال» closed to guests (lib/gates.ts): a guest has one fal a day; the next one is for members
  const walled = useWalled('fal-diary')
  const [spent] = useState(() => guestDrawsToday() >= FAL.guestPerDay)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    const list = timers.current
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', key)
      list.forEach((t) => window.clearTimeout(t))
    }
  }, [onClose])

  const draw = async () => {
    setStage('spin')
    const n = pickGhazal()
    if (me) void mutate(logFal, { ghazal: n })
    else countGuestDraw()
    logStep('fal', 'draw', { member: !!me })
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let firsts: readonly (readonly [string, string])[] = []
    let chosen: readonly [string, string] = ['', '']
    try {
      const idx = await divan.index()
      firsts = idx.ghazals.map((g) => g.first)
      chosen = idx.ghazals.find((g) => g.n === n)?.first ?? firsts[0]
    } catch {
      /* the spin still works: it just shows numbers */
    }
    setPick({ n, first: chosen })
    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms))
    if (reduced) {
      setShown(chosen)
      setNum(n)
      at(300, () => setStage('reveal'))
      at(2200, () => go(n))
      return
    }
    // the shown line flickers fast, then slows, as the wheel slows
    let t = 0
    let gap = 70
    while (t < 3300) {
      t += gap
      gap *= 1.16
      at(t, () => {
        const k = Math.floor(Math.random() * GHAZAL_COUNT)
        setNum(k + 1)
        if (firsts.length) setShown(firsts[k])
      })
    }
    at(t + 150, () => {
      setShown(chosen)
      setNum(n)
    })
    at(t + 450, () => setStage('reveal'))
    at(t + 3300, () => go(n))
  }

  const go = (n: number) => {
    onClose()
    void navigate({ to: '/library/hafez/ghazal/$n', params: { n: String(n) }, search: { fal: 1 } })
  }

  return createPortal(
    <div className={`fal is-${stage}`} role="dialog" aria-modal="true" aria-label="فال حافظ">
      <button ref={closeRef} type="button" className="fal-close" onClick={onClose} aria-label="بستن">×</button>
      <div className="fal-stars" aria-hidden="true" />
      <div className="fal-card">
        {stage === 'prayer' && walled && spent && (
          <>
            <p className="fal-k">فال امروزت را گرفته‌ای</p>
            <MemberWall id="fal-diary" />
          </>
        )}
        {stage === 'prayer' && !(walled && spent) && (
          <>
            <p className="fal-k">پیش از فال</p>
            <div className="fal-prayer">
              {PRAYER.map((l, i) => (
                <p key={l} style={{ animationDelay: `${0.5 + i * 1.1}s` }}>{l}</p>
              ))}
            </div>
            <p className="fal-hint" style={{ animationDelay: `${0.5 + PRAYER.length * 1.1}s` }}>چشم ببند، نیتت را در دل بگو و آرام این دعا را بخوان.</p>
            <button type="button" className="fal-go" style={{ animationDelay: `${1 + PRAYER.length * 1.1}s` }} onClick={draw}>نیت کردم؛ فال بگیر</button>
          </>
        )}
        {stage !== 'prayer' && (
          <>
            <div className="fal-wheel" aria-hidden="true">
              <svg viewBox="-100 -100 200 200">
                <g className="fal-ring">
                  {Array.from({ length: 16 }, (_, i) => (
                    <path key={i} transform={`rotate(${i * 22.5})`} d="M0 -92C9 -80 9 -66 0 -54C-9 -66 -9 -80 0 -92Z" className={i % 2 ? 'a' : 'b'} />
                  ))}
                  {Array.from({ length: 16 }, (_, i) => (
                    <circle key={i} cx={Math.sin((i * 22.5 * Math.PI) / 180) * 98} cy={-Math.cos((i * 22.5 * Math.PI) / 180) * 98} r="1.6" className="d" />
                  ))}
                </g>
                <g className="fal-ring2">
                  <circle r="46" className="r1" />
                  <circle r="40" className="r2" />
                  {Array.from({ length: 8 }, (_, i) => (
                    <path key={i} transform={`rotate(${i * 45})`} d="M0 -40L5 -48L0 -56L-5 -48Z" className="c" />
                  ))}
                </g>
              </svg>
              <div className="fal-num" aria-hidden="true">{fa(num)}</div>
            </div>
            <div className="fal-verse" aria-live="polite">
              {shown ? (
                <>
                  <span>{shown[0]}</span>
                  <span>{shown[1]}</span>
                </>
              ) : (
                <span className="fal-wait">…</span>
              )}
            </div>
            <p className="fal-status">
              {stage === 'spin' ? 'دیوان می‌گردد…' : pick ? <>غزل {fa(pick.n)} برایت آمد</> : null}
            </p>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
