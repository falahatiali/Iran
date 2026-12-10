import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { dynasties } from '../../data/dynasties'
import { Breadcrumbs } from '../../components/Breadcrumbs'
import { PageTransition } from '../../components/Reveal'
import { eraNames, range } from '../../lib/format'
import { seo } from '../../lib/seo'
import { ogImage } from '../../lib/og/card'
import { eraDescription } from '../../lib/pageDescriptions'

export const Route = createFileRoute('/era/$slug')({
  loader: ({ params }) => {
    const name = eraNames[params.slug]
    if (!name) throw notFound()
    const list = dynasties.filter((d) => d.era === params.slug)
    return { slug: params.slug, name, list }
  },
  head: ({ loaderData: d }) => d ? seo({
    title: d.name,
    description: eraDescription(d.name, d.list),
    path: `/era/${d.slug}`,
    image: ogImage('era', d.slug),
  }) : {},
  component: EraPage,
})

function EraPage() {
  const { name, list } = Route.useLoaderData()
  return (
    <PageTransition>
      <article className="mx-auto max-w-3xl px-4 py-14">
        <Breadcrumbs items={[{ label: name }]} />
        <h1 className="text-4xl md:text-6xl font-black text-gilded">{name}</h1>
        <p className="read mt-6 text-ivory/80">فهرست دودمان‌های این دوران. هر نام به صفحهٔ همان دودمان می‌رود؛ شرح هر دوره همان خلاصه‌ای است که آنجا آمده است.</p>
        <ol className="mt-10 space-y-6">
          {list.map((d) => (
            <li key={d.slug}>
              <h2 className="text-2xl font-black">
                <Link to="/dynasty/$slug" params={{ slug: d.slug }} className="hover:text-gold">{d.name}</Link>
              </h2>
              <p className="mt-1 text-sm text-gold">{range(d.start, d.end)}</p>
              <p className="read mt-2 text-ivory/80">{d.summary}</p>
            </li>
          ))}
        </ol>
      </article>
    </PageTransition>
  )
}
