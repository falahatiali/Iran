import { Link } from '@tanstack/react-router'
import { KIND_LABEL } from '../../data/festivals/catalog'
import type { FestivalPhoto, FestivalSummary } from '../../data/festivals/types'
import { gregorianLabel } from '../../data/festivals/upcoming'
import { FestivalIcon } from './FestivalIcon'

export type CardItem = FestivalSummary & { cover?: FestivalPhoto }

const small = (src: string) => src.replace(/\.webp$/, '-640.webp')

/** A festival as a card: its cover photo (or its emblem on a glow of its colour), date, and one line. */
export function FestivalCard({ f, size = 'md' }: { f: CardItem; size?: 'md' | 'lg' }) {
  const greg = gregorianLabel(f)
  return (
    <Link to="/festivals/$slug" params={{ slug: f.slug }} className="fest-card group glass relative flex h-full flex-col overflow-hidden rounded-3xl" style={{ ['--c' as string]: f.accent }}>
      <div className="relative h-44 overflow-hidden">
        {f.cover
          ? <img src={small(f.cover.src)} alt="" loading="lazy" decoding="async" width={640} height={Math.round(640 / f.cover.ratio)} className="fest-card-img h-full w-full object-cover" />
          : <div className="fest-card-glow h-full w-full" aria-hidden="true"><FestivalIcon name={f.icon} className="fest-card-big absolute inset-0 m-auto size-24 opacity-70" /></div>}
        <div className="absolute inset-0 bg-gradient-to-t from-night via-night/25 to-transparent" aria-hidden="true" />
        <span className="absolute top-3 start-3 rounded-full bg-night/75 px-3 py-1 text-xs font-bold backdrop-blur" style={{ color: f.accent }}>{f.dateLabel}</span>
      </div>
      <div className="relative flex flex-1 flex-col p-5 pt-6">
        <span className="fest-card-emblem absolute -top-8 end-4 grid size-14 place-items-center rounded-2xl border border-gold/30 bg-night/90 backdrop-blur">
          <FestivalIcon name={f.icon} className="size-10" />
        </span>
        <p className="text-[0.7rem] font-bold text-ivory/45">{KIND_LABEL[f.kind]}</p>
        <h3 className={`mt-1 font-black text-ivory group-hover:text-gold-bright ${size === 'lg' ? 'text-3xl' : 'text-2xl'}`}>{f.name}</h3>
        <p className="mt-3 flex-1 text-sm leading-7 text-ivory/80">{f.tagline}</p>
        {greg && <p className="mt-4 text-xs text-ivory/45">حدود {greg}</p>}
      </div>
    </Link>
  )
}
