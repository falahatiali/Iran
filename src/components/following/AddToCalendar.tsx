/* «افزودن به تقویم»: subscribe to the anniversary feed (webcal:// for Apple and Outlook, or Google Calendar), or
 * download a copy. With keys: the followed entries; without: the site's whole anniversary calendar. */
import { calendarLinks } from '../../lib/following/calendarLinks'
import type { FollowKey } from '../../lib/following/keys'
import { SITE_URL } from '../../lib/seo'

export function AddToCalendar({ keys, title, lead, testId }: { keys: readonly FollowKey[]; title: string; lead: string; testId: string }) {
  const links = calendarLinks(SITE_URL, keys)
  return (
    <section className="fw-card fw-cal" aria-label={title} data-testid={testId}>
      <h3 className="fw-h3">{title}</h3>
      <p className="fw-text">{lead}</p>
      <div className="fw-actions">
        <a className="fw-btn is-primary" href={links.webcal}>تقویم گوشی یا رایانه</a>
        <a className="fw-btn" href={links.google} target="_blank" rel="noopener noreferrer">تقویم گوگل</a>
        <a className="fw-btn" href={links.download} download="iiraan-anniversaries.ics">دریافت پرونده (ics)</a>
      </div>
    </section>
  )
}
