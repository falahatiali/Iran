/* «از راوی بپرس» (lib/narrator.ts): a member writes a question and the narrator reads the passages of the site's
 * own pages that fit it, each with a link to where it stands. Nothing is composed: every answer is a paragraph of
 * a sourced page, word for word. A guest sees the wall with a sample behind it (door `narrator`). */
import { useState, type FormEvent } from 'react'
import { NARRATOR, type NarratorAnswer } from '../../lib/narrator'
import { logStep } from '../../lib/featureSteps'
import { askNarrator } from '../../server/membershipApi'
import { mutate } from '../comments/call'
import { MemberGate } from '../join/MemberGate'
import './narrator.css'

const TRIES = ['کوروش چگونه مرد؟', 'شاپور با والرین چه کرد؟', 'نادرشاه چرا به هند رفت؟', 'امیرکبیر چه کرد؟']
const SAMPLE: NarratorAnswer[] = [{ href: '/king/cyrus-ii#death', page: 'کوروش بزرگ', heading: 'مرگ (۵۳۰ پ.م.): روایت‌های ناسازگار', text: 'این روایت‌ها با هم نمی‌خوانند. سانچیسی‌وردنبورخ می‌گوید جزئیات مرگ کوروش را نمی‌توان دانست. تنها سال مرگ و جنگ در شمال‌شرق کمابیش روشن است.' }]

function Answers({ answers }: { answers: NarratorAnswer[] }) {
  return (
    <ol className="nr-answers" data-testid="narrator-answers">
      {answers.map((a) => (
        <li key={a.href + a.text.slice(0, 24)} className="nr-answer">
          <blockquote>{a.text}</blockquote>
          <p className="nr-from">از صفحهٔ <a href={a.href}>{a.page}</a>{a.heading ? ` · ${a.heading}` : ''}</p>
        </li>
      ))}
    </ol>
  )
}

function Ask() {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [answers, setAnswers] = useState<NarratorAnswer[] | null>(null)
  const [status, setStatus] = useState('')
  async function send(question: string) {
    const text = question.trim()
    if (text.length < NARRATOR.minChars || busy) { if (!busy) setStatus('پرسشت را کمی کامل‌تر بنویس.'); return }
    setBusy(true); setStatus('راوی دارد در متن‌ها می‌گردد…'); setAnswers(null)
    const r = await mutate(askNarrator, { question: text })
    setBusy(false)
    if (!r.ok) {
      setStatus(r.error === 'too_many_requests' ? 'برای امروز بس است. فردا دوباره بپرس.' : r.error === 'unauthorized' ? 'برای پرسیدن باید وارد حسابت شوی.' : 'پرسش نرسید. دوباره تلاش کن.')
      return
    }
    logStep('narrator', 'ask', { hits: r.answers.length })
    setAnswers(r.answers)
    setStatus(r.answers.length ? 'این‌ها را در متن‌های سایت یافتم:' : 'در متن‌های سایت چیزی برای این پرسش نیافتم. با واژه‌های دیگر، یا با نام یک فرمانروا یا دودمان بپرس.')
  }
  const submit = (e: FormEvent) => { e.preventDefault(); void send(q) }
  return (
    <>
      <form className="nr-form" onSubmit={submit}>
        <input className="nr-input" value={q} onChange={(e) => setQ(e.target.value)} maxLength={NARRATOR.maxChars} placeholder="پرسشت را بنویس" aria-label="پرسش از راوی" data-testid="narrator-input" enterKeyHint="search" />
        <button className="nr-btn" type="submit" disabled={busy} data-testid="narrator-send">بپرس</button>
      </form>
      <ul className="nr-tries" aria-label="چند پرسش برای آغاز">
        {TRIES.map((t) => <li key={t}><button type="button" className="nr-try" onClick={() => { setQ(t); void send(t) }}>{t}</button></li>)}
      </ul>
      <p className="nr-status" role="status" data-testid="narrator-status">{status}</p>
      {answers && answers.length > 0 && <Answers answers={answers} />}
    </>
  )
}

export function AskPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="nr-kicker">از راوی بپرس</p>
      <h1 className="nr-h1">بپرس؛ راوی از متن‌های سایت برایت می‌خواند</h1>
      <p className="nr-lead">راوی جمله‌ای از خودش نمی‌سازد. پرسشت را می‌گیرد، در متن‌های منبع‌دار فرمانروایان و دودمان‌ها می‌گردد و همان بندی را که به پرسشت می‌خورد، واژه به واژه، با پیوند به صفحه‌اش نشانت می‌دهد.</p>
      <MemberGate id="narrator" preview={<><p className="nr-status">این‌ها را در متن‌های سایت یافتم:</p><Answers answers={SAMPLE} /></>}>
        <Ask />
      </MemberGate>
      <p className="nr-note">راوی هنوز فقط صفحه‌های فرمانروایان و دودمان‌ها را می‌شناسد. برای منابع هر بند، صفحه‌اش را باز کن.</p>
    </div>
  )
}
