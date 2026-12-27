/* «پنل من» — the reader's own room: what they read and can read next, their favorite figures,
 * their comments (edit, delete), the people they follow, and every setting of the account. */
import { useCallback, useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { deleteAccount, getSettings, listSessions, listSocialAccounts, requestEmailChange, revokeSession, unlinkSocialAccount, updateProfile } from '../../server/settingsApi'
import { TelegramLoginWidget } from '../comments/TelegramLoginWidget'
import { clearReading, getFavorites, getSuggestions } from '../../server/libraryApi'
import { deleteMyComment, editComment, getMyComments, setAccountPassword } from '../../server/commentsApi'
import { AVATAR_PALETTES, type AccountSettings, type AvatarKey, type FavoriteFigure, type MyComment, type SessionInfo, type Suggestion } from '../../lib/accountTypes'
import { DONE_AT, readingShelf as readingStore, type ProgressEntry } from '../../lib/progress/shelf'
import { mutate } from '../comments/call'
import { setSession, useSession } from '../comments/session'
import { errorText, num, strings, timeAgo } from '../comments/strings'
import { AuthForm } from '../comments/AuthForm'
import { Avatar } from './Avatar'
import { MemberCard } from './MemberCard'
import { InviteCard } from '../invite/InviteCard'
import { shownName } from './AccountButton'
import { signOut, toggleFavorite } from './sync'
import './account.css'
import './panel.css'
import '../comments/comments.css'

import { PANEL_TABS, type PanelTab } from './panelTabs'
import { JourneyTab, NextSteps, StandingCard, useMyJourney } from './PanelJourney'
import { NetworkTab } from './PanelNetwork'
import type { MyJourney } from '../../lib/journeyTypes'
const t = strings('fa')
const fmtDate = (ms: number) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium' }).format(ms)
const pct = (n: number) => `${num(Math.round(n), 'fa')}٪`

function useReading(): ProgressEntry[] {
  const snap = useSyncExternalStore(readingStore.subscribe, () => JSON.stringify(readingStore.all()), () => '[]')
  return useMemo(() => JSON.parse(snap) as ProgressEntry[], [snap])
}

export function Panel({ tab }: { tab: PanelTab }) {
  const { me, loaded } = useSession()
  const [settings, setSettings] = useState<AccountSettings | null>(null)
  useEffect(() => { if (me) void getSettings().then((r) => { if (r.ok) setSettings(r.settings) }) }, [me])
  if (!loaded) return <div className="ih-p-shell" aria-busy="true"><div className="ih-p-skeleton" /></div>
  if (me) return <Room tab={tab} settings={settings} setSettings={setSettings} />
  return (
    <section className="ih-a-page ih-c-ui" dir="rtl">
      <div className="ih-a-card">
        <h1 className="ih-a-card-title text-gilded">پنل من</h1>
        <p className="ih-a-card-lede">برای دیدن خوانده‌ها، محبوب‌ها و نظرهایتان وارد شوید.</p>
        <AuthForm locale="fa" initial="login" headless />
      </div>
    </section>
  )
}

function Room({ tab, settings, setSettings }: { tab: PanelTab; settings: AccountSettings | null; setSettings: (s: AccountSettings) => void }) {
  const navigate = useNavigate()
  const { journey, reload } = useMyJourney()
  const go = (id: PanelTab) => void navigate({ to: '/me', search: id === 'overview' ? {} : { tab: id }, replace: true, resetScroll: false })
  return (
    <div className="ih-p-shell ih-c-ui" dir="rtl">
      <Hero settings={settings} journey={journey ?? null} />
      <nav className="ih-p-tabs" aria-label="بخش‌های پنل">
        {PANEL_TABS.map((x) => (
          <button key={x.id} type="button" className="ih-p-tab" aria-current={tab === x.id ? 'page' : undefined} onClick={() => go(x.id)}>
            <span aria-hidden="true">{x.icon}</span> {x.label}
          </button>
        ))}
      </nav>
      <div className="ih-p-body">
        {tab === 'overview' && <Overview go={go} journey={journey} />}
        {tab === 'journey' && <JourneyTab j={journey} reload={reload} onSettings={() => go('settings')} />}
        {tab === 'reading' && <ReadingTab />}
        {tab === 'favorites' && <FavoritesTab />}
        {tab === 'comments' && <CommentsTab />}
        {tab === 'social' && <NetworkTab username={settings?.username ?? null} />}
        {tab === 'settings' && <SettingsTab settings={settings} onSaved={(x) => { setSettings(x); reload() }} />}
      </div>
    </div>
  )
}

function Hero({ settings, journey }: { settings: AccountSettings | null; journey: MyJourney | null }) {
  const { me } = useSession()
  const reading = useReading()
  const done = reading.filter((r) => r.completedAt != null || r.percent >= DONE_AT).length
  const name = settings?.displayName || me?.displayName || 'خواننده'
  return (
    <header className="ih-p-hero">
      <div className="ih-p-hero-glow" aria-hidden="true" />
      <Avatar name={name} palette={settings?.avatar ?? me?.avatar} seed={me?.username || me?.email || undefined} size={92} ring />
      <div className="ih-p-hero-text">
        <p className="ih-p-kicker">پنل من{journey && <span className="ih-j-chip" data-testid="rank-chip">{journey.standing.rank.title} · {num(journey.standing.points, 'fa')} امتیاز</span>}</p>
        <h1 className="ih-p-name">{name}</h1>
        <p className="ih-p-handle">
          {settings?.username && <><span dir="ltr">@{settings.username}</span> · <Link to="/u/$username" params={{ username: settings.username }} className="ih-c-link">نمایهٔ عمومی ↗</Link></>}
          {settings && <> · عضو از {fmtDate(settings.createdAt)}</>}
          {settings && !settings.profilePublic && <> · <span className="ih-j-lock-note">🔒 نمایهٔ خصوصی</span></>}
        </p>
      </div>
      <dl className="ih-p-stats">
        <div><dt>صفحه‌های خوانده</dt><dd>{num(reading.length, 'fa')}</dd></div>
        <div><dt>تا پایان</dt><dd>{num(done, 'fa')}</dd></div>
      </dl>
    </header>
  )
}

function Progress({ value }: { value: number }) {
  return <span className="ih-p-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={`پیشرفت ${pct(value)}`}><i style={{ inlineSize: `${value}%` }} /></span>
}

function ReadingCard({ r }: { r: ProgressEntry }) {
  const done = r.completedAt != null || r.percent >= DONE_AT
  return (
    <li className="ih-p-read">
      <a href={r.path} className="ih-p-read-link">
        <span className={`ih-p-kind ih-p-kind-${r.kind}`} aria-hidden="true">{kindIcon(r.kind)}</span>
        <span className="ih-p-read-main">
          <span className="ih-p-read-title">{r.title}</span>
          <span className="ih-p-read-meta">{done ? 'تا پایان خوانده شد' : `${pct(r.percent)} خوانده شده`} · {timeAgo(r.updatedAt, 'fa')}</span>
          <Progress value={done ? 100 : r.percent} />
        </span>
        <span className="ih-p-read-cta" aria-hidden="true">{done ? '✓' : '←'}</span>
      </a>
    </li>
  )
}
const kindIcon = (k: string) => ({ king: '👑', dynasty: '🏛', event: '⚔', library: '🪶', civilization: '🏺', festival: '🔥', place: '📍' }[k] ?? '📜')

function useSuggestions() {
  const [items, setItems] = useState<Suggestion[] | null>(null)
  useEffect(() => { void getSuggestions().then((r) => setItems(r.ok ? r.items : [])) }, [])
  return items
}

function Overview({ go, journey }: { go: (t: PanelTab) => void; journey: MyJourney | null | undefined }) {
  const { me } = useSession()
  const reading = useReading()
  const inProgress = reading.filter((r) => r.percent < DONE_AT && r.completedAt == null).slice(0, 3)
  const suggestions = useSuggestions()
  const [favs, setFavs] = useState<FavoriteFigure[] | null>(null)
  useEffect(() => { void getFavorites().then((r) => setFavs(r.ok ? r.figures : [])) }, [])
  return (
    <div className="ih-p-grid">
      {me && <MemberCard name={shownName(me)} memberNo={me.memberNo} rank={journey?.standing.rank.title} username={me.username} own />}
      <StandingCard j={journey} onOpen={() => go('journey')} />
      {journey && <NextSteps j={journey} />}
      {me && <InviteCard memberNo={me.memberNo} />}
      <section className="ih-p-card ih-p-span">
        <div className="ih-p-card-head"><h2>ادامهٔ خواندن</h2>{reading.length > 0 && <button type="button" className="ih-c-link" onClick={() => go('reading')}>همه ←</button>}</div>
        {inProgress.length ? <ul className="ih-p-reads">{inProgress.map((r) => <ReadingCard key={r.key} r={r} />)}</ul>
          : <Empty icon="📖" text={reading.length ? 'همهٔ صفحه‌هایی که شروع کردید را تا پایان خوانده‌اید. آفرین!' : 'هنوز صفحه‌ای نخوانده‌اید. از پیشنهادهای زیر شروع کنید.'} />}
      </section>
      <section className="ih-p-card ih-p-span">
        <div className="ih-p-card-head"><h2>چه بخوانم؟</h2></div>
        <Suggestions items={suggestions?.slice(0, 6) ?? null} />
      </section>
      <section className="ih-p-card">
        <div className="ih-p-card-head"><h2>شخصیت‌های محبوب</h2><button type="button" className="ih-c-link" onClick={() => go('favorites')}>همه ←</button></div>
        {favs === null ? <div className="ih-p-skeleton" /> : favs.length ? (
          <ul className="ih-p-chips">{favs.slice(0, 8).map((f) => <li key={f.slug}><Link to="/king/$slug" params={{ slug: f.slug }} className="ih-p-chip">❤ {f.name}</Link></li>)}</ul>
        ) : <Empty icon="❤" text="روی صفحهٔ هر فرمانروا، دکمهٔ «افزودن به محبوب‌ها» را بزنید." />}
      </section>
      <section className="ih-p-card">
        <div className="ih-p-card-head"><h2>نظرهای من</h2><button type="button" className="ih-c-link" onClick={() => go('comments')}>همه ←</button></div>
        <MiniComments />
      </section>
    </div>
  )
}

function Suggestions({ items }: { items: Suggestion[] | null }) {
  if (items === null) return <div className="ih-p-skeleton" />
  if (!items.length) return <Empty icon="✦" text="پیشنهاد تازه‌ای نداریم؛ شما همه‌چیز را خوانده‌اید!" />
  return (
    <ul className="ih-p-suggest">
      {items.map((s) => (
        <li key={s.path}><a href={s.path} className="ih-p-sugg">
          <span className={`ih-p-kind ih-p-kind-${s.kind}`} aria-hidden="true">{kindIcon(s.kind)}</span>
          <span className="ih-p-sugg-title">{s.title}</span>
          <span className="ih-p-sugg-why">{s.reason}</span>
        </a></li>
      ))}
    </ul>
  )
}

function Empty({ icon, text, children }: { icon: string; text: string; children?: React.ReactNode }) {
  return <div className="ih-p-empty"><span aria-hidden="true">{icon}</span><p>{text}</p>{children}</div>
}

function ReadingTab() {
  const reading = useReading()
  const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all')
  const [confirm, setConfirm] = useState(false)
  const suggestions = useSuggestions()
  const shown = reading.filter((r) => filter === 'all' || (filter === 'done') === (r.completedAt != null || r.percent >= DONE_AT))
  async function clear() {
    const r = await mutate(clearReading, undefined as never)
    if (r.ok) { readingStore.clear(); setConfirm(false) }
  }
  return (
    <div className="ih-p-grid">
      <section className="ih-p-card ih-p-span">
        <div className="ih-p-card-head">
          <h2>خوانده‌ها</h2>
          <div className="ih-p-seg" role="group" aria-label="پالایش">
            {([['all', 'همه'], ['open', 'در حال خواندن'], ['done', 'تمام‌شده']] as const).map(([k, l]) => (
              <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>{l}</button>
            ))}
          </div>
        </div>
        {shown.length ? <ul className="ih-p-reads">{shown.map((r) => <ReadingCard key={r.key} r={r} />)}</ul>
          : <Empty icon="📖" text="در این دسته چیزی نیست." />}
        {reading.length > 0 && (
          <div className="ih-p-foot">
            {confirm ? <><span>همهٔ پیشینهٔ خواندن پاک شود؟</span><button type="button" className="ih-c-btn ih-admin-danger" onClick={() => void clear()}>بله، پاک کن</button><button type="button" className="ih-c-btn" onClick={() => setConfirm(false)}>نه</button></>
              : <button type="button" className="ih-c-link ih-c-small" onClick={() => setConfirm(true)}>پاک کردن پیشینهٔ خواندن</button>}
          </div>
        )}
      </section>
      <section className="ih-p-card ih-p-span"><div className="ih-p-card-head"><h2>چه بخوانم؟</h2></div><Suggestions items={suggestions} /></section>
    </div>
  )
}

function FavoritesTab() {
  const [favs, setFavs] = useState<FavoriteFigure[] | null>(null)
  const load = useCallback(() => void getFavorites().then((r) => setFavs(r.ok ? r.figures : [])), [])
  useEffect(load, [load])
  return (
    <section className="ih-p-card">
      <div className="ih-p-card-head"><h2>شخصیت‌های محبوب</h2></div>
      {favs === null ? <div className="ih-p-skeleton" /> : favs.length ? (
        <ul className="ih-p-figs">
          {favs.map((f) => (
            <li key={f.slug} className="ih-p-fig">
              <Link to="/king/$slug" params={{ slug: f.slug }} className="ih-p-fig-link">
                <span className="ih-p-fig-name">{f.name}</span>
                <span className="ih-p-fig-meta">{f.dynasty} · {f.years}</span>
              </Link>
              <button type="button" className="ih-p-fig-x" aria-label={`برداشتن ${f.name}`} onClick={async () => { await toggleFavorite(f.slug, false); load() }}>♥</button>
            </li>
          ))}
        </ul>
      ) : <Empty icon="❤" text="هنوز شخصیت محبوبی ندارید."><Link to="/kings" className="ih-c-btn ih-c-btn-primary">دیدن فرمانروایان</Link></Empty>}
    </section>
  )
}

const STATUS: Record<MyComment['status'], string> = { pending: 'در انتظار تأیید', approved: 'منتشر شده', rejected: 'رد شده' }

function MiniComments() {
  const [items, setItems] = useState<MyComment[] | null>(null)
  useEffect(() => { void getMyComments({ data: {} }).then((r) => setItems(r.ok ? r.items.slice(0, 3) : [])) }, [])
  if (items === null) return <div className="ih-p-skeleton" />
  if (!items.length) return <Empty icon="💬" text="هنوز نظری ننوشته‌اید. پایین هر صفحه جای گفت‌وگوست." />
  return <ul className="ih-p-minis">{items.map((c) => <li key={c.id}><a href={`${c.path}#comment-${c.id}`}><span className={`ih-p-status ih-p-status-${c.status}`}>{STATUS[c.status]}</span> <bdi>{c.body.slice(0, 90)}</bdi></a></li>)}</ul>
}

function CommentsTab() {
  const [items, setItems] = useState<MyComment[] | null>(null)
  const [total, setTotal] = useState(0)
  const [status, setStatus] = useState<'' | MyComment['status']>('')
  const load = useCallback((offset = 0) => {
    void getMyComments({ data: { offset, status: status || undefined } }).then((r) => {
      if (!r.ok) return
      setTotal(r.total)
      setItems((cur) => (offset ? [...(cur ?? []), ...r.items] : r.items))
    })
  }, [status])
  useEffect(() => { setItems(null); load(0) }, [load])
  return (
    <section className="ih-p-card">
      <div className="ih-p-card-head">
        <h2>نظرهای من {total > 0 && <span className="ih-c-count">{num(total, 'fa')}</span>}</h2>
        <div className="ih-p-seg" role="group" aria-label="وضعیت">
          {([['', 'همه'], ['approved', 'منتشر شده'], ['pending', 'در انتظار'], ['rejected', 'رد شده']] as const).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={status === k} onClick={() => setStatus(k)}>{l}</button>
          ))}
        </div>
      </div>
      {items === null ? <div className="ih-p-skeleton" /> : items.length ? (
        <ul className="ih-p-comments">{items.map((c) => <MyCommentItem key={c.id} c={c} onChange={() => load(0)} />)}</ul>
      ) : <Empty icon="💬" text="نظری در این دسته نیست." />}
      {items && items.length < total && <button type="button" className="ih-c-btn" onClick={() => load(items.length)}>بیشتر</button>}
    </section>
  )
}

function MyCommentItem({ c, onChange }: { c: MyComment; onChange: () => void }) {
  const [editing, setEditing] = useState(false)
  const [body, setBody] = useState(c.body)
  const [confirm, setConfirm] = useState(false)
  const [err, setErr] = useState('')
  const id = useId()
  async function save() {
    const r = await mutate(editComment, { id: c.id, body })
    if (!r.ok) { setErr(errorText(t, 'fa', r)); return }
    setEditing(false); onChange()
  }
  async function remove() {
    const r = await mutate(deleteMyComment, { id: c.id })
    if (!r.ok) { setErr(errorText(t, 'fa', r)); return }
    onChange()
  }
  return (
    <li className="ih-p-comment">
      <div className="ih-p-comment-head">
        <span className={`ih-p-status ih-p-status-${c.status}`}>{STATUS[c.status]}</span>
        <a className="ih-c-link ih-c-small" href={`${c.path}#comment-${c.id}`} dir="ltr">{c.path}</a>
        <span className="ih-c-small ih-c-muted">{timeAgo(c.createdAt, 'fa')}{c.editedAt ? ' · ویرایش‌شده' : ''}</span>
        {c.likes > 0 && <span className="ih-c-small ih-c-muted">♥ {num(c.likes, 'fa')}</span>}
      </div>
      {c.quote && <blockquote className="ih-c-quote ih-c-quote-sm"><bdi>{c.quote}</bdi></blockquote>}
      {editing ? (
        <div className="ih-p-edit">
          <label htmlFor={id} className="sr-only">ویرایش نظر</label>
          <textarea id={id} className="ih-c-textarea" dir="auto" rows={4} maxLength={4000} value={body} onChange={(e) => setBody(e.target.value)} />
          <p className="ih-c-small ih-c-muted">نظر ویرایش‌شده دوباره بررسی و سپس منتشر می‌شود.</p>
          <div className="ih-c-row ih-c-row-end"><button type="button" className="ih-c-btn" onClick={() => { setEditing(false); setBody(c.body) }}>انصراف</button><button type="button" className="ih-c-btn ih-c-btn-primary" onClick={() => void save()}>ذخیره</button></div>
        </div>
      ) : <p className="ih-c-body" dir="auto">{c.body}</p>}
      {err && <p className="ih-c-error" role="alert">{err}</p>}
      {!editing && (
        <div className="ih-c-row">
          <button type="button" className="ih-c-link ih-c-small" onClick={() => setEditing(true)}>✎ ویرایش</button>
          {confirm ? <span className="ih-c-row"><span className="ih-c-small">پاک شود؟</span><button type="button" className="ih-c-link ih-c-small ih-p-danger" onClick={() => void remove()}>بله</button><button type="button" className="ih-c-link ih-c-small" onClick={() => setConfirm(false)}>نه</button></span>
            : <button type="button" className="ih-c-link ih-c-small" onClick={() => setConfirm(true)}>🗑 حذف</button>}
        </div>
      )}
    </li>
  )
}

function SettingsTab({ settings, onSaved }: { settings: AccountSettings | null; onSaved: (s: AccountSettings) => void }) {
  if (!settings) return <div className="ih-p-card"><div className="ih-p-skeleton" /></div>
  return (
    <div className="ih-p-grid">
      <ProfileForm s={settings} onSaved={onSaved} />
      <PrivacyForm s={settings} onSaved={onSaved} />
      <PasswordForm hasPassword={settings.hasPassword} hasEmail={!!settings.email} onSaved={() => onSaved({ ...settings, hasPassword: true })} />
      <EmailForm s={settings} />
      <ConnectedAccounts />
      <Sessions />
      <DangerZone hasPassword={settings.hasPassword} />
    </div>
  )
}

function useForm() {
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  return { busy, setBusy, msg, setMsg }
}

function ProfileForm({ s, onSaved }: { s: AccountSettings; onSaved: (s: AccountSettings) => void }) {
  const { me } = useSession()
  const [v, setV] = useState({ displayName: s.displayName ?? '', username: s.username, bio: s.bio ?? '', avatar: s.avatar as AvatarKey })
  const f = useForm()
  const ids = { n: useId(), u: useId(), b: useId() }
  async function save(e: React.FormEvent) {
    e.preventDefault(); f.setBusy(true); f.setMsg(null)
    const r = await mutate(updateProfile, v)
    f.setBusy(false)
    if (!r.ok) { f.setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    onSaved(r.settings)
    if (me) setSession({ me: { ...me, displayName: r.settings.displayName, username: r.settings.username, avatar: r.settings.avatar } })
    f.setMsg({ ok: true, text: 'ذخیره شد.' })
  }
  return (
    <form className="ih-p-card ih-p-span ih-p-form" onSubmit={save}>
      <div className="ih-p-card-head"><h2>نمایه</h2></div>
      <div className="ih-p-form-row">
        <Avatar name={v.displayName || 'خواننده'} palette={v.avatar} size={72} ring />
        <fieldset className="ih-p-palettes">
          <legend className="ih-c-label">رنگ نشان</legend>
          {(Object.keys(AVATAR_PALETTES) as AvatarKey[]).map((k) => (
            <label key={k} className="ih-p-swatch" style={{ background: `radial-gradient(circle at 30% 25%, ${AVATAR_PALETTES[k][0]}, ${AVATAR_PALETTES[k][1]})` }}>
              <input type="radio" name="avatar" value={k} checked={v.avatar === k} onChange={() => setV({ ...v, avatar: k })} /><span className="sr-only">{k}</span>
            </label>
          ))}
        </fieldset>
      </div>
      <label htmlFor={ids.n} className="ih-c-label">نام نمایشی</label>
      <input id={ids.n} className="ih-c-input" dir="auto" maxLength={40} required value={v.displayName} onChange={(e) => setV({ ...v, displayName: e.target.value })} />
      <label htmlFor={ids.u} className="ih-c-label">نام کاربری <span className="ih-c-muted ih-c-small">(نشانی نمایه)</span></label>
      <div className="ih-p-prefix" dir="ltr"><span>iiraan.com/u/</span><input id={ids.u} className="ih-c-input" maxLength={24} pattern="[a-z0-9_]{3,24}" value={v.username} onChange={(e) => setV({ ...v, username: e.target.value.toLowerCase() })} /></div>
      <label htmlFor={ids.b} className="ih-c-label">دربارهٔ من <span className="ih-c-muted ih-c-small">({num(v.bio.length, 'fa')}/{num(280, 'fa')})</span></label>
      <textarea id={ids.b} className="ih-c-textarea" dir="auto" rows={3} maxLength={280} value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} placeholder="مثلاً: دوستدار شاهنامه و تاریخ هخامنشیان" />
      {f.msg && <p className={f.msg.ok ? 'ih-c-ok' : 'ih-c-error'} role="status">{f.msg.text}</p>}
      <div className="ih-c-row ih-c-row-end"><button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={f.busy}>ذخیرهٔ نمایه</button></div>
    </form>
  )
}

/** Who sees what. Each switch is saved the moment it is flipped. */
function PrivacyForm({ s, onSaved }: { s: AccountSettings; onSaved: (s: AccountSettings) => void }) {
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  // the switch moves at once and goes back if the save fails
  const [shown, setShown] = useState<Record<string, boolean>>({})
  async function flip(key: 'profilePublic' | 'showReading' | 'showFavorites' | 'showLikes' | 'journeyOff', value: boolean, checked: boolean) {
    setBusy(key); setErr(''); setShown((x) => ({ ...x, [key]: checked }))
    const r = await mutate(updateProfile, { [key]: value })
    setBusy(''); setShown((x) => { const y = { ...x }; delete y[key]; return y })
    if (!r.ok) { setErr(errorText(t, 'fa', r)); return }
    onSaved(r.settings)
  }
  const row = (k: Parameters<typeof flip>[0], on: boolean, title: string, hint: string) => (
    <label className="ih-j-switch" key={k}>
      <span><b>{title}</b><small>{hint}</small></span>
      <input type="checkbox" role="switch" checked={shown[k] ?? on} aria-busy={busy === k} onChange={(e) => { if (!busy) void flip(k, k === 'profilePublic' || k === 'journeyOff' ? !e.target.checked : e.target.checked, e.target.checked) }} />
    </label>
  )
  return (
    <section className="ih-p-card" aria-labelledby="ih-privacy-h" data-testid="privacy">
      <div className="ih-p-card-head"><h2 id="ih-privacy-h">حریم نمایه</h2></div>
      {row('profilePublic', !s.profilePublic, 'نمایهٔ خصوصی', 'فقط کسانی که درخواستشان را بپذیری درون نمایه‌ات را می‌بینند. نوشته‌هایت در انجمن همچنان همگانی است.')}
      {row('showReading', s.showReading, 'نمایش خوانده‌ها', 'تازه‌خوانده‌ها و دلبستگی‌هایت در نمایه دیده شود.')}
      {row('showFavorites', s.showFavorites, 'نمایش شخصیت‌های محبوب', 'فهرست محبوب‌هایت در نمایه و در تازه‌های دنبال‌کننده‌ها دیده شود.')}
      {row('showLikes', s.showLikes, 'نمایش پسندها', 'نوشته‌هایی که در انجمن پسندیده‌ای در نمایه‌ات دیده شود.')}
      {row('journeyOff', !s.journeyOff, 'ثبت مسیر من', 'صفحه‌هایی که باز می‌کنی برای «سفر من» و گام بعدی نگه داشته شود. فقط خودت و مدیر سایت آن را می‌بینید.')}
      {err && <p className="ih-c-error" role="alert">{err}</p>}
    </section>
  )
}

function PasswordForm({ hasPassword, hasEmail, onSaved }: { hasPassword: boolean; hasEmail: boolean; onSaved: () => void }) {
  const [cur, setCur] = useState('')
  const [pw, setPw] = useState('')
  const f = useForm()
  const ids = { c: useId(), n: useId() }
  const { me } = useSession()
  async function save(e: React.FormEvent) {
    e.preventDefault(); f.setBusy(true); f.setMsg(null)
    const r = await mutate(setAccountPassword, { password: pw, current: cur || undefined })
    f.setBusy(false)
    if (!r.ok) { f.setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    setCur(''); setPw(''); onSaved()
    if (me) setSession({ me: { ...me, hasPassword: true } })
    f.setMsg({ ok: true, text: hasPassword ? 'رمز عوض شد و از دستگاه‌های دیگر خارج شدید.' : 'رمز عبور گذاشته شد.' })
  }
  return (
    <form className="ih-p-card ih-p-form" onSubmit={save}>
      <div className="ih-p-card-head"><h2>{hasPassword ? 'تغییر رمز عبور' : 'گذاشتن رمز عبور'}</h2></div>
      <input type="email" autoComplete="username" hidden readOnly value={me?.email ?? ''} />
      {hasPassword && <><label htmlFor={ids.c} className="ih-c-label">رمز فعلی</label>
        <input id={ids.c} className="ih-c-input" type="password" dir="ltr" autoComplete="current-password" required value={cur} onChange={(e) => setCur(e.target.value)} /></>}
      <label htmlFor={ids.n} className="ih-c-label">رمز تازه</label>
      <input id={ids.n} className="ih-c-input" type="password" dir="ltr" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} />
      {!hasPassword && <p className="ih-c-small ih-c-muted">{hasEmail ? 'اختیاری است؛ با کد ایمیلی هم همیشه می‌توانید وارد شوید.' : 'اختیاری است؛ ورود با حساب متصل‌شده همیشه کار می‌کند. رمز به کار ورود با ایمیل می‌آید، پس اول ایمیلی بیفزایید.'}</p>}
      {f.msg && <p className={f.msg.ok ? 'ih-c-ok' : 'ih-c-error'} role="status">{f.msg.text}</p>}
      <div className="ih-c-row ih-c-row-end"><button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={f.busy}>ذخیره</button></div>
    </form>
  )
}

function EmailForm({ s }: { s: AccountSettings }) {
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const f = useForm()
  const ids = { e: useId(), p: useId() }
  async function save(e: React.FormEvent) {
    e.preventDefault(); f.setBusy(true); f.setMsg(null)
    const r = await mutate(requestEmailChange, { email, password: pw || undefined })
    f.setBusy(false)
    if (!r.ok) { f.setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    setPw('')
    f.setMsg({ ok: true, text: s.email
      ? `پیوند تأیید به ${r.email} فرستاده شد. تا آن را باز نکنید، ایمیل فعلی می‌ماند.`
      : `پیوند تأیید به ${r.email} فرستاده شد. با باز کردن آن، ایمیل روی حسابتان ثبت می‌شود.` })
  }
  return (
    <form className="ih-p-card ih-p-form" onSubmit={save}>
      <div className="ih-p-card-head"><h2>ایمیل</h2></div>
      {s.email ? (
        <p className="ih-c-small ih-c-muted">ایمیل فعلی: <bdi dir="ltr">{s.email}</bdi></p>
      ) : (
        <p className="ih-p-note" data-testid="no-email-note">هنوز ایمیلی روی حسابتان نیست، و لازم هم نیست: ورود و همهٔ بخش‌های سایت بی‌ایمیل کار می‌کنند. اگر بخواهید، ایمیلی بیفزایید تا راه دیگری برای ورود و بازیابی حساب داشته باشید و یادآوری‌ها را با نامه بگیرید.</p>
      )}
      <label htmlFor={ids.e} className="ih-c-label">{s.email ? 'ایمیل تازه' : 'ایمیل'}</label>
      <input id={ids.e} className="ih-c-input" type="email" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
      {s.hasPassword && <><label htmlFor={ids.p} className="ih-c-label">رمز فعلی</label>
        <input id={ids.p} className="ih-c-input" type="password" dir="ltr" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} /></>}
      {f.msg && <p className={f.msg.ok ? 'ih-c-ok' : 'ih-c-error'} role="status"><bdi>{f.msg.text}</bdi></p>}
      <div className="ih-c-row ih-c-row-end"><button type="submit" className="ih-c-btn ih-c-btn-primary" disabled={f.busy}>فرستادن پیوند تأیید</button></div>
    </form>
  )
}

const SOCIAL_NOTICES: Record<string, { ok: boolean; text: string }> = {
  'telegram-linked': { ok: true, text: 'حساب تلگرام با موفقیت متصل شد.' },
  'github-linked': { ok: true, text: 'حساب گیت‌هاب با موفقیت متصل شد.' },
  'telegram-taken': { ok: false, text: 'این حساب تلگرام قبلاً به کاربر دیگری متصل شده است.' },
  'github-taken': { ok: false, text: 'این حساب گیت‌هاب قبلاً به کاربر دیگری متصل شده است.' },
  'telegram-expired': { ok: false, text: 'مهلت تأیید تلگرام گذشت. دوباره امتحان کنید.' },
  'github-cancelled': { ok: false, text: 'اتصال گیت‌هاب نیمه‌کاره ماند.' },
  'github-unverified': { ok: false, text: 'ایمیل تأییدشده‌ای در این حساب گیت‌هاب پیدا نشد.' },
}

function ConnectedAccounts() {
  const { github, telegramBot } = useSession()
  const [list, setList] = useState<{ provider: 'telegram' | 'github'; username: string | null; displayName: string | null; createdAt: number }[] | null>(null)
  const [busy, setBusy] = useState<string>('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(() => void listSocialAccounts().then((r) => setList(r.ok ? r.accounts : [])), [])
  useEffect(() => {
    load()
    if (typeof window !== 'undefined') {
      const s = new URLSearchParams(window.location.search).get('social')
      if (s) setMsg(SOCIAL_NOTICES[s] ?? { ok: false, text: 'اتصال حساب ناکام ماند. دوباره امتحان کنید.' })
    }
  }, [load])

  const linkedTg = list?.find((x) => x.provider === 'telegram') ?? null
  const linkedGh = list?.find((x) => x.provider === 'github') ?? null
  if (!github && !telegramBot && !linkedTg && !linkedGh) return null

  async function unlink(provider: 'telegram' | 'github') {
    setBusy(provider); setMsg(null)
    const r = await mutate(unlinkSocialAccount, { provider })
    setBusy('')
    if (!r.ok) { setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    setMsg({ ok: true, text: provider === 'telegram' ? 'اتصال تلگرام قطع شد.' : 'اتصال گیت‌هاب قطع شد.' })
    load()
  }

  return (
    <section className="ih-p-card ih-p-span">
      <div className="ih-p-card-head"><h2>حساب‌های متصل</h2></div>
      <ul className="ih-p-social-list">
        {(telegramBot || linkedTg) && (
          <li className="ih-p-social-row">
            <div className="ih-p-social-info">
              <b>تلگرام</b>
              <span className="ih-c-small ih-c-muted">
                {linkedTg ? (linkedTg.username ? `@${linkedTg.username}` : linkedTg.displayName ?? 'متصل') : 'متصل نیست'}
              </span>
            </div>
            <div className="ih-p-social-act">
              {linkedTg ? (
                <button type="button" className="ih-c-link ih-p-danger" disabled={busy === 'telegram'} onClick={() => void unlink('telegram')}>قطع اتصال</button>
              ) : telegramBot ? (
                <TelegramLoginWidget botUsername={telegramBot} authUrl="/account/telegram/callback?mode=link" label="اتصال تلگرام" />
              ) : null}
            </div>
          </li>
        )}
        {(github || linkedGh) && (
          <li className="ih-p-social-row">
            <div className="ih-p-social-info">
              <b>گیت‌هاب</b>
              <span className="ih-c-small ih-c-muted">
                {linkedGh ? (linkedGh.username ? `@${linkedGh.username}` : linkedGh.displayName ?? 'متصل') : 'متصل نیست'}
              </span>
            </div>
            <div className="ih-p-social-act">
              {linkedGh ? (
                <button type="button" className="ih-c-link ih-p-danger" disabled={busy === 'github'} onClick={() => void unlink('github')}>قطع اتصال</button>
              ) : github ? (
                <a className="ih-c-btn ih-a-github" href="/account/github?mode=link" rel="nofollow">اتصال گیت‌هاب</a>
              ) : null}
            </div>
          </li>
        )}
      </ul>
      {msg && <p className={msg.ok ? 'ih-c-ok' : 'ih-c-error'} role="status">{msg.text}</p>}
    </section>
  )
}

function Sessions() {
  const [list, setList] = useState<SessionInfo[] | null>(null)
  const load = useCallback(() => void listSessions().then((r) => setList(r.ok ? r.sessions : [])), [])
  useEffect(load, [load])
  async function revoke(id: string) { const r = await mutate(revokeSession, { id }); if (r.ok) load() }
  return (
    <section className="ih-p-card ih-p-span">
      <div className="ih-p-card-head"><h2>دستگاه‌های واردشده</h2>{list && list.length > 1 && <button type="button" className="ih-c-link" onClick={() => void revoke('others')}>خروج از همهٔ دستگاه‌های دیگر</button>}</div>
      {list === null ? <div className="ih-p-skeleton" /> : (
        <ul className="ih-p-sessions">
          {list.map((x) => (
            <li key={x.id}>
              <span className="ih-p-device" aria-hidden="true">{/iOS|Android/.test(x.device) ? '📱' : '💻'}</span>
              <span className="ih-p-session-main"><b>{x.device}</b>{x.current && <span className="ih-c-badge">همین دستگاه</span>}
                <span className="ih-c-small ih-c-muted">ورود {timeAgo(x.createdAt, 'fa')} · آخرین بار {timeAgo(x.lastSeenAt, 'fa')}</span></span>
              {!x.current && <button type="button" className="ih-c-btn" onClick={() => void revoke(x.id)}>خروج</button>}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function DangerZone({ hasPassword }: { hasPassword: boolean }) {
  const [open, setOpen] = useState(false)
  const [pw, setPw] = useState('')
  const [word, setWord] = useState('')
  const f = useForm()
  const navigate = useNavigate()
  async function del(e: React.FormEvent) {
    e.preventDefault(); f.setBusy(true); f.setMsg(null)
    const r = await mutate(deleteAccount, { password: pw || undefined, confirm: word.trim() })
    f.setBusy(false)
    if (!r.ok) { f.setMsg({ ok: false, text: errorText(t, 'fa', r) }); return }
    await signOut().catch(() => undefined)
    setSession({ me: null })
    void navigate({ to: '/' })
  }
  return (
    <section className="ih-p-card ih-p-span ih-p-danger-zone">
      <div className="ih-p-card-head"><h2>خروج و حذف حساب</h2></div>
      <div className="ih-c-row">
        <button type="button" className="ih-c-btn" onClick={async () => { if (await signOut()) void navigate({ to: '/' }) }}>خروج از حساب</button>
        {!open && <button type="button" className="ih-c-btn ih-admin-danger" onClick={() => setOpen(true)}>حذف همیشگی حساب…</button>}
      </div>
      {open && (
        <form className="ih-p-form" onSubmit={del}>
          <p className="ih-c-small">با حذف حساب، نظرهای شما (و پاسخ‌هایی که به آن‌ها داده شده)، پیشرفت خواندن، محبوب‌ها و دنبال‌شده‌ها برای همیشه پاک می‌شوند. این کار برگشت ندارد.</p>
          {hasPassword && <><label className="ih-c-label" htmlFor="ih-del-pw">رمز فعلی</label><input id="ih-del-pw" className="ih-c-input" type="password" dir="ltr" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} /></>}
          <label className="ih-c-label" htmlFor="ih-del-word">برای تأیید، بنویسید: <b>حذف</b></label>
          <input id="ih-del-word" className="ih-c-input" value={word} onChange={(e) => setWord(e.target.value)} autoComplete="off" />
          {f.msg && <p className="ih-c-error" role="alert">{f.msg.text}</p>}
          <div className="ih-c-row ih-c-row-end"><button type="button" className="ih-c-btn" onClick={() => setOpen(false)}>انصراف</button><button type="submit" className="ih-c-btn ih-admin-danger" disabled={f.busy || word.trim() !== 'حذف'}>حذف همیشگی</button></div>
        </form>
      )}
    </section>
  )
}
