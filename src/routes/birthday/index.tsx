import { createFileRoute } from '@tanstack/react-router'
import { BirthdayExperience } from '../../components/birthday/BirthdayExperience'
import { BirthdayHero } from '../../components/birthday/BirthdayHero'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/birthday/')({
  head: () => seo({
    title: 'تولد تو در تاریخ ایران',
    description: 'روز تولدت را وارد کن و ببین در چنین روزی در تاریخ ایران چه گذشته، ماه تولدت چه معنایی دارد، کدام جشن ایرانی هم‌روز آن است و در سال تولدت چه کسی فرمان می‌راند؛ همه با منبع.',
    path: '/birthday',
  }),
  component: function Birthday() {
    return <BirthdayExperience intro={<BirthdayHero />} />
  },
})
