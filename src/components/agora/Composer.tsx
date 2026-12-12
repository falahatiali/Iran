/* The box for a new post or an answer. Guests see the way in instead. The text is kept in this browser tab until it is
 * sent, so a reload or a trip to the sign-in page does not lose it. */
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { LIMITS, cleanTopic, lengthOf } from '../../lib/agora/rules'
import { fa } from '../../lib/format'
import type { PostWire } from '../../lib/agora/types'
import { agoraPost } from '../../server/agoraApi'
import { Avatar } from '../account/Avatar'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { agoraError } from './errors'
import { PageIcon } from './Icons'

const key = (parentId: number | null) => `ih.agora.draft.${parentId ?? 'new'}`
const TITLES: Record<string, string> = {}

export function Composer({ parentId = null, replyTo, topic: initialTopic = '', placeholder, autoFocus, onPosted, onCancel, compact }: {
  parentId?: number | null; replyTo?: string; topic?: string; placeholder?: string; autoFocus?: boolean
  onPosted: (p: PostWire) => void; onCancel?: () => void; compact?: boolean
}) {
  const { me, loaded } = useSession()
  const [text, setText] = useState('')
  const [topic, setTopic] = useState(cleanTopic(initialTopic))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [website, setWebsite] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)
  const id = useId()

  useEffect(() => { try { setText(sessionStorage.getItem(key(parentId)) ?? '') } catch { /* private mode */ } }, [parentId])
  useEffect(() => { setTopic(cleanTopic(initialTopic)) }, [initialTopic])
  const grow = useCallback(() => { const el = area.current; if (el) { el.style.blockSize = 'auto'; el.style.blockSize = `${Math.min(el.scrollHeight, 320)}px` } }, [])
  useEffect(grow, [text, grow])
  useEffect(() => { if (autoFocus && me) area.current?.focus() }, [autoFocus, me])

  const used = lengthOf(text.trim())
  const over = used > LIMITS.bodyMax
  const left = LIMITS.bodyMax - used
  const change = (v: string) => { setText(v); setError(''); try { sessionStorage.setItem(key(parentId), v) } catch { /* ignore */ } }

  async function send(e?: React.FormEvent) {
    e?.preventDefault()
    if (busy || !text.trim() || over) return
    setBusy(true); setError('')
    const r = await mutate(agoraPost, { body: text, parentId, topic: parentId == null ? topic : undefined, website })
    setBusy(false)
    if (!r.ok) { setError(agoraError(r.error)); return }
    setText(''); setTopic('')
    try { sessionStorage.removeItem(key(parentId)) } catch { /* ignore */ }
    onPosted(r.post)
  }

  if (!loaded) return <div className="ag-composer ag-composer-wait" aria-hidden="true" />
  if (!me) {
    const next = typeof window === 'undefined' ? '/anjoman' : window.location.pathname + window.location.search
    return (
      <div className="ag-composer ag-guest" data-testid="agora-guest">
        <p>{parentId == null ? 'می‌خواهی تو هم بنویسی؟' : 'می‌خواهی پاسخ بدهی؟'} ثبت‌نام رایگان است و چند ثانیه بیشتر نمی‌برد.</p>
        <div className="ag-guest-actions">
          <a className="ag-btn is-primary" href={`/account/register?next=${encodeURIComponent(next)}`}>ثبت‌نام</a>
          <a className="ag-btn" href={`/account/login?next=${encodeURIComponent(next)}`}>ورود</a>
        </div>
      </div>
    )
  }
  const ring = Math.min(1, used / LIMITS.bodyMax)
  return (
    <form className={`ag-composer ${compact ? 'is-compact' : ''}`} onSubmit={send} data-testid="agora-composer">
      <Avatar name={me.displayName || me.username} palette={me.avatar} size={compact ? 32 : 40} />
      <div className="ag-compose-main">
        {replyTo ? <p className="ag-replyto">در پاسخ به <span dir="ltr">@{replyTo}</span></p> : null}
        <label htmlFor={id} className="ag-sr">{parentId == null ? 'پست تازه' : 'پاسخ'}</label>
        <textarea
          id={id} ref={area} className="ag-textarea" rows={compact ? 2 : 3} value={text} dir="auto"
          placeholder={placeholder ?? (parentId == null ? 'دربارهٔ تاریخ ایران چه می‌گویی؟' : 'پاسخت را بنویس…')}
          onChange={(e) => change(e.target.value)}
          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') void send() }}
          aria-describedby={`${id}-n`}
        />
        <input className="ag-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} name="website" />
        {topic ? (
          <p className="ag-topic is-chip"><PageIcon /><span>دربارهٔ: {TITLES[topic] ?? topic}</span>
            <button type="button" aria-label="برداشتن صفحه" onClick={() => setTopic('')}>×</button></p>
        ) : null}
        <div className="ag-compose-bar">
          <span id={`${id}-n`} className={`ag-count ${over ? 'is-over' : left < 40 ? 'is-near' : ''}`} aria-live="polite">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="8" className="ag-ring-bg" /><circle cx="10" cy="10" r="8" className="ag-ring" strokeDasharray={`${ring * 50.3} 50.3`} transform="rotate(-90 10 10)" /></svg>
            {used > 0 && left <= 60 ? <b>{fa(left)}</b> : null}
          </span>
          {onCancel ? <button type="button" className="ag-btn" onClick={onCancel}>انصراف</button> : null}
          <button type="submit" className="ag-btn is-primary" disabled={busy || !text.trim() || over} data-testid="agora-send">
            {busy ? 'در حال فرستادن…' : parentId == null ? 'بنویس' : 'پاسخ بده'}
          </button>
        </div>
        {error ? <p className="ag-error" role="alert">{error}</p> : null}
      </div>
    </form>
  )
}
