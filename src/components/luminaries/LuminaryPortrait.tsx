import { CATEGORY_MAP, type Luminary } from '../../data/luminaries'

interface LuminaryPortraitProps {
  luminary: Luminary
  size?: 'sm' | 'md' | 'lg'
  priority?: boolean
  className?: string
}

export function LuminaryPortrait({ luminary, size = 'md', priority = false, className = '' }: LuminaryPortraitProps) {
  const cat = CATEGORY_MAP[luminary.category]
  const initials = luminary.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('‌')

  if (luminary.image) {
    return (
      <div
        className={`relative overflow-hidden bg-night/80 ${className}`}
      >
        <img
          src={luminary.image}
          alt={luminary.imageCaption ?? `نگارهٔ ${luminary.name}`}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/85 via-transparent to-transparent"
        />
      </div>
    )
  }

  // Bespoke Persian Shamseh geometric emblem fallback (for figures with no free-licence portrait)
  const titleSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-5xl' : 'text-3xl'
  return (
    <div
      role="img"
      aria-label={`نشان یادبود ${luminary.name}`}
      className={`relative flex items-center justify-center overflow-hidden bg-[#0E1A2B] ${className}`}
      style={{
        backgroundImage: `radial-gradient(circle at 50% 35%, ${cat.accent}26 0%, rgba(11,21,38,0.95) 72%)`,
      }}
    >
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <circle cx="100" cy="100" r="78" fill="none" stroke={cat.accent} strokeWidth="1.2" strokeDasharray="4 4" />
        <polygon
          points="100,18 124,76 182,100 124,124 100,182 76,124 18,100 76,76"
          fill="none"
          stroke="#D4AF37"
          strokeWidth="1.3"
        />
        <polygon
          points="100,34 118,82 166,100 118,118 100,166 82,118 34,100 82,82"
          fill="none"
          stroke={cat.accent}
          strokeWidth="1"
          opacity="0.7"
        />
      </svg>
      <div className="relative z-10 flex flex-col items-center px-3 text-center">
        <span className={`font-black tracking-tight text-gold-bright ${titleSize}`}>{initials}</span>
        {size !== 'sm' && (
          <span className="mt-1.5 rounded-full border border-gold/30 bg-night/70 px-2.5 py-0.5 text-[11px] font-bold text-ivory/80">
            {luminary.birthCity}
          </span>
        )}
      </div>
    </div>
  )
}
