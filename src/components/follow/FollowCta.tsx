import { useEffect, useState } from 'react'
import type { FollowConfig } from '../../lib/follow'
import { track } from '../../lib/engagement'
import { getFollowConfig } from '../../server/engageApi'
import './follow.css'

/** «با ما بمانید»: ways to come back. The Telegram button appears only once a channel is configured. */
export function FollowCta({ where }: { where: string }) {
  const [cfg, setCfg] = useState<FollowConfig | null>(null)
  useEffect(() => { getFollowConfig().then(setCfg).catch(() => setCfg({ telegram: null })) }, [])
  return (
    <aside className="follow" aria-labelledby={`follow-h-${where}`}>
      <div className="follow-text">
        <p className="follow-kicker">با ما بمانید</p>
        <h2 id={`follow-h-${where}`} className="follow-title">هر روز یک برگ تازه از تاریخ ایران</h2>
        <p className="follow-sub">امروز در تاریخ، بیت روز، فال حافظ و چیستان تاریخ هر روز عوض می‌شوند. فردا هم سر بزنید{cfg?.telegram ? '، یا در تلگرام همراه ما باشید' : ''}.</p>
      </div>
      <div className="follow-acts">
        {cfg?.telegram && (
          <a className="follow-btn is-tg" href={cfg.telegram} target="_blank" rel="noopener noreferrer" onClick={() => track('follow_click', { channel: 'telegram', where })}>
            <svg viewBox="0 0 24 24" aria-hidden="true" width="20" height="20"><path fill="currentColor" d="M21.9 4.3 18.7 19.4c-.2 1-.9 1.3-1.8.8l-4.9-3.6-2.4 2.3c-.3.3-.5.5-1 .5l.3-5 9.1-8.2c.4-.4-.1-.6-.6-.2L6.2 13 1.4 11.5c-1-.3-1-1 .2-1.5l18.9-7.3c.9-.3 1.6.2 1.4 1.6z" /></svg>
            کانال تلگرام
          </a>
        )}
        <a className="follow-btn" href="/chistan" onClick={() => track('follow_click', { channel: 'chistan', where })}>چیستان امروز</a>
        <a className="follow-btn" href="/journeys" onClick={() => track('follow_click', { channel: 'journeys', where })}>یک سفر را آغاز کنید</a>
      </div>
    </aside>
  )
}
