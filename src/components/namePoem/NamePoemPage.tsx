/* «شعر پنهان در نام تو»: an acrostic from the opening lines of Hafez's ghazals, one line per letter of a name. Every
 * line is a real opening with its ghazal number and a link to the site's page for it. The name and round travel in
 * the link (?n=…&r=…); nothing is stored. Model: lib/namePoem. */
import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { acrostic, indexOf, type Index, type Opening } from '../../lib/namePoem/model'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import './namePoem.css'

export function NamePoemPage({ n = '', r = 0 }: { n?: string; r?: number }) {
  const navigate = useNavigate()
  const [name, setName] = useState(n)
  const [index, setIndex] = useState<Index | null>(null)
  useEffect(() => {
    step('name-poem', 'open')
    import('../../data/library/hafez/text/index.json').then((m) => setIndex(indexOf((m.default as unknown as { ghazals: Opening[] }).ghazals)))
  }, [])
  const lines = useMemo(() => (index && name.trim() ? acrostic(name, index, r) : []), [index, name, r])
  useEffect(() => { if (lines.length) step('name-poem', 'made') }, [lines.length > 0]) // eslint-disable-line react-hooks/exhaustive-deps
  const keep = (nn: string, rr: number) => navigate({ to: '/name-poem', search: { ...(nn.trim() ? { n: nn.trim() } : {}), ...(rr ? { r: rr } : {}) }, replace: true })
  return (
    <main className="np-root">
      <header className="np-hero">
        <p className="np-kicker">شعر پنهان در نام تو</p>
        <h1>هر حرفِ نامت، یک آغازِ غزل از حافظ</h1>
        <p>نامت را بنویس. برای هر حرف، غزلی از دیوان حافظ می‌آوریم که مصراع نخستش با همان حرف شروع می‌شود. مصراع‌ها دست‌نخورده و با شمارهٔ غزل‌اند.</p>
      </header>
      <label className="np-field">نام<input value={name} lang="fa" dir="rtl" maxLength={40} autoComplete="off" placeholder="مثلاً مریم" onChange={(e) => { setName(e.target.value); keep(e.target.value, 0) }} /></label>
      {lines.length ? (
        <section aria-live="polite" aria-labelledby="np-h" className="np-result">
          <h2 id="np-h">شعرِ نامِ «{name.trim()}»</h2>
          <ol className="np-lines" data-testid="np-lines">
            {lines.map((l, i) => (
              <li key={i}>
                {l.opening ? (
                  <>
                    <p className="np-bayt"><span className="np-first">{l.opening.first[0].slice(0, 1)}</span>{l.opening.first[0].slice(1)}<br />{l.opening.first[1]}</p>
                    <p className="np-loc">حافظ، غزل {fa(l.opening.n)} · <Link to="/library/hafez/ghazal/$n" params={{ n: String(l.opening.n) }}>خواندن همهٔ غزل</Link></p>
                  </>
                ) : <p className="np-miss">برای «{l.letter}» در آغاز غزل‌های حافظ مصراعی نیست.</p>}
              </li>
            ))}
          </ol>
          <button type="button" className="np-btn" onClick={() => keep(name, r + 1)}>غزل‌های دیگر برای همین نام</button>
          <p className="np-fine">بازی با حرف اولِ مصراع است، نه با معنا؛ پیوند میان نام تو و این بیت‌ها فقط همین حرف است. متن از دیوان حافظ در پیکرهٔ باز گنجور، همان که صفحه‌های حافظ سایت می‌خوانند.</p>
        </section>
      ) : name.trim() && index ? <p className="np-fine">حرفی فارسی در نام پیدا نشد.</p> : null}
    </main>
  )
}
