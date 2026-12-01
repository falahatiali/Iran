import { Link, createFileRoute } from '@tanstack/react-router'
import { isFeaturedKing } from '../../data/featured/slugs'
import { getOverview } from '../../server/api'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTransition } from '../../components/Reveal'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/en/kings')({
  loader: () => getOverview(),
  head: () => seo({
    title: 'Rulers with an English page',
    description: 'The rulers who have an English dossier on this site, grouped by dynasty. Other rulers stay on the Persian pages.',
    path: '/en/kings',
    locale: 'en_GB',
  }),
  component: EnglishKings,
})

function EnglishKings() {
  const { dynasties } = Route.useLoaderData()
  const groups = dynasties
    .map((d) => ({ ...d, rulers: d.rulers.filter((r) => isFeaturedKing(r.id)) }))
    .filter((d) => d.rulers.length > 0)
  return (
    <PageTransition>
      <article className="mx-auto max-w-3xl px-4 py-14" lang="en" dir="ltr">
        <Breadcrumbs items={[{ label: 'Rulers' }]} locale="en" />
        <h1 className="text-4xl md:text-6xl font-black text-gilded">Rulers with an English page</h1>
        <p className="mt-6 text-lg leading-8 text-ivory/80">These dossiers are written in English. The full list of rulers, including the short Persian pages, is on the Persian index.</p>
        <p className="mt-3"><Link to="/kings" className="text-gold hover:underline">Persian ruler index</Link></p>
        <div className="mt-10 space-y-8">
          {groups.map((d) => (
            <section key={d.slug}>
              <h2 className="text-2xl font-black">{d.latin}</h2>
              <ul className="mt-3 space-y-2">
                {d.rulers.map((r) => (
                  <li key={r.id}>
                    <Link to="/en/king/$slug" params={{ slug: r.id }} className="text-ivory/85 hover:text-gold">{r.latin}</Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </article>
    </PageTransition>
  )
}
