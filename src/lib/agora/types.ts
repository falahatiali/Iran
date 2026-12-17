/* What the «انجمن» server sends the browser. Nothing here carries an email address or an internal id of an account. */
import type { AvatarKey } from '../accountTypes'

export type PostState = 'visible' | 'hidden' | 'deleted'

export interface PostAuthor { name: string; username: string; avatar: AvatarKey }

export interface PostWire {
  id: number
  parentId: number | null
  rootId: number
  depth: number
  /** hidden and deleted posts stay in a thread as a placeholder: no text, no author */
  state: PostState
  body: string
  topic: string
  author: PostAuthor | null
  replyTo: { name: string; username: string } | null
  likes: number
  /** direct answers, and every answer below it */
  replies: number
  thread: number
  liked: boolean
  bookmarked: boolean
  mine: boolean
  createdAt: number
  /** the best answers under this one, when the page carries them */
  children?: PostWire[]
}

export type Scope = 'latest' | 'hot' | 'following' | 'bookmarks' | 'user' | 'tag' | 'liked'

export interface FeedPage { posts: PostWire[]; next: number | null; tags?: { tag: string; count: number }[] }
export interface ThreadPage { focus: PostWire; ancestors: PostWire[]; replies: PostWire[]; hasMore: boolean }
export interface RepliesPage { posts: PostWire[]; hasMore: boolean }

export type Notice =
  | { kind: 'reply'; at: number; post: PostWire }
  | { kind: 'like'; at: number; count: number; post: PostWire }

export interface ModItem { post: PostWire; userId: number; reports: number; reasons: string[]; lastAt: number }
