import { createFileRoute, notFound } from '@tanstack/react-router'
import { CityPage } from '../../../components/city/CityPage'
import { cityPath } from '../../../data/cities'
import { loadCity } from '../../../server/cities/generated'
import { getProvince } from '../../../data/provinces'
import { yearsUnderfoot } from '../../../lib/city/dig'
import { fa } from '../../../lib/format'
import { ogImage } from '../../../lib/og/card'
import { composeDescription, firstFitting } from '../../../lib/metaDescription'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/city/$slug/')({
  // loader and component are code-split together, so the city data stays out of the entry bundle
  loader: async ({ params }) => {
    const city = await loadCity(params.slug)
    if (!city) throw notFound()
    const nowYear = new Date().getFullYear()
    const years = yearsUnderfoot(city, nowYear)
    const province = getProvince(city.province)?.name
    return {
      slug: city.slug, city, nowYear,
      head: seo({
        title: `زادگاه من: ${city.name}، کاوش لایه‌به‌لایه`,
        description: composeDescription(
          `${city.name}${province ? `، استان ${province}` : ''}: ${years ? `بیش از ${fa(years)} سال تاریخ` : 'تاریخ'} در لایه‌های خاک، از امروز تا ${fa(city.finds.length)} یافتهٔ منبع‌دار و پرسش‌های باز.`,
          { fill: firstFitting(`شهرت را لایه‌به‌لایه بکاو و پوستر ${city.name} را برای دوستانت بفرست.`, 'هر یافته با منبعش آمده است.') },
        ),
        path: cityPath(city.slug),
        image: city.origin === 'generated' ? '/og/city/generated.jpg' : ogImage('city', city.slug),
      }),
    }
  },
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: function Page() {
    const { nowYear } = Route.useLoaderData()
    return <CityPage city={Route.useLoaderData().city} nowYear={nowYear} />
  },
})
