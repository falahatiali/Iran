# آرش کمانگیر (`/games/arash`)

A single-player action game: Arash defends what stands behind a wall with bow, sword and shield, and in the last
stage becomes the arrow that marks the border. Version one. Playing needs an account, because the server judges and
keeps every run.

## Layers (AGENTS.md)

- **Historical evidence:** none is claimed. The page says so in a labelled line («روایتِ بازی»).
- **Game narrative:** stage names, enemies, the chief, the river and every line of story are the game's own.
- **Open gap:** the legend's sources were not read for this version. Encyclopaedia Iranica, «ĀRAŠ»
  (iranicaonline.org/articles/aras-avestan-erexsa), refused automated reading (HTTP 403). Until someone reads it and
  the primary texts, no line of the game may be presented as what a source says. The river in the last stage is
  labelled only «رود» for the same reason.
- **Art:** `public/games/arash/*.webp` are the owner's own generated paintings, converted to WebP (about 630 KB in
  all). They load only when a stage is opened.

## What is built, and what is not

Built: stages 1 to 4 (sieges, all on the one fortress painting under four lights) and stage 12 (the flight); nine
enemy kinds; four arrows; three upgrade tracks paid in feathers; titles; boards (all stages, each stage, range);
keyboard, mouse and touch; sounds made in the browser.

Not built yet (the database already has room for all of it): stages 5 to 11 (shown as «به‌زودی»), difficulties,
tournaments and the daily shot, seasons, achievements, rewards, skins, an admin page for runs and flags, and a
place in the site-wide hall of fame.

## Determinism and judging

`src/lib/arash/sim.ts` is the whole game as a pure function of (stage, seed, loadout, input log): a fixed step of
1/60 s, a seeded generator, whole-number inputs, and only arithmetic that every engine computes the same way
(`math.ts` has its own sine). The page records `[tick, command, a, b]` per action (`replay.ts`).

1. `arashStart`: the server checks the stage is open, picks the seed, writes the run with the ruleset, engine and
   the player's loadout at that moment.
2. The page plays and sends only the log.
3. `arashSubmit`: the server takes the run once (`started` to `verifying`), validates the log, replays it, refuses a
   run handed in faster than it could be played, and writes its own result in one transaction: the run, the log,
   progress, feathers, the player's totals and the boards. A claimed score is only compared; a difference is a flag.

A number the simulation reads changes only with a new `RULESET` (content) or `ENGINE` (code). A run is always judged
by the version it was started under; a server that no longer carries that version refuses it.

## Database (migration `c0060_arash`, `src/server/db/arashSchema.ts`)

Designed once for the finished game. Content lives in code under a ruleset number and rows name it by text keys;
growing words (mode, kind, status, currency, difficulty) are TEXT checked in code, with no CHECK constraint; every
table has a JSON column. So a new stage, arrow, currency, board or kind of contest needs no migration.

| Table | Holds |
| --- | --- |
| `arash_players` | one row per reader: totals, standing, settings |
| `arash_progress` | best of each stage per difficulty; `feathers` is a bit set (1 done, 2 guarded, 4 challenge) |
| `arash_inventory` | everything owned or levelled (upgrades are kind `track`) |
| `arash_ledger` | every gain and spend of every currency, with a unique idempotency key |
| `arash_balances` | the ledger's sum per currency (cache) |
| `arash_runs` | every run: seed, versions, loadout, status, the server's result |
| `arash_run_inputs` | the input log of a run |
| `arash_run_flags` | what the anti-cheat noticed, and a moderator's decision |
| `arash_tournaments`, `arash_tournament_entries` | every contest: weekly, Tirgan, daily, private room, duel |
| `arash_standings` | every board, by board key and period key (cache) |
| `arash_seasons`, `arash_achievements`, `arash_rewards` | seasons, quests and what is owed to a player |
| `arash_rulesets`, `arash_config` | rulesets that were ever live; admin switches |

Records carry `id, uuid, created_at, updated_at, deleted_at`; `recordTables` in `src/server/db/ddl.ts` writes both
engines' form. The three caches and payloads (`arash_balances`, `arash_run_inputs`, `arash_standings`) have no uuid
and no soft delete.

## Files

- `src/lib/arash/`: `content.ts` (ruleset), `sim.ts`, `math.ts`, `replay.ts`, `model.ts` (shapes shared with the
  page), `bot.ts` (the archer the tests play with).
- `src/server/arash/` and `src/server/arashApi.ts`: store, service, HTTP edge.
- `src/components/arash/`: `ArashPage.tsx`, `ArashGame.tsx`, `draw.ts`, `sound.ts`, `arash.css`.
- Tests: `src/lib/arash/sim.test.ts`, `src/server/arash/service.test.ts` (also in `npm run test:pg`),
  `e2e/arash.spec.ts`.
- Steps for the admin's report: feature `arash` (`open`, `start`, `finish`, `upgrade`); plays are also counted in
  `game_plays` as game `arash`.
