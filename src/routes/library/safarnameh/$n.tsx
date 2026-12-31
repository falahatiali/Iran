import { createFileRoute, notFound } from '@tanstack/react-router'
import { SafarnamehSection } from '../../../components/safarnameh/BookPages'
import { loadSection, loadTitles } from '../../../data/safarnameh/load'
import { seo } from '../../../lib/seo'
import { descriptionFor, faNum, parseSection } from '../../../lib/safarnameh/model'

/** one section of the Safarnameh, with the map beside it */
export const Route = createFileRoute('/library/safarnameh/$n')({
  loader: async ({ params }) => {
    const n = parseSection(params.n)
    if (!n) throw notFound()
    const titles = await loadTitles()
    const ref = (k: number) => (titles[k] ? { n: k, title: titles[k] } : null)
    return { n, section: await loadSection(n), prev: ref(n - 1), next: ref(n + 1) }
  },
  head: ({ loaderData: d, params }) => (d
    ? seo({ title: `بخش ${faNum(d.n)} سفرنامهٔ ناصرخسرو: ${d.section.title}`, description: descriptionFor(d.n, d.section), path: `/library/safarnameh/${params.n}` })
    : {}),
  component: SectionRoute,
})

function SectionRoute() { const d = Route.useLoaderData(); return <SafarnamehSection n={d.n} section={d.section} prev={d.prev} next={d.next} /> }
