import { COINS } from '../../data/coins'
import { fa } from '../../lib/format'
import './coins.css'

export function CoinsPage({ embedded = false }: { embedded?: boolean } = {}) {
  const Title = embedded ? 'h2' : 'h1'
  return (
    <div className="cn mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="cn-kicker">سکه‌خانه</p>
        <Title className="cn-h1">پول ایران، از دریک تا ریال</Title>
        <p className="cn-lede">{fa(COINS.length)} سکه و واحد پول، به ترتیب زمان: از زر هخامنشی تا ریال پهلوی. هر کدام را فلز، دوره و نقشش می‌شناسیم. تصویر را وقتی بگذاریم که پروانهٔ آزاد هر عکس را دیده باشیم؛ تا آن روز نقش‌ها با واژه شرح داده شده‌اند.</p>
      </header>
      <ol className="cn-list">
        {COINS.map((c) => (
          <li key={c.slug} id={c.slug}>
            {embedded ? <h3>{c.name}</h3> : <h2>{c.name}</h2>}
            <p className="cn-meta">{c.metal} · {c.period}</p>
            <p className="cn-shows"><b>نقش:</b> {c.shows}</p>
            {c.text.map((t) => <p key={t}>{t}</p>)}
            {c.see.length > 0 && <ul className="cn-see">{c.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul>}
          </li>
        ))}
      </ol>
      <aside className="cn-ours" aria-label="نگاه ما">
        <h2>نگاه ما</h2>
        <p>پولِ استوار پشتوانهٔ مالکیت است: کسی که دسترنجش را به سکه تبدیل می‌کند باید مطمئن باشد فردا هم همان ارزش را دارد. در همین فهرست هر جا فرمانروایی پول را یک‌دست و استوار کرد، مثل دریک هخامنشی و اصلاح غازان‌خان، داد و ستد آسان‌تر شد. برای مالکیت در تاریخ ایران، صفحهٔ <a href="/property">حقوق مالکیت</a> را بخوان.</p>
      </aside>
      <p className="cn-foot">منبع‌ها: ایرانیکا (مدخل‌های «Coins and coinage»)، و فهرست‌های سکه‌های هخامنشی، اشکانی و ساسانی در پژوهش‌های سکه‌شناسی. وزن و عیار را فقط جایی می‌آوریم که با منبع بسنجیم.</p>
    </div>
  )
}
