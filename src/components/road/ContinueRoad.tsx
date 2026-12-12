import type { Door } from '../../lib/road/continueRoad'
import type { Road } from '../../server/road'
import './road.css'

function DoorCard({ label, door }: { label: string; door: Door }) {
  return (
    <a href={door.href} className="cr-door">
      <span className="cr-label">{label}</span>
      <span className="cr-title">{door.title}</span>
      {door.years && <span className="cr-years">{door.years}</span>}
      {door.line && <span className="cr-line">{door.line}</span>}
    </a>
  )
}

/** The three doors at the end of a page: what came next, who stood beside it, and the journey it belongs to.
 * Plain links, no script: the page is never a dead end. */
export function ContinueRoad({ road }: { road: Road }) {
  const { next, together, journey } = road
  if (!next && together.length === 0 && !journey) return null
  return (
    <section aria-labelledby="cr-h" className="cr">
      <h2 id="cr-h" className="cr-h">ادامهٔ راه</h2>
      <div className="cr-grid">
        {next && <DoorCard label="بعدش چه شد؟" door={next} />}
        {journey && (
          <div className="cr-door cr-journey">
            <span className="cr-label">در سفر</span>
            <a className="cr-title" href={journey.href}>{journey.title}</a>
            <span className="cr-years">قدم {journey.step.toLocaleString('fa-IR')} از {journey.of.toLocaleString('fa-IR')}</span>
            {journey.next && <a className="cr-line cr-next" href={journey.next.href}>قدم بعد: {journey.next.title} ←</a>}
          </div>
        )}
      </div>
      {together.length > 0 && (
        <div className="cr-together">
          <h3 className="cr-label">هم‌زمان، جای دیگر</h3>
          <ul className="cr-list">
            {together.map((d) => (
              <li key={d.href}>
                <a href={d.href}><b>{d.title}</b><span>{d.years}</span>{d.line && <span>{d.line}</span>}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
