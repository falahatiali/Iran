export type PanelTab = 'overview' | 'reading' | 'favorites' | 'settings'
export const PANEL_TABS: { id: PanelTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'نمای کلی', icon: '✦' },
  { id: 'reading', label: 'خوانده‌ها', icon: '📖' },
  { id: 'favorites', label: 'محبوب‌ها', icon: '❤' },
  { id: 'settings', label: 'تنظیمات', icon: '⚙' },
]
