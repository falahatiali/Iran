import { createFileRoute, notFound } from '@tanstack/react-router'
import { MedalPage } from '../../components/medals/MedalPage'
import { medalById } from '../../lib/medals/catalog'
import { seo } from '../../lib/seo'
import { getMedalShelves } from '../../server/medalsApi'
import { getPassportCatalog } from '../../server/passportApi'

/** One medal. Not for search engines: forty-nine small pages of one feature, linked from the hall. */
export const Route = createFileRoute('/medals/$slug')({
  loader: async ({ params }) => {
    const medal = medalById(params.slug)
    if (!medal) throw notFound()
    const [catalog, shelves] = await Promise.all([getPassportCatalog(), getMedalShelves()])
    return { medal, catalog, shelves }
  },
  staleTime: Infinity,
  head: ({ loaderData, params }) => loaderData ? seo({
    title: loaderData.medal.name,
    description: loaderData.medal.motif,
    path: `/medals/${params.slug}`,
    noindex: true,
  }) : {},
  component: function MedalRoute() {
    const { medal, catalog, shelves } = Route.useLoaderData()
    return <MedalPage medal={medal} catalog={catalog} shelves={shelves} />
  },
})
