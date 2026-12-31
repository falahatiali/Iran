/* /games: the door to all the games. The backgammon board gets the big card; the rest are a grid.
 * Fetches deduplicated unique player counts asynchronously so SSR/prerendering stays fast and layout-shift-free. */
import { useEffect, useState } from 'react'
import { fa } from '../../lib/format'
import type { GameSlug, PublicGameStats } from '../../lib/games/catalog'
import { OverallLeaderboard } from './GameLeaderboard'
import { getPublicGameStats } from '../../server/gameStatsApi'
import './gamesTeaser.css'
import './gamesHub.css'

interface Game { id: GameSlug; to: string; name: string; tag: string; text: string; hue: string }

/** Order matters: the newest two-player games first, then the long road and daily puzzles. */
export const HUB_GAMES: readonly Game[] = [
  { id: 'arash', to: '/games/arash', name: 'آرش کمانگیر', tag: 'تازه · یک نفره', text: 'بر بارو بایست، کمان بکش و از مردمِ پشت دیوار نگهبانی کن؛ جانی که نگه می‌داری، تیرِ مرز را دورتر می‌برد.', hue: 'garnet' },
  { id: 'moshaereh', to: '/games/moshaereh', name: 'مشاعرهٔ زنده', tag: 'تازه · دو نفره و با ربات', text: 'از گنجینهٔ بیش از ۱۸ هزار بیتِ حافظ، شاهنامه و خیام: با لینک دعوت با دوستت مشاعره کن یا با ربات بنشین و کارت اشتراک بگیر.', hue: 'lapis' },
  { id: 'dooz', to: '/games/dooz', name: 'دوز دوازده‌سنگه', tag: 'تازه · دو نفره و با ربات', text: 'بازی کهنِ ۲۴ گره با خط‌های مورب و پروازِ سه سنگ: فوری با ربات بازی کن یا لینک دعوت برای دوستت بفرست.', hue: 'turq' },
  { id: 'ganjnameh', to: '/ganjnameh', name: 'گنج‌نامه', tag: 'معما · هفت خان', text: 'از درِ خانه‌ات تا دل کوهِ الوند: چهل‌ونه ایستگاه و معماهایی که برای هر مسافر تازه ساخته می‌شود.', hue: 'gold' },
  { id: 'chistan', to: '/chistan', name: 'چیستان تاریخ', tag: 'هر روز · شش سرنخ', text: 'فرمانروایی پنهان است. با هر سرنخ یک شمع روشن می‌شود؛ چند شمع لازم داری تا او را بشناسی؟', hue: 'turq' },
  { id: 'quiz', to: '/quiz', name: 'آزمونک روز', tag: 'هر روز · یک پرسش', text: 'سالِ رویداد را حدس بزن و ببین چقدر به تاریخ نزدیکی.', hue: 'lapis' },
  { id: 'order', to: '/order', name: 'ردیف‌کن', tag: 'هر روز · پنج رویداد', text: 'پنج رویداد را به ترتیبِ زمان بچین؛ هر روز یک بازی تازه.', hue: 'garnet' },
  { id: 'mapgame', to: '/mapgame', name: 'نقشه‌بازی', tag: 'جغرافیا', text: 'استان‌ها و شهرها را روی نقشهٔ ایران پیدا کن.', hue: 'olive' },
]

function PlayersStat({ id, counts }: { id: GameSlug; counts: PublicGameStats | null }) {
  if (!counts) return <span className="gmh-stat is-loading" aria-hidden="true">&nbsp;</span>
  const count = counts[id] ?? 0
  return (
    <span className="gmh-stat" data-game-stat={id} data-count={count}>
      <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 16v-1.2a2.8 2.8 0 0 0-2.8-2.8H6.8A2.8 2.8 0 0 0 4 14.8V16" />
        <circle cx="9" cy="7" r="2.8" />
        <path d="M16 16v-1a2.4 2.4 0 0 0-1.6-2.3M13 4.3a2.4 2.4 0 0 1 0 4.6" />
      </svg>
      <span>{count > 0 ? `تا الان ${fa(count)} نفر بازی کرده‌اند` : 'نخستین بازیکن باش'}</span>
    </span>
  )
}

export function GamesHub() {
  const [counts, setCounts] = useState<PublicGameStats | null>(null)

  useEffect(() => {
    let live = true
    void getPublicGameStats()
      .then((r) => { if (live && r.ok) setCounts(r.counts) })
      .catch(() => {})
    return () => { live = false }
  }, [])

  return (
    <main className="gmh" dir="rtl">
      <header className="gmh-hero">
        <p className="gmh-kicker">بازی با تاریخ</p>
        <h1 className="gmh-title">بازی‌های باستان</h1>
        <p className="gmh-lede">بازی‌هایی که ریشه در ایران دارند، یا دربارهٔ ایران‌اند. بنشین، تاس بینداز، معما را باز کن و کم‌کم تاریخ را بشناس.</p>
      </header>

      <section className="gmt gmh-feature" aria-labelledby="gmh-nard">
        <a className="gmt-main" href="/games/nard">
          <span className="gmt-art" aria-hidden="true"><i className="gmt-d" /><i className="gmt-d" /></span>
          <div className="gmt-body">
            <p className="gmt-kicker"><span className="gmt-new">تازه</span> دو نفره · هر جای دنیا</p>
            <h2 className="gmt-title" id="gmh-nard">تخته‌نرد</h2>
            <p className="gmt-text">بازیِ بزرگمهر، آنلاین. لینک را برای دوستت بفرست، با یک ناشناس بازی کن یا با رایانه. اول داستانش را می‌خوانی و بعد تاس را می‌اندازی.</p>
            <div className="gmh-feature-foot">
              <span className="gmt-btn">بنشین و تاس بینداز</span>
              <PlayersStat id="nard" counts={counts} />
            </div>
          </div>
        </a>
      </section>

      <ul className="gmh-grid">
        {HUB_GAMES.map((g) => (
          <li key={g.to}>
            <a className={`gmh-card gmh-${g.hue}`} href={g.to}>
              <span className="gmh-tag">{g.tag}</span>
              <h2>{g.name}</h2>
              <p>{g.text}</p>
              <div className="gmh-card-foot">
                <span className="gmh-go">شروع کن</span>
                <PlayersStat id={g.id} counts={counts} />
              </div>
            </a>
          </li>
        ))}
      </ul>
      <OverallLeaderboard />
      <p className="gmh-foot">بازی‌ها رایگان‌اند. برای بازی‌هایی که امتیاز و جدول دارند، یک حساب لازم است و ساختنش یک دقیقه هم نمی‌کشد.</p>
    </main>
  )
}
