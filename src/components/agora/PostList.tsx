/* A reader's posts, answers or likes from «انجمن», shown inside another page (the profile). Twenty at a time; the
 * next page loads when the end comes into view, so a reader with thousands of posts costs the same as one with ten. */
import { useEffect, useState } from 'react'
import type { PostWire } from '../../lib/agora/types'
import { agoraFeed } from '../../server/agoraApi'
import { More, useInfinite } from '../account/bits'
import { PostCard } from './PostCard'
import { read } from './api'
import './agora.css'

export function PostList({ by, scope, only, empty }: { by: string; scope: 'user' | 'liked'; only?: 'posts' | 'replies'; empty: string }) {
  const [now, setNow] = useState(() => Date.now())
  const list = useInfinite<PostWire, number>(async (at) => {
    const r = await read(agoraFeed, { scope, by, only, at })
    return r.ok ? { items: r.posts, next: r.next } : null
  }, `${scope}|${by}|${only ?? ''}`)
  useEffect(() => { setNow(Date.now()) }, [list.items.length])
  if (list.state === 'loading') return <div className="ag-skeletons" aria-hidden="true">{[0, 1].map((i) => <div key={i} className="ag-skeleton" />)}</div>
  if (list.state === 'error' && !list.items.length) return <p className="ag-empty" role="alert">نشد که بیاوریم. <button type="button" className="ag-link-btn" onClick={list.reload}>دوباره</button></p>
  if (!list.items.length) return <p className="ag-empty">{empty}</p>
  return (
    <div className="ag-feed ag-embed" data-testid="profile-posts">
      {list.items.map((p) => <PostCard key={p.id} post={p} now={now} onRemoved={(id) => list.setItems((old) => old.filter((x) => x.id !== id))} />)}
      <More list={list} />
    </div>
  )
}
