/* /games: the door to all the games. The backgammon board gets the big card (it is the newest and the only two-player
 * one); the rest are a grid. Plain links, CSS only: nothing here needs scripts. */
import './gamesTeaser.css'
import './gamesHub.css'

interface Game { to: string; name: string; tag: string; text: string; hue: string }

/** Order matters: the quick daily ones first, the long road last. */
export const HUB_GAMES: readonly Game[] = [
  { to: '/games/moshaereh', name: 'مشاعرهٔ زنده', tag: 'تازه · دو نفره و با ربات', text: 'از گنجینهٔ بیش از ۱۸ هزار بیتِ حافظ، شاهنامه و خیام: با لینک دعوت با دوستت مشاعره کن یا با ربات بنشین و کارت اشتراک بگیر.', hue: 'lapis' },
  { to: '/games/dooz', name: 'دوز دوازده‌سنگه', tag: 'تازه · دو نفره و با ربات', text: 'بازی کهنِ ۲۴ گره با خط‌های مورب و پروازِ سه سنگ: فوری با ربات بازی کن یا لینک دعوت برای دوستت بفرست.', hue: 'turq' },
  { to: '/ganjnameh', name: 'گنج‌نامه', tag: 'معما · هفت خان', text: 'از درِ خانه‌ات تا دل کوهِ الوند: چهل‌ونه ایستگاه و معماهایی که برای هر مسافر تازه ساخته می‌شود.', hue: 'gold' },
  { to: '/chistan', name: 'چیستان تاریخ', tag: 'هر روز · شش سرنخ', text: 'فرمانروایی پنهان است. با هر سرنخ یک شمع روشن می‌شود؛ چند شمع لازم داری تا او را بشناسی؟', hue: 'turq' },
  { to: '/quiz', name: 'آزمونک روز', tag: 'هر روز · یک پرسش', text: 'سالِ رویداد را حدس بزن و ببین چقدر به تاریخ نزدیکی.', hue: 'lapis' },
  { to: '/order', name: 'ردیف‌کن', tag: 'هر روز · پنج رویداد', text: 'پنج رویداد را به ترتیبِ زمان بچین؛ هر روز یک بازی تازه.', hue: 'garnet' },
  { to: '/mapgame', name: 'نقشه‌بازی', tag: 'جغرافیا', text: 'استان‌ها را روی نقشهٔ ایران پیدا کن.', hue: 'olive' },
]

export function GamesHub() {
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
            <span className="gmt-btn">بنشین و تاس بینداز</span>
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
              <span className="gmh-go">شروع کن</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="gmh-foot">بازی‌ها رایگان‌اند. برای بازی‌هایی که امتیاز و جدول دارند، یک حساب لازم است و ساختنش یک دقیقه هم نمی‌کشد.</p>
    </main>
  )
}
