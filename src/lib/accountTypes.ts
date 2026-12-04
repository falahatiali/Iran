/** Shapes shared by the accounts server and the browser: the panel, public profiles, reading, favorites, feed. */

/** Avatar = the reader's initial on one of these palettes. No uploads: nothing to scan, store, or moderate. */
export const AVATAR_PALETTES = {
  gold: ['#f2d68b', '#9c6f1f'],
  turquoise: ['#5fe0d2', '#127a73'],
  lapis: ['#8fb3ff', '#24408f'],
  crimson: ['#ff9a8f', '#8f1f2a'],
  emerald: ['#9ee6a8', '#1f6e3a'],
  plum: ['#e3a6ff', '#5e2a85'],
  saffron: ['#ffc46b', '#b5530f'],
  ink: ['#c9d1e3', '#2b3550'],
} as const
export type AvatarKey = keyof typeof AVATAR_PALETTES
export const isAvatarKey = (v: unknown): v is AvatarKey => typeof v === 'string' && Object.hasOwn(AVATAR_PALETTES, v)

/** a stable palette for readers who never picked one */
export function avatarFor(key: string | null | undefined, seed: string): AvatarKey {
  if (isAvatarKey(key)) return key
  const keys = Object.keys(AVATAR_PALETTES) as AvatarKey[]
  let h = 0
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return keys[h % keys.length]
}

export const USERNAME_RE = /^[a-z0-9](?:[a-z0-9_]{1,22})[a-z0-9]$/

export interface ReadingItem {
  key: string
  path: string
  title: string
  kind: string
  percent: number
  updatedAt: number
  completedAt: number | null
}

export interface FavoriteFigure { slug: string; name: string; dynasty: string; years: string; path: string }

export interface Suggestion { path: string; title: string; kind: string; reason: string }

export interface Badge { id: string; title: string; hint: string; icon: string }

export interface ProfileComment { id: number; path: string; body: string; createdAt: number; quote: string | null }

export interface PublicProfile {
  username: string
  displayName: string
  avatar: AvatarKey
  bio: string | null
  joinedAt: number
  isMe: boolean
  isPrivate: boolean
  following: boolean
  stats: { read: number; completed: number; comments: number; followers: number; following: number; favorites: number }
  favorites: FavoriteFigure[]
  recentReading: ReadingItem[]
  comments: ProfileComment[]
  badges: Badge[]
}

export interface MyComment {
  id: number; path: string; anchor: string; quote: string | null; parentId: number | null; body: string
  status: 'pending' | 'approved' | 'rejected'; createdAt: number; editedAt: number | null; likes: number
}

export interface SessionInfo { id: string; current: boolean; createdAt: number; lastSeenAt: number; device: string; method: string; persistent: boolean }

export interface FeedItem {
  kind: 'comment' | 'favorite'
  at: number
  user: { username: string; displayName: string; avatar: AvatarKey }
  path: string
  text: string
}

export interface AccountSettings {
  email: string
  displayName: string | null
  username: string
  bio: string | null
  avatar: AvatarKey
  profilePublic: boolean
  showReading: boolean
  hasPassword: boolean
  createdAt: number
}
