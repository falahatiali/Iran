/* /birthday/twin/<MM-DD>: the notable Iranians born on a day, and a card to share it. */
import { MONTHS } from '../../data/festivals/calendar'
import { fa } from '../../lib/format'
import { birthdayPath } from '../../lib/birthday/share'
import { twinCard, twinPath, type TwinsResult } from '../../lib/retention/twin'
import { BirthdayHero } from '../birthday/BirthdayHero'
import { ShareLinks } from './ShareLinks'
import { TwinList } from './TwinList'
import '../birthday/birthday.css'
import './retention.css'

export const dayLabel = (key: string) => { const [m, d] = key.split('-').map(Number); return `${fa(d)} ${MONTHS[m - 1]}` }

export function TwinPage({ data }: { data: TwinsResult }) {
  const label = dayLabel(data.key)
  const near = data.twins.every((t) => t.match === 'near')
  const first = data.twins[0]
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <BirthdayHero title={`هم‌زادروزهای ${label}`} lead="چهره‌های سرشناس ایرانی که در همین روز به دنیا آمده‌اند. تاریخ تولد هر کس با منبعش آمده است؛ اگر کسی درست همین روز زاده نشده باشد، نزدیک‌ترین روزها را می‌بینی." />
      <section className="bd-card" aria-label="هم‌زادروزها">
        <p className="bd-kicker">{near ? 'نزدیک‌ترین هم‌زادروزها' : 'هم‌زادروز تو'}</p>
        {data.twins.length ? <TwinList twins={data.twins} /> : <p className="bd-text">در داده‌های منبع‌دار سایت کسی در این روزها زاده نشده است.</p>}
        <p className="rt-note">تاریخ‌های تولد از ویکی‌داده است، با مقالهٔ ویکی‌پدیای فارسی هر کس؛ هر دو زیر نامش آمده‌اند. ترتیب: پرآوازه‌ترها نخست.</p>
      </section>
      <section className="bd-card" aria-label="هم‌رسانی">
        <img className="rt-share-card" src={twinCard(data)} alt={`کارت هم‌زادروزهای ${label}`} width={1200} height={630} loading="lazy" decoding="async" />
        <ShareLinks what="twin" path={twinPath(data.key)} title="هم‌زادروز تو در تاریخ ایران"
          text={first && !near ? `من با ${first.name} هم‌زادروزم، ${label}. هم‌زادروز تو کیست؟` : `هم‌زادروزهای ${label} در تاریخ ایران. هم‌زادروز تو کیست؟`} />
        <div className="rt-actions"><a className="bd-btn" href={birthdayPath(data.key)}>برگ کامل {label} در تاریخ ایران</a></div>
      </section>
    </div>
  )
}
