/* «شبکهٔ من»: what the people I follow did, who follows me, whom I follow, who is waiting at the door of a private
 * profile, and readers worth knowing. */
import { useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { FeedItem, PersonCard } from '../../lib/accountTypes'
import { answerFollowRequest, discoverPeople, getFeed, getFollowRequests, removeFollower } from '../../server/socialApi'
import { mutate } from '../comments/call'
import { num, timeAgo } from '../comments/strings'
import { read } from '../agora/api'
import { Avatar } from './Avatar'
import { PeopleList, Person } from './People'

type View = 'feed' | 'followers' | 'following' | 'requests' | 'discover'
const n = (x: number) => num(x, 'fa')

export function NetworkTab({ username }: { username: string | null }) {
  const [view, setView] = useState<View>('feed')
  const [requests, setRequests] = useState(0)
  const [feed, setFeed] = useState<FeedItem[] | null>(null)
  useEffect(() => { void read(getFeed, undefined as never).then((r) => { if (r.ok) { setFeed(r.items); setRequests(r.requests) } else setFeed([]) }) }, [])
  const tabs: [View, string][] = [['feed', 'تازه‌ها'], ['following', 'دنبال می‌کنم'], ['followers', 'دنبال‌کننده‌ها'], ['requests', 'درخواست‌ها'], ['discover', 'یافتن خوانندگان']]
  return (
    <section className="ih-p-card" data-testid="network">
      <div className="ih-p-card-head">
        <h2>شبکهٔ من</h2>
        <div className="ih-p-seg" role="group" aria-label="بخش‌های شبکه">
          {tabs.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={view === k} onClick={() => setView(k)}>{l}{k === 'requests' && requests > 0 && <b className="ih-j-dot">{n(requests)}</b>}</button>
          ))}
        </div>
      </div>
      {view === 'feed' && <Feed items={feed} onDiscover={() => setView('discover')} />}
      {view === 'following' && username && <PeopleList username={username} dir="following" empty="هنوز کسی را دنبال نمی‌کنی." />}
      {view === 'followers' && username && (
        <PeopleList username={username} dir="followers" empty="هنوز کسی دنبالت نمی‌کند. در انجمن بنویس تا دیده شوی."
          action={(p, drop) => <RemoveFollower p={p} onDone={drop} />} />
      )}
      {view === 'requests' && <Requests onCount={setRequests} />}
      {view === 'discover' && <Discover />}
    </section>
  )
}

function Feed({ items, onDiscover }: { items: FeedItem[] | null; onDiscover: () => void }) {
  if (items === null) return <div className="ih-p-skeleton" />
  if (!items.length) {
    return (
      <div className="ih-p-empty"><span aria-hidden="true">👥</span><p>اینجا نظرها و محبوب‌های تازهٔ کسانی می‌آید که دنبالشان می‌کنی.</p>
        <div className="ih-c-row"><button type="button" className="ih-c-btn ih-c-btn-primary" onClick={onDiscover}>یافتن خوانندگان</button><Link to="/anjoman" search={{ scope: 'following' }} className="ih-c-btn">نوشته‌هایشان در انجمن</Link></div>
      </div>
    )
  }
  return (
    <>
      <ol className="ih-p-feed">
        {items.map((f, i) => (
          <li key={i} className="ih-p-feed-item">
            <Link to="/u/$username" params={{ username: f.user.username }}><Avatar name={f.user.displayName} palette={f.user.avatar} size={36} /></Link>
            <div>
              <p><Link to="/u/$username" params={{ username: f.user.username }} className="font-bold hover:text-gold">{f.user.displayName}</Link>
                {f.kind === 'comment' ? ' نظری نوشت' : <> <a href={f.path} className="ih-c-link">{f.text}</a> را به محبوب‌هایش افزود</>}
                <span className="ih-c-small ih-c-muted"> · {timeAgo(f.at, 'fa')}</span></p>
              {f.kind === 'comment' && <a href={f.path} className="ih-p-feed-quote"><bdi>{f.text}</bdi></a>}
            </div>
          </li>
        ))}
      </ol>
      <p className="ih-c-small"><Link to="/anjoman" search={{ scope: 'following' }} className="ih-c-link">نوشته‌های دنبال‌شده‌ها در انجمن ←</Link></p>
    </>
  )
}

function RemoveFollower({ p, onDone }: { p: PersonCard; onDone: () => void }) {
  const [ask, setAsk] = useState(false)
  if (!ask) return <button type="button" className="ih-c-link ih-c-small" onClick={() => setAsk(true)}>برداشتن</button>
  return (
    <span className="ih-c-row"><button type="button" className="ih-c-link ih-c-small ih-p-danger" onClick={async () => { const r = await mutate(removeFollower, { username: p.username }); if (r.ok) onDone() }}>برداشته شود</button>
      <button type="button" className="ih-c-link ih-c-small" onClick={() => setAsk(false)}>نه</button></span>
  )
}

function Requests({ onCount }: { onCount: (n: number) => void }) {
  const [people, setPeople] = useState<PersonCard[] | null>(null)
  useEffect(() => { void read(getFollowRequests, undefined as never).then((r) => setPeople(r.ok ? r.people : [])) }, [])
  async function answer(p: PersonCard, accept: boolean) {
    const r = await mutate(answerFollowRequest, { username: p.username, accept })
    if (!r.ok) return
    setPeople((old) => (old ?? []).filter((x) => x.username !== p.username)); onCount(r.requests)
  }
  if (people === null) return <div className="ih-p-skeleton" />
  if (!people.length) return <p className="ih-j-none">درخواستی در انتظار نیست. وقتی نمایه‌ات خصوصی باشد، هر کس بخواهد دنبالت کند نخست اینجا می‌آید.</p>
  return (
    <ul className="ih-j-people" data-testid="follow-requests">
      {people.map((p) => (
        <Person key={p.username} p={p}>
          <span className="ih-c-row"><button type="button" className="ih-c-btn ih-c-btn-primary" onClick={() => void answer(p, true)}>پذیرفتن</button><button type="button" className="ih-c-btn" onClick={() => void answer(p, false)}>رد</button></span>
        </Person>
      ))}
    </ul>
  )
}

function Discover() {
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')
  const [people, setPeople] = useState<PersonCard[] | null>(null)
  const load = useCallback((s: string) => { setPeople(null); void read(discoverPeople, { search: s || undefined }).then((r) => setPeople(r.ok ? r.people : [])) }, [])
  useEffect(() => { load(search) }, [load, search])
  return (
    <>
      <form className="ih-admin-search" role="search" onSubmit={(e) => { e.preventDefault(); setSearch(q.trim()) }}>
        <label className="ih-admin-search-field"><span className="sr-only">جستجوی خواننده</span>
          <input className="ih-c-input" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="نام یا نام کاربری" autoComplete="off" /></label>
        <button type="submit" className="ih-c-btn ih-c-btn-primary">جستجو</button>
      </form>
      {people === null ? <div className="ih-p-skeleton" /> : people.length
        ? <ul className="ih-j-people" data-testid="discover">{people.map((p) => <Person key={p.username} p={p} />)}</ul>
        : <p className="ih-j-none">{search ? 'کسی با این نام پیدا نشد.' : 'فعلاً پیشنهادی نیست.'}</p>}
    </>
  )
}
