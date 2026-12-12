/* The home page's door to «گنج‌نامه»: a wide night card with the mountain, the lantern and one button. Only words and a
 * few paths go into the page's HTML, so the home page stays light. */
import './ganjTeaser.css'

export function GanjTeaser() {
  return (
    <aside className="gjt" aria-labelledby="gjt-title" data-testid="ganj-teaser">
      <svg className="gjt-art" viewBox="0 0 320 200" aria-hidden="true">
        <circle cx="262" cy="42" r="20" fill="#fff4cf" /><circle cx="254" cy="36" r="20" fill="#152663" />
        <path d="M0 200l70-110 34 36 52-96 60 92 40-44 64 122z" fill="#3b3a80" stroke="#1d1638" strokeWidth="4" strokeLinejoin="round" />
        <path d="M156 30l-24 44 18-8 12 12 10-14 18 8z" fill="#fff" stroke="#1d1638" strokeWidth="3" strokeLinejoin="round" />
        <path d="M300 196c-60-6-120-20-104-44s-56-22-46-48 22-26 10-46" fill="none" stroke="#f2d68b" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 10" />
        <g className="gjt-lamp"><circle cx="160" cy="58" r="16" fill="#ffd97a" opacity=".35" /><circle cx="160" cy="58" r="6" fill="#ffd97a" stroke="#1d1638" strokeWidth="2.5" /></g>
      </svg>
      <div className="gjt-body">
        <p className="gjt-kicker">بازی تازه · هفت خان، چهل‌ونه معما</p>
        <h2 className="gjt-title" id="gjt-title">گنج‌نامه</h2>
        <p className="gjt-text">از درِ خانه‌ات راه بیفت و به دل الوند بزن. معمای هر مسافر فقط برای خودش ساخته می‌شود و کمتر کسی به گنج می‌رسد.</p>
        <a className="gjt-btn" href="/ganjnameh">کوله را بردار</a>
      </div>
    </aside>
  )
}
