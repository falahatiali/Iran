import { createFileRoute } from '@tanstack/react-router'
import { ProvincePage } from '../../components/province/ProvincePage'
import { seo } from '../../lib/seo'
import { getProvincePage } from '../../server/provincesApi'
import { provinceDescription } from '../../lib/pageDescriptions'

export const Route = createFileRoute('/province/$slug')({
  loader: ({ params }) => getProvincePage({ data: params.slug }),
  staleTime: Infinity,
  head: ({ loaderData: v, params }) => (v ? seo({
    title: `استان ${v.province.name}`,
    description: provinceDescription(v),
    path: `/province/${params.slug}`,
    noindex: v.thin,
  }) : {}),
  component: Page,
})

function Page() {
  const v = Route.useLoaderData()
  return <ProvincePage view={v} others={v.others} />
}
