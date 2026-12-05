import { HIDDEN } from '../../lib/chistan/game'

/** A clue's text with each hidden name drawn as a blacked-out bar, read aloud as «نام پنهان». */
export function Redacted({ text }: { text: string }) {
  const parts = text.split(HIDDEN)
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>{p}{i < parts.length - 1 && <span className="ch-redact" role="img" aria-label="نام پنهان" />}</span>
      ))}
    </>
  )
}
