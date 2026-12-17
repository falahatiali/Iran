/* One post: who wrote it, the text, and the row of things a reader can do (answer, like, bookmark, share, more).
 * Used in feeds, in a thread as the focused post, as an answer, and as a link in the chain above. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import { REPORT_IDS, REPORT_REASONS, ago } from '../../lib/agora/rules'
import type { PostWire } from '../../lib/agora/types'
import { agoraBookmark, agoraDelete, agoraLike, agoraModerate, agoraReport } from '../../server/agoraApi'
import { EXPLORE_GROUPS } from '../explore/catalog'
import { Avatar } from '../account/Avatar'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { agoraError } from './errors'
import { BookmarkIcon, EyeOffIcon, FlagIcon, LikeIcon, LinkIcon, MoreIcon, PageIcon, ReplyIcon, TrashIcon } from './Icons'
import { PostBody } from './PostBody'
import { can } from '../../lib/staff'

const TITLES = new Map(EXPLORE_GROUPS.flatMap((g) => g.links).map((l) => [l.href, l.label]))
export type Variant = 'feed' | 'reply' | 'focus' | 'ancestor'

const count = (n: number) => (n > 0 ? fa(n) : '')
const loginHref = () => `/account/login?next=${encodeURIComponent(typeof window === 'undefined' ? '/anjoman' : window.location.pathname + window.location.search)}`

export function PostCard({ post, variant = 'feed', onRemoved, onReply, replyOpen, now }: {
  post: PostWire; variant?: Variant; onRemoved?: (id: number) => void; onReply?: () => void; replyOpen?: boolean; now: number
}) {
  const { me } = useSession()
  const navigate = useNavigate()
  const [like, setLike] = useState({ on: post.liked, n: post.likes })
  const [mark, setMark] = useState(post.bookmarked)
  const [menu, setMenu] = useState(false)
  const [reporting, setReporting] = useState(false)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState(false)
  const [hiddenNow, setHiddenNow] = useState(false)
  useEffect(() => { setLike({ on: post.liked, n: post.likes }); setMark(post.bookmarked) }, [post.liked, post.likes, post.bookmarked])
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!menu) return
    const off = (e: Event) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    document.addEventListener('pointerdown', off); document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc) }
  }, [menu])
  const [msg, setMsg] = useState('')
  const topic = useMemo(() => (post.topic ? { href: post.topic, label: TITLES.get(post.topic) ?? post.topic } : null), [post.topic])
  const href = `/anjoman/p/${post.id}`

  if (post.state !== 'visible' || hiddenNow) {
    const gone = post.state === 'deleted'
    return (
      <article className={`ag-post ag-${variant} ag-gone`} id={`post-${post.id}`} data-state={hiddenNow ? 'hidden' : post.state}>
        <div className="ag-gone-text">
          {gone ? 'این پست را نویسنده‌اش پاک کرده است.' : 'این پست برای بررسی پنهان شد.'}
          {post.replies > 0 && variant !== 'focus' ? <> <Link to="/anjoman/p/$id" params={{ id: String(post.id) }} className="ag-more-link">دیدن گفت‌وگو ({fa(post.replies)})</Link></> : null}
        </div>
      </article>
    )
  }
  const a = post.author!
  const needMe = (fn: () => void) => { if (!me) { window.location.assign(loginHref()); return } fn() }

  async function toggleLike() {
    const prev = like
    setLike({ on: !prev.on, n: Math.max(0, prev.n + (prev.on ? -1 : 1)) })
    const r = await mutate(agoraLike, { id: post.id, on: !prev.on })
    if (!r.ok) { setLike(prev); setMsg(agoraError(r.error)); return }
    setLike({ on: r.liked, n: r.likes })
  }
  async function toggleMark() {
    const prev = mark
    setMark(!prev)
    const r = await mutate(agoraBookmark, { id: post.id, on: !prev })
    if (!r.ok) { setMark(prev); setMsg(agoraError(r.error)) }
  }
  async function copy() {
    setMenu(false)
    const url = `${window.location.origin}${href}`
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { window.prompt('پیوند پست', url) }
  }
  async function remove() {
    setMenu(false)
    if (!window.confirm('این پست پاک شود؟ این کار بازگشت ندارد.')) return
    const r = await mutate(agoraDelete, { id: post.id })
    if (!r.ok) { setMsg(agoraError(r.error)); return }
    onRemoved?.(post.id)
  }
  async function hide() {
    setMenu(false)
    const r = await mutate(agoraModerate, { id: post.id, action: 'hide' })
    if (!r.ok) { setMsg(agoraError(r.error)); return }
    setHiddenNow(true)
  }
  async function report(reason: string) {
    const r = await mutate(agoraReport, { id: post.id, reason, note })
    if (!r.ok) { setMsg(agoraError(r.error)); return }
    setReporting(false); setNote('')
    if (r.hidden) setHiddenNow(true); else setMsg('گزارشت رسید. سپاس.')
  }
  const open = (e: React.MouseEvent) => {
    if (variant === 'focus') return
    if ((e.target as HTMLElement).closest('a,button,textarea,input,select,label,[role="menu"]')) return
    if (window.getSelection()?.toString()) return
    void navigate({ to: '/anjoman/p/$id', params: { id: String(post.id) } })
  }
  const stamp = new Date(post.createdAt).toLocaleString('fa-IR', { dateStyle: 'long', timeStyle: 'short' })

  return (
    <article className={`ag-post ag-${variant}`} id={`post-${post.id}`} data-testid="agora-post" data-post-id={post.id} onClick={open}>
      <Link to="/anjoman" search={{ scope: 'user', by: a.username }} className="ag-avatar" aria-label={`نوشته‌های ${a.name}`}>
        <Avatar name={a.name} palette={a.avatar} size={variant === 'focus' ? 48 : 40} />
      </Link>
      <div className="ag-main">
        <header className="ag-head">
          <Link to="/anjoman" search={{ scope: 'user', by: a.username }} className="ag-name">{a.name}</Link>
          <span className="ag-handle" dir="ltr">@{a.username}</span>
          {variant !== 'focus' ? <><span className="ag-dot" aria-hidden="true">·</span><Link to="/anjoman/p/$id" params={{ id: String(post.id) }} className="ag-time" title={stamp}>{ago(post.createdAt, now)}</Link></> : null}
          <div className="ag-menu-wrap" ref={menuRef}>
            <button type="button" className="ag-icon-btn" aria-label="گزینه‌ها" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}><MoreIcon /></button>
            {menu ? (
              <div className="ag-menu" role="menu">
                <button type="button" role="menuitem" onClick={copy}><LinkIcon />کپی پیوند</button>
                {post.mine ? <button type="button" role="menuitem" onClick={remove}><TrashIcon />پاک کردن</button> : (
                  <button type="button" role="menuitem" onClick={() => needMe(() => { setMenu(false); setReporting(true) })}><FlagIcon />گزارش</button>
                )}
                {can(me?.staff, 'moderation.manage') && !post.mine ? <>
                  <button type="button" role="menuitem" onClick={hide}><EyeOffIcon />پنهان کردن (مدیر)</button>
                  <button type="button" role="menuitem" onClick={remove}><TrashIcon />پاک کردن (مدیر)</button>
                </> : null}
              </div>
            ) : null}
          </div>
        </header>
        {post.replyTo && variant !== 'focus' && post.parentId != null && variant !== 'reply' ? (
          <p className="ag-replyto">در پاسخ به <Link to="/anjoman" search={{ scope: 'user', by: post.replyTo.username }} dir="ltr">@{post.replyTo.username}</Link></p>
        ) : null}
        <PostBody body={post.body} />
        {topic ? (
          <Link to={topic.href as '/'} className="ag-topic"><PageIcon /><span>دربارهٔ: {topic.label}</span></Link>
        ) : null}
        {variant === 'focus' ? (
          <p className="ag-stamp">
            {stamp}
            {post.thread > 0 || like.n > 0 ? <span className="ag-stats"> · {post.thread > 0 ? `${fa(post.thread)} پاسخ` : ''}{post.thread > 0 && like.n > 0 ? ' · ' : ''}{like.n > 0 ? `${fa(like.n)} پسند` : ''}</span> : null}
          </p>
        ) : null}
        <div className="ag-actions" role="group" aria-label="کنش‌ها">
          <button type="button" className="ag-act" data-act="reply" aria-label={`پاسخ، ${fa(post.replies)} پاسخ`} aria-pressed={replyOpen} onClick={() => (onReply ? needMe(onReply) : void navigate({ to: '/anjoman/p/$id', params: { id: String(post.id) } }))}>
            <ReplyIcon /><span>{count(post.replies)}</span>
          </button>
          <button type="button" className="ag-act" data-act="like" data-on={like.on || undefined} aria-pressed={like.on} aria-label={like.on ? 'برداشتن پسند' : 'پسندیدن'} onClick={() => needMe(toggleLike)}>
            <LikeIcon on={like.on} /><span data-testid="agora-like-count">{count(like.n)}</span>
          </button>
          <button type="button" className="ag-act" data-act="mark" data-on={mark || undefined} aria-pressed={mark} aria-label={mark ? 'برداشتن نشان' : 'نشان کردن'} onClick={() => needMe(toggleMark)}>
            <BookmarkIcon on={mark} />
          </button>
          <button type="button" className="ag-act" data-act="share" aria-label="کپی پیوند پست" onClick={copy}>
            <LinkIcon />{copied ? <span className="ag-copied" role="status">کپی شد</span> : null}
          </button>
        </div>
        {reporting ? (
          <div className="ag-report" role="group" aria-label="گزارش پست">
            <p>چرا این پست را گزارش می‌کنی؟ دلیل را بزن تا فرستاده شود.</p>
            <input className="ag-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} placeholder="توضیح کوتاه (اختیاری)" aria-label="توضیح کوتاه" />
            <div className="ag-reasons">{REPORT_IDS.map((r) => <button key={r} type="button" className="ag-chip" onClick={() => void report(r)}>{REPORT_REASONS[r]}</button>)}</div>
            <button type="button" className="ag-link-btn" onClick={() => setReporting(false)}>انصراف</button>
          </div>
        ) : null}
        {msg ? <p className="ag-msg" role="status">{msg}</p> : null}
      </div>
    </article>
  )
}
