import { createFileRoute } from '@tanstack/react-router'
import { ProvincePage } from '../../components/province/ProvincePage'
import { seo } from '../../lib/seo'
import { getProvincePage } from '../../server/provincesApi'

export const Route = createFileRoute('/province/$slug')({
  loader: ({ params }) => getProvincePage({ data: params.slug }),
  staleTime: Infinity,
  head: ({ loaderData: v, params }) => (v ? seo({
    title: `استان ${v.province.name}`,
    description: `استان ${v.province.name}، به مرکزیت ${v.province.capital}: جمعیت ${v.province.population.toLocaleString('fa-IR')} نفر در سرشماری ۱۳۹۵${v.links.dynasties.length ? `، پایتخت ${v.links.dynasties.map((d) => d.name).slice(0, 4).join('، ')}` : ''}، با پیوند به پرونده‌های سایت.`,
    path: `/province/${params.slug}`,
    noindex: v.thin,
  }) : {}),
  component: Page,
})

function Page() {
  const v = Route.useLoaderData()
  return <ProvincePage view={v} others={v.others} />
}
