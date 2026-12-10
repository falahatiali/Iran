import { createFileRoute, notFound } from '@tanstack/react-router'
import { NamePage } from '../../components/names/NamePage'
import { seo } from '../../lib/seo'
import { nameCardImage, namePath } from '../../lib/names/labels'
import { getName } from '../../server/namesApi'

/** One Iranian name: meaning, roots, attested ancient forms, the Shahnameh, the people who bore it. */
export const Route = createFileRoute('/name/$slug')({
  loader: async ({ params }) => {
    const data = await getName({ data: { slug: params.slug } })
    if (!data) throw notFound()
    return data
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const n = loaderData.entry
    return seo({
      title: `معنی نام ${n.name}${n.meaning ? `: ${n.meaning}` : ''}`,
      description: `نام ${n.name}${n.meaning ? ` یعنی «${n.meaning}»` : ''}. ریشهٔ آن${n.cuneiform ? '، صورتش به خط میخی پارسی باستان' : ''}${n.pahlavi ? '، صورت پهلوی‌اش' : ''}${n.shahnameh ? '، جایش در شاهنامه' : ''} و هم‌نام‌هایش در تاریخ ایران، با منبع.`,
      path: namePath(n.slug),
      image: nameCardImage(n.slug),
    })
  },
  component: function NameEntryPage() {
    return <NamePage data={Route.useLoaderData()} />
  },
})
