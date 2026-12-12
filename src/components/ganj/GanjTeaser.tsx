/* The home page's door to «گنج‌نامه»: a wide treasure-map banner under the calendar. The whole banner is one link. Only
 * words and a few dozen paths go into the page's HTML; everything that moves is CSS (ganjTeaser.css), so the home page
 * stays light. */
import './ganjTeaser.css'

const INK = '#1d1638'
const STARS = [[40, 30], [120, 62], [210, 24], [300, 70], [372, 34], [468, 58], [540, 22], [612, 50]]

export function GanjTeaser() {
  return (
    <a className="gjt" href="/ganjnameh" aria-labelledby="gjt-title" data-testid="ganj-teaser">
      <svg className="gjt-art" viewBox="0 0 640 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {STARS.map(([x, y], i) => <circle key={i} className="gjt-star" cx={x} cy={y} r={i % 3 ? 2 : 3} fill="#fff4cf" style={{ animationDelay: `${i * 0.4}s` }} />)}
        <circle cx="560" cy="60" r="26" fill="#fff4cf" /><circle cx="549" cy="52" r="26" fill="#14235c" />
        <path d="M0 300l96-150 50 52 84-150 92 138 58-62 100 172z" fill="#3b3a80" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M230 52l-38 68 28-12 18 18 16-22 30 12z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
        <path d="M300 300l110-96 70 50 60-44 100 90z" fill="#2c2b66" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path className="gjt-way" d="M600 290c-70-10-150-16-170-50s-90-20-110-58 40-50 10-84-60-10-84-40" fill="none" stroke="#f2d68b" strokeWidth="5" strokeLinecap="round" strokeDasharray="3 13" />
        <g className="gjt-x"><circle cx="246" cy="58" r="30" fill="#ffd97a" opacity=".3" /><path d="M234 46l24 24M258 46l-24 24" stroke="#c0392b" strokeWidth="8" strokeLinecap="round" /></g>
        <g transform="translate(588 250)">
          <path d="M-22 40v-46l22-18 22 18v46z" fill="#c9a26b" stroke={INK} strokeWidth="4" strokeLinejoin="round" /><path d="M-6 40v-18a6 6 0 0 1 12 0v18z" fill="#5a3b22" stroke={INK} strokeWidth="3" />
        </g>
        <g className="gjt-walker">
          <circle cx="0" cy="-10" r="22" fill="#ffd97a" opacity=".35" className="gjt-glow" />
          <circle cx="0" cy="-30" r="8" fill="#f1c9a5" stroke={INK} strokeWidth="3" /><path d="M-8-22h16l3 26h-22z" fill="#c0392b" stroke={INK} strokeWidth="3" strokeLinejoin="round" /><path d="M-5 4v12M5 4v12" stroke={INK} strokeWidth="4" strokeLinecap="round" /><rect x="9" y="-14" width="8" height="11" rx="2" fill="#ffd97a" stroke={INK} strokeWidth="2.5" />
        </g>
      </svg>
      <div className="gjt-body">
        <p className="gjt-kicker"><span className="gjt-new">تازه</span> بازی معما · هفت خان، چهل‌ونه معما</p>
        <h2 className="gjt-title" id="gjt-title">گنج‌نامه</h2>
        <p className="gjt-text">نقشهٔ گنج از درِ خانهٔ تو آغاز می‌شود و به دل الوند می‌رسد. معمای هر مسافر فقط برای خودش ساخته می‌شود. کمتر کسی به گنج می‌رسد. تو می‌رسی؟</p>
        <span className="gjt-btn">کوله را بردار و راه بیفت</span>
      </div>
    </a>
  )
}
