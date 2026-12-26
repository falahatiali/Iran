import { createFileRoute } from '@tanstack/react-router'
import { YearPage } from '../../components/yearReport/YearPage'
import { MemberGate } from '../../components/join/MemberGate'
import { seo } from '../../lib/seo'

/** «کارنامهٔ سال»: the reader's own year, counted in the browser (docs/year-report.md). */
export const Route = createFileRoute('/year/')({
  head: () => seo({
    title: 'کارنامهٔ سال: یک سال تو با تاریخ ایران',
    description: 'ببین امسال در تاریخ ایران چه کرده‌ای: چند دودمان و فرمانروا خواندی، چند روز آمدی و پرکارترین ماهت کدام بود. کارنامه در مرورگر خودت ساخته می‌شود.',
    path: '/year',
  }),
  component: () => <MemberGate id="year-report"><YearPage /></MemberGate>,
})
