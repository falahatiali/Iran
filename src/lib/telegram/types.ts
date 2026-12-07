/** What the browser learns about a Telegram launch, after the server verified it (see server/telegram/initData.ts). */
export type TelegramLaunch =
  | { ok: true; user: { firstName: string; username?: string } | null; startParam?: string }
  | { ok: false; reason: 'missing' | 'malformed' | 'no-token' | 'bad-hash' | 'stale' | 'future' | 'cross-site' }

/** Public Mini App settings from the server env. */
export interface MiniAppConfig {
  /** https://t.me/<bot>/<app> (TELEGRAM_MINIAPP_URL), for share links that open straight in the Mini App */
  link: string | null
}

export interface MiniAppDynasty { slug: string; name: string; start: number; end: number | null; accent: string; rulers: number }
/** What the home screen loads from the server: the dynasty chips and the number of rulers on the site. */
export interface MiniAppHome { dynasties: MiniAppDynasty[]; rulers: number }
