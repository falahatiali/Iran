import { createFileRoute } from '@tanstack/react-router'
import { CuneiformPage } from '../components/cuneiform/CuneiformPage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/cuneiform')({
  head: () => seo({
    title: 'نامت به میخی: نام خودت را به خط پارسی باستان بنویس',
    description: 'نام خودت را بنویس و ببین در خط میخی پارسی باستان، همان خطی که داریوش بر بیستون نوشت، چگونه نوشته می‌شد. تصویر بگیر و با دوستانت بگذار.',
    path: '/cuneiform',
  }),
  component: CuneiformPage,
})
