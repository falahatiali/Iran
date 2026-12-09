/* The people of «تولدهای ما»: a name and a Solar Hijri day and month each, two to five of them. */
import { useState } from 'react'
import { MONTHS } from '../../data/festivals/calendar'
import { daysIn } from '../../lib/birthday/date'
import { COMPARE_MAX, COMPARE_MIN, NAME_MAX, cleanName, type ComparePerson } from '../../lib/retention/compare'
import { fa } from '../../lib/format'

type Row = { name: string; m: number | null; d: number | null }

export function CompareEditor({ initial, onCompare }: { initial: ComparePerson[]; onCompare: (people: ComparePerson[]) => void }) {
  const [rows, setRows] = useState<Row[]>(() => {
    const r: Row[] = initial.map((p) => ({ ...p }))
    while (r.length < COMPARE_MIN) r.push({ name: '', m: null, d: null })
    return r
  })
  const [error, setError] = useState('')
  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const ok = rows.every((r) => r.m && r.d && r.d <= daysIn('jalali', r.m))
    if (!ok) return setError('برای هر نفر ماه و روز را برگزین.')
    setError('')
    onCompare(rows.map((r, i) => ({ name: cleanName(r.name) || `نفر ${i + 1}`, m: r.m!, d: r.d! })))
  }

  return (
    <form className="rt-compare-form" onSubmit={submit} noValidate>
      {rows.map((r, i) => (
        <fieldset key={i} className="rt-compare-row">
          <legend className="sr-only">نفر {fa(i + 1)}</legend>
          <input className="rt-input" aria-label={`نام نفر ${fa(i + 1)}`} placeholder={i === 0 ? 'من' : 'نام'} maxLength={NAME_MAX} value={r.name} onChange={(e) => set(i, { name: e.target.value })} />
          <select className="rt-input" aria-label={`ماه نفر ${fa(i + 1)}`} value={r.m ?? ''} onChange={(e) => set(i, { m: Number(e.target.value) || null, d: r.d && e.target.value && r.d > daysIn('jalali', Number(e.target.value)) ? null : r.d })}>
            <option value="">ماه</option>
            {MONTHS.map((name, k) => <option key={name} value={k + 1}>{name}</option>)}
          </select>
          <select className="rt-input" aria-label={`روز نفر ${fa(i + 1)}`} value={r.d ?? ''} onChange={(e) => set(i, { d: Number(e.target.value) || null })}>
            <option value="">روز</option>
            {Array.from({ length: r.m ? daysIn('jalali', r.m) : 31 }, (_, k) => <option key={k} value={k + 1}>{fa(k + 1)}</option>)}
          </select>
          {rows.length > COMPARE_MIN && <button type="button" className="rt-remove" aria-label={`حذف نفر ${fa(i + 1)}`} onClick={() => setRows((rs) => rs.filter((_, j) => j !== i))}>×</button>}
        </fieldset>
      ))}
      {error && <p className="bd-error" role="alert">{error}</p>}
      <div className="rt-actions">
        {rows.length < COMPARE_MAX && <button type="button" className="bd-btn" onClick={() => setRows((rs) => [...rs, { name: '', m: null, d: null }])}>+ یک نفر دیگر</button>}
        <button type="submit" className="bd-btn is-primary">کنار هم بگذار</button>
      </div>
      <p className="rt-note">فقط نام و روز و ماه در پیوند می‌آید، نه سال؛ و هیچ‌کدام جایی ذخیره نمی‌شود.</p>
    </form>
  )
}
