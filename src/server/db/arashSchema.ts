/* The whole database of «آرش کمانگیر», made once (migration c0060_arash) for the finished game, not for version one.
 * Later versions change code and content, not these tables. What makes that possible:
 *
 *   - Content is not in the database. Stages, enemies, arrows, upgrades and titles live in code (src/lib/arash/content.ts)
 *     under a RULESET number; a row only names them by a text key (stage_key, item_key, board_key…). A new stage, a new
 *     arrow, a new board or a new currency is a new key, never a new column.
 *   - Words that will grow (mode, kind, status, reason, currency, difficulty) are plain TEXT checked in code, with no
 *     CHECK in the database, so a new value needs no migration.
 *   - Every table has a `*_json` column for what a later version wants to keep beside the fixed columns.
 *   - A run keeps its seed, the ruleset and engine it was played under, the player's loadout at that moment and the
 *     whole input log, so any run can be played again and judged again, years later, by the rules of its own day.
 *   - Money-like things (feathers and any later currency) are a ledger of signed lines with a unique idempotency key;
 *     a balance is only ever the sum of its lines.
 *   - One tournament model covers the weekly cup, Tirgan, the daily shot, private rooms between friends and one-to-one
 *     duels: they differ in `kind` and `rules_json`, not in tables.
 *
 * Records carry id, uuid, created_at, updated_at and deleted_at (docs/database.md). Two tables are `lean` (no uuid, no
 * deleted_at) because they hold nothing of their own: arash_run_inputs is the payload of a run, and arash_standings and
 * arash_balances are caches that can be rebuilt from runs and from the ledger. Times are epoch milliseconds. */
import { recordTables, type Migration } from './ddl'

const player = 'player_id INTEGER NOT NULL REFERENCES arash_players(id) ON DELETE CASCADE'

export const arashMigration = (): Migration => recordTables('c0060_arash', [
  {
    /* one row per reader who has opened the game: the profile and the running totals */
    name: 'arash_players',
    columns: `
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  standing TEXT NOT NULL DEFAULT 'ok',
  feathers_earned INTEGER NOT NULL DEFAULT 0,
  total_score INTEGER NOT NULL DEFAULT 0,
  best_range INTEGER NOT NULL DEFAULT 0,
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  rating INTEGER NOT NULL DEFAULT 0,
  runs INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  kills INTEGER NOT NULL DEFAULT 0,
  shots INTEGER NOT NULL DEFAULT 0,
  hits INTEGER NOT NULL DEFAULT 0,
  play_ms INTEGER NOT NULL DEFAULT 0,
  streak_days INTEGER NOT NULL DEFAULT 0,
  streak_day TEXT,
  title_key TEXT,
  skin_key TEXT,
  clan_key TEXT,
  country TEXT,
  last_played_at INTEGER,
  finished_at INTEGER,
  settings_json TEXT NOT NULL DEFAULT '{}',
  campaign_json TEXT NOT NULL DEFAULT '{}',
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: ['CREATE INDEX IF NOT EXISTS arash_players_score ON arash_players (total_score DESC)'],
  },
  {
    /* the best a player has done in each stage, per difficulty; `feathers` is a bit set (1 done, 2 guarded, 4 challenge) */
    name: 'arash_progress',
    columns: `
  ${player},
  stage_key TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'normal',
  feathers INTEGER NOT NULL DEFAULT 0,
  best_score INTEGER NOT NULL DEFAULT 0,
  best_run_id INTEGER,
  best_life INTEGER NOT NULL DEFAULT 0,
  best_objective INTEGER NOT NULL DEFAULT 0,
  best_range INTEGER NOT NULL DEFAULT 0,
  best_ticks INTEGER,
  people_saved INTEGER NOT NULL DEFAULT 0,
  plays INTEGER NOT NULL DEFAULT 0,
  wins INTEGER NOT NULL DEFAULT 0,
  first_won_at INTEGER,
  last_played_at INTEGER,
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    constraints: ['UNIQUE (player_id, stage_key, difficulty)'],
  },
  {
    /* everything a player owns or has levelled: upgrades (kind 'track'), arrows, skins, bows, charms, consumables */
    name: 'arash_inventory',
    columns: `
  ${player},
  kind TEXT NOT NULL,
  item_key TEXT NOT NULL,
  level INTEGER NOT NULL DEFAULT 0,
  qty INTEGER NOT NULL DEFAULT 0,
  equipped INTEGER NOT NULL DEFAULT 0,
  source TEXT,
  expires_at INTEGER,
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    constraints: ['UNIQUE (player_id, kind, item_key)'],
  },
  {
    /* every gain and spend of every currency, one signed line each; `idem_key` makes a line happen once */
    name: 'arash_ledger',
    columns: `
  ${player},
  currency TEXT NOT NULL,
  delta INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  reason TEXT NOT NULL,
  ref_kind TEXT,
  ref_key TEXT,
  idem_key TEXT UNIQUE,
  admin_id INTEGER,
  note TEXT,
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: ['CREATE INDEX IF NOT EXISTS arash_ledger_player ON arash_ledger (player_id, currency, id)'],
  },
  {
    /* the sum of a player's ledger per currency, kept beside it so a page does not add lines up */
    name: 'arash_balances', lean: true,
    columns: `
  ${player},
  currency TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0`,
    constraints: ['UNIQUE (player_id, currency)'],
  },
  {
    /* one play of one stage, from the moment the server hands out its seed to the server's own verdict */
    name: 'arash_runs',
    columns: `
  code TEXT NOT NULL UNIQUE,
  ${player},
  stage_key TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'normal',
  mode TEXT NOT NULL DEFAULT 'campaign',
  seed INTEGER NOT NULL,
  ruleset_version INTEGER NOT NULL,
  engine_version INTEGER NOT NULL,
  client_build TEXT,
  loadout_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'started',
  outcome TEXT,
  reject_reason TEXT,
  claimed_score INTEGER,
  score INTEGER NOT NULL DEFAULT 0,
  feathers INTEGER NOT NULL DEFAULT 0,
  life_left INTEGER,
  objective_left INTEGER,
  people_saved INTEGER,
  range_px INTEGER,
  waves INTEGER,
  ticks INTEGER,
  shots INTEGER,
  hits INTEGER,
  heads INTEGER,
  trues INTEGER,
  kills INTEGER,
  combo_max INTEGER,
  wall_ms INTEGER,
  started_at INTEGER NOT NULL,
  submitted_at INTEGER,
  verified_at INTEGER,
  expires_at INTEGER,
  tournament_id INTEGER,
  season_key TEXT,
  daily_day TEXT,
  opponent_run_id INTEGER,
  device TEXT,
  country TEXT,
  ip_hash TEXT,
  input_events INTEGER,
  input_sha256 TEXT,
  stats_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: [
      'CREATE INDEX IF NOT EXISTS arash_runs_player ON arash_runs (player_id, started_at)',
      'CREATE INDEX IF NOT EXISTS arash_runs_stage ON arash_runs (stage_key, difficulty, status, score DESC)',
      'CREATE INDEX IF NOT EXISTS arash_runs_status ON arash_runs (status, started_at)',
      'CREATE INDEX IF NOT EXISTS arash_runs_tournament ON arash_runs (tournament_id, score DESC)',
    ],
  },
  {
    /* the input log of a run: what makes it replayable. `encoding` names how `payload` is written */
    name: 'arash_run_inputs', lean: true,
    columns: `
  run_id INTEGER NOT NULL UNIQUE REFERENCES arash_runs(id) ON DELETE CASCADE,
  encoding TEXT NOT NULL DEFAULT 'json-flat4',
  events INTEGER NOT NULL DEFAULT 0,
  sha256 TEXT,
  payload TEXT NOT NULL`,
  },
  {
    /* what the anti-cheat noticed about a run, and what a moderator decided */
    name: 'arash_run_flags',
    columns: `
  run_id INTEGER NOT NULL REFERENCES arash_runs(id) ON DELETE CASCADE,
  ${player},
  reason TEXT NOT NULL,
  severity INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'open',
  decision TEXT,
  reviewed_by INTEGER,
  reviewed_at INTEGER,
  detail_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: ['CREATE INDEX IF NOT EXISTS arash_run_flags_open ON arash_run_flags (status, severity, id)', 'CREATE INDEX IF NOT EXISTS arash_run_flags_player ON arash_run_flags (player_id)'],
  },
  {
    /* a season: a stretch of time with its own boards and rewards */
    name: 'arash_seasons',
    columns: `
  season_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'season',
  status TEXT NOT NULL DEFAULT 'draft',
  starts_at INTEGER,
  ends_at INTEGER,
  rules_json TEXT NOT NULL DEFAULT '{}',
  rewards_json TEXT NOT NULL DEFAULT '{}'`,
  },
  {
    /* every contest: weekly cup, Tirgan, the daily shot, a private room, a duel. Everyone plays the same stage and seed */
    name: 'arash_tournaments',
    columns: `
  code TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  visibility TEXT NOT NULL DEFAULT 'public',
  status TEXT NOT NULL DEFAULT 'draft',
  stage_key TEXT NOT NULL,
  difficulty TEXT NOT NULL DEFAULT 'normal',
  seed INTEGER NOT NULL,
  ruleset_version INTEGER NOT NULL,
  scoring TEXT NOT NULL DEFAULT 'best',
  max_attempts INTEGER NOT NULL DEFAULT 0,
  max_players INTEGER NOT NULL DEFAULT 0,
  entry_cost INTEGER NOT NULL DEFAULT 0,
  entry_currency TEXT,
  owner_player_id INTEGER,
  season_key TEXT,
  opens_at INTEGER,
  closes_at INTEGER,
  settled_at INTEGER,
  rules_json TEXT NOT NULL DEFAULT '{}',
  prizes_json TEXT NOT NULL DEFAULT '{}',
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: ['CREATE INDEX IF NOT EXISTS arash_tournaments_open ON arash_tournaments (status, kind, closes_at)'],
  },
  {
    name: 'arash_tournament_entries',
    columns: `
  tournament_id INTEGER NOT NULL REFERENCES arash_tournaments(id) ON DELETE CASCADE,
  ${player},
  team_key TEXT,
  status TEXT NOT NULL DEFAULT 'joined',
  attempts INTEGER NOT NULL DEFAULT 0,
  best_score INTEGER NOT NULL DEFAULT 0,
  best_run_id INTEGER,
  best_at INTEGER,
  final_rank INTEGER,
  prize_json TEXT NOT NULL DEFAULT '{}'`,
    constraints: ['UNIQUE (tournament_id, player_id)'],
    indexes: ['CREATE INDEX IF NOT EXISTS arash_tournament_entries_rank ON arash_tournament_entries (tournament_id, best_score DESC, best_at)'],
  },
  {
    /* every leaderboard: a board is a key ('total', 'stage:amol', 'range', 'tournament:…'), a period is a key ('all', 'w:2026-53') */
    name: 'arash_standings', lean: true,
    columns: `
  board_key TEXT NOT NULL,
  period_key TEXT NOT NULL DEFAULT 'all',
  ${player},
  score INTEGER NOT NULL DEFAULT 0,
  tiebreak INTEGER NOT NULL DEFAULT 0,
  run_id INTEGER,
  achieved_at INTEGER NOT NULL`,
    constraints: ['UNIQUE (board_key, period_key, player_id)'],
    indexes: ['CREATE INDEX IF NOT EXISTS arash_standings_rank ON arash_standings (board_key, period_key, score DESC, achieved_at)'],
  },
  {
    /* achievements and quests: progress toward one, and when it was reached and collected */
    name: 'arash_achievements',
    columns: `
  ${player},
  achievement_key TEXT NOT NULL,
  period_key TEXT NOT NULL DEFAULT 'all',
  progress INTEGER NOT NULL DEFAULT 0,
  tier INTEGER NOT NULL DEFAULT 0,
  unlocked_at INTEGER,
  claimed_at INTEGER,
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    constraints: ['UNIQUE (player_id, achievement_key, period_key)'],
  },
  {
    /* something owed to a player (a tournament prize, a season reward, a daily gift, a gift from an admin) until collected */
    name: 'arash_rewards',
    columns: `
  ${player},
  source_kind TEXT NOT NULL,
  source_key TEXT,
  kind TEXT NOT NULL,
  item_key TEXT,
  amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'granted',
  claimed_at INTEGER,
  expires_at INTEGER,
  idem_key TEXT UNIQUE,
  meta_json TEXT NOT NULL DEFAULT '{}'`,
    indexes: ['CREATE INDEX IF NOT EXISTS arash_rewards_player ON arash_rewards (player_id, status)'],
  },
  {
    /* the rulesets that have ever been live: which numbers a run of that version was played under */
    name: 'arash_rulesets',
    columns: `
  version INTEGER NOT NULL UNIQUE,
  engine_version INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'live',
  content_sha256 TEXT,
  notes TEXT,
  released_at INTEGER,
  retired_at INTEGER,
  data_json TEXT NOT NULL DEFAULT '{}'`,
  },
  {
    /* switches an admin can turn without a release: a closed stage, an event multiplier, a message of the day */
    name: 'arash_config',
    columns: `
  config_key TEXT NOT NULL UNIQUE,
  value_json TEXT NOT NULL DEFAULT 'null',
  note TEXT,
  updated_by INTEGER`,
  },
])
