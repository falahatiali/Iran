export type PanelTab = 'overview' | 'reading' | 'favorites' | 'comments' | 'social' | 'settings'
export const PANEL_TABS: { id: PanelTab; label: string; icon: string }[] = [
  { id: 'overview', label: 'نمای کلی', icon: '✦' },
  { id: 'reading', label: 'خوانده‌ها', icon: '📖' },
  { id: 'favorites', label: 'محبوب‌ها', icon: '❤' },
  { id: 'comments', label: 'نظرهای من', icon: '💬' },
  { id: 'social', label: 'دنبال‌شده‌ها', icon: '👥' },
  { id: 'settings', label: 'تنظیمات', icon: '⚙' },
]
