import { createFileRoute, notFound } from '@tanstack/react-router'
import { CityPage } from '../../../components/city/CityPage'
import { cityPath, getCity } from '../../../data/cities'
import { getProvince } from '../../../data/provinces'
import { yearsUnderfoot } from '../../../lib/city/dig'
import { fa } from '../../../lib/format'
import { ogImage } from '../../../lib/og/card'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/city/$slug/')({
  // loader and component are code-split together, so the city data stays out of the entry bundle
  loader: ({ params }) => {
    const city = getCity(params.slug)
    if (!city) throw notFound()
    const nowYear = new Date().getFullYear()
    const years = yearsUnderfoot(city, nowYear)
    const province = getProvince(city.province)?.name
    return {
      slug: city.slug, nowYear,
      head: seo({
        title: `زادگاه من: ${city.name}، کاوش لایه‌به‌لایه`,
        description: `${city.name}${province ? `، استان ${province}` : ''}: ${years ? `بیش از ${fa(years)} سال تاریخ` : 'تاریخ'} در لایه‌های خاک، از امروز تا ${fa(city.finds.length)} یافتهٔ منبع‌دار و پرسش‌های باز.`,
        path: cityPath(city.slug),
        image: ogImage('city', city.slug),
      }),
    }
  },
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: function Page() {
    const { slug, nowYear } = Route.useLoaderData()
    return <CityPage city={getCity(slug)!} nowYear={nowYear} />
  },
})
