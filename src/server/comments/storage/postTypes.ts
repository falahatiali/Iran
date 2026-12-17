/* «انجمن»: the shapes of posts as storage keeps them. Rules live in server/agora and lib/agora/rules. */
export type PostState = 'visible' | 'hidden' | 'deleted'

export interface PostRow {
  id: number; userId: number; parentId: number | null; rootId: number; depth: number
  /** ids of the ancestors, root first, as ".12.45." (empty for a post that starts a thread) */
  path: string
  body: string; topic: string; state: PostState
  likeCount: number; replyCount: number; threadCount: number; createdAt: number
  /** the author, joined in so a page of posts needs one query */
  authorName: string | null; authorUsername: string | null; authorAvatar: string | null; authorEmail: string; authorBlocked: boolean
  /** whom this post answers */
  replyToName: string | null; replyToUsername: string | null
}

export interface NewPost { userId: number; parentId: number | null; body: string; bodyHash: string; topic: string; tags: string[]; createdAt: number }

export type FeedScope = 'latest' | 'hot' | 'following' | 'bookmarks' | 'user' | 'tag' | 'liked'
export interface FeedQuery {
  scope: FeedScope; limit: number
  viewerId?: number; authorId?: number; tag?: string
  /** scope `user`: only the posts that start a thread, or only the answers (both when omitted) */
  only?: 'posts' | 'replies'
  /** newest-first scopes page by id; «hot», bookmarks and «liked» (the posts `authorId` liked) page by offset */
  before?: number; offset?: number
  /** «hot» looks back this far */
  since?: number
}

export interface ReportedPost { post: PostRow; reports: number; reasons: string[]; lastAt: number }
export interface PostNotifications {
  replies: PostRow[]
  likes: { post: PostRow; count: number; lastAt: number }[]
}

export interface PostRepository {
  /** null when the parent does not exist */
  add(p: NewPost): Promise<PostRow | null>
  get(id: number): Promise<PostRow | null>
  getMany(ids: number[]): Promise<PostRow[]>
  feed(q: FeedQuery): Promise<PostRow[]>
  /** the direct answers to a post */
  replies(parentId: number, q: { sort: 'top' | 'new'; offset: number; limit: number }): Promise<PostRow[]>
  /** the best `per` answers under each of these posts */
  previews(parentIds: number[], per: number): Promise<PostRow[]>
  /** the new like count, or null if the post is unknown */
  setLike(postId: number, userId: number, on: boolean, at: number): Promise<number | null>
  likedAmong(userId: number, ids: number[]): Promise<number[]>
  setBookmark(postId: number, userId: number, on: boolean, at: number): Promise<boolean>
  bookmarkedAmong(userId: number, ids: number[]): Promise<number[]>
  /** deleting also empties the text; false when nothing changed */
  setState(id: number, state: PostState): Promise<boolean>
  /** how many different readers have an open report on it now */
  report(postId: number, userId: number, reason: string, at: number): Promise<number>
  openReports(limit: number): Promise<ReportedPost[]>
  resolveReports(postId: number, at: number): Promise<void>
  /** posts with this exact text hash since `since`, by one reader (or by anyone when `userId` is null) */
  countHash(userId: number | null, hash: string, since: number): Promise<number>
  topTags(since: number, limit: number): Promise<{ tag: string; count: number }[]>
  countByUser(userId: number): Promise<number>
  /** likes on the reader's shown posts, and how many of those posts start a thread */
  standing(userId: number): Promise<{ posts: number; threads: number; likes: number; liked: number }>
  notifications(userId: number, limit: number): Promise<PostNotifications>
  unread(userId: number): Promise<number>
  markSeen(userId: number, at: number): Promise<void>
}
