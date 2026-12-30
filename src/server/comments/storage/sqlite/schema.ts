/* Versioned schema for the comments database. Append new entries; never edit an applied one.
 * Kept in code (not .sql files) so the bundled server carries it without extra files in the image. */
import type { Migration } from '../../../db/ddl'

/* The fields every record shares. `id` and `created_at` were there from the start; this adds the other two:
 *   uuid        a name for the row that no engine hands out, so it stays the same in any database it is moved to
 *   updated_at  epoch milliseconds of the last change, kept by the database itself (a trigger), not by each query
 * Only records get them. The logs (page_views, feature_events, game_plays…) stay as narrow as they are: a uuid on
 * every line of a log is 36 bytes that nothing reads. A row that never changes after it is written (a post, a duel)
 * has no updated_at either. `deleted_at` exists where deleting is soft (comments). */
const WITH_UUID = ['users', 'comments', 'posts', 'contributions', 'email_campaigns', 'retention_subscriptions', 'arena_games', 'duels']
const WITH_UPDATED: Record<string, string> = {
  users: 'created_at', comments: 'COALESCE(edited_at, created_at)',
  contributions: 'COALESCE(decided_at, created_at)', retention_subscriptions: 'created_at',
}
const SQLITE_UUID = "lower(hex(randomblob(4)) || '-' || hex(randomblob(2)) || '-4' || substr(hex(randomblob(2)), 2) || '-' || substr('89ab', 1 + (abs(random()) % 4), 1) || substr(hex(randomblob(2)), 2) || '-' || hex(randomblob(6)))"
const SQLITE_NOW = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)"
function commonColumns(): Migration {
  const up: string[] = []
  const pg: string[] = [
    `CREATE OR REPLACE FUNCTION stamp_row() RETURNS trigger AS $$ BEGIN
       IF TG_OP = 'INSERT' THEN IF NEW.updated_at = 0 THEN NEW.updated_at := NEW.created_at; END IF;
       ELSIF NEW.updated_at = OLD.updated_at THEN NEW.updated_at := floor(extract(epoch FROM clock_timestamp()) * 1000); END IF;
       RETURN NEW; END $$ LANGUAGE plpgsql`,
  ]
  for (const t of WITH_UUID) {
    up.push(`ALTER TABLE ${t} ADD COLUMN uuid TEXT`, `UPDATE ${t} SET uuid = ${SQLITE_UUID}`, `CREATE UNIQUE INDEX ${t}_uuid ON ${t} (uuid)`,
      `CREATE TRIGGER ${t}_uuid_new AFTER INSERT ON ${t} WHEN NEW.uuid IS NULL BEGIN UPDATE ${t} SET uuid = ${SQLITE_UUID} WHERE id = NEW.id; END`)
    pg.push(`ALTER TABLE ${t} ADD COLUMN uuid UUID NOT NULL DEFAULT gen_random_uuid()`, `CREATE UNIQUE INDEX ${t}_uuid ON ${t} (uuid)`)
  }
  for (const [t, from] of Object.entries(WITH_UPDATED)) {
    const add = [`ALTER TABLE ${t} ADD COLUMN updated_at INTEGER NOT NULL DEFAULT 0`, `UPDATE ${t} SET updated_at = ${from}`]
    up.push(...add,
      `CREATE TRIGGER ${t}_stamp_new AFTER INSERT ON ${t} WHEN NEW.updated_at = 0 BEGIN UPDATE ${t} SET updated_at = NEW.created_at WHERE id = NEW.id; END`,
      `CREATE TRIGGER ${t}_stamp AFTER UPDATE ON ${t} WHEN NEW.updated_at = OLD.updated_at AND NEW.uuid IS OLD.uuid BEGIN UPDATE ${t} SET updated_at = ${SQLITE_NOW} WHERE id = NEW.id; END`)
    pg.push(...add.map((x) => x.replace('INTEGER', 'BIGINT')), `CREATE TRIGGER ${t}_stamp BEFORE INSERT OR UPDATE ON ${t} FOR EACH ROW EXECUTE FUNCTION stamp_row()`)
  }
  return { version: 'c0037_common_columns', up: up.join(';\n'), pgOnly: true, pg }
}

export const MIGRATIONS: Migration[] = [
  {
    version: 'c0001_comments',
    up: `
CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  display_name TEXT,
  password_hash TEXT,
  blocked INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  last_login_at INTEGER
);
CREATE TABLE login_codes (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  consumed_at INTEGER,
  ip_hash TEXT
);
CREATE INDEX login_codes_email ON login_codes (email, created_at);
CREATE TABLE sessions (
  id_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  auth_method TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL,
  device_id TEXT,
  user_agent TEXT,
  ip_hash TEXT
);
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX sessions_device ON sessions (device_id);
CREATE TABLE rate_events (
  bucket TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX rate_events_bucket ON rate_events (bucket, at);
CREATE TABLE comments (
  id INTEGER PRIMARY KEY,
  page_path TEXT NOT NULL,
  anchor TEXT NOT NULL DEFAULT '',
  quote TEXT,
  block_text TEXT,
  parent_id INTEGER REFERENCES comments (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  is_admin INTEGER NOT NULL DEFAULT 0,
  locale TEXT NOT NULL DEFAULT 'fa',
  created_at INTEGER NOT NULL,
  moderated_at INTEGER,
  moderated_by INTEGER,
  ip_hash TEXT
);
CREATE INDEX comments_page ON comments (page_path, status);
CREATE INDEX comments_status ON comments (status, created_at);
CREATE INDEX comments_parent ON comments (parent_id);
CREATE TABLE app_secrets (
  name TEXT PRIMARY KEY,
  value TEXT NOT NULL
)`,
  },
  {
    // Accounts: register + verify link, reset links, profiles, reading progress, favorites, follows, likes, edits.
    // Additive only, so the old container of a blue/green switch keeps working against the new file.
    version: 'c0002_accounts',
    up: `
ALTER TABLE users ADD COLUMN username TEXT;
ALTER TABLE users ADD COLUMN email_verified_at INTEGER;
ALTER TABLE users ADD COLUMN bio TEXT;
ALTER TABLE users ADD COLUMN avatar TEXT;
ALTER TABLE users ADD COLUMN profile_public INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN show_reading INTEGER NOT NULL DEFAULT 1;
UPDATE users SET email_verified_at = COALESCE(last_login_at, created_at);
CREATE UNIQUE INDEX users_username ON users (username);
ALTER TABLE sessions ADD COLUMN persistent INTEGER NOT NULL DEFAULT 1;
ALTER TABLE comments ADD COLUMN edited_at INTEGER;
ALTER TABLE comments ADD COLUMN deleted_at INTEGER;
CREATE INDEX comments_user ON comments (user_id, created_at);
CREATE TABLE email_tokens (
  id_hash TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('verify', 'reset', 'email_change')),
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  payload TEXT,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER
);
CREATE INDEX email_tokens_user ON email_tokens (user_id, kind, created_at);
CREATE TABLE comment_likes (
  comment_id INTEGER NOT NULL REFERENCES comments (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (comment_id, user_id)
);
CREATE TABLE reading_progress (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,
  path TEXT NOT NULL,
  title TEXT NOT NULL,
  kind TEXT NOT NULL,
  percent INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  completed_at INTEGER,
  PRIMARY KEY (user_id, item_key)
);
CREATE INDEX reading_progress_recent ON reading_progress (user_id, updated_at);
CREATE TABLE favorites (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  slug TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, kind, slug)
);
CREATE TABLE follows (
  follower_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  followee_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (follower_id, followee_id),
  CHECK (follower_id <> followee_id)
);
CREATE INDEX follows_followee ON follows (followee_id)`,
  },
  {
    // «تولد تو در تاریخ ایران»: one row per lookup, for the site's own statistics. Additive (blue/green safe).
    // No raw IP and no raw device cookie: both only as keyed hashes.
    version: 'c0003_birthday_lookups',
    up: `
CREATE TABLE birthday_lookups (
  id INTEGER PRIMARY KEY,
  created_at INTEGER NOT NULL,
  calendar TEXT NOT NULL CHECK (calendar IN ('jalali', 'gregorian')),
  month INTEGER NOT NULL,
  day INTEGER NOT NULL,
  year INTEGER,
  jalali_month INTEGER NOT NULL,
  jalali_day INTEGER NOT NULL,
  jalali_year INTEGER,
  gregorian_month INTEGER NOT NULL,
  gregorian_day INTEGER NOT NULL,
  gregorian_year INTEGER,
  birth_time TEXT,
  birth_tz TEXT,
  user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  source TEXT NOT NULL,
  telegram_user_id INTEGER,
  device TEXT NOT NULL,
  os TEXT,
  os_version TEXT,
  browser TEXT,
  browser_version TEXT,
  user_agent TEXT,
  language TEXT,
  client_language TEXT,
  tz_offset INTEGER,
  time_zone TEXT,
  screen_w INTEGER,
  screen_h INTEGER,
  referrer_host TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  country TEXT,
  ip_hash TEXT,
  visitor_hash TEXT,
  path TEXT,
  shared_at INTEGER,
  share_method TEXT
);
CREATE INDEX birthday_lookups_created ON birthday_lookups (created_at);
CREATE INDEX birthday_lookups_day ON birthday_lookups (jalali_month, jalali_day)`,
  },
  {
    // generated text (the AI layer's results), cached by a key the use case builds, so a day is generated once
    version: 'c0004_ai_cache',
    up: `
CREATE TABLE ai_cache (
  key TEXT PRIMARY KEY,
  use_case TEXT NOT NULL,
  value TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
CREATE INDEX ai_cache_expires ON ai_cache (expires_at)`,
  },
  {
    // «یادآوری تولد» and «امروز در تاریخ ایران»: confirmed subscriptions only, and one row per message sent (or being
    // sent), so a restart or a second container never sends the same message twice
    version: 'c0005_retention',
    up: `
CREATE TABLE retention_subscriptions (
  id INTEGER PRIMARY KEY,
  kind TEXT NOT NULL,
  channel TEXT NOT NULL,
  address TEXT NOT NULL,
  jalali_month INTEGER,
  jalali_day INTEGER,
  created_at INTEGER NOT NULL,
  UNIQUE (kind, channel, address)
);
CREATE INDEX retention_subscriptions_day ON retention_subscriptions (kind, jalali_month, jalali_day);
CREATE TABLE retention_sends (
  subscription_id INTEGER NOT NULL REFERENCES retention_subscriptions (id) ON DELETE CASCADE,
  send_key TEXT NOT NULL,
  kind TEXT NOT NULL,
  claimed_at INTEGER NOT NULL,
  sent_at INTEGER,
  PRIMARY KEY (subscription_id, send_key)
);
CREATE INDEX retention_sends_sent ON retention_sends (sent_at)`,
  },
  {
    // «گذرنامهٔ تاریخ»: one row per stamp a signed-in reader holds. Additive (blue/green safe); goes with the account.
    version: 'c0006_passport',
    up: `
CREATE TABLE passport_stamps (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  stamp_id TEXT NOT NULL,
  earned_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, stamp_id)
)`,
  },
  {
    // «زادگاه من»: one row per city view, and per search that found no city. Anonymous: no IP, no cookie, no user.
    version: 'c0007_city_requests',
    up: `
CREATE TABLE city_requests (
  id INTEGER PRIMARY KEY,
  created_at INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('view', 'unmatched')),
  city_slug TEXT,
  query TEXT
);
CREATE INDEX city_requests_created ON city_requests (created_at);
CREATE INDEX city_requests_city ON city_requests (city_slug)`,
  },
  {
    // Indexes for what the six-hourly housekeeping deletes by (it scanned each whole table), and for the two admin
    // lists that sort a whole table by time. Additive (blue/green safe): the old container ignores an index.
    version: 'c0008_housekeeping_indexes',
    up: `
CREATE INDEX IF NOT EXISTS login_codes_expires ON login_codes (expires_at);
CREATE INDEX IF NOT EXISTS sessions_expires ON sessions (expires_at);
CREATE INDEX IF NOT EXISTS email_tokens_expires ON email_tokens (expires_at);
CREATE INDEX IF NOT EXISTS rate_events_at ON rate_events (at);
CREATE INDEX IF NOT EXISTS retention_sends_claimed ON retention_sends (claimed_at);
CREATE INDEX IF NOT EXISTS comments_created ON comments (created_at, id);
CREATE INDEX IF NOT EXISTS users_created ON users (created_at, id)`,
  },
  {
    // The daily games on the account: one row per game and day a signed-in reader has played. Additive (blue/green
    // safe); goes with the account.
    version: 'c0009_game_days',
    up: `
CREATE TABLE IF NOT EXISTS game_days (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  game TEXT NOT NULL,
  day TEXT NOT NULL,
  progress INTEGER NOT NULL,
  done INTEGER NOT NULL,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, game, day)
)`,
  },
  {
    // The caravan's journey of a signed-in reader (path, fire, camp): one small document per account. Additive
    // (blue/green safe); goes with the account.
    version: 'c0010_caravan',
    up: `
CREATE TABLE IF NOT EXISTS caravan_journeys (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  state TEXT NOT NULL,
  updated_at INTEGER NOT NULL
)`,
  },
  {
    // «نشان‌های دودمانی»: the highest grade a signed-in reader holds of each medal, and whether its unlock was shown.
    // Additive (blue/green safe); goes with the account.
    version: 'c0011_medals',
    up: `
CREATE TABLE IF NOT EXISTS medal_awards (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  medal_id TEXT NOT NULL,
  grade INTEGER NOT NULL CHECK (grade BETWEEN 1 AND 3),
  awarded_at INTEGER NOT NULL,
  seen_at INTEGER,
  PRIMARY KEY (user_id, medal_id)
)`,
  },
  {
    // «پیشنهاد اصلاح»: a signed-in reader proposes a correction to a page; an admin accepts or rejects it.
    // Additive (blue/green safe). A proposal goes with the account that wrote it.
    version: 'c0012_contributions',
    up: `
CREATE TABLE IF NOT EXISTS contributions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  page TEXT NOT NULL,
  kind TEXT NOT NULL,
  quote TEXT NOT NULL DEFAULT '',
  proposal TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  admin_note TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  decided_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_contributions_user ON contributions (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_contributions_status ON contributions (status, created_at)`,
  },
  {
    // «انجمن»: posts and their answers (one table, a reply points at its parent), likes, bookmarks, tags, reports, and
    // when a reader last looked at their notifications. Additive (blue/green safe). Everything goes with the account.
    version: 'c0013_agora',
    up: `
CREATE TABLE IF NOT EXISTS posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  parent_id INTEGER REFERENCES posts (id) ON DELETE CASCADE,
  root_id INTEGER NOT NULL DEFAULT 0,
  depth INTEGER NOT NULL DEFAULT 0,
  path TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL,
  body_hash TEXT NOT NULL,
  topic TEXT NOT NULL DEFAULT '',
  state TEXT NOT NULL DEFAULT 'visible' CHECK (state IN ('visible', 'hidden', 'deleted')),
  like_count INTEGER NOT NULL DEFAULT 0,
  reply_count INTEGER NOT NULL DEFAULT 0,
  thread_count INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_parent ON posts (parent_id, id);
CREATE INDEX IF NOT EXISTS idx_posts_best ON posts (parent_id, like_count DESC, reply_count DESC, id);
CREATE INDEX IF NOT EXISTS idx_posts_hot ON posts (created_at) WHERE parent_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_posts_user ON posts (user_id, id DESC);
CREATE INDEX IF NOT EXISTS idx_posts_hash ON posts (body_hash, created_at);
CREATE TABLE IF NOT EXISTS post_likes (
  post_id INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_post_likes_recent ON post_likes (post_id, created_at);
CREATE TABLE IF NOT EXISTS post_bookmarks (
  post_id INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, post_id)
);
CREATE TABLE IF NOT EXISTS post_tags (
  post_id INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  tag TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (tag, post_id)
);
CREATE INDEX IF NOT EXISTS idx_post_tags_recent ON post_tags (created_at, tag);
CREATE TABLE IF NOT EXISTS post_reports (
  post_id INTEGER NOT NULL REFERENCES posts (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  resolved_at INTEGER,
  PRIMARY KEY (post_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_post_reports_open ON post_reports (resolved_at, post_id);
CREATE TABLE IF NOT EXISTS post_seen (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  seen_at INTEGER NOT NULL
)`,
  },
  {
    // «گنج‌نامه»: the traveller's place, one row per opened stage, the answer log, and the admin's stage switches.
    // Additive (blue/green safe). Everything goes with the account.
    version: 'c0014_ganj',
    up: `
CREATE TABLE IF NOT EXISTS ganj_players (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  started_at INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  stage INTEGER NOT NULL DEFAULT 1,
  finished_at INTEGER,
  flagged INTEGER NOT NULL DEFAULT 0,
  barred INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_ganj_players_last ON ganj_players (last_at);
CREATE TABLE IF NOT EXISTS ganj_stages (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  stage INTEGER NOT NULL,
  variant INTEGER NOT NULL DEFAULT 0,
  opened_at INTEGER NOT NULL,
  solved_at INTEGER,
  wrong INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  hints INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  PRIMARY KEY (user_id, stage)
);
CREATE TABLE IF NOT EXISTS ganj_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  stage INTEGER NOT NULL,
  at INTEGER NOT NULL,
  ok INTEGER NOT NULL,
  ms INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ganj_attempts_at ON ganj_attempts (at);
CREATE TABLE IF NOT EXISTS ganj_settings (
  stage INTEGER PRIMARY KEY,
  level INTEGER NOT NULL,
  closed INTEGER NOT NULL DEFAULT 0
)`,
  },
  {
    // «گنج‌نامه»: the difficulty a traveller chose (0 easy, 1 medium, 2 hard), the points of each solved stop, and
    // the fair-play numbers (suspicion, the one warning, points taken away, what the page noticed at an answer).
    // Additive, all with defaults, so the code of the previous release keeps working beside it; those already on
    // the road stay on medium. Stops solved before this have no points: the service counts them from their level.
    version: 'c0015_ganj_mode',
    up: `
ALTER TABLE ganj_players ADD COLUMN mode INTEGER NOT NULL DEFAULT 1;
ALTER TABLE ganj_players ADD COLUMN suspicion INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ganj_players ADD COLUMN warned INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ganj_players ADD COLUMN penalty INTEGER NOT NULL DEFAULT 0;
ALTER TABLE ganj_stages ADD COLUMN points INTEGER NOT NULL DEFAULT -1;
ALTER TABLE ganj_attempts ADD COLUMN sig INTEGER NOT NULL DEFAULT 0`,
  },
  {
    // «تخته‌نرد» and the games arena: one row per table (game) with its whole state as JSON and a version for
    // optimistic writes, one row per finished game and player (points, wins), and the people waiting for a random
    // opponent. Additive (blue/green safe). A deleted account leaves its games (seat emptied) and loses its results.
    version: 'c0016_arena',
    up: `
CREATE TABLE IF NOT EXISTS arena_games (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  game TEXT NOT NULL,
  mode TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL,
  seat0 INTEGER REFERENCES users (id) ON DELETE SET NULL,
  seat1 INTEGER REFERENCES users (id) ON DELETE SET NULL,
  seen0 INTEGER NOT NULL DEFAULT 0,
  seen1 INTEGER NOT NULL DEFAULT 0,
  state TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  started_at INTEGER,
  ended_at INTEGER,
  end_reason TEXT,
  winner INTEGER,
  mult INTEGER
);
CREATE INDEX IF NOT EXISTS idx_arena_games_seat0 ON arena_games (seat0, status);
CREATE INDEX IF NOT EXISTS idx_arena_games_seat1 ON arena_games (seat1, status);
CREATE INDEX IF NOT EXISTS idx_arena_games_status ON arena_games (status, updated_at);
CREATE TABLE IF NOT EXISTS arena_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  game TEXT NOT NULL,
  game_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  opp_id INTEGER,
  vs TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  won INTEGER NOT NULL,
  mult INTEGER NOT NULL DEFAULT 1,
  how TEXT NOT NULL,
  points INTEGER NOT NULL,
  at INTEGER NOT NULL,
  UNIQUE (game_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_arena_results_game_at ON arena_results (game, at);
CREATE INDEX IF NOT EXISTS idx_arena_results_user ON arena_results (user_id, game, at);
CREATE TABLE IF NOT EXISTS arena_queue (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  game TEXT NOT NULL,
  since INTEGER NOT NULL,
  seen INTEGER NOT NULL,
  code TEXT
)`,
  },
  {
    // «مسیر خواننده» and the wider social layer. Additive (blue/green safe): new tables, and new columns with defaults.
    //  - page_views: one row per page opened in a visit, with the page before and after it, the attentive time and the
    //    furthest point seen. No IP, no user agent, no cookie id; the account only when the reader is signed in, and
    //    the rows go with the account.
    //  - page_titles: a readable name for a path, as the page itself showed it.
    //  - follow_requests: asking to follow a private profile.
    //  - users: what a public profile shows (favorites, liked posts) and the reader's «do not keep my path».
    version: 'c0017_journey_social',
    up: `
CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visit_id TEXT NOT NULL,
  seq INTEGER NOT NULL,
  user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  prev_path TEXT,
  next_path TEXT,
  ref_host TEXT,
  device TEXT NOT NULL DEFAULT '',
  started_at INTEGER NOT NULL,
  day TEXT NOT NULL,
  ms INTEGER NOT NULL DEFAULT 0,
  scroll INTEGER NOT NULL DEFAULT 0,
  UNIQUE (visit_id, seq)
);
CREATE INDEX IF NOT EXISTS idx_page_views_time ON page_views (started_at);
CREATE INDEX IF NOT EXISTS idx_page_views_path ON page_views (path, started_at);
CREATE INDEX IF NOT EXISTS idx_page_views_user ON page_views (user_id, started_at) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_page_views_entry ON page_views (started_at) WHERE seq = 0;
CREATE TABLE IF NOT EXISTS page_titles (
  path TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS follow_requests (
  requester_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  target_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (requester_id, target_id),
  CHECK (requester_id <> target_id)
);
CREATE INDEX IF NOT EXISTS idx_follow_requests_target ON follow_requests (target_id, created_at);
CREATE INDEX IF NOT EXISTS idx_follows_followee_at ON follows (followee_id, created_at);
CREATE INDEX IF NOT EXISTS idx_follows_follower_at ON follows (follower_id, created_at);
CREATE INDEX IF NOT EXISTS idx_post_likes_user ON post_likes (user_id, created_at);
ALTER TABLE users ADD COLUMN show_favorites INTEGER NOT NULL DEFAULT 1;
ALTER TABLE users ADD COLUMN show_likes INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN journey_off INTEGER NOT NULL DEFAULT 0`,
  },
  {
    // «مخاطبان»: the facts of each visit (address, place, machine, clock) and the steps taken inside a feature
    version: 'c0018_audience',
    up: `
CREATE TABLE IF NOT EXISTS visit_facts (
  visit_id TEXT PRIMARY KEY,
  user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
  started_at INTEGER NOT NULL,
  day TEXT NOT NULL,
  ip TEXT,
  country TEXT,
  region TEXT,
  city TEXT,
  ip_zone TEXT,
  device TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL DEFAULT '',
  os_version TEXT NOT NULL DEFAULT '',
  browser TEXT NOT NULL DEFAULT '',
  browser_version TEXT NOT NULL DEFAULT '',
  zone TEXT,
  lang TEXT,
  screen TEXT,
  net TEXT NOT NULL DEFAULT 'unknown',
  source TEXT,
  medium TEXT,
  campaign TEXT
);
CREATE INDEX IF NOT EXISTS idx_visit_facts_time ON visit_facts (started_at);
CREATE INDEX IF NOT EXISTS idx_visit_facts_place ON visit_facts (country, city, started_at);
CREATE INDEX IF NOT EXISTS idx_visit_facts_user ON visit_facts (user_id, started_at) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_visit_facts_ip ON visit_facts (ip, started_at) WHERE ip IS NOT NULL;
CREATE TABLE IF NOT EXISTS feature_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visit_id TEXT,
  user_id INTEGER REFERENCES users (id) ON DELETE CASCADE,
  feature TEXT NOT NULL,
  step TEXT NOT NULL,
  detail TEXT,
  path TEXT,
  at INTEGER NOT NULL,
  day TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_feature_events_feature ON feature_events (feature, at);
CREATE INDEX IF NOT EXISTS idx_feature_events_time ON feature_events (at);
CREATE INDEX IF NOT EXISTS idx_feature_events_visit ON feature_events (visit_id) WHERE visit_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_feature_events_user ON feature_events (user_id, at) WHERE user_id IS NOT NULL`,
  },
  {
    // «دوئل دوستان» (docs/duel.md): a duel is a code and the seed of its five questions; a play is one reader's
    // answers to them. No account is needed: a player is a random key kept in the browser, and a name only when
    // the reader writes one. Additive (blue/green safe). Old duels are swept by the service.
    version: 'c0030_duel',
    up: `
CREATE TABLE IF NOT EXISTS duels (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  seed INTEGER NOT NULL,
  host TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_duels_created ON duels (created_at);
CREATE TABLE IF NOT EXISTS duel_plays (
  duel_id INTEGER NOT NULL REFERENCES duels (id) ON DELETE CASCADE,
  player TEXT NOT NULL,
  name TEXT,
  picks TEXT NOT NULL,
  score INTEGER NOT NULL,
  ms INTEGER NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (duel_id, player)
)`,
  },
  {
    // «جام جمعه» (docs/cup.md): a cup is a Friday and the seed of its ten questions, made when its first player
    // comes (so the questions cannot be known before the doors open); a play is one reader's answers. No account:
    // a player is a random key kept in the browser. `pub` is the play's public name in links and cards.
    // Additive (blue/green safe).
    version: 'c0031_cup',
    up: `
CREATE TABLE IF NOT EXISTS cups (
  week TEXT PRIMARY KEY,
  seed INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS cup_plays (
  week TEXT NOT NULL REFERENCES cups (week) ON DELETE CASCADE,
  player TEXT NOT NULL,
  pub TEXT NOT NULL UNIQUE,
  name TEXT,
  started_at INTEGER NOT NULL,
  picks TEXT,
  score INTEGER,
  ms INTEGER,
  done_at INTEGER,
  PRIMARY KEY (week, player)
);
CREATE INDEX IF NOT EXISTS idx_cup_plays_rank ON cup_plays (week, score DESC, ms, done_at) WHERE done_at IS NOT NULL`,
  },  {
    // The panel's team (docs/accounts.md, "Roles and permissions"): one row per member given a role in the panel, and
    // the audit log of every change made to a reader or to the team. The database keeps the one-super-admin rule on
    // its own: a unique index lets only one row hold the role, and two triggers refuse to delete or demote it (so a
    // reader's deletion cascading here cannot remove it either). Additive (blue/green safe), every statement repeatable.
    version: 'c0032_admin_roles',
    up: `
CREATE TABLE IF NOT EXISTS admin_roles (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'moderator', 'editor', 'user')),
  permissions TEXT NOT NULL DEFAULT '[]',
  granted_by INTEGER REFERENCES users (id) ON DELETE SET NULL,
  granted_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS admin_roles_one_super ON admin_roles (role) WHERE role = 'super_admin';
CREATE TRIGGER IF NOT EXISTS admin_roles_keep_super BEFORE DELETE ON admin_roles WHEN OLD.role = 'super_admin' BEGIN SELECT RAISE(ABORT, 'super_admin_protected'); END;
CREATE TRIGGER IF NOT EXISTS admin_roles_no_demote BEFORE UPDATE OF role ON admin_roles WHEN OLD.role = 'super_admin' AND NEW.role <> 'super_admin' BEGIN SELECT RAISE(ABORT, 'super_admin_protected'); END;
CREATE TABLE IF NOT EXISTS admin_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  target_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  detail TEXT,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_audit_target ON admin_audit (target_id, id);
CREATE INDEX IF NOT EXISTS admin_audit_at ON admin_audit (at)`,
    pg: [
      `CREATE OR REPLACE FUNCTION admin_roles_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD.role = 'super_admin' AND (TG_OP = 'DELETE' OR NEW.role <> 'super_admin') THEN RAISE EXCEPTION 'super_admin_protected'; END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END $$`,
      'DROP TRIGGER IF EXISTS admin_roles_keep_super ON admin_roles',
      'CREATE TRIGGER admin_roles_keep_super BEFORE DELETE OR UPDATE OF role ON admin_roles FOR EACH ROW EXECUTE FUNCTION admin_roles_guard()',
    ],
  },
  {
    // «کلاس من» (docs/class.md): a class is a code, a name and the hash of its teacher's key; lessons are a topic
    // and a seed; a student is a random key kept in the browser and the first name they wrote; a result keeps the
    // first and the best score of a student in a lesson. Additive (blue/green safe). Idle classes are swept.
    version: 'c0032_class',
    up: `
CREATE TABLE IF NOT EXISTS classes (
  code TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL,
  title TEXT NOT NULL,
  teacher TEXT,
  maker TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  touched_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_classes_maker ON classes (maker, created_at);
CREATE TABLE IF NOT EXISTS class_lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL REFERENCES classes (code) ON DELETE CASCADE,
  topic TEXT NOT NULL,
  seed INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_class_lessons_code ON class_lessons (code, id);
CREATE TABLE IF NOT EXISTS class_students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL REFERENCES classes (code) ON DELETE CASCADE,
  player TEXT NOT NULL,
  name TEXT NOT NULL,
  joined_at INTEGER NOT NULL,
  UNIQUE (code, player)
);
CREATE TABLE IF NOT EXISTS class_results (
  lesson_id INTEGER NOT NULL REFERENCES class_lessons (id) ON DELETE CASCADE,
  student_id INTEGER NOT NULL REFERENCES class_students (id) ON DELETE CASCADE,
  first_score INTEGER NOT NULL,
  best_score INTEGER NOT NULL,
  total INTEGER NOT NULL,
  tries INTEGER NOT NULL,
  first_at INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  PRIMARY KEY (lesson_id, student_id)
)`,
  },
  {
    // Unified, PostgreSQL-migration-ready game play & match telemetry log for /games and /admin/games.
    // Standard SQL types, CHECK constraints, epoch-ms timestamps (BIGINT in Postgres), nullable FKs and composite
    // analytics indexes. Privacy-safe: stores no raw IP addresses, only coarse country/city/device and hashed keys.
    // Additive (blue/green safe), every statement repeatable.
    version: 'c0033_game_plays',
    up: `
CREATE TABLE IF NOT EXISTS game_plays (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  play_key TEXT NOT NULL UNIQUE,
  game_id TEXT NOT NULL,
  player_key TEXT NOT NULL,
  user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  opponent_user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  opponent_key TEXT,
  arena_game_id INTEGER REFERENCES arena_games (id) ON DELETE SET NULL,
  match_code TEXT,
  mode TEXT NOT NULL DEFAULT 'solo' CHECK (mode IN ('solo', 'bot', 'friend', 'random', 'daily', 'quiz')),
  outcome TEXT NOT NULL DEFAULT 'started' CHECK (outcome IN ('started', 'completed', 'win', 'loss', 'draw', 'abandoned')),
  end_reason TEXT CHECK (end_reason IS NULL OR end_reason IN ('win', 'bear', 'resign', 'timeout', 'idle', 'draw', 'completed')),
  level INTEGER CHECK (level IS NULL OR (level >= 1 AND level <= 3)),
  score INTEGER,
  moves_count INTEGER,
  duration_ms INTEGER,
  country_code TEXT,
  region TEXT,
  city TEXT,
  device_kind TEXT CHECK (device_kind IS NULL OR device_kind IN ('mobile', 'tablet', 'desktop')),
  meta_json TEXT,
  created_at INTEGER NOT NULL,
  finished_at INTEGER
);
CREATE INDEX IF NOT EXISTS idx_game_plays_game_time ON game_plays (game_id, created_at);
CREATE INDEX IF NOT EXISTS idx_game_plays_game_player ON game_plays (game_id, player_key);
CREATE INDEX IF NOT EXISTS idx_game_plays_time ON game_plays (created_at);
CREATE INDEX IF NOT EXISTS idx_game_plays_user ON game_plays (user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_game_plays_opponent ON game_plays (opponent_user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_game_plays_country ON game_plays (country_code, created_at);
CREATE INDEX IF NOT EXISTS idx_game_plays_arena ON game_plays (arena_game_id);
CREATE INDEX IF NOT EXISTS idx_game_plays_match_code ON game_plays (match_code)`,
  },
  {
    // Linked social identities (Telegram Login Widget, GitHub OAuth). Additive (blue/green safe).
    version: 'c0034_social_accounts',
    up: `
CREATE TABLE IF NOT EXISTS social_accounts (
  provider TEXT NOT NULL,
  provider_user_id TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  username TEXT,
  display_name TEXT,
  avatar_url TEXT,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (provider, provider_user_id)
);
CREATE INDEX IF NOT EXISTS social_accounts_user ON social_accounts (user_id)`,
  },
  {
    // Admin Email Campaigns Studio: reusable dynamic templates, run history, per-recipient delivery log for cooldowns,
    // and one-click marketing unsubscribes. Additive (blue/green safe), every statement repeatable.
    version: 'c0035_email_campaigns',
    up: `
CREATE TABLE IF NOT EXISTS email_campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  template_id TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'classic-gold',
  enabled INTEGER NOT NULL DEFAULT 0,
  subject TEXT NOT NULL,
  intro TEXT NOT NULL DEFAULT '',
  footer_note TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT '',
  cta_url TEXT NOT NULL DEFAULT '',
  segment TEXT NOT NULL DEFAULT 'all_verified',
  schedule_kind TEXT NOT NULL DEFAULT 'manual',
  schedule_weekday INTEGER NOT NULL DEFAULT 5,
  schedule_hour INTEGER NOT NULL DEFAULT 9,
  schedule_timezone TEXT NOT NULL DEFAULT 'Asia/Tehran',
  min_days_between_sends INTEGER NOT NULL DEFAULT 7,
  options_json TEXT NOT NULL DEFAULT '{}',
  last_run_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS campaign_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL REFERENCES email_campaigns (id) ON DELETE CASCADE,
  trigger_kind TEXT NOT NULL CHECK (trigger_kind IN ('manual', 'scheduled')),
  status TEXT NOT NULL CHECK (status IN ('completed', 'partial', 'failed')),
  eligible_count INTEGER NOT NULL DEFAULT 0,
  sent_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  skipped_count INTEGER NOT NULL DEFAULT 0,
  started_at INTEGER NOT NULL,
  finished_at INTEGER,
  error_summary TEXT
);
CREATE INDEX IF NOT EXISTS idx_campaign_runs_campaign ON campaign_runs (campaign_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_campaign_runs_started ON campaign_runs (started_at DESC);
CREATE TABLE IF NOT EXISTS campaign_deliveries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL REFERENCES email_campaigns (id) ON DELETE CASCADE,
  run_id INTEGER REFERENCES campaign_runs (id) ON DELETE SET NULL,
  recipient_email TEXT NOT NULL,
  user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'skipped')),
  error TEXT,
  sent_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_campaign_deliveries_cooldown ON campaign_deliveries (campaign_id, recipient_email, status, sent_at);
CREATE INDEX IF NOT EXISTS idx_campaign_deliveries_run ON campaign_deliveries (run_id);
CREATE TABLE IF NOT EXISTS campaign_unsubscribes (
  email TEXT PRIMARY KEY,
  reason TEXT,
  unsubscribed_at INTEGER NOT NULL
)`,
  },
  {
    // PostgreSQL has no hidden row number. Two tables break a tie of equal times by «the row written last», so there
    // they get a real column of the same name and meaning, and the queries read the same on both engines.
    version: 'c0036_pg_rowid',
    up: '',
    pgOnly: true,
    pg: [
      'ALTER TABLE login_codes ADD COLUMN IF NOT EXISTS rowid BIGINT GENERATED ALWAYS AS IDENTITY',
      'ALTER TABLE email_tokens ADD COLUMN IF NOT EXISTS rowid BIGINT GENERATED ALWAYS AS IDENTITY',
    ],
  },
  commonColumns(),
  {
    // What is left of log rows once they are older than their window (docs/data-architecture.md, section 4): one small
    // row per day and page, and per day and step, kept for good. `member` is 1 for rows of signed-in readers. A row
    // is written in the same transaction that deletes the raw rows it sums, so a number is never counted twice.
    version: 'c0038_log_rollups',
    up: `CREATE TABLE IF NOT EXISTS page_daily (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  member INTEGER NOT NULL DEFAULT 0,
  views INTEGER NOT NULL DEFAULT 0,
  visits INTEGER NOT NULL DEFAULT 0,
  ms INTEGER NOT NULL DEFAULT 0,
  timed INTEGER NOT NULL DEFAULT 0,
  scroll INTEGER NOT NULL DEFAULT 0,
  entries INTEGER NOT NULL DEFAULT 0,
  exits INTEGER NOT NULL DEFAULT 0,
  bounces INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (day, path, member)
);
CREATE INDEX IF NOT EXISTS idx_page_daily_path ON page_daily (path, day);
CREATE TABLE IF NOT EXISTS feature_daily (
  day TEXT NOT NULL,
  feature TEXT NOT NULL,
  step TEXT NOT NULL,
  member INTEGER NOT NULL DEFAULT 0,
  events INTEGER NOT NULL DEFAULT 0,
  visits INTEGER NOT NULL DEFAULT 0,
  first_at INTEGER NOT NULL,
  last_at INTEGER NOT NULL,
  PRIMARY KEY (day, feature, step, member)
)`,
  },
  {
    // «ویژهٔ اعضا»: the admin's switch for each members-only door, and the ghazals a member drew («دفتر فال»).
    // Additive (blue/green safe).
    version: 'c0041_member_gates',
    up: `CREATE TABLE IF NOT EXISTS member_gates (
  id TEXT PRIMARY KEY,
  enabled INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL,
  updated_by INTEGER REFERENCES users (id) ON DELETE SET NULL
);
CREATE TABLE IF NOT EXISTS fal_draws (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  ghazal INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_fal_draws_user ON fal_draws (user_id, at)`,
  },
  {
    // «سلامت سامانه»: one row per minute of the site's own health (requests, errors, answer times, memory, disk, database),
    // kept for 8 days so the admin's charts show an hour, a day and a week. No path, address or user in it.
    // Additive (blue/green safe).
    version: 'c0042_health_samples',
    up: `
CREATE TABLE IF NOT EXISTS health_samples (
  t INTEGER PRIMARY KEY,
  requests INTEGER NOT NULL DEFAULT 0,
  errors INTEGER NOT NULL DEFAULT 0,
  slow INTEGER NOT NULL DEFAULT 0,
  ms_sum INTEGER NOT NULL DEFAULT 0,
  hist TEXT NOT NULL DEFAULT '',
  rss INTEGER,
  disk_free INTEGER,
  pg_conn INTEGER,
  pg_max INTEGER,
  pg_size INTEGER
)`,
  },
  {
    // Games now take points for a loss (docs/leaderboards.md). Earlier losses were stored as 0: give them the same
    // penalty (against a person -4; against the computer -2 / -1 / 0 by strength). Draws and early stops stay 0.
    // Only rows older than the cutoff (2026-12-29 00:00 UTC, after this ships) are touched, so a loss written by the
    // new code and capped at 0 is never rewritten, and running it twice changes nothing more.
    // Undo: UPDATE arena_results SET points = 0 WHERE won = 0 AND points < 0 AND at < 1798502400000
    version: 'c0043_arena_loss_points',
    up: `UPDATE arena_results SET points = CASE WHEN vs = 'bot' THEN CASE level WHEN 1 THEN -2 WHEN 2 THEN -1 ELSE 0 END ELSE -4 END
WHERE won = 0 AND points = 0 AND how <> 'draw' AND at < 1798502400000`,
  },
  {
    // «دفتر من» on the account: underlined sentences, and the marks of removed ones. Additive (blue/green safe).
    version: 'c0046_notebook',
    up: `CREATE TABLE IF NOT EXISTS notebook_notes (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  note_id TEXT NOT NULL,
  path TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  at INTEGER NOT NULL,
  step INTEGER NOT NULL DEFAULT 0,
  last INTEGER NOT NULL,
  gone INTEGER,
  PRIMARY KEY (user_id, note_id)
)`,
  },
  {
    // «از راوی بپرس»: members' questions (the day's cap, and what readers look for). Additive (blue/green safe).
    version: 'c0047_narrator',
    up: `CREATE TABLE IF NOT EXISTS narrator_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  question TEXT NOT NULL,
  hits INTEGER NOT NULL,
  top TEXT,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_narrator_questions_user ON narrator_questions (user_id, at);
CREATE INDEX IF NOT EXISTS idx_narrator_questions_at ON narrator_questions (at)`,
  },
  {
    // «دعوت دوستان»: who came by whose link. Additive (blue/green safe).
    version: 'c0048_invites',
    up: `CREATE TABLE IF NOT EXISTS invites (
  invitee_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  inviter_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_invites_inviter ON invites (inviter_id)`,
  },
  {
    // «هفت روز با ایران»: the day a member finished the course. Additive (blue/green safe).
    version: 'c0049_course',
    up: `CREATE TABLE IF NOT EXISTS course_done (
  user_id INTEGER PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  at INTEGER NOT NULL
)`,
  },
  {
    // «رأی اعضا»: one vote per member per poll. Additive (blue/green safe).
    version: 'c0050_poll_votes',
    up: `CREATE TABLE IF NOT EXISTS poll_votes (
  poll_id TEXT NOT NULL,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  choice TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (poll_id, user_id)
)`,
  },
  {
    // «نامه می‌رسد»: the day a member began each series. Additive (blue/green safe).
    version: 'c0051_replay',
    up: `CREATE TABLE IF NOT EXISTS replay_journeys (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  series TEXT NOT NULL,
  start TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (user_id, series)
)`,
  },
]
