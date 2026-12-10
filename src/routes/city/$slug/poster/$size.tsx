import { createFileRoute, notFound } from '@tanstack/react-router'
import { PosterLanding } from '../../../../components/city/PosterLanding'
import { getCity } from '../../../../data/cities'
import { isPosterSize, POSTER_SIZES, posterPath } from '../../../../lib/city/poster'
import { ogImage } from '../../../../lib/og/card'
import { seo } from '../../../../lib/seo'

/** A shared poster: only the city and the size are in the link. Not for search engines. */
export const Route = createFileRoute('/city/$slug/poster/$size')({
  loader: ({ params }) => {
    const city = getCity(params.slug)
    if (!city || !isPosterSize(params.size)) throw notFound()
    return {
      slug: city.slug, size: params.size,
      head: seo({
        title: `کارت زادگاه من: ${city.name}`,
        description: `کارت کاوش لایه‌به‌لایهٔ ${city.name} در اندازهٔ ${POSTER_SIZES[params.size].label}: هر خط آن از یک یافتهٔ منبع‌دار می‌آید. کاوش را ببین و کارت خودت را بساز.`,
        path: posterPath(city.slug, params.size),
        image: ogImage('city', city.slug),
        noindex: true,
      }),
    }
  },
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: function Page() {
    const { slug, size } = Route.useLoaderData()
    return <PosterLanding city={getCity(slug)!} size={size} />
  },
})
