import { createFileRoute } from '@tanstack/react-router'
import { QabalehPage } from '../../components/qabaleh/QabalehView'
import { seo } from '../../lib/seo'

/** «قباله‌خانه»: real private documents as plain-Persian case files (docs/qabaleh.md). */
export const Route = createFileRoute('/qabaleh/')({
  head: () => seo({
    title: 'قباله‌خانه: قباله‌های واقعی، از فروش و وام تا ازدواج و دعوا',
    description: 'هفت سند خصوصی سدهٔ پنجم پیش از میلاد، با بها و شرط‌ها، شاهدان و حقی که ساخته شد. آنچه سند می‌گوید و خوانش ما جدا است و هر سند ارجاع دقیق دارد.',
    path: '/qabaleh',
  }),
  component: QabalehPage,
})
