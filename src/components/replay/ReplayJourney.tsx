/* One series, for one reader: begin, then the instalments that have arrived (newest first), the countdown to the
 * next, and the titles of nothing that has not arrived. The start day lives in this browser (and in the account when
 * signed in: ./sync). Titles and texts of later instalments are not shown, and the share links carry the start day. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { countdown, dayLine, offsets, openInstalments, progressOf, scaleNote, type Series } from '../../lib/replay/engine'
import { instalmentPath } from '../../lib/replay/links'
import { step } from '../../lib/share/steps'
import { InstalmentView } from './Instalment'
import { useJourney } from './useJourney'
import './replay.css'

const fa = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])

export function ReplayJourney({ series }: { series: Series }) {
  const { ready, start, today, begin, forget } = useJourney(series.id)
  const [sure, setSure] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const p = start && today ? progressOf(series, start, today) : null
  const last = offsets(series).at(-1)!
  const note = scaleNote(series)

  useEffect(() => { step('replay', 'open', { series: series.id }) }, [series.id])
  const opened = p?.open ?? 0
  useEffect(() => { if (opened) step('replay', 'instalment-open', { series: series.id, n: opened }) }, [series.id, opened])

  const share = async (id: string) => {
    const url = `${location.origin}${instalmentPath(series.id, id, start ?? undefined)}`
    step('replay', 'share', { series: series.id })
    try { await navigator.clipboard.writeText(url); setCopied(id) } catch { window.prompt('پیوند را بردار:', url) }
  }

  return (
    <main className="rp-root">
      <header className="rp-hero">
        <p className="rp-kicker"><Link to="/replay">نامه می‌رسد</Link></p>
        <h1>{series.title}</h1>
        <p>{series.blurb}</p>
        {note ? <p className="rp-scale">{note}</p> : null}
      </header>

      {!ready ? <p className="rp-status" aria-live="polite">&nbsp;</p> : !p ? (
        <section className="rp-start" aria-labelledby="rp-begin">
          <h2 id="rp-begin">سفر را از امروز شروع کنیم؟</h2>
          <p>{fa(series.instalments.length)} بخش در {fa(last + 1)} روز. بخش اول همین الان باز می‌شود.</p>
          <button type="button" className="rp-cta" onClick={() => { begin(); step('replay', 'start', { series: series.id }) }}>شروع سفر از امروز</button>
        </section>
      ) : (
        <>
          <section className="rp-status" aria-live="polite">
            <p className="rp-day">{dayLine(p, last)}</p>
            <p>{p.next ? `بخش بعدی ${countdown(p.next.inDays)} می‌رسد.` : 'همهٔ بخش‌ها رسیده‌اند. سفر تمام شد.'}</p>
            <p className="rp-fine">{fa(p.open)} بخش از {fa(p.total)} باز شده است.</p>
          </section>
          <div className="rp-list">
            {[...openInstalments(series, p)].reverse().map((item) => (
              <div key={item.id}>
                <InstalmentView series={series} item={item} />
                <button type="button" className="rp-link" onClick={() => void share(item.id)}>{copied === item.id ? 'پیوند برداشته شد' : 'پیوند همین بخش را برای دوستی بفرست'}</button>
              </div>
            ))}
          </div>
          <footer className="rp-foot">
            {sure ? (
              <p>سفر از نو شروع شود و بخش‌های بازشده دوباره بسته شوند؟ <button type="button" className="rp-link" onClick={() => { forget(); setSure(false) }}>بله، از نو</button> <button type="button" className="rp-link" onClick={() => setSure(false)}>نه</button></p>
            ) : <button type="button" className="rp-link" onClick={() => setSure(true)}>از نو شروع کن</button>}
          </footer>
        </>
      )}

      <section className="rp-source" aria-label="منبع">
        <h2>منبع</h2>
        <p>{series.source.work}، {series.source.author}. {series.source.edition}. <a href={series.source.url} rel="noopener noreferrer" target="_blank">متن در گنجور</a>. {series.source.rights}.{series.id === 'safarnameh' ? <> <a href="/library/safarnameh">کتاب کامل با نقشهٔ راه</a>.</> : null}</p>
        <p className="rp-fine">روزِ هر بخش از تاریخی است که خودِ متن می‌گوید، به‌حساب تقویم هجری قمری، با یکی دو روز خطای ممکن. بخش‌های فرانرسیده در صفحه نشان داده نمی‌شوند.</p>
      </section>
    </main>
  )
}
