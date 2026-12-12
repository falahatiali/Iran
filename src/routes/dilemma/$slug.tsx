import { createFileRoute, notFound } from '@tanstack/react-router'
import { DilemmaView } from '../../components/dilemma/DilemmaPage'
import { dilemmaBySlug } from '../../data/dilemmas'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/dilemma/$slug')({
  loader: ({ params }) => {
    const dilemma = dilemmaBySlug(params.slug)
    if (!dilemma) throw notFound()
    return dilemma
  },
  head: ({ loaderData }) => loaderData ? seo({
    title: loaderData.title,
    description: `${loaderData.setting[0]} انتخاب کن، بعد ببین منبع‌ها چه می‌گویند و کجا ساکت‌اند.`,
    path: `/dilemma/${loaderData.slug}`,
  }) : {},
  component: Page,
})

function Page() {
  return <DilemmaView dilemma={Route.useLoaderData()} />
}
