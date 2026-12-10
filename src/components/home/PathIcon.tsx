/* The three paths' icons: crown and sword, book and quill, map and pin. Stroke drawings, own SVG. */
import type { CaravanPath } from '../../lib/home/caravanPaths'

const LABELS: Record<CaravanPath['icon'], string> = { crown: 'تاج و شمشیر', quill: 'کتاب و قلم پَر', pin: 'نقشه و نشانگر' }

export function PathIcon({ kind }: { kind: CaravanPath['icon'] }) {
  return (
    <svg className="hm-path-ico" viewBox="0 0 48 48" role="img" aria-label={LABELS[kind]} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {kind === 'crown' && <><path d="M8 20l6 8 6-12 6 12 6-8 2 14H6z" /><path d="M6 38h28" /><path d="M38 8l4 4-14 14-4 0 0-4z" /><path d="M30 22l4 4" /></>}
      {kind === 'quill' && <><path d="M6 12c6-2 12-2 16 2v24c-4-4-10-4-16-2z" /><path d="M22 14c4-4 10-4 14-2v12" /><path d="M42 6c-8 2-14 10-16 20l3 1c4-8 9-14 13-21z" /><path d="M27 26l-2 6" /></>}
      {kind === 'pin' && <><path d="M4 12l12-4 14 4 12-4v28l-12 4-14-4-12 4z" /><path d="M16 8v28M30 12v28" /><path d="M36 18c0 5-6 10-6 10s-6-5-6-10a6 6 0 0112 0z" /><circle cx="30" cy="18" r="2" /></>}
    </svg>
  )
}
