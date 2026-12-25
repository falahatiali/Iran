import { Link } from '@tanstack/react-router'

export interface Crumb { label: string; to?: '/dynasty/$slug' | '/era/$slug' | '/timeline' | '/about' | '/civilizations' | '/festivals' | '/houses'; params?: { slug: string } }

export function Breadcrumbs({ items, locale = 'fa' }: { items: Crumb[]; locale?: 'fa' | 'en' }) {
  return (
    <nav aria-label={locale === 'en' ? 'Breadcrumb' : 'مسیر صفحه'} className="text-sm text-ivory/70 mb-6">
      <ol className="flex flex-wrap items-center gap-2">
        <li><Link to="/" className="hover:text-gold transition-colors inline-block py-2 px-2 min-h-11 min-w-11">{locale === 'en' ? 'Home' : 'خانه'}</Link></li>
        {items.map((c) => (
          <li key={c.label} className="flex items-center gap-2">
            <span aria-hidden="true" className="text-gold/50">‹</span>
            {c.to ? <Link to={c.to} params={c.params} className="hover:text-gold transition-colors inline-block py-2 px-2 min-h-11 min-w-11">{c.label}</Link> : <span aria-current="page" className="text-ivory/90 inline-block py-2">{c.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}
