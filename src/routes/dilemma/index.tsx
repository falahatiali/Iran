import { createFileRoute } from '@tanstack/react-router'
import { DilemmaIndex } from '../../components/dilemma/DilemmaPage'
import { DILEMMAS } from '../../data/dilemmas'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/dilemma/')({
  head: () => seo({
    title: 'دوراهی تاریخ: جای فرمانروا بنشین',
    description: 'تصمیم‌های واقعی فرمانروایان و سرداران ایران و همسایگانش را خودت بگیر، بعد ببین منبع‌ها چه می‌گویند. هر جا منبعی ساکت است می‌نویسیم «نمی‌دانیم».',
    path: '/dilemma',
  }),
  component: () => <DilemmaIndex dilemmas={DILEMMAS} />,
})
