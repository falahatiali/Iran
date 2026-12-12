import { useEffect, useId, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { glossParagraph, prepareTerms, type GlossTerm } from '../../lib/gloss'

let loading: Promise<GlossTerm[]> | null = null
/** The glossary loads on first need, so it stays out of the bundle every page shares. */
const loadTerms = () => (loading ??= import('../../data/words/words').then((m) => prepareTerms(m.WORDS.map(({ term, meaning, slug }) => ({ term, meaning, slug })))))

function Hit({ text, term }: { text: string; term: GlossTerm }) {
  const id = useId()
  return (
    <span className="gl">
      <button type="button" className="gl-w" aria-describedby={id}>{text}</button>
      <span role="tooltip" id={id} className="gl-tip">{term.meaning} <Link to="/words/$slug" params={{ slug: term.slug }}>بیشتر</Link></span>
    </span>
  )
}

/** Paragraphs in which a glossary word shows its meaning on tap or hover. Before the glossary loads, and without script, the text is plain. */
export function Glossed({ paragraphs }: { paragraphs: readonly string[] }) {
  const [terms, setTerms] = useState<GlossTerm[] | null>(null)
  useEffect(() => { let on = true; loadTerms().then((t) => { if (on) setTerms(t) }); return () => { on = false } }, [])
  const rendered = useMemo(() => {
    if (!terms) return null
    const seen = new Set<string>()
    return paragraphs.map((p) => glossParagraph(p, terms, seen))
  }, [terms, paragraphs])
  return (
    <>
      {paragraphs.map((p, i) => (
        <p key={p}>
          {rendered ? rendered[i].map((part, j) => (typeof part === 'string' ? part : <Hit key={j} text={part.text} term={part.term} />)) : p}
        </p>
      ))}
    </>
  )
}
