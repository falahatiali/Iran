import { createFileRoute } from '@tanstack/react-router'
import { ThreadPage } from '../../../components/agora/ThreadPage'
import { seo } from '../../../lib/seo'

export const Route = createFileRoute('/anjoman/p/$id')({
  head: ({ params }) => seo({ title: 'گفت‌وگو در انجمن', description: 'یک پست و پاسخ‌هایش در انجمن تاریخ ایران.', path: `/anjoman/p/${params.id}`, noindex: true }),
  component: function Thread() {
    const { id } = Route.useParams()
    const n = Number(id)
    return <ThreadPage id={Number.isInteger(n) && n > 0 ? n : 0} />
  },
})
