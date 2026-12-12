/* /anjoman: the feed. Tabs for newest, hottest, the people you follow and your bookmarks; a tag or one reader's page
 * come through the address. A page is twenty posts; the next page loads when the end comes into view. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import type { FeedPage as FeedData, PostWire, Scope } from '../../lib/agora/types'
import { agoraFeed } from '../../server/agoraApi'
import { useSession } from '../comments/session'
import { Composer } from './Composer'
import { PostCard } from './PostCard'
import { Shell, type Tab } from './Shell'
import { read } from './api'
import { agoraError } from './errors'

export interface FeedSearch { scope?: Scope; tag?: string; by?: string; about?: string }

export function FeedPage({ search }: { search: FeedSearch }) {
  const { me, loaded } = useSession()
  const scope: Scope = search.scope ?? 'latest'
  const needsMe = scope === 'following' || scope === 'bookmarks'
  const [posts, setPosts] = useState<PostWire[]>([])
  const [next, setNext] = useState<number | null>(null)
  const [tags, setTags] = useState<FeedData['tags']>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'more'>('loading')
  const [error, setError] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const gen = useRef(0)
  const sentinel = useRef<HTMLDivElement>(null)
  const query = `${scope}|${search.tag ?? ''}|${search.by ?? ''}`

  const load = useCallback(async (at?: number) => {
    const mine = ++gen.current
    setState(at ? 'more' : 'loading'); setError('')
    const r = await read(agoraFeed, { scope, tag: search.tag, by: search.by, at })
    if (mine !== gen.current) return
    if (!r.ok) { setError(agoraError(r.error)); setState('error'); return }
    setNow(Date.now())
    setPosts((old) => (at ? [...old, ...r.posts.filter((p) => !old.some((o) => o.id === p.id))] : r.posts))
    setNext(r.next)
    if (!at) setTags(r.tags ?? [])
    setState('ready')
  }, [scope, search.tag, search.by])

  useEffect(() => {
    if (!loaded) return
    if (needsMe && !me) { setPosts([]); setNext(null); setState('ready'); return }
    setPosts([]); setNext(null)
    void load()
  }, [query, loaded, me?.email, needsMe, load]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = sentinel.current
    if (!el || next == null || state !== 'ready' || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) void load(next) }, { rootMargin: '600px' })
    io.observe(el)
    return () => io.disconnect()
  }, [next, state, load])

  const tab: Tab | undefined = scope === 'latest' || scope === 'hot' || scope === 'following' || scope === 'bookmarks' ? scope : undefined
  const canWrite = scope === 'latest' || scope === 'hot' || scope === 'following'
  const who = scope === 'user' ? posts[0]?.author?.name ?? search.by : undefined

  const rail = tags && tags.length > 0 ? (
    <section className="ag-card" data-testid="agora-tags">
      <h2>سخن‌های این هفته</h2>
      <ul className="ag-taglist">
        {tags.map((t) => <li key={t.tag}><Link to="/anjoman" search={{ scope: 'tag', tag: t.tag }}>#{t.tag}</Link><span>{fa(t.count)} پست</span></li>)}
      </ul>
    </section>
  ) : null

  return (
    <Shell tab={tab} rail={rail} back={!tab}
      title={scope === 'tag' ? `#${search.tag}` : scope === 'user' ? `نوشته‌های ${who ?? ''}` : undefined}
      kicker={scope === 'tag' ? 'سخن‌ها با این برچسب' : scope === 'user' ? `@${search.by}` : undefined}>
      {canWrite ? (
        <Composer topic={search.about} onPosted={(p) => { setPosts((old) => [p, ...old]); setNow(Date.now()) }} />
      ) : null}
      {scope === 'user' && search.by ? <p className="ag-profile-link"><Link to="/u/$username" params={{ username: search.by }}>نمایهٔ @{search.by} در سایت</Link></p> : null}
      <div className="ag-feed" aria-busy={state === 'loading'} data-testid="agora-feed" data-ready={state === 'ready' || state === 'error' ? 'true' : undefined}>
        {needsMe && loaded && !me ? (
          <p className="ag-empty">برای دیدن این بخش باید <a href={`/account/login?next=${encodeURIComponent('/anjoman?scope=' + scope)}`}>وارد شوی</a>.</p>
        ) : state === 'loading' && posts.length === 0 ? (
          <div className="ag-skeletons" aria-hidden="true">{[0, 1, 2].map((i) => <div key={i} className="ag-skeleton" />)}</div>
        ) : error && posts.length === 0 ? (
          <p className="ag-empty" role="alert">{error} <button type="button" className="ag-link-btn" onClick={() => void load()}>دوباره</button></p>
        ) : posts.length === 0 ? (
          <p className="ag-empty">{scope === 'following' ? 'هنوز کسی را دنبال نمی‌کنی، یا کسی که دنبال می‌کنی چیزی ننوشته. از نمایهٔ نویسنده‌ها «دنبال کردن» را بزن.'
            : scope === 'bookmarks' ? 'هنوز پستی را نشان نکرده‌ای. نشان کوچک زیر هر پست را بزن تا اینجا بماند.'
            : scope === 'tag' ? 'با این برچسب هنوز چیزی ننوشته‌اند.'
            : scope === 'user' ? 'این خواننده هنوز چیزی ننوشته.'
            : 'هنوز کسی ننوشته. نخستین نفر باش.'}</p>
        ) : posts.map((p) => (
          <PostCard key={p.id} post={p} now={now} onRemoved={(id) => setPosts((old) => old.filter((x) => x.id !== id))} />
        ))}
        {next != null ? <div ref={sentinel} className="ag-more">
          <button type="button" className="ag-btn" disabled={state === 'more'} onClick={() => void load(next)}>{state === 'more' ? 'در حال بارگذاری…' : 'پست‌های بیشتر'}</button>
        </div> : null}
        {error && posts.length > 0 ? <p className="ag-error" role="alert">{error}</p> : null}
      </div>
    </Shell>
  )
}
