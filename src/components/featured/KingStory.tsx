import type { Lens, Story } from '../../data/featured/types'
import type { Locale } from '../../lib/i18n'
import { fa } from '../../lib/format'
import { withInlineLinks } from './FeaturedDossier'
import './story.css'

const T = {
  fa: { kicker: 'روایت ساده', src: 'منبع', more: 'پروندهٔ کامل: سندها، نقشه و نقل‌قول‌ها', lens: 'برداشت ما', lensNote: 'این بخش خوانش این سایت است، نه گزارش سند.', basis: 'بر پایهٔ' },
  en: { kicker: 'The plain story', src: 'Source', more: 'The full dossier: documents, map and quotations', lens: 'Our reading', lensNote: 'This part is the site’s own reading, not a report of the evidence.', basis: 'Based on' },
}

type Author = (id: string) => string

function Refs({ ids, author, label }: { ids: string[]; author: Author; label: string }) {
  // two works of one author read as one name: keep the first, which the bibliography lists beside the other
  const shown = ids.filter((id, k) => ids.findIndex((x) => author(x) === author(id)) === k)
  return (
    <p className="ks-refs">
      {label}: {shown.map((id, k) => <span key={id}>{k > 0 && ' · '}<a href={`#src-${id}`}>{author(id)}</a></span>)}
    </p>
  )
}

/** The king's life told simply: numbered chapters along one dashed road, each with its sources. */
export function KingStory({ story, locale, author }: { story: Story; locale: Locale; author: Author }) {
  const t = T[locale]
  const num = (n: number) => (locale === 'fa' ? fa(n) : String(n))
  return (
    <section aria-labelledby="story-h" className="mx-auto max-w-6xl px-4 pt-14">
      <div className="ks">
        <header className="ks-head">
          <p className="ks-kicker">{t.kicker}</p>
          <h2 id="story-h" className="ks-h2">{story.title[locale]}</h2>
          <p className="ks-note">{story.note[locale]}</p>
        </header>
        <ol className="ks-road">
          {story.chapters.map((c, i) => (
            <li key={c.id} id={`story-${c.id}`} className="ks-ch">
              <span aria-hidden="true" className="ks-seal">{num(i + 1)}</span>
              <h3 className="ks-h3">{c.title[locale]}</h3>
              {c.paras[locale].map((p, n) => <p key={n} className="read ks-p">{withInlineLinks(p)}</p>)}
              <Refs ids={c.sources} author={author} label={t.src} />
            </li>
          ))}
        </ol>
        <p className="ks-more"><a href="#fk-h">{t.more} ↓</a></p>
      </div>
    </section>
  )
}

/** The site's own reading through property and liberty, framed apart from the story and labelled as interpretation. */
export function KingLens({ lens, locale, author }: { lens: Lens; locale: Locale; author: Author }) {
  const t = T[locale]
  return (
    <section aria-labelledby="lens-h" className="mx-auto max-w-6xl px-4 pt-10">
      <div className="ks-lens">
        <p className="ks-lens-tag">{t.lens}</p>
        <h2 id="lens-h" className="ks-lens-h2">{lens.title[locale]}</h2>
        <p className="ks-lens-note">{t.lensNote}</p>
        {lens.paras[locale].map((p, n) => <p key={n} className="read ks-lens-p">{withInlineLinks(p)}</p>)}
        <Refs ids={lens.sources} author={author} label={t.basis} />
        {lens.link && <p className="ks-lens-more"><a href={lens.link.href[locale]}>{lens.link.label[locale]} {locale === 'fa' ? '←' : '→'}</a></p>}
      </div>
    </section>
  )
}
