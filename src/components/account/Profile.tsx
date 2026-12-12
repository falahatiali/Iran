/* /u/<username>: a reader's public page — name, palette, bio, badges, favorite figures, what they
 * read lately (if they allow it), and their published comments. Never the email. */
import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { setFollow } from '../../server/socialApi'
import type { PublicProfile } from '../../lib/accountTypes'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { errorText, num, strings, timeAgo } from '../comments/strings'
import { Avatar } from './Avatar'
import './account.css'
import './panel.css'
import '../comments/comments.css'

const fmtDate = (ms: number) => new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long' }).format(ms)

export function Profile({ p }: { p: PublicProfile }) {
  const { me } = useSession()
  const [following, setFollowing] = useState(p.following)
  const [followers, setFollowers] = useState(p.stats.followers)
  const [err, setErr] = useState('')
  async function follow() {
    setErr('')
    const r = await mutate(setFollow, { username: p.username, on: !following })
    if (!r.ok) { setErr(errorText(strings('fa'), 'fa', r)); return }
    setFollowing(r.on); setFollowers(r.followers)
  }
  return (
    <div className="ih-p-shell ih-c-ui" dir="rtl">
      <header className="ih-p-hero">
        <div className="ih-p-hero-glow" aria-hidden="true" />
        <Avatar name={p.displayName} palette={p.avatar} seed={p.username} size={108} ring />
        <div className="ih-p-hero-text">
          <p className="ih-p-kicker">خوانندهٔ تاریخ ایران</p>
          <h1 className="ih-p-name">{p.displayName}</h1>
          <p className="ih-p-handle"><span dir="ltr">@{p.username}</span> · عضو از {fmtDate(p.joinedAt)}</p>
          {p.bio && <p className="ih-p-bio" dir="auto">{p.bio}</p>}
          <div className="ih-c-row" style={{ marginBlockStart: '.8rem' }}>
            {p.isMe ? <Link to="/me" search={{ tab: 'settings' }} className="ih-c-btn">ویرایش نمایه</Link>
              : me ? (!p.isPrivate && <button type="button" className={`ih-p-follow ${following ? 'is-on' : ''}`} aria-pressed={following} onClick={() => void follow()}>{following ? 'دنبال می‌کنید ✓' : 'دنبال کردن'}</button>)
              : !p.isPrivate && <Link to="/account/login" search={{ next: `/u/${p.username}` }} className="ih-p-follow">برای دنبال کردن وارد شوید</Link>}
          </div>
          {err && <p className="ih-c-error" role="alert">{err}</p>}
        </div>
        {!p.isPrivate && (
          <dl className="ih-p-stats">
            <div><dt>خوانده</dt><dd>{num(p.stats.read, 'fa')}</dd></div>
            <div><dt>نظر</dt><dd>{num(p.stats.comments, 'fa')}</dd></div>
            <div><dt>دنبال‌کننده</dt><dd>{num(followers, 'fa')}</dd></div>
            <div><dt>دنبال‌شده</dt><dd>{num(p.stats.following, 'fa')}</dd></div>
          </dl>
        )}
      </header>

      {p.isPrivate ? (
        <div className="ih-p-card" style={{ marginBlockStart: '1rem' }}><div className="ih-p-private"><span style={{ fontSize: '2rem' }} aria-hidden="true">🔒</span><p>این نمایه خصوصی است.</p></div></div>
      ) : (
        <div className="ih-p-grid" style={{ marginBlockStart: '1rem' }}>
          {p.badges.length > 0 && (
            <section className="ih-p-card ih-p-span" aria-labelledby="ih-badges">
              <div className="ih-p-card-head"><h2 id="ih-badges">نشان‌ها</h2></div>
              <ul className="ih-p-badges">{p.badges.map((b) => <li key={b.id} className="ih-p-badge"><span className="ih-p-badge-icon" aria-hidden="true">{b.icon}</span><b>{b.title}</b><span>{b.hint}</span></li>)}</ul>
            </section>
          )}
          <section className="ih-p-card" aria-labelledby="ih-favs">
            <div className="ih-p-card-head"><h2 id="ih-favs">شخصیت‌های محبوب</h2></div>
            {p.favorites.length ? <ul className="ih-p-chips">{p.favorites.map((f) => <li key={f.slug}><Link to="/king/$slug" params={{ slug: f.slug }} className="ih-p-chip">❤ {f.name}</Link></li>)}</ul>
              : <p className="ih-c-muted">هنوز شخصیتی برنگزیده است.</p>}
          </section>
          <section className="ih-p-card" aria-labelledby="ih-reads">
            <div className="ih-p-card-head"><h2 id="ih-reads">تازه خوانده</h2></div>
            {p.recentReading.length ? (
              <ul className="ih-p-minis">{p.recentReading.map((r) => <li key={r.key}><a href={r.path}>{r.completedAt ? '✓ ' : '◔ '}{r.title}</a></li>)}</ul>
            ) : <p className="ih-c-muted">چیزی برای نمایش نیست.</p>}
          </section>
          <section className="ih-p-card ih-p-span" aria-labelledby="ih-said">
            <div className="ih-p-card-head"><h2 id="ih-said">نظرها</h2><a className="ih-c-link ih-c-small" href={`/anjoman?scope=user&by=${p.username}`}>نوشته‌ها در انجمن ‹</a></div>
            {p.comments.length ? (
              <ol className="ih-p-comments">{p.comments.map((c) => (
                <li key={c.id} className="ih-p-comment">
                  <div className="ih-p-comment-head"><a className="ih-c-link ih-c-small" href={`${c.path}#comment-${c.id}`} dir="ltr">{c.path}</a><span className="ih-c-small ih-c-muted">{timeAgo(c.createdAt, 'fa')}</span></div>
                  {c.quote && <blockquote className="ih-c-quote ih-c-quote-sm"><bdi>{c.quote}</bdi></blockquote>}
                  <p className="ih-c-body" dir="auto">{c.body}</p>
                </li>))}</ol>
            ) : <p className="ih-c-muted">هنوز نظری منتشر نکرده است.</p>}
          </section>
        </div>
      )}
    </div>
  )
}
