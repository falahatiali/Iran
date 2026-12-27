/* The end of «هفت روز با ایران»: once all seven days are marked, a member gets a certificate with their name, the
 * day they finished and their member number, to print or send. A guest sees the wall with a sample behind it
 * (door `course-certificate`). */
import { useEffect, useState } from 'react'
import { logStep } from '../../lib/featureSteps'
import { finishCourse } from '../../server/membershipApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { MemberGate, useMounted } from '../join/MemberGate'
import './certificate.css'

const n = (x: number) => x.toLocaleString('fa-IR', { useGrouping: false })
const day = (at: number) => new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Tehran' }).format(at)

function Sheet({ name, at, memberNo }: { name: string; at: number | null; memberNo: number | null }) {
  return (
    <div className="cf" data-testid="certificate">
      <p className="cf-kicker">تاریخ ایران</p>
      <p className="cf-title">گواهی پایان دوره</p>
      <p className="cf-text">گواهی می‌شود که</p>
      <p className="cf-name" data-testid="certificate-name">{name}</p>
      <p className="cf-text">دورهٔ «هفت روز با ایران» را، از ایلام تا امروز، روز به روز خواند و به پایان رساند.</p>
      <p className="cf-meta">{at != null && <span data-testid="certificate-date">{day(at)}</span>}{memberNo != null && <span>عضو شمارهٔ {n(memberNo)}</span>}</p>
      <p className="cf-site">iiraan.com/course</p>
    </div>
  )
}

function Mine({ days }: { days: number[] }) {
  const { me } = useSession()
  const [c, setC] = useState<{ at: number; memberNo: number; name: string | null } | null>(null)
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)
  const key = days.join(',')
  useEffect(() => {
    if (!me) return
    let live = true
    void mutate(finishCourse, { days: key.split(',').map(Number) }).then((r) => { if (!live) return; if (r.ok) { setC(r); logStep('course', 'certificate') } else setFailed(true) })
    return () => { live = false }
  }, [me, key])
  if (!me) return <Sheet name="نام تو" at={null} memberNo={null} />
  if (failed) return <p className="cf-note">گواهی آماده نشد. صفحه را دوباره باز کن.</p>
  if (!c) return <div className="cf" aria-busy="true" />
  async function share() {
    logStep('course', 'share')
    const text = 'دورهٔ «هفت روز با ایران» را تمام کردم. تو هم از همین‌جا شروع کن:'
    const url = `${location.origin}/course`
    try {
      if (navigator.share) { await navigator.share({ title: 'گواهی هفت روز با ایران', text, url }); return }
      await navigator.clipboard.writeText(`${text}\n${url}`)
      setCopied(true); window.setTimeout(() => setCopied(false), 2500)
    } catch { /* the reader closed the share sheet */ }
  }
  return (
    <>
      <Sheet name={c.name || 'خوانندهٔ تاریخ ایران'} at={c.at} memberNo={c.memberNo} />
      {!c.name && <p className="cf-note">برای اینکه نامت روی گواهی بیاید، در <a href="/me" style={{ textDecoration: 'underline' }}>«من»</a> نام نمایشی بگذار.</p>}
      <div className="cf-actions">
        <button type="button" className="cf-btn cf-btn-main" onClick={() => { logStep('course', 'print'); window.print() }} data-testid="certificate-print">چاپ یا ذخیرهٔ PDF</button>
        <button type="button" className="cf-btn" onClick={share}>{copied ? 'کپی شد' : 'به دوستان بگو'}</button>
      </div>
    </>
  )
}

export function Certificate({ days, total }: { days: number[]; total: number }) {
  const mounted = useMounted()
  if (!mounted || days.length < total) return null
  return (
    <section className="cf-wrap" aria-label="گواهی پایان دوره" data-testid="certificate-section">
      <h2 className="cf-h2">هر هفت روز را خواندی. این گواهی توست.</h2>
      <MemberGate id="course-certificate" preview={<Sheet name="نام تو" at={null} memberNo={null} />}>
        <Mine days={days} />
      </MemberGate>
    </section>
  )
}
