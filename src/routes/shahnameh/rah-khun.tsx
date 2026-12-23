import { createFileRoute } from '@tanstack/react-router'
import { RahKhunPage } from '../../components/shahnameh/dossier/RahKhunPage'
import { dayNumber, tehranToday } from '../../lib/daily/calendar'
import { dailyPuzzle, puzzleOf, rahImagePath } from '../../lib/shahnameh/rahKhun'
import { personById } from '../../data/shahnameh/dossier/people'
import { seo } from '../../lib/seo'

const id = (v: unknown) => (typeof v === 'string' && /^[a-z][a-z-]{1,24}$/.test(v) ? v : undefined)

export const Route = createFileRoute('/shahnameh/rah-khun')({
  validateSearch: (s: Record<string, unknown>): { from?: string; to?: string } => ({ from: id(s.from), to: id(s.to) }),
  loaderDeps: ({ search }) => ({ from: search.from, to: search.to }),
  // code-split with the component: the kin graph stays out of the entry bundle
  loader: ({ deps }) => {
    const asked = puzzleOf(deps.from, deps.to)
    const puzzle = asked ?? dailyPuzzle(dayNumber(tehranToday()))
    return { puzzle, daily: !asked, names: [personById[puzzle.from].name, personById[puzzle.to].name], image: asked ? rahImagePath(`${puzzle.from}.${puzzle.to}.0`, 'wide') : undefined }
  },
  head: ({ loaderData: d }) => (d ? seo({
    title: d.daily ? 'راه خون: بازی خویشاوندی شاهنامه' : `راه خون: از ${d.names[0]} تا ${d.names[1]}`,
    description: 'هر روز دو چهرهٔ شاهنامه، مثل رستم و افراسیاب. با پیوندهای پدر، مادر، فرزند و همسر از یکی به دیگری برس و نتیجه‌ات را برای دوستانت بفرست.',
    path: '/shahnameh/rah-khun',
    image: d.image ?? '/media/shahnameh/gayumars-court.webp',
  }) : {}),
  component: function RahKhunRoute() {
    const { puzzle, daily } = Route.useLoaderData()
    return <RahKhunPage puzzle={puzzle} daily={daily} />
  },
})
