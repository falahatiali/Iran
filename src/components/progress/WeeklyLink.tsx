import { useEffect, useState } from 'react'
import { fridayOnOrAfter, toYmd, ymdKey } from '../../lib/season/season'

/** «هر جمعه یک قسمت»: the journey as a calendar feed that starts on the reader's next Friday. The start is fixed in
 * the link when the page opens, so the schedule does not slide when the calendar app refreshes the feed. */
export function WeeklyLink({ slug, unit }: { slug: string; unit: string }) {
  const [from, setFrom] = useState('')
  useEffect(() => { setFrom(ymdKey(fridayOnOrAfter(toYmd(Date.now())))) }, [])
  const href = `/calendar/season.ics?s=${encodeURIComponent(slug)}${from ? `&from=${from}` : ''}`
  return (
    <p className="mt-3">
      <a href={href} className="text-gold hover:underline inline-flex items-center min-h-11">هر جمعه یک {unit} در تقویم گوشی ←</a>
    </p>
  )
}
