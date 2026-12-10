import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { SectionPage } from '../../../../components/library/saadi/SectionPage'
import { BOOK_HEADS } from '../../../../data/library/saadi/heads'
import { chapterPath, sectionPath } from '../../../../data/library/saadi/paths'
import { saadiSectionDescription, saadiSectionTitle } from '../../../../data/library/seoText'
import { loadSection } from '../../../../data/library/saadi/load'
import meta from '../../../../data/library/saadi/text/meta.json'
import { composeDescription } from '../../../../lib/metaDescription'
import { seo } from '../../../../lib/seo'
import { ogImage } from '../../../../lib/og/card'

export const Route = createFileRoute('/library/golestan/$chapter/$n')({
  loader: ({ params }) => loadSection('golestan', params.chapter, params.n),
  head: ({ loaderData: m }) => {
    if (!m) return {}
    const first = m.s.blocks[0]
    const line = 'p' in first ? first.p.split(/\s+/).slice(0, 14).join(' ') : `${first.l[0]} / ${first.l[1]}`
    const title = saadiSectionTitle(BOOK_HEADS.golestan.title, m.s.title, m.chapterTitle, first)
    const s = seo({
      title,
      description: composeDescription(...saadiSectionDescription(BOOK_HEADS.golestan.title, m.chapterTitle, m.s)),
      path: sectionPath('golestan', m.s.chapter, m.s.n),
      image: ogImage('golestan', `${m.s.chapter}-${m.s.n}`),
    })
    return libraryHead(s, {
      crumbs: [{ name: m.chapterTitle, path: chapterPath('golestan', m.s.chapter) }],
      leaf: m.s.title,
      work: { name: title, description: line },
    })
  },
  component: Section,
})

function Section() {
  const { s, chapterTitle, prev, next } = Route.useLoaderData()
  return <SectionPage s={s} chapterTitle={chapterTitle} commit={meta.commit} prev={prev} next={next} />
}
