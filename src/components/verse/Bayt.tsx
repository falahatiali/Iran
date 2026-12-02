import { useEffect, useId, useState, type ReactNode } from 'react'
import { SITE_URL } from '../../lib/seo'
import { lineLinkUrl } from '../../lib/lineLink'
import { faNum, verseShareText } from '../../lib/verseReader'
import { track } from '../../lib/engagement'
import { useVerseContext } from './VerseReader'
import { verseCardBlob } from './verseCard'

type Body = { lines: readonly [string, string]; prose?: never } | { prose: string; lines?: never }

/**
 * One bayt (or one prose passage) in a VerseReader: the two hemistichs side by side, a number medallion,
 * and, when the work has one, a meaning or commentary that opens in place with a tap.
 */
export function Bayt({
  id, n, note, open = false, noteKey, ...body
}: Body & { id: string; n: number; note?: ReactNode; open?: boolean; noteKey?: string }) {
  const { cite, path, book } = useVerseContext()
  const [local, setLocal] = useState<boolean | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const noteId = useId()
  useEffect(() => { setLocal(null) }, [open])
  const shown = Boolean(note) && (local ?? open)
  const unit = body.lines ? 'بیت' : 'بند'
  const lines: readonly string[] = body.lines ?? [body.prose ?? '']

  const toggle = () => {
    if (!note) return
    track(shown ? 'meaning_hide' : 'meaning_open', { book, section: path, bayt: n })
    setLocal(!shown)
  }
  const flash = (what: string) => { setDone(what); window.setTimeout(() => setDone((d) => (d === what ? null : d)), 1700) }
  const url = lineLinkUrl(SITE_URL, path, id)
  const copy = async (what: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(what === 'text' ? verseShareText(lines, `${cite}، ${unit} ${faNum(n)}`, url) : url)
      track('share', { method: what === 'text' ? 'copy_text' : 'copy_link', content_type: 'bayt', book })
      flash(what)
    } catch { window.location.hash = id }
  }
  const card = async () => {
    const blob = await verseCardBlob(lines, `${cite}، ${unit} ${faNum(n)}`)
    if (!blob) return
    const file = new File([blob], `iiraan-${book}-${n}.png`, { type: 'image/png' })
    track('share', { method: 'image_card', content_type: 'bayt', book })
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], text: `${cite}\n${url}` }); return } catch { /* cancelled: fall through to a download */ }
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = file.name
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    flash('card')
  }

  return (
    <li id={id} className={`vr-bayt${body.lines ? '' : ' is-prose'}${note ? ' has-note' : ''}`} data-vr-bayt="" data-note-key={noteKey} data-open={shown || undefined} tabIndex={-1}>
      <a className="vr-n" href={`#${id}`} aria-label={`${unit} ${faNum(n)}`}>{faNum(n)}</a>
      <div
        className="vr-text"
        onClick={() => { if (!window.getSelection()?.toString()) toggle() }}
      >
        {body.lines
          ? <p className="vr-mesras"><span className="vr-m">{body.lines[0]}</span><span className="vr-m">{body.lines[1]}</span></p>
          : <p className="vr-prose">{body.prose}</p>}
      </div>
      <div className="vr-acts">
        {note && (
          <button type="button" className="vr-act is-meaning" aria-expanded={shown} aria-controls={noteId} onClick={toggle}>
            {shown ? 'بستن معنی' : 'معنی'}
          </button>
        )}
        <button type="button" className="vr-act" onClick={() => void copy('text')}>{done === 'text' ? 'رونوشت شد' : `رونوشت ${unit}`}</button>
        <button type="button" className="vr-act" onClick={() => void copy('link')}>{done === 'link' ? 'پیوند رونوشت شد' : 'پیوند'}</button>
        <button type="button" className="vr-act" onClick={() => void card()}>{done === 'card' ? 'تصویر آماده شد' : 'تصویر'}</button>
      </div>
      {note && (
        <div id={noteId} className="vr-note" inert={!shown || undefined}>
          <div className="vr-note-in">{note}</div>
        </div>
      )}
    </li>
  )
}
