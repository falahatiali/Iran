import { createFileRoute, notFound } from '@tanstack/react-router'
import { DilemmaView } from '../../components/dilemma/DilemmaPage'
import { dilemmaBySlug } from '../../data/dilemmas'
import { dilemmaDescription } from '../../lib/dilemma'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/dilemma/$slug')({
  loader: ({ params }) => {
    const dilemma = dilemmaBySlug(params.slug)
    if (!dilemma) throw notFound()
    return dilemma
  },
  head: ({ loaderData }) => loaderData ? seo({
    title: loaderData.title,
    description: dilemmaDescription(loaderData.setting[0]),
    path: `/dilemma/${loaderData.slug}`,
  }) : {},
  component: Page,
})

function Page() {
  return <DilemmaView dilemma={Route.useLoaderData()} />
}
