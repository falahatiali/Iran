import { createFileRoute, notFound } from '@tanstack/react-router'
import { FestivalPage } from '../../components/festivals/FestivalPage'
import { festivalHead } from '../../components/festivals/festivalHead'
import { festivals } from '../../data/festivals/repository'

export const Route = createFileRoute('/festivals/$slug')({
  loader: async ({ params }) => {
    const festival = await festivals.get(params.slug)
    if (!festival) throw notFound()
    return { festival, all: festivals.list() }
  },
  head: ({ loaderData: d }) => (d ? festivalHead(d.festival) : {}),
  component: function FestivalRoute() {
    const { festival, all } = Route.useLoaderData()
    return <FestivalPage f={festival} all={all} />
  },
})
