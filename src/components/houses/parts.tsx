import { houseSource } from '../../data/houses/sources'
import type { HousePhoto, HouseSource } from '../../data/houses/types'
import { fa } from '../../lib/format'

const KIND: Record<HouseSource['kind'], string> = { ancient: 'متن کهن', encyclopedia: 'دانشنامه', book: 'کتاب', inscription: 'کتیبه' }

/** The sources behind a list of claims, in the order they are first cited. */
export function citedSources(blocks: readonly { sources: readonly string[] }[]): HouseSource[] {
  return [...new Set(blocks.flatMap((b) => b.sources))].flatMap((id) => { const s = houseSource(id); return s ? [s] : [] })
}

export function Cites({ ids, order }: { ids: readonly string[]; order: Map<string, number> }) {
  return (
    <span className="ms-1 inline-flex flex-wrap gap-1 align-baseline">
      {ids.map((id) => order.has(id) && (
        <a key={id} href={`#src-${id}`} className="house-cite inline-flex min-h-6 items-center rounded-md border border-gold/30 px-1.5 text-[0.7rem] font-bold text-gold hover:bg-gold/15" aria-label={`منبع ${fa(order.get(id)!)}`}>[{fa(order.get(id)!)}]</a>
      ))}
    </span>
  )
}

export function Figure({ p, className = '' }: { p: HousePhoto; className?: string }) {
  return (
    <figure className={`overflow-hidden rounded-2xl border border-gold/15 bg-night/50 ${className}`}>
      <div className="bg-black/40"><img src={p.src} alt={p.caption} loading="lazy" decoding="async" className="mx-auto block h-auto max-h-[34rem] w-auto max-w-full" style={{ aspectRatio: String(p.ratio) }} /></div>
      <figcaption className="p-3 text-xs leading-6 text-ivory/70">
        {p.caption}
        <span className="block text-ivory/45">
          {p.museum ? `${p.museum} · ` : ''}
          <a href={p.page} target="_blank" rel="noopener" className="underline decoration-dotted hover:text-gold" dir="auto">{p.author} · {p.license}</a>
        </span>
      </figcaption>
    </figure>
  )
}

export function SourceList({ sources }: { sources: readonly HouseSource[] }) {
  return (
    <section id="sources" aria-labelledby="sources-h" className="scroll-mt-32">
      <h2 id="sources-h" className="text-2xl md:text-3xl font-black text-gilded">منابع</h2>
      <p className="mt-3 text-sm leading-7 text-ivory/60">
        «خوانده‌ایم» یعنی خود متن را برای این صفحه خوانده‌ایم. «از راه منبعی دیگر» یعنی آن کتاب را ندیده‌ایم و گفته‌اش را از منبعی آورده‌ایم که از آن نقل کرده است. گفته‌های نویسندگان کهن را خودمان از برگردان انگلیسیِ نام‌برده به فارسی درآورده‌ایم.
      </p>
      <ol className="mt-6 grid gap-3">
        {sources.map((s, i) => (
          <li key={s.id} id={`src-${s.id}`} className="scroll-mt-32 flex gap-3 rounded-xl border border-gold/10 p-3 target:border-gold target:bg-gold/10">
            <span className="font-black text-gold">{fa(i + 1)}</span>
            <span className="min-w-0 text-sm leading-7 text-ivory/80">
              <span dir="auto">{s.author}</span>، <a href={s.url} {...(s.url.startsWith('/') ? {} : { target: '_blank', rel: 'noopener' })} className="font-bold text-ivory underline decoration-gold/40 hover:text-gold" dir="auto">{s.title}</a>، <span dir="auto">{s.year}</span>
              <span className="ms-2 rounded-full bg-gold/10 px-2 py-0.5 text-[0.7rem] text-gold">{KIND[s.kind]}</span>
              <span className={`ms-1 rounded-full px-2 py-0.5 text-[0.7rem] ${s.read ? 'bg-turquoise-soft/10 text-turquoise-soft' : 'bg-ivory/10 text-ivory/60'}`}>{s.read ? 'خوانده‌ایم' : 'از راه منبعی دیگر'}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function OurView({ paras }: { paras: readonly string[] }) {
  return (
    <aside id="our-view" aria-labelledby="our-view-h" className="scroll-mt-32 rounded-3xl border border-dashed border-turquoise-soft/40 bg-turquoise-soft/[.04] p-6">
      <p className="text-xs font-bold text-turquoise-soft">برداشت ما · جدا از متن مستند</p>
      <h2 id="our-view-h" className="mt-1 text-2xl font-black text-ivory">نگاه ما</h2>
      <div className="mt-3 grid gap-3">{paras.map((p, i) => <p key={i} className="read text-ivory/80">{p}</p>)}</div>
    </aside>
  )
}
