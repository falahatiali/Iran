import { createFileRoute, notFound } from '@tanstack/react-router'
import { SafarnamehSection } from '../../../components/safarnameh/BookPages'
import { seo } from '../../../lib/seo'
import { descriptionFor, faNum, parseSection } from '../../../lib/safarnameh/model'

/** one section of the Safarnameh, with the map beside it */
export const Route = createFileRoute('/library/safarnameh/$n')({
  loader: async ({ params }) => {
    const n = parseSection(params.n)
    if (!n) throw notFound()
    const t = (await import('../../../data/safarnameh/text')).SAFARNAMEH_TEXT
    const ref = (k: number) => (t[k] ? { n: k, title: t[k].title } : null)
    return { n, section: t[n], prev: ref(n - 1), next: ref(n + 1) }
  },
  head: ({ loaderData: d, params }) => (d
    ? seo({ title: `بخش ${faNum(d.n)} سفرنامهٔ ناصرخسرو: ${d.section.title}`, description: descriptionFor(d.n, d.section), path: `/library/safarnameh/${params.n}` })
    : {}),
  component: SectionRoute,
})

function SectionRoute() { const d = Route.useLoaderData(); return <SafarnamehSection n={d.n} section={d.section} prev={d.prev} next={d.next} /> }
