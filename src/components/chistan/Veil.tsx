import { useState } from 'react'
import { MAX_GUESSES, type RevealPhoto } from '../../lib/chistan/game'
import { fa } from '../../lib/format'

/** The hidden figure: a crowned shadow behind smoke (an original drawing, the same for every puzzle, so it gives nothing
 * away). Each opened clue thins the smoke and lights one arc of the ring; when the game ends the dossier's own picture
 * comes out of the blur. */
export function Veil({ opened, done, won, photo, name }: { opened: number; done: boolean; won: boolean; photo?: RevealPhoto; name?: string }) {
  const [loaded, setLoaded] = useState(false)
  const fog = done ? 0 : Math.max(0.12, 1 - (opened - 1) / MAX_GUESSES)
  const arcs = Array.from({ length: MAX_GUESSES }, (_, i) => i)
  const showPhoto = done && photo
  return (
    <figure className={`ch-veil${done ? (won ? ' is-won' : ' is-lost') : ''}`} style={{ ['--fog' as string]: fog }}>
      <div className="ch-medallion">
        <svg className="ch-ring" viewBox="0 0 120 120" aria-hidden="true">
          {arcs.map((i) => {
            const a0 = (-90 + i * 60 + 4) * (Math.PI / 180), a1 = (-90 + (i + 1) * 60 - 4) * (Math.PI / 180)
            const p = (a: number) => `${60 + 56 * Math.cos(a)} ${60 + 56 * Math.sin(a)}`
            return <path key={i} d={`M ${p(a0)} A 56 56 0 0 1 ${p(a1)}`} className={i < opened ? 'is-on' : ''} />
          })}
        </svg>
        <div className="ch-portrait">
          {showPhoto && <img src={photo.src} alt={photo.caption} className={loaded ? 'is-loaded' : ''} onLoad={() => setLoaded(true)} decoding="async" />}
          {!showPhoto && (
            <svg className="ch-shadow" viewBox="0 0 100 100" aria-hidden="true">
              <defs>
                <radialGradient id="ch-glow" cx="50%" cy="38%" r="60%"><stop offset="0" stopColor="#f2d68b" stopOpacity=".35" /><stop offset="1" stopColor="#070d1f" stopOpacity="0" /></radialGradient>
              </defs>
              <rect width="100" height="100" fill="url(#ch-glow)" />
              {/* crenellated crown, head, beard and shoulders: a generic royal bust */}
              <path className="ch-bust" d="M34 30 L38 18 L43 26 L50 14 L57 26 L62 18 L66 30 Z M36 32 H64 V36 H36 Z M38 37 C38 50 42 60 50 62 C58 60 62 50 62 37 Z M42 58 C42 66 45 72 50 74 C55 72 58 66 58 58 Z M22 100 C22 82 34 74 50 74 C66 74 78 82 78 100 Z" />
            </svg>
          )}
          {!done && <span className="ch-qmark" aria-hidden="true">؟</span>}
          <span className="ch-fog" aria-hidden="true" />
        </div>
      </div>
      <figcaption className={showPhoto ? '' : 'sr-only'}>
        {showPhoto ? (
          <>
            <span className="ch-photo-cap">{photo.caption}</span>
            <span className="ch-credit">
              <a href={photo.page} target="_blank" rel="noopener noreferrer">{photo.author}</a>
              {' · '}
              {photo.licenseUrl ? <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a> : photo.license}
              {' · ویکی‌انبار'}
            </span>
          </>
        ) : done ? (name ?? '') : `چهرهٔ پنهان؛ ${fa(opened)} سرنخ از ${fa(MAX_GUESSES)} گشوده`}
      </figcaption>
    </figure>
  )
}
