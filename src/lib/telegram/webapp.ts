/* The slice of window.Telegram.WebApp (telegram-web-app.js, https://core.telegram.org/bots/webapps) the Mini App
 * uses, typed, behind one accessor. Outside Telegram the script still defines the object, but with empty initData
 * and platform "unknown"; `webApp()` then returns null and every caller falls back to plain web behaviour. */

export type HapticImpact = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'
export type HapticNotice = 'error' | 'success' | 'warning'

export interface ThemeParams {
  bg_color?: string
  text_color?: string
  hint_color?: string
  link_color?: string
  button_color?: string
  button_text_color?: string
  secondary_bg_color?: string
  header_bg_color?: string
  bottom_bar_bg_color?: string
  accent_text_color?: string
  section_bg_color?: string
  section_header_text_color?: string
  subtitle_text_color?: string
  destructive_text_color?: string
}

export interface Inset { top: number; bottom: number; left: number; right: number }

export interface BottomButton {
  text: string
  isVisible: boolean
  setParams(p: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean; has_shine_effect?: boolean }): BottomButton
  onClick(cb: () => void): BottomButton
  offClick(cb: () => void): BottomButton
  show(): BottomButton
  hide(): BottomButton
}

export interface TelegramWebApp {
  initData: string
  initDataUnsafe: { start_param?: string }
  version: string
  platform: string
  colorScheme: 'light' | 'dark'
  themeParams: ThemeParams
  isExpanded: boolean
  isFullscreen?: boolean
  safeAreaInset?: Inset
  contentSafeAreaInset?: Inset
  BackButton: { isVisible: boolean; show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void }
  MainButton: BottomButton
  HapticFeedback: { impactOccurred(s: HapticImpact): void; notificationOccurred(t: HapticNotice): void; selectionChanged(): void }
  CloudStorage?: {
    setItem(key: string, value: string, cb?: (err: string | null, ok?: boolean) => void): void
    getItems(keys: string[], cb: (err: string | null, values?: Record<string, string>) => void): void
    getKeys(cb: (err: string | null, keys?: string[]) => void): void
  }
  isVersionAtLeast(v: string): boolean
  ready(): void
  expand(): void
  setHeaderColor(c: string): void
  setBackgroundColor(c: string): void
  setBottomBarColor?(c: string): void
  openLink(url: string, options?: { try_instant_view?: boolean }): void
  openTelegramLink(url: string): void
  /** Bot API 6.9+: asks the user to let the bot message them */
  requestWriteAccess?(cb?: (granted: boolean) => void): void
  shareToStory?(mediaUrl: string, params?: { text?: string; widget_link?: { url: string; name?: string } }): void
  onEvent(event: string, cb: () => void): void
  offEvent(event: string, cb: () => void): void
}

declare global {
  interface Window { Telegram?: { WebApp?: TelegramWebApp } }
}

/** The script, as the docs ask: in <head>, before any other script (it reads the launch params from the URL). */
export const TELEGRAM_SCRIPT = 'https://telegram.org/js/telegram-web-app.js?65'

/** The live WebApp when this page runs inside a Telegram client, otherwise null (plain browser, SSR, tests). */
export function webApp(): TelegramWebApp | null {
  if (typeof window === 'undefined') return null
  const w = window.Telegram?.WebApp
  return w && typeof w.initData === 'string' && w.initData.length > 0 ? w : null
}

/** Feature check by Bot API version, so older clients never get a call they would reject. */
export const supports = (w: TelegramWebApp, version: string) => {
  try { return w.isVersionAtLeast(version) } catch { return false }
}
