import { createFileRoute } from '@tanstack/react-router'
import { WeddingsPage } from '../../components/weddings/WeddingsPage'
import { seo } from '../../lib/seo'

/** «عروسی در هفت اقلیم»: wedding customs by region and stage, each with the label of its source (docs/weddings.md). */
export const Route = createFileRoute('/weddings/')({
  head: () => seo({
    title: 'عروسی در هفت اقلیم: رسم‌های عروسی ایران، ناحیه به ناحیه',
    description: 'از خواستگاری تا پاگشا در شیراز، اصفهان، کردستان، خراسان، گیلان، بلوچستان و اورازان؛ هر رسم با برچسب منبع و نشانی بخش مقالهٔ ایرانیکا.',
    path: '/weddings',
  }),
  component: WeddingsPage,
})
