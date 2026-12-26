/* /u/<username>: a reader's page — name, palette, bio, rank, badges, favourite figures, what they read lately (if
 * they allow it), their posts, answers and likes from «انجمن», their comments, and who follows whom. A private
 * profile shows its door only, until its owner accepts the request. Never the email. */
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import type { FollowState, PublicProfile } from '../../lib/accountTypes'
import { RANKS } from '../../lib/standing'
import { useSession } from '../comments/session'
import { num, timeAgo } from '../comments/strings'
import { PostList } from '../agora/PostList'
import { Avatar } from './Avatar'
import { MemberCard } from './MemberCard'
import { FollowButton, PeopleList } from './People'
import './account.css'
import './panel.css'
import './journey.css'
import '../comments/comments.css'

const fmtDate = (ms: number) => new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(ms)
const n = (x: number) => num(x, 'fa')
type Tab = 'about' | 'posts' | 'replies' | 'likes' | 'comments' | 'followers' | 'following'

export function Profile({ p }: { p: PublicProfile }) {
  const { me } = useSession()
  const [state, setState] = useState<FollowState>(p.followState)
  const [followers, setFollowers] = useState(p.stats.followers)
  const [tab, setTab] = useState<Tab>('about')
  // what the server sent was for whoever asked (often nobody yet): once the session is known, the owner is the owner
  const isMe = p.isMe || (!!me && me.username === p.username)
  const tabs: [Tab, string, number | null][] = [
    ['about', 'نگاه کلی', null], ['posts', 'نوشته‌ها', null], ['replies', 'پاسخ‌ها', null],
    ...(p.shows.likes || isMe ? [['likes', 'پسندها', null] as [Tab, string, null]] : []),
    ['comments', 'نظرها', p.stats.comments], ['followers', 'دنبال‌کننده‌ها', followers], ['following', 'دنبال‌شده‌ها', p.stats.following],
  ]
  return (
    <div className="ih-p-shell ih-c-ui" dir="rtl">
      <header className="ih-p-hero ih-j-hero">
        <div className="ih-p-hero-glow" aria-hidden="true" />
        <Avatar name={p.displayName} palette={p.avatar} seed={p.username} size={108} ring />
        <div className="ih-p-hero-text">
          <p className="ih-p-kicker">خوانندهٔ تاریخ ایران{p.standing && <span className="ih-j-chip" data-testid="rank-chip">{p.standing.title} · {n(p.standing.points)} امتیاز</span>}</p>
          <h1 className="ih-p-name">{p.displayName}{p.locked && <span className="ih-j-lock" title="نمایهٔ خصوصی" aria-label="نمایهٔ خصوصی">🔒</span>}</h1>
          <p className="ih-p-handle"><span dir="ltr">@{p.username}</span> · عضو از {fmtDate(p.joinedAt)}{p.followsYou && <span className="ih-j-follows-you">شما را دنبال می‌کند</span>}</p>
          {p.bio && <p className="ih-p-bio" dir="auto">{p.bio}</p>}
          <div className="ih-j-actions">
            {isMe ? <><Link to="/me" search={{ tab: 'settings' }} className="ih-c-btn">ویرایش نمایه</Link><Link to="/me" search={{ tab: 'journey' }} className="ih-c-btn">سفر من</Link></>
              : <FollowButton username={p.username} state={state} locked={p.locked} onChange={(s, f) => { setState(s); setFollowers(f) }} />}
            {!p.isPrivate && <a className="ih-c-btn" href={`/anjoman?scope=user&by=${p.username}`}>در انجمن</a>}
          </div>
        </div>
        <dl className="ih-p-stats">
          {!p.isPrivate && <div><dt>نوشته</dt><dd>{n(p.stats.posts)}</dd></div>}
          {!p.isPrivate && <div><dt>خوانده</dt><dd>{n(p.stats.read)}</dd></div>}
          <div><dt>دنبال‌کننده</dt><dd data-testid="followers-count">{n(followers)}</dd></div>
          <div><dt>دنبال‌شده</dt><dd>{n(p.stats.following)}</dd></div>
        </dl>
      </header>

      {p.isPrivate ? (
        <div className="ih-p-card" style={{ marginBlockStart: '1rem' }}>
          <div className="ih-p-private"><span style={{ fontSize: '2.2rem' }} aria-hidden="true">🔒</span>
            <p><b>این نمایه خصوصی است.</b></p>
            <p>{state === 'requested' ? 'درخواست شما فرستاده شده. هر وقت پذیرفته شود، نوشته‌ها و خوانده‌هایش را اینجا می‌بینید.' : 'برای دیدن خوانده‌ها، محبوب‌ها و فهرست‌هایش، درخواست دنبال کردن بفرستید.'}</p>
          </div>
        </div>
      ) : (
        <>
          <nav className="ih-p-tabs" aria-label="بخش‌های نمایه">
            {tabs.map(([id, label, count]) => (
              <button key={id} type="button" className="ih-p-tab" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>{label}{count != null && count > 0 && <span className="ih-j-count">{n(count)}</span>}</button>
            ))}
          </nav>
          {tab === 'about' && <About p={p} isMe={isMe} />}
          {tab === 'posts' && <section className="ih-p-card ih-j-flush"><PostList by={p.username} scope="user" only="posts" empty="هنوز در انجمن چیزی ننوشته است." /></section>}
          {tab === 'replies' && <section className="ih-p-card ih-j-flush"><PostList by={p.username} scope="user" only="replies" empty="هنوز پاسخی ننوشته است." /></section>}
          {tab === 'likes' && (
            <section className="ih-p-card ih-j-flush">
              {isMe && !p.shows.likes && <p className="ih-j-note">فقط خودت این برگه را می‌بینی. برای نشان دادنش به دیگران، «نمایش پسندها» را در <Link to="/me" search={{ tab: 'settings' }} className="ih-c-link">تنظیمات</Link> روشن کن.</p>}
              <PostList by={p.username} scope="liked" empty="هنوز نوشته‌ای را نپسندیده است." />
            </section>
          )}
          {tab === 'comments' && (
            <section className="ih-p-card" aria-label="نظرها">
              {p.comments.length ? (
                <ol className="ih-p-comments">{p.comments.map((c) => (
                  <li key={c.id} className="ih-p-comment">
                    <div className="ih-p-comment-head"><a className="ih-c-link ih-c-small" href={`${c.path}#comment-${c.id}`} dir="ltr">{c.path}</a><span className="ih-c-small ih-c-muted">{timeAgo(c.createdAt, 'fa')}</span></div>
                    {c.quote && <blockquote className="ih-c-quote ih-c-quote-sm"><bdi>{c.quote}</bdi></blockquote>}
                    <p className="ih-c-body" dir="auto">{c.body}</p>
                  </li>))}</ol>
              ) : <p className="ih-j-none">هنوز نظری منتشر نکرده است.</p>}
            </section>
          )}
          {tab === 'followers' && <section className="ih-p-card"><PeopleList username={p.username} dir="followers" empty="هنوز کسی دنبالش نمی‌کند." /></section>}
          {tab === 'following' && <section className="ih-p-card"><PeopleList username={p.username} dir="following" empty="هنوز کسی را دنبال نمی‌کند." /></section>}
        </>
      )}
    </div>
  )
}

function About({ p, isMe }: { p: PublicProfile; isMe: boolean }) {
  const s = p.standing
  return (
    <div className="ih-p-grid">
      {p.memberNo != null && <MemberCard name={p.displayName} memberNo={p.memberNo} rank={s?.title} joinedAt={p.joinedAt} username={p.username} own={isMe} />}
      {s && (
        <section className="ih-p-card ih-p-span ih-j-rankcard" aria-labelledby="ih-rank">
          <div className="ih-j-rankcard-head">
            <p className="ih-p-kicker">پایهٔ {n(s.level)} از {n(RANKS.length)}</p>
            <h2 id="ih-rank" className="ih-j-rank">{s.title}</h2>
            <p className="ih-j-tonext"><b>{n(s.points)}</b> امتیاز{s.nextTitle ? ` · ${n(s.toNext)} تا «${s.nextTitle}»` : ''}</p>
          </div>
          <ol className="ih-j-ranks" aria-label="پایه‌ها">
            {RANKS.map((r) => <li key={r.level} data-on={r.level <= s.level ? '' : undefined} aria-current={r.level === s.level ? 'step' : undefined}><span>{r.title}</span></li>)}
          </ol>
          <dl className="ih-j-nums">
            <div><dt>تا پایان خوانده</dt><dd>{n(p.stats.completed)}</dd></div>
            <div><dt>نظر</dt><dd>{n(p.stats.comments)}</dd></div>
            <div><dt>نوشته</dt><dd>{n(p.stats.posts)}</dd></div>
            <div><dt>پسندِ گرفته</dt><dd>{n(p.stats.likes)}</dd></div>
          </dl>
        </section>
      )}
      {p.badges.length > 0 && (
        <section className="ih-p-card ih-p-span" aria-labelledby="ih-badges">
          <div className="ih-p-card-head"><h2 id="ih-badges">نشان‌ها</h2></div>
          <ul className="ih-p-badges">{p.badges.map((b) => <li key={b.id} className="ih-p-badge"><span className="ih-p-badge-icon" aria-hidden="true">{b.icon}</span><b>{b.title}</b><span>{b.hint}</span></li>)}</ul>
        </section>
      )}
      {p.devoted.length > 0 && (
        <section className="ih-p-card ih-p-span" aria-labelledby="ih-devoted">
          <div className="ih-p-card-head"><h2 id="ih-devoted">دلبستگی‌ها</h2><span className="ih-c-small ih-c-muted">صفحه‌هایی که بارها به آن‌ها برگشته</span></div>
          <ul className="ih-j-devoted">{p.devoted.map((d) => <li key={d.path} data-done=""><a href={d.path}><b>🔥 {d.title}</b><span>{n(d.views)} بار در {n(d.days)} روز</span></a></li>)}</ul>
        </section>
      )}
      <section className="ih-p-card" aria-labelledby="ih-favs">
        <div className="ih-p-card-head"><h2 id="ih-favs">شخصیت‌های محبوب</h2>{isMe && !p.shows.favorites && <span className="ih-c-small ih-c-muted">🔒 فقط خودت می‌بینی</span>}</div>
        {p.favorites.length ? <ul className="ih-p-chips">{p.favorites.map((f) => <li key={f.slug}><Link to="/king/$slug" params={{ slug: f.slug }} className="ih-p-chip">❤ {f.name}</Link></li>)}</ul>
          : <p className="ih-c-muted">{p.shows.favorites || isMe ? 'هنوز شخصیتی برنگزیده است.' : 'این فهرست را نشان نمی‌دهد.'}</p>}
      </section>
      <section className="ih-p-card" aria-labelledby="ih-reads">
        <div className="ih-p-card-head"><h2 id="ih-reads">تازه خوانده</h2>{isMe && !p.shows.reading && <span className="ih-c-small ih-c-muted">🔒 فقط خودت می‌بینی</span>}</div>
        {p.recentReading.length ? (
          <ul className="ih-p-minis">{p.recentReading.map((r) => <li key={r.key}><a href={r.path}>{r.completedAt ? '✓ ' : '◔ '}{r.title}</a></li>)}</ul>
        ) : <p className="ih-c-muted">{p.shows.reading || isMe ? 'چیزی برای نمایش نیست.' : 'خوانده‌هایش را نشان نمی‌دهد.'}</p>}
      </section>
    </div>
  )
}
