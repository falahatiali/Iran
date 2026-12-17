import { createFileRoute, notFound } from '@tanstack/react-router'
import { GreetingStudio } from '../../components/greeting/GreetingStudio'
import { isOccasion } from '../../lib/greeting/model'
import { seo } from '../../lib/seo'

const HEAD = {
  yalda: {
    title: 'کارت تبریک شب یلدا با بیت حافظ و نام خودت',
    description: 'کارت تبریک یلدا بساز: بیتی از حافظ یا فردوسی، طرح انار، شب چله یا کاشی، و نام خودت و عزیزت روی کارت. رایگان، در اندازهٔ استوری و پست، آمادهٔ فرستادن.',
  },
  nowruz: {
    title: 'کارت تبریک نوروز با شعر حافظ، فردوسی و خیام',
    description: 'کارت تبریک نوروز بساز: بیتی از حافظ، شاهنامه یا رباعی خیام، طرح شکوفه، سبزه یا ترمه، و نام خودت و عزیزت روی کارت. رایگان، در اندازهٔ استوری و پست.',
  },
} as const

/** The card studio of one occasion. `to`, `v` and `d` in the query come from a card someone received (a reply, or
 * «one like this»); they are read in the browser only, so the page itself stays one static file. */
export const Route = createFileRoute('/greeting/$occasion')({
  validateSearch: (s: Record<string, unknown>): { to?: string; v?: string; d?: string } => {
    const pick = (k: string) => (typeof s[k] === 'string' && (s[k] as string).length <= 40 ? { [k]: s[k] as string } : {})
    return { ...pick('to'), ...pick('v'), ...pick('d') }
  },
  loader: ({ params }) => {
    if (!isOccasion(params.occasion)) throw notFound()
    return { occasion: params.occasion }
  },
  head: ({ loaderData }) => (loaderData ? seo({ ...HEAD[loaderData.occasion], path: `/greeting/${loaderData.occasion}`, image: `/card/greeting/${loaderData.occasion}/${loaderData.occasion === 'yalda' ? 'hafez-166-4/anar' : 'hafez-454-1/shokufeh'}/wide` }) : {}),
  component: function GreetingRoute() {
    const { occasion } = Route.useLoaderData()
    const preset = Route.useSearch()
    return <GreetingStudio key={occasion} occasion={occasion} preset={preset} />
  },
})
