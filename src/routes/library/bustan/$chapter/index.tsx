import { createFileRoute } from '@tanstack/react-router'
import { libraryHead } from '../../../../components/library/head'
import { ChapterPage } from '../../../../components/library/saadi/ChapterPage'
import { BOOK_HEADS } from '../../../../data/library/saadi/heads'
import { chapterPath } from '../../../../data/library/saadi/paths'
import { loadChapter } from '../../../../data/library/saadi/load'
import { seo } from '../../../../lib/seo'

export const Route = createFileRoute('/library/bustan/$chapter/')({
  loader: ({ params }) => loadChapter('bustan', params.chapter),
  head: ({ loaderData: m }) => {
    if (!m) return {}
    const s = seo({
      title: `${m.chapter.title} · ${BOOK_HEADS.bustan.title}`,
      description: `${BOOK_HEADS.bustan.title}، ${m.chapter.title}: فهرست ${m.chapter.sections.length.toLocaleString('fa-IR')} ${BOOK_HEADS.bustan.unit} با متن کامل و معنی.`,
      path: chapterPath('bustan', m.chapter.slug),
      image: '/media/library/og-bustan.jpg',
    })
    return libraryHead(s, { leaf: m.chapter.title, work: { name: `${m.chapter.title} · ${BOOK_HEADS.bustan.title}` } })
  },
  component: Chapter,
})

function Chapter() {
  const { chapter, prev, next } = Route.useLoaderData()
  return <ChapterPage book="bustan" chapter={chapter} prev={prev} next={next} />
}
