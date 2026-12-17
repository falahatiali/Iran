/* People: the follow button (follow, asked, following), one reader's card, and the lists built from them. */
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { FollowState, PersonCard } from '../../lib/accountTypes'
import { getPeople, setFollow } from '../../server/socialApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { errorText, num, strings } from '../comments/strings'
import { read } from '../agora/api'
import { Avatar } from './Avatar'
import { More, useInfinite } from './bits'

const t = strings('fa')

export function FollowButton({ username, state, locked, small, onChange }: {
  username: string; state: FollowState; locked: boolean; small?: boolean; onChange?: (s: FollowState, followers: number) => void
}) {
  const { me } = useSession()
  const [cur, setCur] = useState(state)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  if (!me) return <Link to="/account/login" search={{ next: `/u/${username}` }} className={`ih-p-follow ${small ? 'is-small' : ''}`}>دنبال کردن</Link>
  async function tap() {
    setBusy(true); setErr('')
    const r = await mutate(setFollow, { username, on: cur === 'none' })
    setBusy(false)
    if (!r.ok) { setErr(errorText(t, 'fa', r)); return }
    const next: FollowState = r.on ? 'following' : r.requested ? 'requested' : 'none'
    setCur(next); onChange?.(next, r.followers)
  }
  const label = cur === 'following' ? 'دنبال می‌کنید ✓' : cur === 'requested' ? 'درخواست فرستاده شد' : locked ? 'درخواست دنبال کردن' : 'دنبال کردن'
  return (
    <span className="ih-j-follow-wrap">
      <button type="button" className={`ih-p-follow ${cur !== 'none' ? 'is-on' : ''} ${small ? 'is-small' : ''}`} aria-pressed={cur !== 'none'} disabled={busy} data-state={cur}
        title={cur === 'following' ? 'برای دنبال نکردن بزنید' : cur === 'requested' ? 'برای پس گرفتن درخواست بزنید' : undefined} onClick={() => void tap()}>{label}</button>
      {err && <span className="ih-c-error ih-c-small" role="alert">{err}</span>}
    </span>
  )
}

export function Person({ p, children }: { p: PersonCard; children?: React.ReactNode }) {
  return (
    <li className="ih-j-person">
      <Link to="/u/$username" params={{ username: p.username }} className="ih-j-person-main">
        <Avatar name={p.displayName} palette={p.avatar} seed={p.username} size={48} />
        <span className="ih-j-person-text">
          <b>{p.displayName}{p.locked && <span className="ih-j-lock" title="نمایهٔ خصوصی" aria-label="نمایهٔ خصوصی">🔒</span>}</b>
          <span dir="ltr" className="ih-j-handle">@{p.username}</span>
          {p.bio ? <span className="ih-j-person-bio" dir="auto">{p.bio}</span> : <span className="ih-j-person-bio">{num(p.followers, 'fa')} دنبال‌کننده</span>}
        </span>
      </Link>
      <span className="ih-j-person-act">{children ?? (!p.isMe && <FollowButton username={p.username} state={p.state} locked={p.locked} small />)}</span>
    </li>
  )
}

/** One reader's followers, or the people they follow: a page at a time, newest first. */
export function PeopleList({ username, dir, empty, action }: { username: string; dir: 'followers' | 'following'; empty: string; action?: (p: PersonCard, drop: () => void) => React.ReactNode }) {
  const list = useInfinite<PersonCard, string>(async (before) => {
    const r = await read(getPeople, { username, dir, before })
    return r.ok ? { items: r.people, next: r.next } : null
  }, `${username}|${dir}`)
  if (list.state === 'loading') return <div className="ih-p-skeleton" />
  if (list.state === 'error' && !list.items.length) return <p className="ih-c-muted" role="alert">نشد که بیاوریم. <button type="button" className="ih-c-link" onClick={list.reload}>دوباره</button></p>
  if (!list.items.length) return <p className="ih-j-none">{empty}</p>
  return (
    <>
      <ul className="ih-j-people" data-testid={`people-${dir}`}>
        {list.items.map((p) => <Person key={p.username} p={p}>{action?.(p, () => list.setItems((old) => old.filter((x) => x.username !== p.username)))}</Person>)}
      </ul>
      <More list={list} />
    </>
  )
}
