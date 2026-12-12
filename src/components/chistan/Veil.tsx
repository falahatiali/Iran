import { useState } from 'react'
import { MAX_GUESSES, type RevealPhoto } from '../../lib/chistan/game'
import { fa } from '../../lib/format'

const C = 100
const pt = (r: number, deg: number) => `${(C + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(C + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
/** a star of `n` points between two radii: the rim of a shamsa */
const star = (n: number, outer: number, inner: number, turn = 0) =>
  Array.from({ length: n * 2 }, (_, i) => pt(i % 2 ? inner : outer, -90 + turn + (i * 180) / n)).join(' ')
const RIM = star(16, 97, 88)
const RIM_2 = star(16, 93, 86, 11.25)
const SEGMENTS = Array.from({ length: MAX_GUESSES }, (_, i) => {
  const a0 = -90 + i * 60, a1 = a0 + 60, mid = a0 + 30
  return {
    arc: `M ${pt(80, a0 + 5)} A 80 80 0 0 1 ${pt(80, a1 - 5)}`,
    leaf: `M ${C} ${C} L ${pt(70, a0)} A 70 70 0 0 1 ${pt(70, a1)} Z`,
    vein: `M ${pt(18, mid)} L ${pt(46, mid - 16)} L ${pt(62, mid)} L ${pt(46, mid + 16)} Z`,
    dx: (Math.cos((mid * Math.PI) / 180) * 26).toFixed(1),
    dy: (Math.sin((mid * Math.PI) / 180) * 26).toFixed(1),
  }
})

/** The hidden figure behind a shamsa of six leaves. Every opened clue lights one arc of the rim and folds one leaf
 * away from a crowned shadow (an original drawing, the same for every puzzle, so it gives nothing away). When the game
 * ends the last leaves open and the dossier's own picture comes out of the dark. */
export function Veil({ opened, done, won, photo, name }: { opened: number; done: boolean; won: boolean; photo?: RevealPhoto; name?: string }) {
  const [loaded, setLoaded] = useState(false)
  // a picture that cannot be fetched (offline, a blocked host) leaves the drawn figure in its place
  const [broken, setBroken] = useState('')
  const showPhoto = done && photo && broken !== photo.src ? photo : null
  const open = done ? MAX_GUESSES : opened
  return (
    <figure className={`ch-veil${done ? (won ? ' is-won' : ' is-lost') : ''}`}>
      <div className="ch-medallion">
        <span className="ch-rays" aria-hidden="true" />
        <div className="ch-portrait">
          {showPhoto && <img src={showPhoto.src} alt={showPhoto.caption} className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)} onError={() => setBroken(showPhoto.src)} decoding="async" />}
          {!showPhoto && (
            <svg className="ch-shadow" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <radialGradient id="ch-glow" cx="50%" cy="36%" r="62%"><stop offset="0" stopColor="#f2d68b" stopOpacity=".5" /><stop offset=".55" stopColor="#1a3478" stopOpacity=".35" /><stop offset="1" stopColor="#070d1f" stopOpacity="0" /></radialGradient>
              </defs>
              <rect width="100" height="100" fill="url(#ch-glow)" />
              {/* crenellated crown, head, beard and shoulders: a generic royal bust */}
              <path className="ch-bust" d="M34 30 L38 18 L43 26 L50 14 L57 26 L62 18 L66 30 Z M36 32 H64 V36 H36 Z M38 37 C38 50 42 60 50 62 C58 60 62 50 62 37 Z M42 58 C42 66 45 72 50 74 C55 72 58 66 58 58 Z M22 100 C22 82 34 74 50 74 C66 74 78 82 78 100 Z" />
            </svg>
          )}
        </div>
        <svg className="ch-shamsa" viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <radialGradient id="ch-leaf" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#1a3478" /><stop offset="1" stopColor="#0b1634" /></radialGradient>
          </defs>
          <g className="ch-leaves">
            {SEGMENTS.map((s, i) => (
              <g key={i} className={`ch-leaf${i < open ? ' is-open' : ''}`} style={{ ['--dx' as string]: `${s.dx}px`, ['--dy' as string]: `${s.dy}px`, ['--i' as string]: i }}>
                <path d={s.leaf} fill="url(#ch-leaf)" />
                <path d={s.vein} className="ch-vein" />
              </g>
            ))}
          </g>
          <circle cx={C} cy={C} r="70" className="ch-edge" />
          <polygon points={RIM_2} className="ch-rim is-soft" />
          <polygon points={RIM} className="ch-rim" />
          <g className="ch-ring">
            {SEGMENTS.map((s, i) => <path key={i} d={s.arc} className={i < open ? 'is-on' : ''} />)}
          </g>
          {!done && <g className="ch-boss"><circle cx={C} cy={C} r="15" /><text x={C} y={C + 8} textAnchor="middle">؟</text></g>}
        </svg>
      </div>
      <figcaption className={showPhoto ? '' : 'sr-only'}>
        {showPhoto ? (
          <>
            <span className="ch-photo-cap">{showPhoto.caption}</span>
            <span className="ch-credit">
              <a href={showPhoto.page} target="_blank" rel="noopener noreferrer">{showPhoto.author}</a>
              {' · '}
              {showPhoto.licenseUrl ? <a href={showPhoto.licenseUrl} target="_blank" rel="noopener noreferrer">{showPhoto.license}</a> : showPhoto.license}
              {' · ویکی‌انبار'}
            </span>
          </>
        ) : done ? (name ?? '') : `چهرهٔ پنهان؛ ${fa(opened)} سرنخ از ${fa(MAX_GUESSES)} گشوده`}
      </figcaption>
    </figure>
  )
}
