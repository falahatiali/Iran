/* «رأی اعضا» on /weekly (lib/weekly.ts): what should the next piece be about? Everyone sees the options and the
 * count; a member taps one to vote and may change it while the poll is open; a guest is told an account votes. */
import { useEffect, useState } from 'react'
import { pollShare, type WeeklyPollView } from '../../lib/weekly'
import { logStep } from '../../lib/featureSteps'
import { getMyPollChoice, votePoll } from '../../server/weeklyApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { useMounted } from '../join/MemberGate'

const fa = (n: number) => n.toLocaleString('fa-IR')

export function WeeklyPoll({ poll: first }: { poll: WeeklyPollView }) {
  const { me, loaded } = useSession()
  const mounted = useMounted()
  const [poll, setPoll] = useState(first)
  const [choice, setChoice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  const member = mounted && loaded && !!me
  const guest = mounted && loaded && !me
  useEffect(() => { if (member) void getMyPollChoice().then((r) => { if (r.ok) setChoice(r.choice) }).catch(() => {}) }, [member])
  async function vote(option: string) {
    if (!member || busy || !poll.open || option === choice) return
    setBusy(true); setNote('')
    const r = await mutate(votePoll, { poll: poll.id, option })
    setBusy(false)
    if (!r.ok) { setNote(r.error === 'forbidden' ? 'این رأی‌گیری بسته شده است.' : 'رأی ثبت نشد. دوباره تلاش کن.'); return }
    setPoll(r.poll); setChoice(r.choice); setNote('رأی تو ثبت شد. تا پایان رأی‌گیری می‌توانی عوضش کنی.')
    logStep('weekly', 'vote', { option })
  }
  const next = encodeURIComponent('/weekly')
  return (
    <section className="wk-poll" aria-label="رأی اعضا" data-testid="weekly-poll">
      <p className="wk-kicker">رأی اعضا</p>
      <h2 className="wk-h2 wk-poll-q">{poll.question}</h2>
      <ul className="wk-poll-list">
        {poll.options.map((o) => {
          const share = pollShare(o.votes, poll.total)
          return (
            <li key={o.id}>
              <button type="button" className="wk-poll-opt" data-mine={choice === o.id ? '' : undefined} aria-pressed={choice === o.id} disabled={!member || busy || !poll.open} onClick={() => vote(o.id)} data-testid={`poll-${o.id}`}>
                <i aria-hidden="true" style={{ inlineSize: `${share}%` }} />
                <span className="wk-poll-text"><b>{o.label}</b><small>{o.hint}</small></span>
                <span className="wk-poll-n" data-testid={`poll-count-${o.id}`}>{fa(o.votes)} رأی</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="wk-note" role="status" data-testid="poll-note">
        {note || (!poll.open ? 'این رأی‌گیری بسته شده است.' : guest ? <>رأی دادن با حساب است. <a className="wk-back" href={`/account/register?next=${next}`} rel="nofollow" data-testid="poll-register">حساب رایگان بساز</a> یا <a className="wk-back" href={`/account/login?next=${next}`} rel="nofollow">وارد شو</a>.</> : member ? (choice ? 'رأی تو با خط طلایی نشان داده شده است.' : 'روی یکی بزن تا رأی بدهی.') : '')}
      </p>
    </section>
  )
}
