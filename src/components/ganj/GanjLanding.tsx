/* The landing page of «گنج‌نامه»: the night mountain, the tale behind the name, how the road works, and one button. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { GEAR, KHANS, type GanjPublic } from '../../lib/ganj/types'
import { fa } from '../../lib/format'
import { getGanjPublic } from '../../server/ganjApi'
import { HeroArt, Tool } from './art'
import './ganj.css'

const RULES = [
  { title: 'هر منزل یک معما', text: 'رمز، منطق، عدد، نقش کاشی و ترازو. دانستن تاریخ لازم نیست. فکر لازم است، و کاغذ و مداد.' },
  { title: 'معمای تو فقط مال توست', text: 'معمای هیچ دو مسافری یکی نیست. جواب دوستت به کار تو نمی‌آید و جواب تو به کار او.' },
  { title: 'حدس غلط زمان می‌برد', text: 'پس از هر پاسخ غلط باید صبر کنی: یک دقیقه، پنج دقیقه، نیم ساعت، و بعد شش ساعت.' },
]

export function GanjLanding() {
  const [n, setN] = useState<GanjPublic | null>(null)
  useEffect(() => { void getGanjPublic().then((r) => { if (r.ok) setN(r.numbers) }).catch(() => {}) }, [])
  return (
    <div className="gj gj-landing" dir="rtl">
      <section className="gj-hero">
        <HeroArt />
        <div className="gj-hero-text">
          <p className="gj-kicker">بازی معما · هر هفت خان باز است</p>
          <h1 className="gj-title">گنج‌نامه</h1>
          <p className="gj-lede">از درِ خانه‌ات راه بیفت و به دل کوه بزن. هفت خان، چهل‌ونه معما، و گنجی که کمتر کسی به آن می‌رسد.</p>
          <Link to="/ganjnameh/rah" className="gj-btn is-big">کوله را بردار</Link>
          <p className="gj-fine">رایگان است و فقط یک حساب کاربری می‌خواهد.</p>
          {n && n.travellers > 0 && (
            <ul className="gj-numbers">
              <li><b>{fa(n.travellers)}</b> مسافر در راه</li>
              <li><b>{fa(n.sealed)}</b> نفر از خان یکم گذشته‌اند</li>
              <li><b>{fa(n.found)}</b> نفر به گنج رسیده‌اند</li>
            </ul>
          )}
        </div>
      </section>

      <section className="gj-band">
        <h2>چرا «گنج‌نامه»؟</h2>
        <p>بر دامنهٔ الوند، نزدیک همدان، دو سنگ‌نوشته از داریوش و خشایارشا مانده است. مردم قرن‌ها خط میخی را نمی‌توانستند بخوانند و گمان می‌کردند این نوشته‌ها نشانیِ گنجی پنهان است. نامش را گذاشتند «گنج‌نامه».</p>
        <p>در این بازی آن گمان راست است. راهش از درِ خانهٔ تو آغاز می‌شود و در آن با رستم و اردشیر بابکان، آرش و گردآفرید هم‌سفر می‌شوی.</p>
      </section>

      <section className="gj-band">
        <h2>راه چگونه است؟</h2>
        <ul className="gj-rules">
          {RULES.map((r, i) => <li key={r.title} className="gj-card"><span className="gj-num">{fa(i + 1)}</span><h3>{r.title}</h3><p>{r.text}</p></li>)}
        </ul>
      </section>

      <section className="gj-band">
        <h2>کوله</h2>
        <p>در خان یکم با هر معما یک ابزار به کوله‌ات می‌آید. در هر خان بر هر ابزار رقم تازه‌ای کنده می‌شود که در پایان همان خان به کار می‌آید و مُهر آن خان را می‌دهد. شش مُهر، درِ گنج را باز می‌کند.</p>
        <ul className="gj-gear">
          {GEAR.map((g) => <li key={g.id}><Tool id={g.id} size={56} /><span>{g.name}</span></li>)}
          <li className="is-seal"><Tool id="seal" size={56} /><span>مُهر</span></li>
        </ul>
      </section>

      <section className="gj-band">
        <h2>هفت خان</h2>
        <p>هر خان هفت منزل دارد. خان یکم آسان آغاز می‌شود تا راه دستت بیاید. هر خان از خان پیش سخت‌تر است و دو خان آخر کار هر کسی نیست.</p>
        <ol className="gj-khans">
          {KHANS.map((k) => (
            <li key={k.id} className="is-open">
              <span className="gj-num">{fa(k.id)}</span>
              <div><h3>{k.name}</h3><p>{k.line}</p></div>
              <small>{k.id === 1 ? 'آسان' : k.id <= 3 ? 'میانه' : k.id <= 5 ? 'سخت' : 'بسیار سخت'}</small>
            </li>
          ))}
        </ol>
      </section>

      <section className="gj-band gj-last">
        <h2>فانوس پدربزرگ منتظر است</h2>
        <p>زیر درِ خانه‌ات نامه‌ای افتاده که هیچ‌کس نتوانسته آن را بخواند.</p>
        <Link to="/ganjnameh/rah" className="gj-btn is-big">نامه را باز کن</Link>
      </section>
    </div>
  )
}
