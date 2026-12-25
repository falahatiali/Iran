import { createFileRoute } from '@tanstack/react-router'
import { HouseLanding, type HousesLandingData } from '../../components/houses/HouseLanding'
import { landingHead } from '../../components/houses/houseHead'
import { PHOTOS } from '../../data/houses/photos'
import { houses } from '../../data/houses/repository'
import { houseSources } from '../../data/houses/sources'

export const Route = createFileRoute('/houses/')({
  loader: (): HousesLandingData => {
    const list = houses.list()
    return {
      items: list.map((h) => ({ ...h, cover: PHOTOS[h.slug]?.[0] })),
      photo: PHOTOS.landing?.[0],
      stats: { houses: list.length, photos: new Set(Object.values(PHOTOS).flat().map((p) => p.src)).size, sources: houseSources.length },
    }
  },
  head: ({ loaderData: d }) => (d ? landingHead(d.items, d.items[0]?.cover?.src) : {}),
  component: function Landing() { return <HouseLanding data={Route.useLoaderData()} /> },
})
