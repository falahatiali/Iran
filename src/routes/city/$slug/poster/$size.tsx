import { createFileRoute, notFound } from '@tanstack/react-router'
import { PosterLanding } from '../../../../components/city/PosterLanding'
import { loadCity } from '../../../../server/cities/generated'
import { isPosterSize, POSTER_SIZES, posterPath } from '../../../../lib/city/poster'
import { ogImage } from '../../../../lib/og/card'
import { seo } from '../../../../lib/seo'

/** A shared poster: only the city and the size are in the link. Not for search engines. */
export const Route = createFileRoute('/city/$slug/poster/$size')({
  loader: async ({ params }) => {
    const city = await loadCity(params.slug)
    if (!city || !isPosterSize(params.size)) throw notFound()
    return {
      slug: city.slug, size: params.size, city,
      head: seo({
        title: `کارت زادگاه من: ${city.name}`,
        description: `کارت کاوش لایه‌به‌لایهٔ ${city.name} در اندازهٔ ${POSTER_SIZES[params.size].label}: هر خط آن از یک یافتهٔ منبع‌دار می‌آید. کاوش را ببین و کارت خودت را بساز.`,
        path: posterPath(city.slug, params.size),
        image: city.origin === 'generated' ? '/og/city/generated.jpg' : ogImage('city', city.slug),
        noindex: true,
      }),
    }
  },
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: function Page() {
    const { size } = Route.useLoaderData()
    return <PosterLanding city={Route.useLoaderData().city} size={size} />
  },
})
