import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { ChapterPage } from '../../../../components/library/saadi/ChapterPage'
import { BOOK_HEADS } from '../../../../data/library/saadi/heads'
import { chapterPath } from '../../../../data/library/saadi/paths'
import { loadChapter } from '../../../../data/library/saadi/load'
import { saadiChapterDescription } from '../../../../data/library/seoText'
import { composeDescription } from '../../../../lib/metaDescription'
import { seo } from '../../../../lib/seo'

export const Route = createFileRoute('/library/golestan/$chapter/')({
  loader: ({ params }) => loadChapter('golestan', params.chapter),
  head: ({ loaderData: m }) => {
    if (!m) return {}
    const s = seo({
      title: `${m.chapter.title} · ${BOOK_HEADS.golestan.title}`,
      description: composeDescription(...saadiChapterDescription(BOOK_HEADS.golestan.title, m.chapter.title, BOOK_HEADS.golestan.unit, m.chapter.sections)),
      path: chapterPath('golestan', m.chapter.slug),
      image: '/media/library/og-golestan.jpg',
    })
    return libraryHead(s, { leaf: m.chapter.title, work: { name: `${m.chapter.title} · ${BOOK_HEADS.golestan.title}` } })
  },
  component: Chapter,
})

function Chapter() {
  const { chapter, prev, next } = Route.useLoaderData()
  return <ChapterPage book="golestan" chapter={chapter} prev={prev} next={next} />
}
