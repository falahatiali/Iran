/* /anjoman/p/:id: one post with the chain above it and its answers below.
 * A thread can go very deep, so it is never drawn all at once: the page shows the post in focus, the posts above it
 * (the middle folded when the chain is long), and its best answers, each with its own best two beneath. Anything
 * deeper is one tap away: an answer's own page becomes the focus, with its chain above it. Up to three levels are
 * opened in place; the indent stops there, so a phone never runs out of width. */
import { useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import type { PostWire, ThreadPage as ThreadData } from '../../lib/agora/types'
import { agoraReplies, agoraThread } from '../../server/agoraApi'
import { Composer } from './Composer'
import { PostCard } from './PostCard'
import { Shell } from './Shell'
import { read } from './api'
import { agoraError } from './errors'

/** how many levels of answers open in place before «ادامهٔ گفت‌وگو» takes the reader to that answer's own page */
const INLINE_LEVELS = 3

export function ThreadPage({ id }: { id: number }) {
  const [data, setData] = useState<ThreadData | null>(null)
  const [error, setError] = useState('')
  const [replies, setReplies] = useState<PostWire[]>([])
  const [more, setMore] = useState(false)
  const [sort, setSort] = useState<'top' | 'new'>('top')
  const [busy, setBusy] = useState(false)
  const [fold, setFold] = useState(true)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let live = true
    setData(null); setError(''); setReplies([]); setFold(true); setSort('top')
    void read(agoraThread, { id }).then((r) => {
      if (!live) return
      if (!r.ok) { setError(agoraError(r.error)); return }
      setNow(Date.now()); setData(r); setReplies(r.replies); setMore(r.hasMore)
    })
    return () => { live = false }
  }, [id])

  const reorder = useCallback(async (s: 'top' | 'new') => {
    setSort(s); setBusy(true)
    const r = await read(agoraReplies, { id, sort: s, offset: 0 })
    setBusy(false)
    if (r.ok) { setReplies(r.posts); setMore(r.hasMore) }
  }, [id])
  async function loadMore() {
    setBusy(true)
    const r = await read(agoraReplies, { id, sort, offset: replies.length })
    setBusy(false)
    if (r.ok) { setReplies((old) => [...old, ...r.posts.filter((p) => !old.some((o) => o.id === p.id))]); setMore(r.hasMore) }
  }

  if (error) {
    return (
      <Shell back title="پست پیدا نشد" kicker="انجمن">
        <p className="ag-empty" role="alert" data-testid="agora-missing">{error}</p>
      </Shell>
    )
  }
  if (!data) return <Shell back><div className="ag-skeletons" aria-hidden="true"><div className="ag-skeleton" /><div className="ag-skeleton" /></div></Shell>

  const { focus, ancestors } = data
  const folded = fold && ancestors.length > 4
  const shown = folded ? [ancestors[0], ...ancestors.slice(-2)] : ancestors

  return (
    <Shell back>
      <section className="ag-thread" data-testid="agora-thread" data-ready="true">
        {ancestors.length > 0 ? (
          <div className="ag-chain" aria-label="پست‌های پیشین این گفت‌وگو">
            {shown.map((a, i) => (
              <div key={a.id} className="ag-chain-item">
                <PostCard post={a} variant="ancestor" now={now} />
                {folded && i === 0 ? (
                  <button type="button" className="ag-fold" onClick={() => setFold(false)}>
                    نمایش {fa(ancestors.length - 3)} پست میانی
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}
        <PostCard post={focus} variant="focus" now={now} onRemoved={() => { window.location.assign(focus.parentId ? `/anjoman/p/${focus.parentId}` : '/anjoman') }} />
        {focus.state === 'visible' ? (
          <Composer parentId={focus.id} replyTo={focus.author?.username} placeholder="پاسخ خودت را بنویس…"
            onPosted={(p) => { setReplies((old) => (sort === 'new' ? [p, ...old] : [...old, p])); setData({ ...data, focus: { ...focus, replies: focus.replies + 1, thread: focus.thread + 1 } }) }} />
        ) : null}
        {focus.replies > 0 ? (
          <div className="ag-sortbar">
            <span>{fa(focus.replies)} پاسخ</span>
            <div role="group" aria-label="ترتیب پاسخ‌ها">
              <button type="button" aria-pressed={sort === 'top'} onClick={() => void reorder('top')}>برترین</button>
              <button type="button" aria-pressed={sort === 'new'} onClick={() => void reorder('new')}>تازه‌ترین</button>
            </div>
          </div>
        ) : null}
        <div className="ag-replies" aria-busy={busy} data-testid="agora-replies">
          {replies.map((r) => <ReplyNode key={r.id} post={r} level={1} now={now} />)}
        </div>
        {more ? <div className="ag-more"><button type="button" className="ag-btn" disabled={busy} onClick={() => void loadMore()}>{busy ? 'در حال بارگذاری…' : 'پاسخ‌های بیشتر'}</button></div> : null}
        {focus.replies === 0 && focus.state === 'visible' ? <p className="ag-empty ag-empty-soft">هنوز پاسخی نیامده. نخستین نفر باش.</p> : null}
      </section>
    </Shell>
  )
}

/** An answer, its own composer when the reader taps «پاسخ», and the best of the answers beneath it. */
function ReplyNode({ post, level, now }: { post: PostWire; level: number; now: number }) {
  const [kids, setKids] = useState<PostWire[]>(post.children ?? [])
  const [total, setTotal] = useState(post.replies)
  const [replying, setReplying] = useState(false)
  const [busy, setBusy] = useState(false)
  const [gone, setGone] = useState(false)
  if (gone) return null
  const rest = total - kids.length
  const inline = level < INLINE_LEVELS

  async function loadMore() {
    setBusy(true)
    const r = await read(agoraReplies, { id: post.id, offset: kids.length })
    setBusy(false)
    if (r.ok) setKids((old) => [...old, ...r.posts.filter((p) => !old.some((o) => o.id === p.id))])
  }
  return (
    <div className="ag-node" data-level={level}>
      <PostCard post={{ ...post, replies: total }} variant="reply" now={now} onRemoved={() => setGone(true)} onReply={() => setReplying((v) => !v)} replyOpen={replying} />
      {replying && post.state === 'visible' ? (
        <div className="ag-inline-compose">
          <Composer compact autoFocus parentId={post.id} replyTo={post.author?.username} onCancel={() => setReplying(false)}
            onPosted={(p) => { setKids((old) => [...old, p]); setTotal((n) => n + 1); setReplying(false) }} />
        </div>
      ) : null}
      {kids.length > 0 && inline ? (
        <div className="ag-children">
          {kids.map((k) => <ReplyNode key={k.id} post={k} level={level + 1} now={now} />)}
        </div>
      ) : null}
      {rest > 0 || (kids.length > 0 && !inline) ? (
        inline ? (
          <button type="button" className="ag-fold ag-fold-inline" disabled={busy} onClick={() => void loadMore()}>
            {busy ? 'در حال بارگذاری…' : `نمایش ${fa(rest)} پاسخ دیگر`}
          </button>
        ) : (
          <Link to="/anjoman/p/$id" params={{ id: String(post.id) }} className="ag-fold ag-fold-inline ag-deeper">
            ادامهٔ گفت‌وگو · {fa(total)} پاسخ <span aria-hidden="true">‹</span>
          </Link>
        )
      ) : null}
    </div>
  )
}
