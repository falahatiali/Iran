import { createFileRoute } from '@tanstack/react-router'
import { WhoPage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/whoami')({
  head: () => seo({ title: 'کدام فرمانروا به تو نزدیک‌تر است؟ آزمون سرگرمی', description: 'شش پرسش کوتاه و پیدا کردن فرمانروایی از تاریخ ایران که به سلیقهٔ تو نزدیک‌تر است. سرگرمی است، نه تاریخ؛ هر فرمانروا پیوند به صفحهٔ خودش دارد.', path: '/whoami' }),
  component: WhoPage,
})
