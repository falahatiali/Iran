import { createFileRoute } from '@tanstack/react-router'
import { FestivalsLanding, type LandingData } from '../../components/festivals/FestivalsLanding'
import { landingHead } from '../../components/festivals/festivalHead'
import { festivals } from '../../data/festivals/repository'

export const Route = createFileRoute('/festivals/')({
  // the loader (code-split with the component) reads every page once for the cover photos and the counts
  loader: async (): Promise<LandingData> => {
    const list = festivals.list()
    const pages = await Promise.all(list.map((f) => festivals.get(f.slug)))
    const cited = new Set(pages.flatMap((p) => (p ? [...p.ledeCites, ...p.name_meaning.cites, ...p.sections.flatMap((s) => s.cites), ...p.history.flatMap((h) => h.cites)].map((c) => c.id) : [])))
    return {
      items: list.map((f, i) => ({ ...f, cover: pages[i]?.photos[0] })),
      stats: {
        festivals: list.length,
        photos: pages.reduce((n, p) => n + (p?.photos.length ?? 0), 0),
        sources: cited.size,
        unesco: pages.filter((p) => p?.unesco).length,
      },
    }
  },
  head: ({ loaderData: d }) => (d ? landingHead(d.items, d.items.find((f) => f.slug === 'nowruz')?.cover?.src) : {}),
  component: function Landing() { return <FestivalsLanding data={Route.useLoaderData()} /> },
})
