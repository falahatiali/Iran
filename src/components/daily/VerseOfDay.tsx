import { useEffect, useState } from 'react'
import { divan } from '../../data/library/hafez/repository'
import { saadi } from '../../data/library/saadi/repository'
import { chapterCounts, sectionPath } from '../../data/library/saadi/paths'
import { ghazalPath } from '../../data/library/hafez/paths'
import { baytOfDay, chooseBayt, falOfDay, type VerseRef } from '../../lib/daily/verseOfDay'
import { faNum, verseShareText } from '../../lib/verseReader'
import { SITE_URL } from '../../lib/seo'
import { track } from '../../lib/engagement'
import { shareOrDownload, verseCardBlob } from '../verse/verseCard'
import { FalButton } from '../library/hafez/Fal'

interface Meaning { text: string; ai: boolean }
interface Loaded { lines: readonly [string, string]; meaning: Meaning | null; cite: string; href: string; summary?: Meaning | null; title: string }

const BOOK_NAME = { hafez: 'حافظ', bustan: 'سعدی، بوستان', golestan: 'سعدی، گلستان' } as const

async function load(ref: VerseRef, dayNum: number, opening: boolean): Promise<Loaded | null> {
  if (ref.book === 'hafez') {
    const g = await divan.ghazal(ref.n)
    if (!g) return null
    const i = opening ? 0 : chooseBayt(g.bayts, dayNum)
    const b = g.bayts[i]
    return { lines: b.l, meaning: b.m ?? null, summary: g.summary, cite: `حافظ، غزل ${faNum(ref.n)}${i ? `، بیت ${faNum(i + 1)}` : ''}`, href: `${ghazalPath(ref.n)}${opening ? '?fal=1' : `#b-${i + 1}`}`, title: `غزل ${faNum(ref.n)}` }
  }
  const s = await saadi.section(ref.book, ref.chapter, ref.n)
  if (!s) return null
  const i = chooseBayt(s.blocks, dayNum)
  if (i < 0) return null
  const b = s.blocks[i] as { l: readonly [string, string]; m?: Meaning }
  return { lines: b.l, meaning: b.m ?? null, cite: `${BOOK_NAME[ref.book]}، ${s.title}`, href: `${sectionPath(ref.book, ref.chapter, ref.n)}#b-${i + 1}`, title: s.title }
}

function MeaningNote({ m }: { m: Meaning }) {
  return (
    <p className="daily-meaning">
      {m.text}
      <span className="daily-meaning-src">معنی از گنجور{m.ai ? ' (نوشتهٔ هوش مصنوعی، به نشان گنجور)' : ' (نوشتهٔ خوانندگان گنجور)'}</span>
    </p>
  )
}

/** The bayt of the day, or (`fal`) the Hafez fal of the day: the same poem for everyone on the same date. */
export function VerseOfDay({ dayNum, mode }: { dayNum: number; mode: 'bayt' | 'fal' }) {
  const [v, setV] = useState<Loaded | null>(null)
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  useEffect(() => {
    let live = true
    setV(null); setOpen(false)
    const ref: VerseRef = mode === 'fal' ? { book: 'hafez', n: falOfDay(dayNum) } : baytOfDay(dayNum, { bustan: chapterCounts('bustan'), golestan: chapterCounts('golestan') })
    load(ref, dayNum, mode === 'fal').then((r) => { if (live) setV(r) }).catch(() => undefined)
    return () => { live = false }
  }, [dayNum, mode])

  const flash = (w: string) => { setDone(w); window.setTimeout(() => setDone((d) => (d === w ? null : d)), 1800) }
  const share = async () => {
    if (!v) return
    track('share', { method: 'image_card', content_type: mode === 'fal' ? 'fal_of_day' : 'bayt_of_day' })
    const r = await shareOrDownload(await verseCardBlob(v.lines, v.cite), `iiraan-${mode}-${dayNum}.png`, `${v.cite}\n${SITE_URL}${v.href}`)
    if (r === 'downloaded') flash('card')
  }
  const copy = async () => {
    if (!v) return
    try {
      await navigator.clipboard.writeText(verseShareText(v.lines, v.cite, `${SITE_URL}${v.href}`))
      track('share', { method: 'copy_text', content_type: mode === 'fal' ? 'fal_of_day' : 'bayt_of_day' })
      flash('copy')
    } catch { /* clipboard blocked */ }
  }
  const note = mode === 'fal' ? v?.summary : v?.meaning

  return (
    <article className={`daily-card daily-verse is-${mode}`} aria-labelledby={`${mode}-h`}>
      <p className="daily-kicker" id={`${mode}-h`}>{mode === 'fal' ? 'فال حافظ امروز' : 'بیت روز'}</p>
      {!v && <div className="daily-verse-skel" aria-busy="true" aria-label="در حال بارگذاری"><span /><span /></div>}
      {v && (
        <>
          <blockquote className="daily-mesras">
            <p><span>{v.lines[0]}</span><span>{v.lines[1]}</span></p>
          </blockquote>
          <p className="daily-cite">— {v.cite}</p>
          {note && (
            <>
              <button type="button" className="daily-link" aria-expanded={open} onClick={() => { setOpen(!open); if (!open) track('daily_click', { feature: mode, to: 'meaning' }) }}>
                {open ? 'بستن' : mode === 'fal' ? 'خلاصهٔ غزل' : 'معنی بیت'}
              </button>
              {open && <MeaningNote m={note} />}
            </>
          )}
          <div className="daily-acts">
            <a className="daily-btn is-primary" href={v.href} onClick={() => track('daily_click', { feature: mode, to: v.href })}>{mode === 'fal' ? 'خواندن کامل غزل' : 'خواندن در کتاب'}</a>
            <button type="button" className="daily-btn" onClick={() => void share()}>{done === 'card' ? 'تصویر ذخیره شد' : 'کارت تصویری'}</button>
            <button type="button" className="daily-btn" onClick={() => void copy()}>{done === 'copy' ? 'رونوشت شد' : 'رونوشت'}</button>
            {mode === 'fal' && <FalButton className="daily-btn" />}
          </div>
          {mode === 'fal' && <p className="daily-foot">فال روز برای همه یکی است؛ برای فال خودتان «فال حافظ» را بزنید و نیت کنید.</p>}
        </>
      )}
    </article>
  )
}
