import { useEffect, useRef, useState } from 'react'
import { track } from '../../../lib/engagement'
import { suggestMemorial } from '../../../server/memorialApi'
import type { NameRow } from '../../../data/dey1404'
import { toPerson } from '../../../data/dey1404/people'

const MIN = 20
const MAX = 3000
const ERRORS: Record<string, string> = {
  invalid: 'متن باید دست‌کم بیست نویسه باشد؛ برای «منبع» نشانی اینترنتی هم لازم است.',
  rate_limited: 'پیشنهادهای زیادی از این دستگاه رسیده است؛ کمی بعد دوباره بفرستید.',
  too_fast: 'لطفاً دوباره بفرستید.',
  unknown_person: 'این نام در فهرست پیدا نشد.',
}

/** «روایت یا منبع پیشنهاد بده»: stored as pending; a person reviews each one, nothing is published automatically. */
export function SuggestForm({ page }: { page: string }) {
  const started = useRef(Date.now())
  const [personId, setPersonId] = useState<string | null>(null)
  const [personName, setPersonName] = useState<string | null>(null)
  const [kind, setKind] = useState<'narrative' | 'source'>('narrative')
  const [body, setBody] = useState('')
  const [url, setUrl] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState<'idle' | 'busy' | 'done' | string>('idle')
  useEffect(() => {
    const p = new URLSearchParams(location.search).get('suggest')
    if (p && /^[a-z0-9-]{1,20}$/.test(p)) setPersonId(p)
  }, [])
  useEffect(() => {
    setPersonName(null)
    if (!personId) return
    let live = true
    import('../../../data/dey1404/names.json').then((m) => {
      const row = (m.default as NameRow[]).map(toPerson).find((x) => x.id === personId)
      if (live) setPersonName(row ? row.name : null)
    })
    return () => { live = false }
  }, [personId])
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setState('busy')
    try {
      const r = await suggestMemorial({ data: { kind, personId, page, body, sourceUrl: url || null, website, elapsedMs: Date.now() - started.current } })
      if (r.ok) { setState('done'); track('memorial_suggest', { kind }) } else setState(r.error)
    } catch { setState('server') }
  }
  return (
    <section id="suggest" aria-labelledby="suggest-h" className="dey-suggest mt-24 scroll-mt-24">
      <h2 id="suggest-h" className="text-3xl font-black text-rose-50 md:text-4xl">روایت یا منبع پیشنهاد بده</h2>
      <p className="read mt-3 max-w-2xl text-justify leading-8 text-ivory/70">اگر روایتی مستند یا منبعی دربارهٔ این روزها یا یکی از جاویدنامان می‌شناسید، بفرستید. هر پیشنهاد نخست بازبینی می‌شود و هیچ‌چیز خودکار منتشر نمی‌شود. نام، شماره یا نشانی خودتان یا دیگران را ننویسید؛ ما هیچ دادهٔ شخصی نگه نمی‌داریم.</p>
      {state === 'done' ? (
        <p className="dey-suggest-done mt-6" role="status">سپاس. پیشنهاد شما برای بازبینی ثبت شد.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 grid max-w-2xl gap-4">
          {personId && <p className="text-sm text-rose-200">دربارهٔ {personName ? `«${personName}»` : `نام شمارهٔ ${personId}`} <button type="button" className="underline" onClick={() => setPersonId(null)}>(برداشتن)</button></p>}
          <fieldset className="flex flex-wrap gap-3">
            <legend className="sr-only">نوع پیشنهاد</legend>
            <label className="dey-suggest-kind"><input type="radio" name="kind" checked={kind === 'narrative'} onChange={() => setKind('narrative')} /> روایت</label>
            <label className="dey-suggest-kind"><input type="radio" name="kind" checked={kind === 'source'} onChange={() => setKind('source')} /> منبع</label>
          </fieldset>
          <label className="grid gap-1"><span className="text-sm text-ivory/70">متن</span>
            <textarea required minLength={MIN} maxLength={MAX} rows={6} value={body} onChange={(e) => setBody(e.target.value)} className="dey-suggest-input" /></label>
          <label className="grid gap-1"><span className="text-sm text-ivory/70">نشانی منبع {kind === 'source' ? '(لازم)' : '(اختیاری)'}</span>
            <input type="url" dir="ltr" inputMode="url" required={kind === 'source'} maxLength={500} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" className="dey-suggest-input" /></label>
          <label className="dey-hp" aria-hidden="true">وب‌سایت<input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
          <div className="flex items-center gap-4">
            <button type="submit" disabled={state === 'busy'} className="dey-candle-btn">{state === 'busy' ? '…' : 'فرستادن برای بازبینی'}</button>
            <span className="text-xs text-ivory/45">{body.length.toLocaleString('fa-IR')} / {MAX.toLocaleString('fa-IR')}</span>
          </div>
          {state !== 'idle' && state !== 'busy' && <p className="text-sm text-rose-200" role="alert">{ERRORS[state] ?? 'فرستادن ممکن نشد؛ دوباره امتحان کنید.'}</p>}
        </form>
      )}
    </section>
  )
}
