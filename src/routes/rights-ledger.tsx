import { createFileRoute } from '@tanstack/react-router'
import { LedgerPage } from '../components/ledger/LedgerPage'
import { seo } from '../lib/seo'

/** «دفتر حق»: the existing sourced rows on property and personal rights, on one timeline (docs/rights-ledger.md). */
export const Route = createFileRoute('/rights-ledger')({
  head: () => seo({
    title: 'دفتر حق: کِی حق مالک و آدمی در ایران گشوده‌تر شد، کِی تنگ‌تر؟',
    description: 'سی‌ودو لحظه از تاریخ ایران در یک خط زمان: ملک، مالیات، دادرسی، تن و جان و بازرگانی، هر کدام با منبع و جهت گشوده‌تر یا تنگ‌تر به برداشت سایت.',
    path: '/rights-ledger',
  }),
  component: LedgerPage,
})
