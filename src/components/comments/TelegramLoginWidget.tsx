/* Official Telegram Login Widget wrapper, harmonized with RTL dark/light themes.
 * Loads https://telegram.org/js/telegram-widget.js?22 with data-auth-url pointing to our server callback.
 * While the iframe is loading (or if telegram.org cannot be reached), a styled Telegram button stays visible. */
import { useEffect, useRef, useState } from 'react'

export function TelegramLoginWidget({
  botUsername,
  authUrl,
  label = 'ادامه با تلگرام',
}: {
  botUsername: string
  authUrl: string
  label?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [widgetReady, setWidgetReady] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    host.innerHTML = ''
    setWidgetReady(false)

    const observer = new MutationObserver(() => {
      const iframe = host.querySelector('iframe')
      if (iframe) {
        iframe.addEventListener('load', () => setWidgetReady(true), { once: true })
        observer.disconnect()
      }
    })
    observer.observe(host, { childList: true, subtree: true })

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://telegram.org/js/telegram-widget.js?22'
    script.setAttribute('data-telegram-login', botUsername)
    script.setAttribute('data-size', 'large')
    script.setAttribute('data-radius', '10')
    script.setAttribute('data-auth-url', new URL(authUrl, window.location.origin).toString())
    script.setAttribute('data-request-access', 'write')
    host.appendChild(script)

    return () => {
      observer.disconnect()
      host.innerHTML = ''
    }
  }, [botUsername, authUrl])

  return (
    <div className={`ih-a-tg-wrap${widgetReady ? ' is-ready' : ''}`} data-provider="telegram">
      <div ref={hostRef} className="ih-a-tg-widget" />
      {!widgetReady && (
        <div className="ih-c-btn ih-a-telegram" role="status" aria-label={label}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#29A9EB"
              d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.941z"
            />
          </svg>
          <span>{label}</span>
        </div>
      )}
    </div>
  )
}
