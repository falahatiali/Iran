import { useEffect, useState } from 'react'
import type { City } from '../../data/cities/types'
import { NAME_MAX, POSTER_ORDER, POSTER_SIZES, posterFileName, posterImage, posterPath, type PosterSize } from '../../lib/city/poster'
import { downloadBlob, shareOrDownload } from '../verse/verseCard'
import { posterBlob } from './posterCanvas'
import { clientPosterBlob } from './posterClient'

type Status = { kind: 'idle' } | { kind: 'busy' } | { kind: 'done'; text: string } | { kind: 'error' }

/** «کارت زادگاه من»: pick a size, add a name if you like, then share the image itself or save it. No account. */
export function PosterShare({ city, initial = 'story' }: { city: City; initial?: PosterSize }) {
  const [size, setSize] = useState<PosterSize>(initial)
  const [name, setName] = useState('')
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const spec = POSTER_SIZES[size]
  const generated = city.origin === 'generated'
  const [drawn, setDrawn] = useState<string | null>(null)
  // generated cities have no prebuilt poster: the same layout is drawn here, on the reader's device
  useEffect(() => {
    if (!generated) return
    let url: string | null = null
    let live = true
    clientPosterBlob(city, size, new Date().getFullYear()).then((b) => { if (live) { url = URL.createObjectURL(b); setDrawn(url) } }, (e) => { if (import.meta.env.DEV) console.warn('[city poster]', e); if (live) setDrawn(null) })
    return () => { live = false; if (url) URL.revokeObjectURL(url) }
  }, [generated, city, size])
  const src = generated ? drawn : posterImage(city.slug, size)
  const link = posterPath(city.slug, size)
  const file = posterFileName(city.latin, size)

  async function run(mode: 'share' | 'save') {
    setStatus({ kind: 'busy' })
    try {
      const base = generated ? await clientPosterBlob(city, size, new Date().getFullYear()) : posterImage(city.slug, size)
      const blob = await posterBlob(base, size, name)
      if (mode === 'save') { downloadBlob(blob, file); setStatus({ kind: 'done', text: 'تصویر ذخیره شد.' }); return }
      const how = await shareOrDownload(blob, file, `زادگاه من: ${city.name} — ${location.origin}${link}`)
      setStatus({ kind: 'done', text: how === 'shared' ? 'فرستاده شد.' : 'این مرورگر هم‌رسانی تصویر ندارد؛ تصویر ذخیره شد.' })
    } catch {
      setStatus({ kind: 'error' })
    }
  }

  return (
    <section className="dig-poster" aria-labelledby="dig-poster-h" data-testid="city-poster">
      <h2 id="dig-poster-h" className="dig-h">کارت زادگاه من</h2>
      <p className="dig-p">برش خاک {city.name} در یک تصویر، برای استوری و پست و ایکس. نامت را اگر بخواهی روی کارت می‌نویسیم؛ نام فقط روی دستگاه خودت نوشته می‌شود و جایی فرستاده نمی‌شود.</p>
      <div className="dig-poster-grid">
        <figure className="dig-poster-fig" data-size={size}>
          {src
            ? <img src={src} width={spec.w} height={spec.h} loading="lazy" decoding="async" alt={`کارت زادگاه من: ${city.name}، اندازهٔ ${spec.label}`} />
            : <div className="dig-poster-wait" style={{ aspectRatio: `${spec.w} / ${spec.h}` }} aria-hidden="true" />}
        </figure>
        <div className="dig-poster-ctl">
          <fieldset className="dig-sizes">
            <legend>اندازه</legend>
            {POSTER_ORDER.map((s) => (
              <label key={s} className={s === size ? 'is-on' : undefined}>
                <input type="radio" name="poster-size" value={s} checked={s === size} onChange={() => { setSize(s); setStatus({ kind: 'idle' }) }} />
                <span>{POSTER_SIZES[s].label}</span><small>{POSTER_SIZES[s].ratio}</small>
              </label>
            ))}
          </fieldset>
          <label className="dig-name">
            <span>نام تو روی کارت (دلخواه)</span>
            <input type="text" value={name} maxLength={NAME_MAX} autoComplete="given-name" enterKeyHint="done" onChange={(e) => setName(e.target.value)} placeholder="مثلاً: مریم" />
          </label>
          <div className="dig-poster-btns">
            <button type="button" className="dig-btn is-primary" disabled={status.kind === 'busy'} onClick={() => void run('share')}>هم‌رسانی</button>
            <button type="button" className="dig-btn" disabled={status.kind === 'busy'} onClick={() => void run('save')}>ذخیرهٔ تصویر</button>
          </div>
          <p className="dig-poster-status" role="status" aria-live="polite">
            {status.kind === 'busy' ? 'در حال ساختن کارت…' : status.kind === 'done' ? status.text : status.kind === 'error' ? 'کارت ساخته نشد؛ دوباره امتحان کن.' : ''}
          </p>
          <p className="dig-poster-link">پیوند همین کارت: <a href={link} dir="ltr">iiraan.com{link}</a></p>
        </div>
      </div>
    </section>
  )
}
