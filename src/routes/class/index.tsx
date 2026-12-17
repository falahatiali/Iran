import { createFileRoute } from '@tanstack/react-router'
import { ClassHome } from '../../components/class/ClassPage'
import { seo } from '../../lib/seo'

/** «کلاس من»: a teacher makes a class here (docs/class.md). */
export const Route = createFileRoute('/class/')({
  head: () => seo({
    title: 'کلاس من: درس و آزمون تاریخ ایران برای کلاس، با جدول نمره',
    description: 'برای کلاست درس و آزمون تاریخ ایران بگذار، پیوندش را به دانش‌آموزها بده و جدول نمره‌ها را ببین. بدون حساب کاربری؛ پرسش‌ها از داده‌های خود سایت.',
    path: '/class',
  }),
  component: () => <ClassHome />,
})
