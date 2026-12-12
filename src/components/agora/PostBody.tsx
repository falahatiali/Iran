/* The text of a post: plain text with #tags, @names and links made clickable. Everything is rendered as text (React escapes
 * it); an outside link opens in a new tab and tells search engines not to follow it. */
import { Link } from '@tanstack/react-router'
import { tokenize } from '../../lib/agora/rules'

export function PostBody({ body }: { body: string }) {
  return (
    <p className="ag-body" dir="auto">
      {tokenize(body).map((t, i) => {
        if (t.t === 'text') return t.v
        if (t.t === 'tag') return <Link key={i} to="/anjoman" search={{ scope: 'tag', tag: t.v }} className="ag-tag">#{t.v}</Link>
        if (t.t === 'mention') return <Link key={i} to="/anjoman" search={{ scope: 'user', by: t.v }} className="ag-mention" dir="ltr">@{t.v}</Link>
        return <a key={i} href={t.v} className="ag-link" dir="ltr" target="_blank" rel="nofollow ugc noopener noreferrer">{t.label}</a>
      })}
    </p>
  )
}
