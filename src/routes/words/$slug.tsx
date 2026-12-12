import { createFileRoute, notFound } from '@tanstack/react-router'
import { WordPage } from '../../components/words/WordsPages'
import { wordBySlug } from '../../data/words'
import { wordDescription } from '../../data/words/description'
import { seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const Route = createFileRoute('/words/$slug')({
  loader: ({ params }) => {
    const word = wordBySlug(params.slug)
    if (!word) throw notFound()
    return { word }
  },
  head: ({ loaderData: d }) => {
    if (!d) return {}
    const w = d.word
    return {
      ...seo({ title: `${w.term} یعنی چه؟ واژه‌نامهٔ تاریخ ایران`, description: wordDescription(w), path: `/words/${w.slug}` }),
      scripts: [ldScript([breadcrumbList([{ name: 'خانه', path: '/' }, { name: 'واژه‌نامهٔ تاریخ', path: '/words' }, { name: w.term, path: `/words/${w.slug}` }])])],
    }
  },
  component: Page,
})

function Page() {
  return <WordPage word={Route.useLoaderData().word} />
}
