import { createFileRoute, notFound } from '@tanstack/react-router'
import { BirthdayExperience } from '../../components/birthday/BirthdayExperience'
import { BirthdayHero } from '../../components/birthday/BirthdayHero'
import { parseKey } from '../../lib/birthday/date'
import { birthdayPath } from '../../lib/birthday/share'
import { seo } from '../../lib/seo'
import { getBirthdayDay } from '../../server/birthdayApi'
import { hasOwnDay } from '../../lib/birthday/ownDay'

/** One day of the year (Solar Hijri MM-DD), the page a shared birthday opens. No year: it is never in the link. */
export const Route = createFileRoute('/birthday/$md')({
  loader: async ({ params }) => {
    const md = parseKey(params.md)
    if (!md) throw notFound()
    const day = await getBirthdayDay({ data: { birthday: { calendar: 'jalali', ...md } } })
    if (!day) throw notFound()
    return day
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {}
    const d = loaderData
    const a = d.ancient.named ? `${d.ancient.rooz} در گاه‌شمار باستان` : `${d.labels.jalali}`
    const first = d.festivals[0]?.name ?? d.births.find((x) => x.offset === 0)?.title
    return seo({
      title: `${d.labels.jalali} در تاریخ ایران`,
      description: `زادروز ${d.labels.jalali}، ${a}${first ? `؛ هم‌روز با ${first}` : ''}. نامداران و رویدادهای همین روز به ترتیب اهمیت، و معنای ماه ${d.month?.name ?? ''}، همه با منبع.`,
      path: birthdayPath(params.md),
      image: `/og/birthday/${params.md}.jpg`,
      // only days with something of their own are for search engines; the rest show the nearest days
      noindex: !hasOwnDay(d),
    })
  },
  component: function BirthdayDayPage() {
    const day = Route.useLoaderData()
    return <BirthdayExperience initial={day} intro={<BirthdayHero title={`${day.labels.jalali} در تاریخ ایران`} lead={`زادروز تو هم ${day.labels.jalali} است؟ این برگ تاریخ همین روز است. روز خودت را برگزین تا برگ خودت را ببینی؛ با سال، سن خورشیدی‌ات و فرمانروایان سال تولدت را هم.`} />} />
  },
})
