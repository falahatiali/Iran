/* /anjoman/notices: answers to your posts and the likes they got. Opening the page counts them as seen. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import type { Notice } from '../../lib/agora/types'
import { agoraNotices, agoraSeen } from '../../server/agoraApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { PostCard } from './PostCard'
import { Shell } from './Shell'
import { agoraError } from './errors'

export function NoticesPage() {
  const { me, loaded } = useSession()
  const [list, setList] = useState<Notice[] | null>(null)
  const [unread, setUnread] = useState(0)
  const [error, setError] = useState('')
  const now = Date.now()
  useEffect(() => {
    if (!loaded || !me) return
    let live = true
    agoraNotices().then(async (r) => {
      if (!live) return
      if (!r.ok) { setError(agoraError(r.error)); return }
      setList(r.notices); setUnread(r.unread)
      await mutate(agoraSeen, undefined as never)
    }).catch(() => live && setError(agoraError('network')))
    return () => { live = false }
  }, [loaded, me])
  return (
    <Shell back title="اعلان‌ها" kicker="پاسخ‌ها و پسندها">
      {loaded && !me ? <p className="ag-empty">برای دیدن اعلان‌ها <a href="/account/login?next=/anjoman/notices">وارد شو</a>.</p>
        : error ? <p className="ag-empty" role="alert">{error}</p>
        : list === null ? <div className="ag-skeletons" aria-hidden="true"><div className="ag-skeleton" /><div className="ag-skeleton" /></div>
        : list.length === 0 ? <p className="ag-empty" data-testid="agora-notices-empty">هنوز خبری نیست. وقتی کسی به پستت پاسخ بدهد یا آن را بپسندد، اینجا می‌بینی.</p>
        : (
          <div className="ag-feed" data-testid="agora-notices" data-ready="true">
            {unread > 0 ? <p className="ag-notice-head">{fa(unread)} خبر تازه</p> : null}
            {list.map((n) => n.kind === 'reply' ? (
              <PostCard key={`r${n.post.id}`} post={n.post} variant="feed" now={now} />
            ) : (
              <Link key={`l${n.post.id}`} to="/anjoman/p/$id" params={{ id: String(n.post.id) }} className="ag-like-notice">
                <span aria-hidden="true">♥</span>
                <span><b>{fa(n.count)} نفر</b> پست تو را پسندیدند: «{n.post.body.length > 90 ? `${n.post.body.slice(0, 90)}…` : n.post.body}»</span>
              </Link>
            ))}
          </div>
        )}
    </Shell>
  )
}
