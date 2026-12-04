import { AVATAR_PALETTES, avatarFor, type AvatarKey } from '../../lib/accountTypes'

/** The reader's initial on their palette, ringed in gold. Decorative: the name beside it is the label. */
export function Avatar({ name, palette, seed, size = 40, ring }: { name: string | null; palette?: AvatarKey | string | null; seed?: string; size?: number; ring?: boolean }) {
  const [a, b] = AVATAR_PALETTES[avatarFor(palette, seed ?? name ?? '')]
  const initial = (name ?? '').trim().slice(0, 1) || '؟'
  return (
    <span aria-hidden="true" className={`ih-a-avatar ${ring ? 'ih-a-avatar-ring' : ''}`}
      style={{ inlineSize: size, blockSize: size, fontSize: size * 0.44, background: `radial-gradient(circle at 30% 25%, ${a}, ${b})` }}>
      {initial}
    </span>
  )
}
