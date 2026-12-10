import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { ChapterPage } from '../../../../components/library/saadi/ChapterPage'
import { BOOKS, chapterPath } from '../../../../data/library/saadi'
import { loadChapter } from '../../../../data/library/saadi/load'
import { saadiChapterDescription } from '../../../../data/library/seoText'
import { composeDescription } from '../../../../lib/metaDescription'
import { seo } from '../../../../lib/seo'

export const Route = createFileRoute('/library/bustan/$chapter/')({
  loader: ({ params }) => loadChapter('bustan', params.chapter),
  head: ({ loaderData: m }) => {
    if (!m) return {}
    const s = seo({
      title: `${m.chapter.title} · ${BOOKS.bustan.title}`,
      description: composeDescription(...saadiChapterDescription(BOOKS.bustan.title, m.chapter.title, BOOKS.bustan.unit, m.chapter.sections)),
      path: chapterPath('bustan', m.chapter.slug),
      image: '/media/library/og-bustan.jpg',
    })
    return libraryHead(s, { leaf: m.chapter.title, work: { name: `${m.chapter.title} · ${BOOKS.bustan.title}` } })
  },
  component: Chapter,
})

function Chapter() {
  const { chapter, prev, next } = Route.useLoaderData()
  return <ChapterPage book="bustan" chapter={chapter} prev={prev} next={next} />
}
