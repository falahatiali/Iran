import { Link } from '@tanstack/react-router'
import type { Story } from '../../data/nuqal'
import { fa } from '../../lib/format'
import './nuqal.css'

const minutes = (s: number) => `${fa(Math.max(1, Math.round(s / 60)))} دقیقه`

export function NuqalPage({ stories }: { stories: readonly Story[] }) {
  return (
    <div className="nq mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="nq-kicker">نقال</p>
        <h1 className="nq-h1">تاریخ ایران، برای شنیدن</h1>
        <p className="nq-lede">نقال‌ها قصه را برای مردم می‌خواندند. اینجا هم متن صفحه‌ها را می‌توانید بشنوید، همان متن و بی‌هیچ افزوده. صدایی که ماشین ساخته باشد، همیشه همین‌جا گفته می‌شود.</p>
      </header>
      <ul className="nq-list">
        {stories.map((s) => (
          <li key={s.slug} className="nq-card">
            <h2>{s.title}</h2>
            {s.audio ? (
              <>
                {/* preload none: nothing is downloaded until the reader presses play */}
                <audio controls preload="none" src={s.audio.src} aria-label={s.title} />
                <p className="nq-meta">{minutes(s.audio.seconds)} · {s.audio.voice === 'synthetic' ? `صدای ساختگی (${s.audio.credit})` : `خواننده: ${s.audio.credit}`}</p>
              </>
            ) : <p className="nq-soon">صدای این قصه هنوز ضبط نشده است.</p>}
            <p><Link to={s.read.href}>{s.read.label}</Link></p>
          </li>
        ))}
      </ul>
    </div>
  )
}
