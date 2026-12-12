import type { ReactNode } from 'react'
import { guide } from '../../data/mordad28/guide'
import type { Certainty } from '../../data/mordad28'
import type { Locale } from '../../lib/i18n'
import { digits } from '../../lib/format'
import { Reveal } from '../Reveal'

const TONE: Record<Certainty, { fa: string; en: string; tone: string }> = {
  secure: { fa: 'قطعی', en: 'Secure', tone: 'border-turquoise/50 bg-turquoise/10 text-turquoise-soft' },
  probable: { fa: 'محتمل', en: 'Probable', tone: 'border-gold/50 bg-gold/10 text-gold-bright' },
  disputed: { fa: 'محل بحث', en: 'Disputed', tone: 'border-crimson/60 bg-crimson/15 text-ivory' },
}

/** The short plain opening of the page: eight steps, each with its certainty label and the same sources as the sections below. */
export function MordadGuide({ locale, Chips }: { locale: Locale; Chips: (p: { ids: string[] }) => ReactNode }) {
  return (
    <Reveal>
      <section id="guide" aria-labelledby="guide-h" className="scroll-mt-28">
        <p className="text-turquoise-soft font-bold text-sm">{guide.kicker[locale]}</p>
        <h2 id="guide-h" className="text-3xl md:text-5xl font-black text-gilded">{guide.title[locale]}</h2>
        <p className="mt-3 max-w-3xl text-ivory/70 leading-8">{guide.lead[locale]}</p>
        <ol className="mt-6 grid md:grid-cols-2 gap-4">
          {guide.steps.map((s, i) => {
            const c = TONE[s.certainty]
            return (
              <li key={s.id} id={`guide-${s.id}`} className="glass rounded-3xl p-5 scroll-mt-28">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-black text-gold">{digits(i + 1, locale)}</span>
                  <span className={`rounded-full border px-2 py-0.5 text-[11px] font-bold ${c.tone}`}>{c[locale]}</span>
                </div>
                <h3 className="mt-2 text-lg font-black text-ivory">{s.title[locale]}</h3>
                <p className="read mt-2 text-ivory/85">{s.body[locale]}</p>
                <Chips ids={s.sources} />
              </li>
            )
          })}
        </ol>
      </section>
    </Reveal>
  )
}
