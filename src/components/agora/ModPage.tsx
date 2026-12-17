/* /anjoman/mod: the posts readers reported, most reported first. For admins only; a post the reports already hid can be
 * restored, removed for good, or its reports dismissed, and the author can be blocked. */
import { useCallback, useEffect, useState } from 'react'
import { fa } from '../../lib/format'
import { ago } from '../../lib/agora/rules'
import type { ModItem } from '../../lib/agora/types'
import { adminBlockUser } from '../../server/commentsApi'
import { agoraModQueue, agoraModerate } from '../../server/agoraApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { Shell } from './Shell'
import { agoraError } from './errors'
import { can } from '../../lib/staff'

export function ModPage() {
  const { me, loaded } = useSession()
  const [items, setItems] = useState<ModItem[] | null>(null)
  const [reasons, setReasons] = useState<Record<string, string>>({})
  const [error, setError] = useState('')
  const reload = useCallback(async () => {
    const r = await agoraModQueue().catch(() => null)
    if (!r) { setError(agoraError('network')); return }
    if (!r.ok) { setError(agoraError(r.error)); return }
    setItems(r.items); setReasons(r.reasons)
  }, [])
  useEffect(() => { if (loaded && can(me?.staff, 'moderation.manage')) void reload() }, [loaded, me, reload])
  async function act(id: number, action: 'hide' | 'restore' | 'delete' | 'dismiss') {
    const r = await mutate(agoraModerate, { id, action })
    if (!r.ok) { setError(agoraError(r.error)); return }
    await reload()
  }
  async function block(userId: number) {
    if (!window.confirm('این خواننده بسته شود؟ دیگر نمی‌تواند چیزی بنویسد و پست‌هایش پنهان می‌شود.')) return
    const r = await mutate(adminBlockUser, { userId, blocked: true })
    if (!r.ok) setError(agoraError(r.error)); else await reload()
  }
  const now = Date.now()
  return (
    <Shell back title="صف بررسی" kicker="فقط برای مدیر">
      {loaded && !can(me?.staff, 'moderation.manage') ? <p className="ag-empty">این صفحه فقط برای مدیر است.</p>
        : error ? <p className="ag-empty" role="alert">{error}</p>
        : items === null ? <div className="ag-skeletons" aria-hidden="true"><div className="ag-skeleton" /></div>
        : items.length === 0 ? <p className="ag-empty" data-testid="agora-mod-empty">گزارش بازی نیست. همه‌چیز آرام است.</p>
        : (
          <ul className="ag-mod" data-testid="agora-mod">
            {items.map((it) => (
              <li key={it.post.id} className="ag-mod-item" data-state={it.post.state}>
                <div className="ag-mod-head">
                  <b>{it.post.author?.name ?? '—'}</b> <span dir="ltr">@{it.post.author?.username}</span>
                  <span> · {fa(it.reports)} گزارش · {ago(it.lastAt, now)} · {it.post.state === 'visible' ? 'دیده می‌شود' : it.post.state === 'hidden' ? 'پنهان' : 'پاک‌شده'}</span>
                </div>
                <p className="ag-body" dir="auto">{it.post.body || '(متنی نیست)'}</p>
                <p className="ag-mod-why">{[...new Set(it.reasons.map((r) => r.split(':')[0]))].map((r) => reasons[r] ?? r).join('، ')}</p>
                <div className="ag-mod-actions">
                  {it.post.state === 'visible' ? <button type="button" className="ag-btn" onClick={() => void act(it.post.id, 'hide')}>پنهان کن</button>
                    : <button type="button" className="ag-btn" onClick={() => void act(it.post.id, 'restore')}>برگردان</button>}
                  <button type="button" className="ag-btn" onClick={() => void act(it.post.id, 'delete')}>پاک کن</button>
                  <button type="button" className="ag-btn" onClick={() => void act(it.post.id, 'dismiss')}>گزارش‌ها بی‌پایه بود</button>
                  <button type="button" className="ag-btn" onClick={() => void block(it.userId)}>بستن نویسنده</button>
                  <a className="ag-link-btn" href={`/anjoman/p/${it.post.id}`}>دیدن در گفت‌وگو</a>
                </div>
              </li>
            ))}
          </ul>
        )}
    </Shell>
  )
}
