import { createFileRoute } from '@tanstack/react-router'
import { ClassroomPage } from '../components/play/PlayPages'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/classroom')({
  head: () => seo({ title: 'برای معلم‌ها: جدول دودمان‌ها و برگهٔ پرسش چاپی', description: 'جدول چاپی دودمان‌های ایران با سال و پایتخت و یک برگهٔ پرسش با پاسخنامه برای کلاس، همه از داده‌های خود سایت و آمادهٔ چاپ.', path: '/classroom' }),
  component: ClassroomPage,
})
