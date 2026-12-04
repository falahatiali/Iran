import { useEffect, useState } from 'react'
import type { NameRow } from '../../../data/dey1404'
import { useTehranDay } from '../../daily/useTehranDay'
import { anniversaryOn, faN, ordinal } from '../../../lib/memorial/anniversary'

/** A quiet note on and before the anniversary of 18 and 19 Dey; computed in the reader's browser (pages are prerendered). */
export function AnniversaryNote({ province }: { province?: string }) {
  const day = useTehranDay()
  const a = day ? anniversaryOn(day.today) : null
  const [count, setCount] = useState<number | null>(null)
  const label = a && a.kind !== 'soon' ? a.label : null
  useEffect(() => {
    if (!label) return
    let live = true
    import('../../../data/dey1404/names.json').then((m) => {
      if (!live) return
      setCount((m.default as NameRow[]).filter((r) => r[4] === label && (!province || r[3] === province)).length)
    })
    return () => { live = false }
  }, [label, province])
  if (!a) return null
  const where = province ? ` در استان ${province}` : ''
  return (
    <aside className="dey-anniv" role="note" data-anniversary={a.kind}>
      <span className="dey-flame dey-flame-lg" aria-hidden="true" />
      {a.kind === 'soon' && <p>{faN(a.daysLeft)} روز تا {ordinal(a.n)} سالگرد خیزش ۱۸ و ۱۹ دی ۱۴۰۴.</p>}
      {a.kind === 'today' && <p>امروز، {a.label}، {ordinal(a.n)} سالگرد آن شب است.{count ? ` نام ${faN(count)} تن${where} که به گزارش سازمان حقوق بشر ایران در چنین روزی جان باختند در این یادنامه آمده است.` : ''}</p>}
      {a.kind === 'month' && count ? <p>امروز، {a.label}، سالگرد جان باختن {faN(count)} تن{where} از جاویدنامان این فهرست است.</p> : null}
    </aside>
  )
}
