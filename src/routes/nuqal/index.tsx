import { createFileRoute } from '@tanstack/react-router'
import { NuqalPage } from '../../components/nuqal/NuqalPage'
import { STORIES } from '../../data/nuqal'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/nuqal/')({
  head: () => seo({
    title: 'نقال: تاریخ ایران برای شنیدن',
    description: 'متن صفحه‌های تاریخ ایران را با صدا بشنوید، همان متن و بی‌هیچ افزوده. اگر صدا را ماشین ساخته باشد، همین‌جا گفته می‌شود و ما پنهانش نمی‌کنیم.',
    path: '/nuqal',
  }),
  component: () => <NuqalPage stories={STORIES} />,
})
