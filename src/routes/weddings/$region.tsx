import { createFileRoute, notFound } from '@tanstack/react-router'
import { RegionPage } from '../../components/weddings/WeddingsPage'
import { REGIONS, region } from '../../data/weddings/weddings'
import { seo } from '../../lib/seo'
import { descriptionFor } from '../../lib/weddings/model'

export const Route = createFileRoute('/weddings/$region')({
  loader: ({ params }) => {
    const r = region(params.region)
    if (!r) throw notFound()
    const i = REGIONS.indexOf(r)
    return { slug: r.slug, prev: REGIONS[(i + REGIONS.length - 1) % REGIONS.length].slug, next: REGIONS[(i + 1) % REGIONS.length].slug }
  },
  head: ({ params }) => {
    const r = region(params.region)
    return r ? seo({ title: `عروسی در ${r.name}: رسم‌ها مرحله به مرحله`, description: descriptionFor(r), path: `/weddings/${r.slug}` }) : {}
  },
  component: RegionRoute,
})

function RegionRoute() {
  const d = Route.useLoaderData()
  return <RegionPage region={region(d.slug)!} prev={region(d.prev)!} next={region(d.next)!} />
}
