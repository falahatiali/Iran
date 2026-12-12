/* The drawings of «گنج‌نامه»: the road from the traveller's door to the foot of Alvand, the night mountain of the
 * landing page, the six tools and the five signs of the goldsmith's scale. Plain SVG drawn by hand, no image files. */
import type { CSSProperties, ReactNode } from 'react'
import { fa } from '../../lib/format'

const INK = '#1d1638'
const o = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/* ---------- the tools ---------- */
const TOOLS: Record<string, ReactNode> = {
  lantern: <><path d="M17 5h14M24 5V2" {...o} fill="none" /><path d="M15 12h18l-3 26H18z" fill="#ffd97a" {...o} /><path d="M13 12h22M17 38h14" {...o} /><path d="M24 20c3 4 3 8 0 11-3-3-3-7 0-11z" fill="#f08a24" stroke={INK} strokeWidth="2" /></>,
  key: <><circle cx="15" cy="15" r="9" fill="#e7b84f" {...o} /><circle cx="15" cy="15" r="3" fill="#fff4cf" stroke={INK} strokeWidth="2" /><path d="M21 21l18 18M32 32l5-5M37 37l4-4" {...o} fill="none" /></>,
  scale: <><path d="M24 6v34M12 40h24M8 14h32" {...o} fill="none" /><path d="M3 28l5-14 5 14zM35 28l5-14 5 14z" fill="#fff4cf" {...o} /><path d="M2 28h12a6 5 0 0 1-12 0zM34 28h12a6 5 0 0 1-12 0z" fill="#e7b84f" {...o} /><circle cx="24" cy="7" r="3" fill="#2ec4b6" stroke={INK} strokeWidth="2" /></>,
  compass: <><circle cx="24" cy="24" r="19" fill="#e7b84f" {...o} /><circle cx="24" cy="24" r="13" fill="#fff4cf" stroke={INK} strokeWidth="2" /><path d="M24 12l5 12-5 12-5-12z" fill="#c0392b" stroke={INK} strokeWidth="2" strokeLinejoin="round" /><path d="M19 24h10l-5 12z" fill="#2c3e73" stroke={INK} strokeWidth="2" strokeLinejoin="round" /></>,
  skin: <><path d="M20 8h8v6c9 4 13 12 11 21-1 6-6 9-15 9S10 41 9 35c-2-9 2-17 11-21z" fill="#b9793f" {...o} /><path d="M19 6h10v4H19z" fill="#6b4423" {...o} /><path d="M15 30c3 4 12 5 18 1" stroke="#7a4a1f" strokeWidth="2.5" fill="none" strokeLinecap="round" /></>,
  rope: <><ellipse cx="24" cy="26" rx="18" ry="13" fill="none" stroke={INK} strokeWidth="11" /><ellipse cx="24" cy="26" rx="18" ry="13" fill="none" stroke="#d9a55c" strokeWidth="6" /><path d="M11 18l4 4M19 13l3 5M29 13l-2 5M37 18l-4 4M11 34l4-4M37 34l-4-4M24 39v-5" stroke="#8a5a2b" strokeWidth="2" strokeLinecap="round" /><path d="M38 34l6 8" {...o} fill="none" /></>,
  seal: <><path d="M24 3l6 5 8-1 1 8 6 5-4 7 1 8-8 2-4 7-6-4-6 4-4-7-8-2 1-8-4-7 6-5 1-8 8 1z" fill="#c0392b" {...o} /><circle cx="24" cy="23" r="9" fill="#e7b84f" stroke={INK} strokeWidth="2" /><path d="M24 17l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#fff4cf" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" /></>,
}
export function Tool({ id, size = 44, title }: { id: string; size?: number; title?: string }) {
  return <svg viewBox="0 0 48 48" width={size} height={size} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>{TOOLS[id]}</svg>
}

/* ---------- the signs on the goldsmith's tablet ---------- */
const SIGNS: Record<string, { name: string; art: ReactNode }> = {
  sun: { name: 'خورشید', art: <><circle cx="24" cy="24" r="10" fill="#f6b93b" {...o} /><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M10 38l4-4" {...o} fill="none" /></> },
  moon: { name: 'ماه', art: <path d="M31 6a19 19 0 1 0 11 27A15 15 0 0 1 31 6z" fill="#dfe6f5" {...o} /> },
  star: { name: 'ستاره', art: <path d="M24 4l5 13 14 1-11 9 4 14-12-8-12 8 4-14L5 18l14-1z" fill="#2ec4b6" {...o} /> },
  sarv: { name: 'سرو', art: <><path d="M24 3c9 10 11 22 7 32H17c-4-10-2-22 7-32z" fill="#3f8f5a" {...o} /><path d="M24 35v10" {...o} fill="none" /></> },
  jam: { name: 'جام', art: <><path d="M10 6h28c0 12-6 18-14 18S10 18 10 6z" fill="#c0392b" {...o} /><path d="M24 24v14M15 42h18" {...o} fill="none" /></> },
}
export const signName = (id: string) => SIGNS[id]?.name ?? id
export function Sign({ id, size = 36 }: { id: string; size?: number }) {
  return <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={signName(id)}>{SIGNS[id]?.art}</svg>
}

/* ---------- the traveller ---------- */
function Traveller({ walking }: { walking: boolean }) {
  return (
    <g className={walking ? 'gj-walk' : undefined}>
      <ellipse cx="0" cy="2" rx="20" ry="4" fill="#000" opacity=".25" />
      <circle cx="-22" cy="-26" r="20" fill="#ffd97a" opacity=".28" className="gj-glow" />
      <path className="gj-leg-a" d="M-3 -18L-7 0" {...o} strokeWidth="5" fill="none" />
      <path className="gj-leg-b" d="M4 -18L8 0" {...o} strokeWidth="5" fill="none" />
      <rect x="6" y="-46" width="15" height="24" rx="5" fill="#8a5a2b" {...o} />
      <path d="M8 -50h11" stroke="#d9a55c" strokeWidth="5" strokeLinecap="round" />
      <path d="M-10 -44q10-6 20 0l2 28h-24z" fill="#c0392b" {...o} />
      <path d="M-11 -30h22" stroke="#e7b84f" strokeWidth="3" />
      <path d="M-8 -38L-20 -30" {...o} strokeWidth="5" fill="none" />
      <path d="M-25 -30h7l-1 9h-5z" fill="#ffd97a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="0" cy="-54" r="10" fill="#f0c9a0" {...o} />
      <path d="M-11 -57q11-13 22 0z" fill="#2c3e73" {...o} />
      <circle cx="-5" cy="-53" r="1.6" fill={INK} />
      <path d="M-7 -48q3 2 6 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  )
}

/* ---------- the road of the first khan ---------- */
export const STOPS_X = [1470, 1255, 1045, 835, 625, 420, 190]
const GROUND = 400
const STARS = [[1540, 40], [1480, 96], [1410, 30], [1350, 120], [1290, 58], [1220, 24], [1160, 100], [1100, 46], [1030, 84], [960, 28], [900, 110], [840, 52], [770, 22], [700, 90], [640, 40], [570, 76]]

function House() {
  return (
    <g transform={`translate(1500 ${GROUND})`}>
      <path d="M-128 0c-6-40 2-90 14-128 10 38 18 88 12 128z" fill="#2f6b4a" {...o} />
      <rect x="44" y="-178" width="26" height="70" fill="#d9a55c" {...o} />
      <path d="M50 -168v26M57 -168v26M64 -168v26" stroke={INK} strokeWidth="2.5" />
      <rect x="-80" y="-112" width="160" height="112" rx="4" fill="#e6c088" {...o} />
      <path d="M-88 -112h176v-12h-18v-8h-22v8h-22v-8h-22v8h-22v-8h-22v8h-26v-8h-22z" fill="#d9a55c" {...o} />
      <path d="M-30 -112a30 22 0 0 1 60 0z" fill="#2ec4b6" {...o} />
      <path d="M-22 0v-52a22 24 0 0 1 44 0v52z" fill="#1f8f8a" {...o} />
      <path d="M0 -74V0" stroke={INK} strokeWidth="2.5" /><circle cx="-6" cy="-34" r="2.6" fill="#f2d68b" /><circle cx="6" cy="-34" r="2.6" fill="#f2d68b" />
      <path d="M40 -44v-22a11 12 0 0 1 22 0v22z" fill="#ffd97a" {...o} className="gj-window" />
      <path d="M-62 -44v-22a11 12 0 0 1 22 0v22z" fill="#ffd97a" {...o} className="gj-window" />
      <path d="M-34 0h68v8h-68z" fill="#b98a52" {...o} />
    </g>
  )
}
function Alley() {
  return (
    <g transform={`translate(1255 ${GROUND})`}>
      <rect x="-78" y="-128" width="46" height="128" fill="#d9a55c" {...o} /><rect x="32" y="-150" width="46" height="150" fill="#e6c088" {...o} />
      <path d="M-32 -128h64v40a32 36 0 0 0-64 0z" fill="#c9955a" {...o} />
      <path d="M-66 -96v-14a8 9 0 0 1 16 0v14zM46 -108v-16a8 9 0 0 1 16 0v16z" fill="#ffd97a" {...o} className="gj-window" />
      <path d="M0 -92v18" stroke={INK} strokeWidth="2.5" /><path d="M-7 -74h14l-2 16h-10z" fill="#ffd97a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="0" cy="-64" r="22" fill="#ffd97a" opacity=".22" className="gj-glow" />
      <path d="M32 -150h46v-10h-12v-8h-22v8h-12z" fill="#d9a55c" {...o} />
    </g>
  )
}
function Bazaar() {
  return (
    <g transform={`translate(1045 ${GROUND})`}>
      {[-58, 0, 58].map((x) => <path key={x} d={`M${x - 26} -92a26 24 0 0 1 52 0z`} fill="#2ec4b6" {...o} />)}
      <rect x="-92" y="-92" width="184" height="92" fill="#e6c088" {...o} />
      {[-58, 0, 58].map((x) => <path key={x} d={`M${x - 20} 0v-46a20 24 0 0 1 40 0v46z`} fill="#3a2a5c" {...o} />)}
      <path d="M-92 -92h184" stroke="#1f8f8a" strokeWidth="8" /><path d="M-92 -92h184" {...o} fill="none" />
      {[-58, 58].map((x) => <g key={x}><path d={`M${x - 14} -40h28`} stroke={INK} strokeWidth="2" /><circle cx={x - 8} cy="-32" r="5" fill="#f6b93b" stroke={INK} strokeWidth="2" /><circle cx={x + 6} cy="-30" r="6" fill="#c0392b" stroke={INK} strokeWidth="2" /></g>)}
      <circle cx="0" cy="-34" r="16" fill="#ffd97a" opacity=".3" className="gj-glow" />
    </g>
  )
}
function Gate() {
  const tower = (x: number) => (
    <g key={x}>
      <rect x={x - 22} y="-168" width="44" height="168" fill="#d9a55c" {...o} />
      <path d={`M${x - 28} -168h56v-14h-12v-8h-10v8h-12v-8h-10v8h-12z`} fill="#e6c088" {...o} />
      <path d={`M${x - 22} -128h44`} stroke="#1f8f8a" strokeWidth="7" /><path d={`M${x - 5} -96v-14a5 6 0 0 1 10 0v14z`} fill="#3a2a5c" stroke={INK} strokeWidth="2.5" />
    </g>
  )
  return (
    <g transform={`translate(835 ${GROUND})`}>
      <rect x="-52" y="-132" width="104" height="132" fill="#e6c088" {...o} />
      <path d="M-52 -132h104v-12h-104z" fill="#2ec4b6" {...o} />
      <path d="M-32 0v-66q32-52 64 0v66z" fill="#3a2a5c" {...o} />
      <path d="M-32 -66q32-52 64 0" stroke="#f2d68b" strokeWidth="3" fill="none" />
      {tower(-72)}{tower(72)}
      <path d="M-72 -190v-34M72 -190v-34" {...o} fill="none" /><path d="M-72 -224l22 7-22 7zM72 -224l22 7-22 7z" fill="#c0392b" {...o} />
    </g>
  )
}
function Caravanserai() {
  return (
    <g transform={`translate(625 ${GROUND})`}>
      <rect x="-100" y="-74" width="200" height="74" fill="#d9a55c" {...o} />
      {[-76, -50, 50, 76].map((x) => <path key={x} d={`M${x - 9} -18v-22a9 11 0 0 1 18 0v22z`} fill="#3a2a5c" stroke={INK} strokeWidth="2.5" />)}
      <rect x="-30" y="-108" width="60" height="108" fill="#e6c088" {...o} />
      <path d="M-18 0v-54q18-34 36 0v54z" fill="#3a2a5c" {...o} /><path d="M-30 -92h60" stroke="#1f8f8a" strokeWidth="7" />
      <circle cx="0" cy="-22" r="14" fill="#f08a24" opacity=".45" className="gj-glow" />
      <g transform="translate(-136 0)">
        <path d="M-22 -34q4-20 18-12 8-16 18-2 12-2 12 14v6h-48z" fill="#c9955a" {...o} />
        <path d="M-20 -34q-12-22-6-38" {...o} fill="none" strokeWidth="7" /><path d="M-20 -34q-12-22-6-38" stroke="#c9955a" strokeWidth="3" fill="none" strokeLinecap="round" />
        <ellipse cx="-30" cy="-74" rx="9" ry="6" fill="#c9955a" {...o} />
        <path d="M-16 -28V0M-4 -28V0M10 -28V0M20 -28V0" {...o} fill="none" strokeWidth="4" />
      </g>
    </g>
  )
}
function Bridge() {
  return (
    <g transform={`translate(420 ${GROUND})`}>
      <path d="M-70 60c10-30-20-50 0-78h140c-20 28 10 48 0 78z" fill="#2c6fb3" {...o} />
      <path d="M-40 14q14-8 28 0M10 34q14-8 28 0M-20 44q10-6 20 0" stroke="#bfe3ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M-108 0q108-64 216 0v-14q-108-66-216 0z" fill="#e6c088" {...o} />
      <path d="M-70 -6q14-30 34-12v18zM-18 -22q18-24 36 0v22h-36zM70 -6q-14-30-34-12v18z" fill="#3a2a5c" {...o} />
      <path d="M-108 -14q108-66 216 0" stroke="#1f8f8a" strokeWidth="5" fill="none" />
    </g>
  )
}
function Mountain() {
  return (
    <g transform={`translate(170 ${GROUND})`}>
      <path d="M-200 0L-60 -310 20 -214 76 -268 250 0z" fill="#6d5a8c" {...o} />
      <path d="M-60 -310l-42 92 30-16 22 26 26-30 26 18 18-10 28 20 28-46-20-38-56 54z" fill="#f6efe1" {...o} />
      <path d="M-120 0l52-110 34 44 40-66 60 132z" fill="#574673" {...o} />
      <rect x="42" y="-120" width="44" height="34" fill="#e9d7a6" {...o} /><rect x="96" y="-104" width="44" height="34" fill="#e9d7a6" {...o} />
      <path d="M48 -110h32M48 -102h32M48 -94h24M102 -94h32M102 -86h32M102 -78h24" stroke="#8a6a3a" strokeWidth="2" />
      <path d="M-34 0v-36q24-40 48 0v36z" fill="#1d1638" {...o} />
      <circle cx="-10" cy="-18" r="22" fill="#f2d68b" opacity=".4" className="gj-glow" />
    </g>
  )
}

/** The road, read right to left: the door of the traveller's house, the alley, the bazaar, the city gate, the
 * caravanserai, the bridge and the foot of the mountain. `at` is the stage the traveller stands on (8 = finished). */
export function RoadScene({ at, places }: { at: number; places: (string | undefined)[] }) {
  const here = Math.min(Math.max(at, 1), 7)
  const x = at > 7 ? STOPS_X[6] - 46 : STOPS_X[here - 1] + 34
  const done = ((STOPS_X[0] - STOPS_X[Math.min(at, 7) - 1]) / (STOPS_X[0] - STOPS_X[6])) * 100
  const mist = at >= 7 ? 0 : Math.max(0, STOPS_X[here - 1] - 120)
  return (
    <svg className="gj-road" viewBox="0 0 1600 480" role="img" aria-label={`راه خان یکم، از درِ خانه تا پای الوند. اکنون در منزل ${fa(here)} هستی.`}>
      <defs>
        <linearGradient id="gj-sky" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stopColor="#0a1238" /><stop offset=".55" stopColor="#1c2d6e" /><stop offset=".82" stopColor="#6a4c93" /><stop offset="1" stopColor="#f2a65a" /></linearGradient>
        <linearGradient id="gj-night" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stopColor="#0a1238" stopOpacity=".5" /><stop offset=".7" stopColor="#0a1238" stopOpacity=".28" /><stop offset="1" stopColor="#0a1238" stopOpacity="0" /></linearGradient>
        <linearGradient id="gj-mist" x1="1" x2="0" y1="0" y2="0"><stop offset="0" stopColor="#0b1238" stopOpacity="0" /><stop offset=".12" stopColor="#0b1238" stopOpacity=".62" /><stop offset="1" stopColor="#0b1238" stopOpacity=".7" /></linearGradient>
      </defs>
      <rect width="1600" height="480" fill="url(#gj-sky)" />
      {STARS.map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={i % 3 ? 1.8 : 2.8} fill="#fff4cf" className="gj-star" style={{ animationDelay: `${(i % 5) * 0.7}s` } as CSSProperties} />)}
      <circle cx="1380" cy="78" r="30" fill="#fff4cf" /><circle cx="1368" cy="70" r="30" fill="#0f1a4a" />
      <circle cx="120" cy="170" r="64" fill="#ffd27a" opacity=".9" />
      <path d="M0 330q160-90 320-20t330-30 330 20 320-40 300 30v190H0z" fill="#2a2f6b" opacity=".75" />
      <path d="M0 370q200-50 420-14t420-20 420 16 340-10v138H0z" fill="#3b3470" opacity=".8" />
      <path d={`M0 ${GROUND - 6}q400-14 800 0t800 0v86H0z`} fill="#b98a52" stroke={INK} strokeWidth="3" />
      <path d={`M0 ${GROUND + 36}q400-10 800 0t800 0v50H0z`} fill="#9a6f3e" />
      <Mountain /><Bridge /><Caravanserai /><Gate /><Bazaar /><Alley /><House />
      <rect width="1600" height="480" fill="url(#gj-night)" pointerEvents="none" />
      {mist > 0 && <rect className="gj-mist" width={mist} height="480" fill="url(#gj-mist)" pointerEvents="none" />}
      <path d={`M${STOPS_X[0]} ${GROUND + 14}H${STOPS_X[6]}`} stroke="#fff4cf" strokeOpacity=".5" strokeWidth="4" strokeDasharray="2 12" strokeLinecap="round" />
      <path className="gj-done" d={`M${STOPS_X[0]} ${GROUND + 14}H${STOPS_X[6]}`} pathLength={100} stroke="#f2d68b" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${done} 100`} />
      {STOPS_X.map((sx, i) => {
        const n = i + 1, state = n < at ? 'done' : n === at ? 'here' : 'far'
        return (
          <g key={n} transform={`translate(${sx} ${GROUND + 14})`} className={`gj-stop is-${state}`}>
            {state === 'here' && <circle r="20" fill="none" stroke="#f2d68b" strokeWidth="3" className="gj-pulse" />}
            <circle r="14" fill={state === 'done' ? '#f2d68b' : state === 'here' ? '#2ec4b6' : '#2a2452'} stroke={INK} strokeWidth="3" />
            {state === 'done' ? <path d="M-6 0l4 5 8-9" stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /> : <text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill={state === 'here' ? INK : '#c8c2e8'}>{fa(n)}</text>}
            <text y="42" textAnchor="middle" fontSize="17" fontWeight="800" fill="#fff4cf" stroke={INK} strokeWidth="4" paintOrder="stroke">{places[i] ?? '؟'}</text>
          </g>
        )
      })}
      <g className="gj-traveller" style={{ transform: `translate(${x}px, ${GROUND + 12}px)` }}><Traveller walking={at <= 7} /></g>
    </svg>
  )
}

/* ---------- the night mountain of the landing page ---------- */
const HERO_PATH = 'M760 492 C800 470 900 430 832 392 S600 370 566 336 720 290 668 262 470 250 452 218 560 180 500 150'
const HERO_FIRST = 'M1000 566 C900 560 700 548 590 492'
const HERO_LAMPS = [[760, 492], [832, 392], [566, 336], [668, 262], [452, 218], [500, 150]]
export function HeroArt() {
  return (
    <svg className="gj-hero-art" viewBox="0 0 1200 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="gj-hsky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#050a1c" /><stop offset=".55" stopColor="#14246a" /><stop offset="1" stopColor="#4a3f8a" /></linearGradient>
        <radialGradient id="gj-hglow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffe9a8" stopOpacity=".95" /><stop offset=".4" stopColor="#f2c14e" stopOpacity=".45" /><stop offset="1" stopColor="#f2c14e" stopOpacity="0" /></radialGradient>
        <linearGradient id="gj-hdoor" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="#ffd97a" stopOpacity=".75" /><stop offset="1" stopColor="#ffd97a" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1200" height="640" fill="url(#gj-hsky)" />
      {Array.from({ length: 46 }, (_, i) => <circle key={i} cx={(i * 263) % 1200} cy={(i * 97) % 300} r={i % 4 ? 1.4 : 2.4} fill="#fff4cf" className="gj-star" style={{ animationDelay: `${(i % 7) * 0.6}s` } as CSSProperties} />)}
      <circle cx="760" cy="96" r="40" fill="#fff4cf" /><circle cx="744" cy="85" r="40" fill="#0b1540" />
      <circle cx="330" cy="130" r="150" fill="url(#gj-hglow)" className="gj-glow" />
      <path d="M0 470L150 300l90 80 110-150 120 140 100-90 130 170 120-130 110 120 140-180 130 210v170H0z" fill="#1b2460" />
      <path d="M0 640V560q150-50 320-20t300 30 280-30 300 10v90z" fill="#0c1030" />
      <g transform="translate(-170 0)">
      <path d="M160 640L500 96l92 120 60-56 300 480z" fill="#3d3572" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M500 96l-70 112 44-20 30 34 36-40 34 26 24-14 30 26 24-52-60 56z" fill="#f6efe1" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d="M300 640l150-230 70 90 80-130 150 270z" fill="#2c2760" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <rect x="520" y="268" width="50" height="38" fill="#e9d7a6" stroke={INK} strokeWidth="3" /><rect x="580" y="284" width="50" height="38" fill="#e9d7a6" stroke={INK} strokeWidth="3" />
      <path d="M527 279h36M527 288h36M527 297h26M587 295h36M587 304h36M587 313h26" stroke="#8a6a3a" strokeWidth="2" />
      <path d={HERO_PATH} fill="none" stroke="#f2d68b" strokeWidth="5" strokeDasharray="3 13" strokeLinecap="round" className="gj-hero-path" />
      {HERO_LAMPS.map(([lx, ly], i) => (
        <g key={i} transform={`translate(${lx} ${ly})`}>
          <circle r="26" fill="url(#gj-hglow)" className="gj-glow" style={{ animationDelay: `${i * 0.4}s` } as CSSProperties} />
          <circle r="13" fill={i === 5 ? '#f2d68b' : '#241c4a'} stroke="#f2d68b" strokeWidth="3" />
          <text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill={i === 5 ? INK : '#f2d68b'}>{fa(i + 2)}</text>
        </g>
      ))}
      </g>
      <path d={HERO_FIRST} fill="none" stroke="#f2d68b" strokeWidth="5" strokeDasharray="3 13" strokeLinecap="round" className="gj-hero-path" />
      <g transform="translate(940 556)"><circle r="13" fill="#241c4a" stroke="#f2d68b" strokeWidth="3" /><text y="5" textAnchor="middle" fontSize="14" fontWeight="900" fill="#f2d68b">{fa(1)}</text></g>
      <g transform="translate(1085 590)">
        <path d="M-40 0L-150 60H10z" fill="url(#gj-hdoor)" />
        <rect x="-60" y="-120" width="150" height="120" rx="4" fill="#3a2f66" stroke={INK} strokeWidth="4" />
        <path d="M-66 -120h162v-12h-162z" fill="#4a3d7c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M-40 0v-58a24 26 0 0 1 48 0v58z" fill="#ffd97a" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M40 -52v-22a11 12 0 0 1 22 0v22z" fill="#ffd97a" stroke={INK} strokeWidth="3" strokeLinejoin="round" className="gj-window" />
      </g>
      <g transform="translate(1010 596) scale(1.25)"><Traveller walking={false} /></g>
      {[60, 130, 240].map((cx, i) => <path key={cx} d={`M${cx} 600c-10-40-6-80 6-${110 + i * 14} 12 30 16 70 6 ${110 + i * 14}z`} fill="#0c1030" />)}
    </svg>
  )
}
