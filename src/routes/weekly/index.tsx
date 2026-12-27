import { createFileRoute } from '@tanstack/react-router'
import { WeeklyList } from '../../components/weekly/WeeklyPage'
import { seo } from '../../lib/seo'
import { getWeeklyList, getWeeklyPoll } from '../../server/weeklyApi'

/** «پروندهٔ هفته»: the list. Answered at request time: what is listed changes by the calendar. */
export const Route = createFileRoute('/weekly/')({
  loader: async () => { const [r, p] = await Promise.all([getWeeklyList(), getWeeklyPoll()]); return { pieces: r.ok ? r.pieces : [], poll: p.ok ? p.poll : null } },
  head: () => seo({
    title: 'پروندهٔ هفته: هر هفته یک پرسش از تاریخ ایران',
    description: 'هر هفته یک پرونده از تاریخ ایران، با منابعش و به زبان ساده. اعضا هر پرونده را یک هفته زودتر می‌خوانند و پس از آن برای همهٔ خوانندگان باز می‌شود.',
    path: '/weekly',
  }),
  component: function Weekly() { const d = Route.useLoaderData(); return <WeeklyList pieces={d.pieces} poll={d.poll} /> },
})
