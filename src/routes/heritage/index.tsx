import { createFileRoute } from '@tanstack/react-router'
import { HeritageIndex } from '../../components/heritage/HeritagePages'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/heritage/')({
  head: () => seo({
    title: 'گنج‌نامهٔ میراث: سی اثر جهانی ایران',
    description: 'سی اثر ایران در فهرست میراث جهانی یونسکو، از غارهای ۶۳ هزارساله و شهر سوخته تا تخت‌جمشید، میدان نقش جهان و الموت، ساده و با منبع و پیوند به تاریخ.',
    path: '/heritage',
  }),
  component: HeritageIndex,
})
