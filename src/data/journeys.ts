/* Guided journeys: an ordered walk through pages the site already has. Only paths live here; each step's title and
 * blurb are read from the page's own data when the journey is built (src/server/journeys.ts), so nothing is restated. */

export interface JourneyDef {
  slug: string
  title: string
  /** one line in the site's voice about the walk itself (not a historical claim) */
  pitch: string
  /** a step a day, or at the reader's pace */
  unit: 'روز' | 'قدم' | 'غزل'
  accent: string
  steps: readonly string[]
}

export const JOURNEYS: readonly JourneyDef[] = [
  {
    slug: 'cyrus-to-pahlavi',
    title: 'از کوروش تا پهلوی در ۲۰ قدم',
    pitch: 'بیست پرونده، به ترتیب زمان: از انشان و بابل تا ایران نو. هر قدم یک پرونده با نقشه، سند و منبع.',
    unit: 'قدم',
    accent: '#d9b45a',
    steps: [
      '/king/cyrus-ii', '/cylinder', '/king/darius-i', '/archives', '/king/xerxes-i',
      '/battle/carrhae', '/king/ardashir-i', '/king/shapur-i', '/king/khosrow-i', '/king/yazdegerd-iii',
      '/king/yaqub-laith', '/king/mahmud', '/king/malik-shah-i', '/king/ghazan', '/king/abbas-i',
      '/king/nader', '/king/karim-khan', '/event/mashruteh', '/king/reza-shah', '/king/mohammad-reza-shah',
    ],
  },
  {
    slug: 'shahnameh-19',
    title: '۱۹ روز با شاهنامه',
    pitch: 'هر روز یک داستان، از کیومرث تا انوشیروان، با بیت‌های فردوسی و معنی آن‌ها.',
    unit: 'روز',
    accent: '#2ec4b6',
    steps: [
      '/shahnameh/keyumars', '/shahnameh/hushang', '/shahnameh/tahmuras', '/shahnameh/jamshid', '/shahnameh/zahhak',
      '/shahnameh/fereydun', '/shahnameh/iraj', '/shahnameh/manuchehr', '/shahnameh/zal', '/shahnameh/rostam-birth',
      '/shahnameh/haft-khan', '/shahnameh/sohrab', '/shahnameh/siyavash', '/shahnameh/kay-khosrow', '/shahnameh/bizhan-manizheh',
      '/shahnameh/rostam-esfandiar', '/shahnameh/rostam-shaghad', '/shahnameh/bahram-gur', '/shahnameh/anushirvan',
    ],
  },
  {
    slug: 'hafez-sharh',
    title: 'حافظ با شرح: ۲۲ غزل',
    pitch: 'غزل‌هایی که این سایت برایشان شرح نوشته است؛ هر روز یک غزل، بیت به بیت.',
    unit: 'غزل',
    accent: '#9b1c31',
    steps: ['/library/hafez/ghazal/1', '/library/hafez/ghazal/2', '/library/hafez/ghazal/3', '/library/hafez/ghazal/5', '/library/hafez/ghazal/7',
      '/library/hafez/ghazal/9', '/library/hafez/ghazal/19', '/library/hafez/ghazal/26', '/library/hafez/ghazal/35', '/library/hafez/ghazal/37',
      '/library/hafez/ghazal/44', '/library/hafez/ghazal/77', '/library/hafez/ghazal/115', '/library/hafez/ghazal/131', '/library/hafez/ghazal/143',
      '/library/hafez/ghazal/152', '/library/hafez/ghazal/159', '/library/hafez/ghazal/164', '/library/hafez/ghazal/183', '/library/hafez/ghazal/184',
      '/library/hafez/ghazal/245', '/library/hafez/ghazal/407'],
  },
]
