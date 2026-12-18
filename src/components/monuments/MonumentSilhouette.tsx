import type { Monument } from '../../data/monuments'

/** Crisp Persian architectural silhouette preview for gallery cards & instant SSR loading state. */
export function MonumentSilhouette({ monument, className = 'w-full h-44' }: { monument: Monument; className?: string }) {
  const { slug, accentHex, secondaryHex } = monument

  return (
    <svg
      viewBox="0 0 360 180"
      className={className}
      role="img"
      aria-label={`طرح معماری ${monument.name}`}
    >
      <defs>
        <linearGradient id={`grad-${slug}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0f2952" />
          <stop offset="55%" stopColor={secondaryHex} />
          <stop offset="100%" stopColor={accentHex} />
        </linearGradient>
      </defs>
      <rect width="360" height="180" fill={`url(#grad-${slug})`} />
      {/* Warm Persian sun disc */}
      <circle cx="295" cy="46" r="22" fill="#fde68a" opacity="0.28" />
      <rect y="144" width="360" height="36" fill="rgba(250, 246, 238, 0.16)" />

      {slug === 'taq-kasra' && (
        <g fill="#fef9ef">
          <rect x="48" y="84" width="76" height="60" opacity="0.88" />
          <rect x="236" y="84" width="76" height="60" opacity="0.52" stroke="#fde68a" strokeDasharray="4 3" />
          <path d="M 124 144 Q 180 24 236 144 L 214 144 Q 180 62 146 144 Z" />
        </g>
      )}

      {slug === 'persepolis' && (
        <g fill="#fef9ef">
          <rect x="44" y="122" width="272" height="22" opacity="0.92" />
          {[76, 112, 148, 184, 220, 256, 284].map((x, i) => (
            <g key={x} opacity={i % 2 === 0 ? 0.94 : 0.48}>
              <rect x={x - 4} y="56" width="8" height="66" />
              <rect x={x - 9} y="50" width="18" height="7" rx="1" />
            </g>
          ))}
          <rect x="64" y="42" width="232" height="8" opacity="0.5" />
        </g>
      )}

      {slug === 'pasargadae' && (
        <g fill="#fef9ef">
          <rect x="112" y="132" width="136" height="12" />
          <rect x="124" y="120" width="112" height="12" />
          <rect x="136" y="108" width="88" height="12" />
          <rect x="148" y="96" width="64" height="12" />
          <rect x="156" y="68" width="48" height="28" />
          <polygon points="150,68 180,44 210,68" />
          {/* Cypresses */}
          <polygon points="74,144 82,92 90,144" opacity="0.65" />
          <polygon points="270,144 278,92 286,144" opacity="0.65" />
        </g>
      )}

      {slug === 'chogha-zanbil' && (
        <g fill="#fef9ef">
          <rect x="66" y="122" width="228" height="22" opacity="0.95" />
          <rect x="92" y="100" width="176" height="22" opacity="0.88" />
          <rect x="118" y="80" width="124" height="20" opacity="0.82" />
          <rect x="140" y="62" width="80" height="18" opacity="0.58" />
          <rect x="158" y="44" width="44" height="18" opacity="0.48" />
          <rect x="166" y="30" width="28" height="14" fill="#5eead4" opacity="0.85" />
        </g>
      )}

      {slug === 'arg-e-bam' && (
        <g fill="#fef9ef">
          <rect x="52" y="114" width="256" height="30" opacity="0.9" />
          <rect x="86" y="92" width="188" height="22" opacity="0.78" />
          <rect x="128" y="64" width="104" height="28" opacity="0.88" />
          <rect x="154" y="44" width="52" height="20" opacity="0.95" />
          <path d="M 164 44 A 16 14 0 0 1 196 44 Z" />
          {[56, 118, 242, 304].map((x) => (
            <rect key={x} x={x - 6} y="98" width="12" height="46" rx="2" opacity="0.92" />
          ))}
        </g>
      )}

      {slug === 'gonbad-e-qabus' && (
        <g fill="#fef9ef">
          <path d="M 90 144 Q 180 112 270 144 Z" opacity="0.55" />
          <rect x="158" y="54" width="44" height="76" />
          <polygon points="154,54 180,16 206,54" />
          <rect x="158" y="70" width="44" height="6" fill="#fbbf24" opacity="0.8" />
          <rect x="158" y="110" width="44" height="6" fill="#fbbf24" opacity="0.8" />
        </g>
      )}

      {slug === 'naqsh-e-jahan' && (
        <g fill="#fef9ef">
          <rect x="44" y="110" width="272" height="34" opacity="0.55" />
          <rect x="138" y="78" width="84" height="66" opacity="0.88" />
          <rect x="122" y="46" width="10" height="98" />
          <rect x="228" y="46" width="10" height="98" />
          <path d="M 148 78 Q 180 18 212 78 Z" fill="#5eead4" opacity="0.95" />
        </g>
      )}

      {slug === 'azadi-tower' && (
        <g fill="#fef9ef">
          <path d="M 96 144 Q 132 96 158 58 L 160 28 L 200 28 L 202 58 Q 228 96 264 144 L 222 144 Q 208 98 180 76 Q 152 98 138 144 Z" />
          <rect x="158" y="34" width="44" height="6" fill="#38bdf8" opacity="0.85" />
        </g>
      )}
    </svg>
  )
}
