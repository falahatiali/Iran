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

/** how the viewer stands to a reader: not following, following, or waiting for a private profile's owner to answer */
export type FollowState = 'none' | 'following' | 'requested'

/** one reader in a list of people */
export interface PersonCard {
  username: string
  displayName: string
  avatar: AvatarKey
  bio: string | null
  followers: number
  state: FollowState
  isMe: boolean
  /** the profile is private: following it is a request its owner answers */
  locked: boolean
}
/** `next` goes back as `before` for the page after */
export interface PeoplePage { people: PersonCard[]; next: string | null }

export interface ProfileStanding { points: number; level: number; title: string; progress: number; nextTitle: string | null; toNext: number }

export interface PublicProfile {
  username: string
  displayName: string
  avatar: AvatarKey
  bio: string | null
  joinedAt: number
  /** the account's number in the order of joining; null where the viewer may not see inside */
  memberNo: number | null
  isMe: boolean
  /** true when the viewer may not see inside: a private profile they do not follow */
  isPrivate: boolean
  /** the owner keeps the profile private (the viewer may still be inside, as a follower or the owner) */
  locked: boolean
  following: boolean
  followState: FollowState
  /** this reader follows the viewer */
  followsYou: boolean
  stats: { read: number; completed: number; comments: number; followers: number; following: number; favorites: number; posts: number; likes: number }
  standing: ProfileStanding | null
  favorites: FavoriteFigure[]
  recentReading: ReadingItem[]
  comments: ProfileComment[]
  badges: Badge[]
  /** the pages this reader keeps coming back to (only when they show their reading) */
  devoted: { path: string; title: string; days: number; views: number }[]
  /** which shelves the owner opened to visitors */
  shows: { reading: boolean; favorites: boolean; likes: boolean }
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
  /** null: no email yet (a Telegram sign-in); sign-in and the site never need one */
  email: string | null
  displayName: string | null
  username: string
  bio: string | null
  avatar: AvatarKey
  profilePublic: boolean
  showReading: boolean
  /** the favourite figures are shown on the profile */
  showFavorites: boolean
  /** the posts this reader liked are shown on the profile */
  showLikes: boolean
  /** the pages this reader opens are not kept */
  journeyOff: boolean
  hasPassword: boolean
  createdAt: number
}
