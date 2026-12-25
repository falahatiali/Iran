# Database: one line picks the engine

Where the readers' data lives, how to switch engines, and how to move from SQLite to PostgreSQL without losing a row.

## What is where

| Data | Engine | Why |
| --- | --- | --- |
| The history content (`iran.db`) | SQLite, always | Rebuilt from the repository on every build and start. Nothing of a reader is in it. |
| Readers' data (accounts, sessions, comments, games, the reading log, campaigns; 51 tables) | SQLite `comments.db`, or PostgreSQL schema `public` | Picked by `DB_CONNECTION`. |
| The memorial (candles, suggestions) | SQLite `engage.db`, or PostgreSQL schema `engage` | Same line. |

## The switch

```
DB_CONNECTION=sqlite        # default: the files next to DATABASE_URL

DB_CONNECTION=pgsql         # PostgreSQL
DB_HOST=irandb
DB_PORT=5433
DB_DATABASE=iran
DB_USERNAME=iran
DB_PASSWORD=…
```

`DB_URL=postgres://user:password@host:5433/iran` may replace the five lines. Also read: `DB_POOL_MAX` (10), `DB_SSL` (off; not needed inside one Docker network), `DB_SCHEMA` (`public`). `postgres` and `postgresql` are accepted for `pgsql`. An unknown name, or PostgreSQL without a password, stops the server at start with a clear message. The older `COMMENTS_DB_DRIVER` still wins when it is set (tests use it for the in-memory adapter).

Nothing else changes. The code speaks to one port, `Store` (`src/server/db/store.ts`), and the same SQL runs on both engines.

## How it is built

- **One schema, written once.** The migrations stay in `src/server/comments/storage/sqlite/schema.ts`, in plain SQL. For PostgreSQL each statement is rewritten on the fly (`src/server/db/ddl.ts`): an integer primary key becomes a 64-bit identity column, every other `INTEGER` becomes `BIGINT`. A trigger is engine-specific, so a migration carries its PostgreSQL form beside the SQLite one. Both engines therefore always hold the same tables, columns and indexes, and both record the same versions in `schema_migrations`.
- **One dialect in queries.** `?` placeholders (numbered for PostgreSQL by the driver), `ON CONFLICT … DO NOTHING`, `CASE`, `COALESCE`. The few words that differ (case-blind `LIKE`, the day of a timestamp) come from helpers in `store.ts`.
- **One contract.** The storage contract tests and every service test run against SQLite, the in-memory adapter and PostgreSQL (`npm run test:pg`, also in CI).

### Fields every record shares

| Field | Meaning |
| --- | --- |
| `id` | 64-bit number, the primary key, used for joins. |
| `uuid` | A name no engine hands out, so it is the same in any database the row is moved to. Unique. Filled by the database. |
| `created_at` | Epoch milliseconds. |
| `updated_at` | Epoch milliseconds of the last change. Kept by a trigger in the database, not by each query. |
| `deleted_at` | Only where deleting is soft. Today: `comments`. |

`uuid` is on the records: `users`, `comments`, `posts`, `contributions`, `email_campaigns`, `retention_subscriptions`, `arena_games`, `duels`. The database-kept `updated_at` is on `users`, `comments`, `contributions`, `retention_subscriptions` (`email_campaigns` and `arena_games` already kept their own). The logs (`page_views`, `feature_events`, `visit_facts`, `game_plays`, …) do not get a uuid: on every line of a log it is 36 bytes that nothing reads. A row that never changes after it is written (a post, a duel) has no `updated_at`.

**Open for the owner:** deleting an account is still a real delete. Making it soft (`users.deleted_at`) changes what «delete my account» means for a reader, so it was not decided here.

### Adding another engine later (MySQL, Oracle)

1. Implement `Store` for it (the PostgreSQL one is 120 lines: `src/server/db/pg.ts`).
2. Add its name in `src/server/db/connection.ts` and its rewrite rules in `ddl.ts`.
3. Run the contract tests against it; fix what they show.
4. Move the data with the same proof described below (the reader side of `transfer.ts` is engine-neutral; the writer side needs the new engine's bulk insert).

The rows themselves carry nothing engine-specific: numbers, text, epoch milliseconds, uuids.

## PostgreSQL in production

`docker-compose.db.yml` is a file of its own. A deploy of the site never restarts the database, and merging it changes nothing on the server until someone starts it.

- Image `postgres:18-alpine`, data checksums on, UTF-8, byte-order collation (the order SQLite sorts text in).
- Its name on the network is **`irandb`**, not `db`, so it cannot be mistaken for another project's database on the same server.
- **Port 5433**, not 5432. Published only on the server's own loopback (`127.0.0.1:5433`), never to the outside. The site reaches it as `irandb:5433` over the internal network it already has.
- Sized for 1 GB next to the site: `shared_buffers` 256 MB, `effective_cache_size` 768 MB, 40 connections, WAL compression, slow queries (over 500 ms), lock waits and checkpoints logged, `pg_stat_statements` loaded.
- No new privileges, all capabilities dropped but the five the entrypoint needs, logs capped, health check.
- Its password is in a file of its own on the server (`POSTGRES_USER`, `POSTGRES_DB`, `POSTGRES_PASSWORD`), not in the site's file and not in the repository.
- **Backups, on the server:** the `irandb-backup` service dumps the whole database every night at 01:00 Tehran time (`BACKUP_AT_UTC`, default `21:30`) into the `iran-history-pg-backups` volume, reads each dump back with `pg_restore -l` before it gets its final name, and keeps the newest 14.
- **Backups, off the server:** the `irandb-offsite` service (rclone) looks once an hour and copies every dump the bucket does not have yet to a private Cloudflare R2 bucket, so the night's dump is there within the hour. Copies older than `R2_KEEP_DAYS` (30) leave the bucket, but never the last three. Without the R2 lines it does nothing and says so in its log.

All of it sits in the site's own env file on the server, `/home/deploy/envFiles/.env.iran-history`, so there is one file to keep (the owner's choice). `DB_ENV_FILE` can point the database services at another file. Nothing of it is in the repository.

| Line | Needed | Meaning |
| --- | --- | --- |
| `POSTGRES_USER` | yes | `iran` |
| `POSTGRES_DB` | yes | `iran` |
| `POSTGRES_PASSWORD` | yes | a long random password; the same value goes in the site's file as `DB_PASSWORD` |
| `R2_ACCOUNT_ID` | for off-site | the Cloudflare account id (in the R2 endpoint address) |
| `R2_ACCESS_KEY_ID` | for off-site | of an R2 API token with «Object Read & Write» on this one bucket only |
| `R2_SECRET_ACCESS_KEY` | for off-site | of the same token |
| `R2_BUCKET` | for off-site | the bucket's name, for example `iiraan-db-backups`; private, no public access |
| `R2_PREFIX` | no | folder inside the bucket, `postgres` by default |
| `R2_KEEP_DAYS` | no | `30` |
| `DB_BACKUP_KEEP` | no | dumps kept on the server, `14` |
| `BACKUP_AT_UTC` | no | `21:30`, which is 01:00 in Tehran |

With `DB_CONNECTION=pgsql` the site stops making its own daily copies of the SQLite files; the dump takes that place.

Restore a dump (site stopped):

```
docker compose -p iran-db -f docker-compose.db.yml exec irandb-backup sh -c \
  'PGPASSWORD="$POSTGRES_PASSWORD" pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists /backups/<file>.dump'
```

## Moving from SQLite to PostgreSQL

`scripts/db-transfer.ts` (logic in `src/server/db/transfer.ts`).

**What it guarantees.** The copy and its proof run inside one PostgreSQL transaction. For every table it compares the number of rows and a SHA-256 digest of every value of every row on both sides, then asks both sides the questions that matter most (accounts, accounts with a password, verified e-mails, open sessions, linked Google and Telegram sign-ins, comments). Only if everything is equal is the transaction committed. Otherwise it is rolled back and PostgreSQL holds what it held before. The SQLite files are only read.

- Rows keep their ids, uuids and timestamps. Password hashes and session hashes are copied byte for byte, and the keys the site keeps in `app_secrets` come along, so **every reader's password and every open session keeps working**.
- Each identity counter continues after the highest id ever handed out (SQLite's own counter is honoured, so a deleted id is never reused).
- It refuses a target that already holds rows unless `--replace` is given; then it empties the target inside the same transaction. So it can be run again.
- Without `--commit` it is a rehearsal: everything above, then a rollback.

### Order of work on the server

Each step can be undone until step 6. Steps 3 to 6 are a pause of about a minute for readers.

1. **Deploy this version with `DB_CONNECTION` unset.** The site stays on SQLite; the migration adds the shared fields. Nothing else changes.
2. **Start PostgreSQL.** Put the three `POSTGRES_…` lines in the site's env file (`/home/deploy/envFiles/.env.iran-history`), copy `docker-compose.db.yml` to the server, `docker compose -p iran-db -f docker-compose.db.yml up -d`, wait for «healthy».
3. **Rehearse, with the site still running.** Add the `DB_HOST=irandb`, `DB_PORT=5433`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` lines to the site's env file (not `DB_CONNECTION` yet), then:
   `docker compose -p iran-history -f docker-compose.prod.yml run --rm --no-deps -l traefik.enable=false app npx tsx scripts/db-transfer.ts`
   Read the table it prints. Every line must say `ok`.
4. **Stop the site** (`docker compose -f docker-compose.prod.yml stop app`) so no reader writes during the copy, and take one last SQLite backup (`npx tsx scripts/backup.ts now`, or copy `/data/comments.db*` and `/data/engage.db*`).
5. **Move:** the same command with `--commit`. It must end with «moved and proven» for both databases.
6. **Switch:** add `DB_CONNECTION=pgsql` to the site's env file and start the site. Sign in with an old password; open a page with comments.

**The way back.** Remove the `DB_CONNECTION=pgsql` line and restart: the site is on the untouched SQLite files again. Anything readers wrote after step 6 is then only in PostgreSQL, so decide quickly; after a day of real use the way back means losing that day.

Keep the SQLite files and their backups for at least a month after the move.

## Known limits

- The site connects as the database's owner (`POSTGRES_USER`), which PostgreSQL makes a superuser of this one small instance. The instance holds nothing but this site's data and is reachable only from the internal network, so the gain of a second, limited role is small; it can be added later without moving data (`CREATE ROLE … LOGIN`, `GRANT` on the two schemas, then change `DB_USERNAME`).
- Connections inside the Docker network are not encrypted (`DB_SSL` is off). Turn it on if the database ever moves to another machine.

## Tests

| Command | What it covers |
| --- | --- |
| `npm test` | Everything on SQLite and the in-memory adapter. Needs no PostgreSQL. |
| `TEST_PG_URL=postgres://… npm run test:pg` | The same server tests with PostgreSQL as a third driver, then the stores of the arena, cup, duel, game statistics, campaigns and memorial on PostgreSQL. Includes the move itself: accounts, passwords and sessions made on SQLite, moved, then used on PostgreSQL. The database it names must be a throwaway one. |

A local PostgreSQL like production's: `DB_PASSWORD=… docker compose --profile postgres up -d db` (port 5433).

## Not verified

- The move was rehearsed on test data and on the nearly empty local development database, not on the production files. Step 3 above is that rehearsal, and it changes nothing.
- Speed of the audience reports on PostgreSQL with real traffic is untested (the same indexes exist on both engines).
- The copy to R2 was not run: there is no bucket or token yet. The service was started without them and waits as designed; the first real night will show the upload in `docker compose … logs irandb-offsite`.
- The memory figures assume about 1 GB free for the database on the server; the server's real free memory was not looked at.
