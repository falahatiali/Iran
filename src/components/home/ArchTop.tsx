/* The top of a حجره (a room of the caravanserai): a pointed arch rising from the middle of its
 * lintel, with a small lamp hanging from its crown. Decorative. */
export function ArchTop() {
  return (
    <span className="cv-arch" aria-hidden="true">
      <svg viewBox="0 0 144 48" focusable="false">
        <path className="cv-arch-fill" d="M0 48 H16 Q20 22 72 1 Q124 22 128 48 H144 Z" />
        <path className="cv-arch-line" d="M0 47.5 H16 Q20 22 72 1 Q124 22 128 47.5 H144" />
      </svg>
      <i className="cv-lamp" />
    </span>
  )
}
