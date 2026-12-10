/* «نخستین مُهر تو»: a gold seal that stamps down (scale and turn) with a few sparks. */
export function Seal({ title }: { title: string }) {
  return (
    <div className="hm-seal-wrap">
      <svg className="hm-seal" viewBox="0 0 120 120" role="img" aria-label={`مُهر طلایی: ${title}`}>
        <circle cx="60" cy="60" r="52" className="hm-seal-disc" />
        <circle cx="60" cy="60" r="44" className="hm-seal-ring" />
        <path className="hm-seal-star" d="M60 26 l9 21 23-3-16 17 16 17-23-3-9 21-9-21-23 3 16-17-16-17 23 3z" />
        <circle cx="60" cy="60" r="9" className="hm-seal-dot" />
      </svg>
      <span className="hm-sparks" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ ['--k' as string]: i }} />)}</span>
    </div>
  )
}
