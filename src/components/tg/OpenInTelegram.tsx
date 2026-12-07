import { useMiniApp } from './MiniApp'

/** Outside Telegram: a quiet note that this is the Telegram version, with the link into Telegram when one is set.
 * The screens below keep working in the browser. */
export function OpenInTelegram() {
  const { wa, mounted, config } = useMiniApp()
  if (!mounted || wa) return null
  return (
    <aside className="tg-outside" aria-label="نسخهٔ تلگرام">
      <span className="tg-outside-icon" aria-hidden="true">✈</span>
      <p>این صفحه برای تلگرام ساخته شده است؛ در مرورگر هم کار می‌کند، اما در تلگرام زیباتر است.</p>
      {config?.link && <a className="tg-outside-btn" href={config.link} rel="noopener">باز کردن در تلگرام</a>}
    </aside>
  )
}
