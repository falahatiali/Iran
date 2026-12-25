import { createFileRoute, notFound } from '@tanstack/react-router'
import { HousePage } from '../../components/houses/HousePage'
import { houseHead } from '../../components/houses/houseHead'
import { houses } from '../../data/houses/repository'

export const Route = createFileRoute('/houses/$slug')({
  loader: async ({ params }) => {
    const house = await houses.get(params.slug)
    if (!house) throw notFound()
    return { house, all: houses.list() }
  },
  head: ({ loaderData: d }) => (d ? houseHead(d.house) : {}),
  component: function HouseRoute() {
    const { house, all } = Route.useLoaderData()
    return <HousePage house={house} all={all} />
  },
})
