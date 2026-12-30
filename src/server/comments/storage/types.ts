/* The storage contract of the comments system: domain records and one repository per aggregate.
 * Services depend only on these interfaces (dependency inversion); adapters implement them.
 * Nothing here knows about SQL, documents, or any particular database. Times are epoch milliseconds. */
import type { CommentStatus } from '../../../lib/commentTypes'

export interface User {
  id: number
  email: string
  displayName: string | null
  passwordHash: string | null
  blocked: boolean
  createdAt: number
  lastLoginAt: number | null
  /** public handle for /u/<username>; null until first assigned */
  username: string | null
  /** null until the reader proves the address (a code, a verify link, or a reset link) */
  emailVerifiedAt: number | null
  bio: string | null
  /** one of the preset avatar emblems (see lib/accountTypes AVATARS); null = initials */
  avatar: string | null
  profilePublic: boolean
  showReading: boolean
  /** the hearted figures are on the public profile */
  showFavorites: boolean
  /** the posts the reader liked are on the public profile */
  showLikes: boolean
  /** the reader asked that their path through the site is not kept */
  journeyOff: boolean
}

export interface ProfilePatch {
  displayName?: string | null
  username?: string
  bio?: string | null
  avatar?: string | null
  profilePublic?: boolean
  showReading?: boolean
  showFavorites?: boolean
  showLikes?: boolean
  journeyOff?: boolean
}

export type EmailTokenKind = 'verify' | 'reset' | 'email_change'

/** A single-use link token. Only its hash is stored; `payload` carries what the link applies (e.g. the new email). */
export interface EmailToken {
  idHash: string
  kind: EmailTokenKind
  userId: number
  email: string
  payload: string | null
  createdAt: number
  expiresAt: number
  consumedAt: number | null
}

export interface LoginCode {
  id: string
  email: string
  codeHash: string
  createdAt: number
  expiresAt: number
  attempts: number
  consumedAt: number | null
  ipHash: string | null
}

export type AuthMethod = 'code' | 'password' | 'google' | 'telegram' | 'github'

export type SocialProvider = 'telegram' | 'github'

export interface SocialAccount {
  provider: SocialProvider
  providerUserId: string
  userId: number
  username: string | null
  displayName: string | null
  avatarUrl: string | null
  createdAt: number
}

export interface SocialAccountRepository {
  findByProvider(provider: SocialProvider, providerUserId: string): Promise<SocialAccount | null>
  listForUser(userId: number): Promise<SocialAccount[]>
  /** links (or updates metadata for) a social identity; replaces any previous link of the same provider on that user */
  link(account: SocialAccount): Promise<void>
  unlink(userId: number, provider: SocialProvider): Promise<boolean>
}

export interface Session {
  idHash: string
  userId: number
  authMethod: AuthMethod | string
  createdAt: number
  expiresAt: number
  lastSeenAt: number
  deviceId: string | null
  userAgent: string | null
  ipHash: string | null
  /** false only for sessions made before sign-in was always "remember me"; the first use upgrades them */
  persistent: boolean
}

export interface Comment {
  id: number
  pagePath: string
  anchor: string
  quote: string | null
  blockText: string | null
  parentId: number | null
  userId: number
  body: string
  status: CommentStatus
  isAdmin: boolean
  locale: string
  createdAt: number
  moderatedAt: number | null
  moderatedBy: number | null
  ipHash: string | null
  editedAt: number | null
  /** set when the author removed a comment that already had replies: the thread stays, the words go */
  deletedAt: number | null
}

export type NewComment = Omit<Comment, 'id' | 'editedAt' | 'deletedAt'> & Partial<Pick<Comment, 'editedAt' | 'deletedAt'>>

export interface UserRepository {
  findById(id: number): Promise<User | null>
  findByIds(ids: number[]): Promise<User[]>
  findByEmail(email: string): Promise<User | null>
  /** returns the user with this email, creating it if needed (idempotent under races) */
  ensure(email: string, now: number): Promise<User>
  recordLogin(id: number, at: number): Promise<void>
  setPasswordHash(id: number, hash: string): Promise<void>
  setDisplayName(id: number, name: string | null): Promise<void>
  setBlocked(id: number, blocked: boolean): Promise<void>
  findByUsername(username: string): Promise<User | null>
  /** a not-yet-verified account made by the register form; returns the existing row if the email is taken */
  createUnverified(email: string, displayName: string | null, now: number): Promise<User>
  markVerified(id: number, at: number): Promise<void>
  /** false when the email belongs to someone else */
  setEmail(id: number, email: string): Promise<boolean>
  /** false when the username belongs to someone else */
  updateProfile(id: number, patch: ProfilePatch): Promise<boolean>
  /** removes the account and everything that hangs on it (sessions, comments, reading, favorites, follows, passport, game days, caravan) */
  delete(id: number): Promise<void>
  /** registered readers for the admin panel: never includes password hashes, tokens or session secrets */
  listForAdmin(q: { search?: string; status?: AdminUserStatus; limit: number; offset: number }): Promise<AdminUserRecord[]>
  countForAdmin(q?: { search?: string; status?: AdminUserStatus; createdSince?: number }): Promise<number>
  /** readers others can find: a public profile with a username, not blocked, never `exceptId`; the most followed
   * first, then the newest. `search` matches the name or the username. */
  discover(q: { exceptId?: number; search?: string; limit: number }): Promise<{ user: User; followers: number }[]>
}

/** The admin list's narrowing: blocked readers, or readers who have (not) confirmed their email. */
import type { AdminUserStatus } from '../../../lib/adminTypes'
export type { AdminUserStatus }

/** Columns the admin users list may read. No password hash, bio, avatar, or session secrets. */
export interface AdminUserRecord {
  id: number
  /** null: no real email (lib/accountEmail) */
  email: string | null
  displayName: string | null
  username: string | null
  blocked: boolean
  createdAt: number
  lastLoginAt: number | null
  emailVerifiedAt: number | null
  lastSeenAt: number | null
  lastAuthMethod: string | null
}

export interface EmailTokenRepository {
  create(token: EmailToken): Promise<void>
  findByHash(idHash: string): Promise<EmailToken | null>
  /** latest unconsumed token of a kind for the user */
  latestFor(userId: number, kind: EmailTokenKind): Promise<EmailToken | null>
  /** true only for the caller that flipped it */
  consume(idHash: string, at: number): Promise<boolean>
  deleteFor(userId: number, kind: EmailTokenKind): Promise<void>
  deleteExpiredBefore(time: number): Promise<void>
}

export interface LoginCodeRepository {
  create(code: LoginCode): Promise<void>
  findById(id: string): Promise<LoginCode | null>
  /** newest unconsumed code for the email, expired or not */
  latestUnconsumed(email: string): Promise<LoginCode | null>
  /** unconsumed, unexpired codes with attempts below the cap, newest first */
  findUsable(email: string, now: number, maxAttempts: number, limit: number): Promise<LoginCode[]>
  anyCreatedSince(email: string, since: number): Promise<boolean>
  incrementAttempts(ids: string[]): Promise<void>
  /** marks one code consumed; true only for the caller that flipped it (single use under races) */
  consume(id: string, at: number): Promise<boolean>
  consumeAllFor(email: string, at: number): Promise<void>
  delete(id: string): Promise<void>
  deleteExpiredBefore(time: number): Promise<void>
}

export interface SessionRepository {
  create(session: Session): Promise<void>
  findByIdHash(idHash: string): Promise<Session | null>
  /** a used session: new last use and expiry; it also becomes a long-lived one */
  touch(idHash: string, lastSeenAt: number, expiresAt: number): Promise<void>
  delete(idHash: string): Promise<void>
  deleteForUser(userId: number): Promise<void>
  deleteExpired(now: number): Promise<void>
  listForUser(userId: number): Promise<Session[]>
  /** every session of the user except `keepIdHash` */
  deleteOthers(userId: number, keepIdHash: string): Promise<void>
}

export interface RateLimitRepository {
  count(bucket: string, since: number): Promise<number>
  hit(buckets: string[], at: number): Promise<void>
  clear(bucket: string): Promise<void>
  pruneBefore(time: number): Promise<void>
}

export interface CommentQuery {
  status?: CommentStatus
  pagePath?: string
  order: 'asc' | 'desc'
  limit: number
  offset: number
}

export interface CommentRepository {
  create(comment: NewComment): Promise<number>
  findById(id: number): Promise<Comment | null>
  findByIds(ids: number[]): Promise<Comment[]>
  /** approved comments of a page plus the viewer's own pending ones, oldest first */
  listVisible(pagePath: string, viewerId: number | null, limit: number): Promise<Comment[]>
  query(q: CommentQuery): Promise<Comment[]>
  existsSince(userId: number, body: string, since: number): Promise<boolean>
  countByStatus(): Promise<Record<CommentStatus, number>>
  pages(limit: number): Promise<{ path: string; total: number; pending: number }[]>
  /** false when no such comment */
  setStatus(id: number, status: CommentStatus, at: number, by: number): Promise<boolean>
  /** deletes the comment and its replies; false when no such comment */
  delete(id: number): Promise<boolean>
  update(id: number, patch: { body: string; status: CommentStatus; editedAt: number }): Promise<boolean>
  /** blanks the body and marks it removed; replies stay */
  softDelete(id: number, at: number): Promise<boolean>
  countReplies(id: number): Promise<number>
  /** the author's comments, newest first; `status` filters (e.g. only approved for a public profile) */
  listByUser(userId: number, q: { status?: CommentStatus; limit: number; offset: number }): Promise<Comment[]>
  countByUser(userId: number, status?: CommentStatus): Promise<number>
  /** newest approved, not removed comments by any of these authors */
  recentByUsers(userIds: number[], limit: number): Promise<Comment[]>
}

export interface LikeRepository {
  /** true when the like now exists */
  toggle(commentId: number, userId: number, at: number): Promise<boolean>
  counts(commentIds: number[]): Promise<Map<number, number>>
  likedBy(userId: number, commentIds: number[]): Promise<Set<number>>
}

/** How far a reader got through one page. `key` is stable per piece of content (e.g. `king:cyrus-ii`). */
export interface ReadingEntry {
  key: string
  path: string
  title: string
  kind: string
  percent: number
  updatedAt: number
  completedAt: number | null
}

export interface ReadingRepository {
  /** merges: the higher percent and the later time win; completedAt is kept from the first completion */
  merge(userId: number, entries: ReadingEntry[]): Promise<void>
  list(userId: number, limit: number): Promise<ReadingEntry[]>
  count(userId: number): Promise<{ started: number; completed: number }>
  clear(userId: number): Promise<void>
}

export interface Favorite { kind: string; slug: string; createdAt: number }

export interface FavoriteRepository {
  add(userId: number, kind: string, slug: string, at: number): Promise<void>
  remove(userId: number, kind: string, slug: string): Promise<void>
  list(userId: number): Promise<Favorite[]>
  /** newest favorites of one kind made by any of these users */
  recentByUsers(userIds: number[], limit: number, kind: string): Promise<(Favorite & { userId: number })[]>
}

export interface FollowRepository {
  follow(followerId: number, followeeId: number, at: number): Promise<void>
  unfollow(followerId: number, followeeId: number): Promise<void>
  isFollowing(followerId: number, followeeId: number): Promise<boolean>
  following(userId: number, limit: number): Promise<number[]>
  followers(userId: number, limit: number): Promise<number[]>
  counts(userId: number): Promise<{ followers: number; following: number }>
  /** one page of a list, newest first. `before` is the `at` and `userId` of the last row of the page before. */
  page(userId: number, q: { dir: 'followers' | 'following'; before?: { at: number; userId: number }; limit: number }): Promise<{ userId: number; at: number }[]>
  /** which of `ids` this reader follows */
  followedAmong(followerId: number, ids: number[]): Promise<number[]>
  /** a request to follow a private profile: kept until its owner answers or the asker takes it back */
  request(requesterId: number, targetId: number, at: number): Promise<void>
  /** true when there was one to remove */
  dropRequest(requesterId: number, targetId: number): Promise<boolean>
  hasRequest(requesterId: number, targetId: number): Promise<boolean>
  /** who asked to follow this reader, newest first */
  requestsFor(targetId: number, limit: number): Promise<{ userId: number; at: number }[]>
  countRequests(targetId: number): Promise<number>
}

export interface SecretRepository {
  /** the stored value for name, storing `value` first if none exists (first writer wins) */
  getOrCreate(name: string, value: string): Promise<string>
}

/** One «تولد تو در تاریخ ایران» lookup, kept for the site's own statistics. No raw IP: only a keyed hash. */
export interface BirthdayLookup {
  id: number
  createdAt: number
  /** the calendar the reader typed the date in */
  calendar: 'jalali' | 'gregorian'
  /** the day as typed */
  month: number
  day: number
  year: number | null
  jalaliMonth: number
  jalaliDay: number
  jalaliYear: number | null
  gregorianMonth: number
  gregorianDay: number
  gregorianYear: number | null
  /** the birth time as entered, HH:MM, and its IANA time zone (both optional) */
  birthTime: string | null
  birthTz: string | null
  userId: number | null
  /** 'web' or 'telegram_miniapp' */
  source: string
  /** only when Telegram's signed launch data was verified on the server */
  telegramUserId: number | null
  device: string
  os: string | null
  osVersion: string | null
  browser: string | null
  browserVersion: string | null
  userAgent: string | null
  /** the Accept-Language header, cut short */
  language: string | null
  /** the browser's own language (navigator.language) */
  clientLanguage: string | null
  /** minutes east of UTC, as the browser reports it */
  tzOffset: number | null
  timeZone: string | null
  screenW: number | null
  screenH: number | null
  referrerHost: string | null
  utmSource: string | null
  utmMedium: string | null
  utmCampaign: string | null
  /** two letters from Cloudflare's CF-IPCountry */
  country: string | null
  ipHash: string | null
  /** keyed hash of the browser's anonymous device cookie */
  visitorHash: string | null
  /** the page the form was on */
  path: string | null
  sharedAt: number | null
  shareMethod: string | null
}

export type NewBirthdayLookup = Omit<BirthdayLookup, 'id' | 'sharedAt' | 'shareMethod'>

/** Columns the admin report can group by. `birthday` is the Solar Hijri MM-DD; `createdDay` the Tehran day of the lookup. */
export type BirthdayField = 'birthday' | 'jalaliMonth' | 'device' | 'os' | 'browser' | 'source' | 'country' | 'calendar' | 'referrerHost' | 'utmSource' | 'language' | 'createdDay'

export interface BirthdayFilter {
  since?: number
  shared?: boolean
  withYear?: boolean
  signedIn?: boolean
}

export interface BirthdayLookupRepository {
  create(row: NewBirthdayLookup): Promise<number>
  /** marks a lookup shared; only the visitor who made it can (false otherwise) */
  markShared(id: number, visitorHash: string, at: number, method: string): Promise<boolean>
  count(f?: BirthdayFilter): Promise<number>
  /** distinct visitors (the device-cookie hash, or the IP hash when there is none) */
  countVisitors(f?: BirthdayFilter): Promise<number>
  /** rows per value, most first, then by value */
  breakdown(field: BirthdayField, q: { since?: number; limit: number }): Promise<{ value: string | null; count: number }[]>
  /** newest first */
  list(q: { limit: number; offset: number }): Promise<BirthdayLookup[]>
}

import type { PostRepository } from './postTypes'
import type { JourneyRepository } from './journeyTypes'
export * from './postTypes'
export * from './journeyTypes'
import type { AudienceRepository } from './audienceTypes'
export * from './audienceTypes'
import type { StaffRepository } from './staffTypes'
export * from './staffTypes'

/** Everything the comments system persists. One adapter = one implementation of this. */
export interface Storage {
  readonly driver: string
  users: UserRepository
  codes: LoginCodeRepository
  sessions: SessionRepository
  rateLimits: RateLimitRepository
  comments: CommentRepository
  secrets: SecretRepository
  tokens: EmailTokenRepository
  likes: LikeRepository
  reading: ReadingRepository
  favorites: FavoriteRepository
  follows: FollowRepository
  birthdays: BirthdayLookupRepository
  aiCache: AiCacheRepository
  retention: RetentionRepository
  passport: PassportRepository
  contributions: ContributionRepository
  medals: MedalRepository
  games: GamesRepository
  gates: GateRepository
  fal: FalRepository
  notebook: NotebookRepository
  replay: ReplayRepository
  narrator: NarratorRepository
  invites: InviteRepository
  course: CourseRepository
  polls: PollRepository
  ganj: GanjRepository
  caravan: CaravanRepository
  cityRequests: CityRequestRepository
  posts: PostRepository
  journey: JourneyRepository
  audience: AudienceRepository
  staff: StaffRepository
  social: SocialAccountRepository
  /** the adapter's own upkeep (query statistics, journal size); safe to call at any time, and never throws */
  maintain(): Promise<void>
  close(): void
}

export interface StorageOptions {
  /** connection string; each adapter documents its own format and default */
  url?: string
  env?: NodeJS.ProcessEnv
}

export type StorageFactory = (opts: StorageOptions) => Promise<Storage>

/** Results of the AI layer, by a key its use case builds; an expired entry reads as missing. */
export interface AiCacheRepository {
  get(key: string, now: number): Promise<string | null>
  put(entry: { key: string; useCase: string; value: string; createdAt: number; expiresAt: number }): Promise<void>
  pruneBefore(now: number): Promise<number>
}

/* «یادآوری تولد» and «امروز در تاریخ ایران» by email or Telegram, and «یادآوری سالگردها» by email (a signed-in reader's
 * own address). A row exists only for a confirmed subscription; unsubscribing deletes it (and its send log). */
export type SubscriptionKind = 'birthday' | 'daily' | 'anniversary'
export type SubscriptionChannel = 'email' | 'telegram'

export interface Subscription {
  id: number
  kind: SubscriptionKind
  channel: SubscriptionChannel
  /** a normalized email, or a Telegram user id (a private chat's id is the user's id) */
  address: string
  /** the Solar Hijri birthday (birthday reminders only) */
  month: number | null
  day: number | null
  createdAt: number
}

export interface RetentionStats {
  subscriptions: { kind: SubscriptionKind; channel: SubscriptionChannel; count: number }[]
  /** messages actually sent since the given time, per kind */
  sent: { kind: SubscriptionKind; count: number }[]
}

export interface RetentionRepository {
  /** adds a subscription, or updates the birthday of the same kind, channel and address; returns it */
  upsert(s: { kind: SubscriptionKind; channel: SubscriptionChannel; address: string; month: number | null; day: number | null; at: number }): Promise<Subscription>
  /** true when there was one to delete */
  remove(kind: SubscriptionKind, channel: SubscriptionChannel, address: string): Promise<boolean>
  find(kind: SubscriptionKind, channel: SubscriptionChannel, address: string): Promise<Subscription | null>
  /** the next page (by id) of daily or anniversary subscribers, or of birthday subscribers on any of these Solar Hijri days */
  due(q: { kind: 'daily' | 'anniversary' } | { kind: 'birthday'; days: { m: number; d: number }[] }, afterId: number, limit: number): Promise<Subscription[]>
  /** takes the one right to send `key` to this subscription: false if anyone (any process) took it before */
  claim(subscriptionId: number, key: string, at: number): Promise<boolean>
  markSent(subscriptionId: number, key: string, at: number): Promise<void>
  /** gives a claim back after a send that failed, so a later run can try again */
  release(subscriptionId: number, key: string): Promise<void>
  stats(sentSince: number): Promise<RetentionStats>
  /** forgets the send log of messages claimed before `time` (their day is long past); returns how many rows went */
  pruneSendsBefore(time: number): Promise<number>
}

/* «گذرنامهٔ تاریخ»: the stamps a signed-in reader has earned, each with the time it was first earned.
 * The browser keeps the same set; both sides merge as a union that keeps the earliest time (docs/passport.md). */
export interface PassportStamp { id: string; earnedAt: number }

export interface PassportRepository {
  /** adds the stamps not held yet; a held stamp keeps the earlier of the two times (idempotent) */
  merge(userId: number, stamps: PassportStamp[]): Promise<void>
  /** oldest first */
  list(userId: number): Promise<PassportStamp[]>
  clear(userId: number): Promise<void>
}

/* «نشان‌های دودمانی»: the highest grade (1 bronze, 2 silver, 3 gold) a signed-in reader holds of each medal. The grade
 * is computed by the service from the passport (docs/medals.md); this only keeps it, and whether its unlock was shown. */
export interface MedalAward { medalId: string; grade: number; awardedAt: number; seenAt: number | null }

export interface MedalRepository {
  /** raises grades: a medal not held is added at `at`; a held one changes only if the new grade is higher (it is then
   * unseen again); an equal or lower grade changes nothing (idempotent) */
  raise(userId: number, grades: { medalId: string; grade: number }[], at: number): Promise<void>
  /** oldest award first */
  list(userId: number): Promise<MedalAward[]>
  /** marks the unlock of these medals as shown, at `at` (those already shown keep their time) */
  markSeen(userId: number, medalIds: string[], at: number): Promise<void>
  clear(userId: number): Promise<void>
}

/* «پیشنهاد اصلاح»: what a reader proposed for a page and what an admin decided (rules in server/contributions). */
export type ContributionStatus = 'pending' | 'accepted' | 'rejected'
export interface Contribution {
  id: number; userId: number; page: string; kind: string; quote: string; proposal: string; source: string
  status: ContributionStatus; adminNote: string; createdAt: number; decidedAt: number | null
}
export type NewContribution = Pick<Contribution, 'userId' | 'page' | 'kind' | 'quote' | 'proposal' | 'source' | 'createdAt'>

export interface ContributionRepository {
  add(c: NewContribution): Promise<Contribution>
  get(id: number): Promise<Contribution | null>
  /** newest first */
  listByUser(userId: number, limit: number): Promise<Contribution[]>
  /** newest first; every status when `status` is omitted */
  list(opts: { status?: ContributionStatus; limit: number }): Promise<Contribution[]>
  countPending(userId: number): Promise<number>
  /** proposals the reader made at or after `since` (any status) */
  countSince(userId: number, since: number): Promise<number>
  countAccepted(userId: number): Promise<number>
  /** decides a pending proposal; returns it decided, or null when it is not pending (already decided, or unknown) */
  decide(id: number, d: { status: 'accepted' | 'rejected'; adminNote: string; at: number }): Promise<Contribution | null>
}

/* The caravan's journey on the account (the home page's path, fire and camp): one small JSON document per reader,
 * already cleaned and merged by the service (server/home/caravanService). The browser keeps the same document. */
export interface CaravanRepository {
  /** the stored document, or null if the reader has none yet */
  get(userId: number): Promise<string | null>
  put(userId: number, state: string, at: number): Promise<void>
  clear(userId: number): Promise<void>
}

/** «زادگاه من» request log: a city page view, or a search that matched no city. Nothing about the visitor. */
export interface CityRequest {
  id: number
  createdAt: number
  kind: 'view' | 'unmatched'
  citySlug: string | null
  query: string | null
}
export interface CityRequestRepository {
  add(row: { createdAt: number; kind: 'view' | 'unmatched'; citySlug: string | null; query: string | null }): Promise<void>
  /** views per city, most first */
  topCities(q: { since?: number; limit: number }): Promise<{ slug: string; count: number; lastAt: number }[]>
  /** unmatched searches grouped by their text, most first */
  topUnmatched(q: { since?: number; limit: number }): Promise<{ query: string; count: number; lastAt: number }[]>
  recent(q: { limit: number }): Promise<CityRequest[]>
  totals(q: { since?: number }): Promise<{ views: number; unmatched: number }>
}

/* The daily games («چیستان تاریخ», «آزمونک روز») on the account: one row per game and day, holding that day's play as
 * the browser keeps it. Both sides keep the fuller record of a day (docs/games.md). */
export interface GameDay {
  game: string
  /** the Tehran day of the puzzle, YYYY-MM-DD */
  day: string
  /** how far the play went (guesses made) */
  progress: number
  done: boolean
  /** the day's play, as JSON */
  data: string
  updatedAt: number
}

/* «ویژهٔ اعضا»: the admin's switch for each door (lib/gates.ts); a door with no row follows its default. */
export interface GateRow { id: string; enabled: boolean; updatedAt: number; updatedBy: number | null }
export interface GateRepository {
  all(): Promise<GateRow[]>
  set(row: GateRow): Promise<void>
}

/* «دفتر فال»: the ghazals a member drew, newest first. */
export interface FalRepository {
  add(userId: number, ghazal: number, at: number): Promise<void>
  list(userId: number, limit: number): Promise<{ ghazal: number; at: number }[]>
  countSince(userId: number, since: number): Promise<number>
  /** keeps the newest `keep` draws of a reader */
  trim(userId: number, keep: number): Promise<void>
}

/* «دفتر من» on the account: the reader's underlined sentences and the marks of removed ones (lib/notebook/sync.ts). */
export interface NotebookRow { id: string; path: string; title: string; text: string; at: number; step: number; last: number; gone: number | null }
export interface NotebookRepository {
  list(userId: number): Promise<NotebookRow[]>
  /** writes each row over the one with the same id */
  put(userId: number, rows: NotebookRow[]): Promise<void>
  /** forgets removal marks older than `before` */
  prune(userId: number, before: number): Promise<void>
}

/* «نامه می‌رسد» on the account: the day a member began each series (lib/replay/journeys.ts). */
export interface ReplayRow { series: string; start: string; at: number }
export interface ReplayRepository {
  list(userId: number): Promise<ReplayRow[]>
  /** writes each row over the one of the same series */
  put(userId: number, rows: ReplayRow[]): Promise<void>
}

/* «از راوی بپرس»: what members asked, for the day's cap and for the admin to see what readers look for. */
export interface NarratorAsk { question: string; hits: number; top: string | null; at: number }
export interface NarratorRepository {
  add(userId: number, ask: NarratorAsk): Promise<void>
  countSince(userId: number, since: number): Promise<number>
  /** the newest questions of all members, without who asked */
  recent(limit: number): Promise<NarratorAsk[]>
  /** keeps the newest `keep` questions of the whole site */
  trim(keep: number): Promise<void>
}

/* «دعوت دوستان» (lib/invite.ts): who came by whose link. One row per invited account. */
export interface InviteRepository {
  /** false when this account already has a host */
  add(inviteeId: number, inviterId: number, at: number): Promise<boolean>
  /** friends of this member whose address is proven and who are not blocked */
  countFor(inviterId: number): Promise<number>
}

/* «هفت روز با ایران»: the day a member finished the course (the certificate's date). */
export interface CourseRepository {
  /** keeps the first day; returns the day that stands */
  finish(userId: number, at: number): Promise<number>
  finishedAt(userId: number): Promise<number | null>
}

/* «رأی اعضا» (lib/weekly.ts): one vote per member per poll; voting again changes it. */
export interface PollRepository {
  vote(pollId: string, userId: number, option: string, at: number): Promise<void>
  /** votes per option */
  counts(pollId: string): Promise<Record<string, number>>
  choice(pollId: string, userId: number): Promise<string | null>
}

export interface GamesRepository {
  /** keeps, per game and day, the fuller record: a finished play over an unfinished one, then the one with more
   * progress; a tie keeps the one already held (idempotent) */
  merge(userId: number, days: GameDay[]): Promise<void>
  /** by game, then oldest day first */
  list(userId: number): Promise<GameDay[]>
  clear(userId: number): Promise<void>
}

/* «گنج‌نامه»: a traveller's place on the road, one row per stage they have opened, every answer they gave (for the
 * limits, the admin's numbers and spotting cheats), and the admin's switch for each stage (rules in server/ganj). */
export interface GanjPlayer {
  userId: number; startedAt: number; lastAt: number
  /** the stop they stand on, counted over the whole road (one past the last = the treasure is found) */
  stage: number
  /** the difficulty they chose: 0 easy, 1 medium, 2 hard. It can only be lowered on the way. */
  mode: number
  finishedAt: number | null
  /** a solve came faster than a person can read the puzzle */
  flagged: boolean
  /** kept out of the hall by the admin */
  excluded: boolean
  /** how much the recent solves looked like answers brought from elsewhere (0 = nothing); see ganj/service.ts */
  suspicion: number
  /** the traveller has been shown the warning once */
  warned: boolean
  /** points taken away after the warning */
  penalty: number
}
export interface GanjStage {
  stage: number
  /** which copy of the puzzle: it changes after the long lock */
  variant: number
  openedAt: number; solvedAt: number | null
  wrong: number
  /** wrong answers since the copy last changed */
  streak: number
  hints: number
  lockedUntil: number | null
  /** points earned when the stop was solved */
  points: number
}
/** `sig`: what the page noticed while the puzzle was open, as bits (1 copied the puzzle, 2 left the tab, 4 pasted the
 * answer). No text is kept. */
export interface GanjAttempt { userId: number; stage: number; at: number; ok: boolean; ms: number; sig: number }
export interface GanjSetting { stage: number; level: number; closed: boolean }
export interface GanjRepository {
  getPlayer(userId: number): Promise<GanjPlayer | null>
  putPlayer(p: GanjPlayer): Promise<void>
  /** newest activity first */
  listPlayers(): Promise<GanjPlayer[]>
  listStages(userId: number): Promise<GanjStage[]>
  putStage(userId: number, s: GanjStage): Promise<void>
  allStages(): Promise<(GanjStage & { userId: number })[]>
  addAttempt(a: GanjAttempt): Promise<void>
  /** newest first */
  recentAttempts(limit: number): Promise<GanjAttempt[]>
  attemptsSince(since: number): Promise<{ ok: number; wrong: number }>
  listSettings(): Promise<GanjSetting[]>
  putSetting(s: GanjSetting): Promise<void>
  /** forgets the traveller's road (their answers stay in the log) */
  clear(userId: number): Promise<void>
}
