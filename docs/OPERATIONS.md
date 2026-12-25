# Operations: logs, errors, health, backups

How the running site reports on itself and protects its readers' data. Everything here runs inside the app container and needs no change on the server.

## Databases

| File | Holds | Backed up |
| --- | --- | --- |
| `iran.db` | The history content. Rebuilt from the repository on every start. | No (nothing to lose) |
| `comments.db` | Accounts, sessions, comments, passports, follows, reminders, statistics. | Yes |
| `engage.db` | Memorial candles and suggestions. | Yes |

With `DB_CONNECTION=pgsql` the last two live in PostgreSQL instead, and its own daily dump replaces the backups below: see [database.md](database.md).

All three sit in the same folder (the `/data` volume in production). `comments.db` and `engage.db` are opened in WAL mode with a five-second busy timeout. Schema changes are additive only, so the old container of a blue/green switch keeps working on the new file (`src/server/comments/storage/sqlite/schema.ts`).

**Housekeeping** runs at start and every six hours (`service.ts`, `housekeeping`). It deletes expired sign-in codes, sessions, e-mail tokens, rate-limit events, expired AI cache rows, and reminder send-log rows older than 90 days; then it runs `PRAGMA optimize` and a passive WAL checkpoint. `birthday_lookups` and `city_requests` are statistics and are never deleted.

## Backups

- **What:** a consistent copy of `comments.db` and `engage.db`, made with SQLite's `VACUUM INTO` while the site keeps running, then checked with `PRAGMA integrity_check` before it gets its final name.
- **When:** about two minutes after a start if the newest copy is older than 23 hours, then checked hourly. A restart or a second container never makes a second copy.
- **Where:** `backups/` next to the databases (`/data/backups` in production), as `comments-YYYYMMDDTHHMMSSZ.db`.
- **How many:** the newest 14 of each database; older ones are removed. A copy is skipped (and an error logged) when the disk has less free space than twice the database.

| Variable | Default | Meaning |
| --- | --- | --- |
| `DB_BACKUP` | on in production, off elsewhere | `on` or `off` |
| `DB_BACKUP_DIR` | `backups` next to `comments.db` | where copies go |
| `DB_BACKUP_KEEP` | `14` | copies kept per database |

**Limit.** The copies live on the same disk as the databases. They protect against a damaged file, a bad migration or a mistake; they do not protect against losing the disk or the server. For that, copy `/data/backups` off the server regularly.

### By hand

Inside the container:

```
npx tsx scripts/backup.ts now                # copy now
npx tsx scripts/backup.ts list               # what there is
npx tsx scripts/backup.ts verify <file>      # integrity check of one copy
```

### Restore

1. Stop the site (a running server keeps the old file open).
2. `npx tsx scripts/backup.ts restore /data/backups/comments-<time>.db --yes`
3. Start the site.

The database that was replaced is not deleted. It is moved to `comments.db.before-restore-<time>` beside the restored one, with its `-wal` and `-shm` files. A copy that fails its integrity check is refused, and the live database is left as it is. The round trip (write, back up, destroy, restore, read, write again) is a test: `src/server/db/backup.test.ts`.

## Logs

One JSON object per line: `{"t":"…","level":"info","scope":"backup","msg":"backup done",…}`. `info` and `debug` go to stdout, `warn` and `error` to stderr; Docker keeps and rotates them. Read them with `docker logs`.

- `LOG_LEVEL` = `debug`, `info` (default), `warn` or `error`.
- Every string is redacted before it is written: e-mail addresses become `[email]`, IP addresses `[ip]`, long tokens `[token]`, and any field named like a secret (`password`, `token`, `cookie`, `apiKey`, `code`, `…Hash`, `session`) becomes `[redacted]` (`src/server/log/redact.ts`).
- New code logs through `createLogger('<scope>')` from `src/server/log`, never `console`.
- The one exception is the `console` mail transport, which prints the whole mail on purpose. It is a development transport and is never chosen in production.

## Errors

A request that fails outside the app's own error pages gets its real status and a short fixed text (`Server Error`, `Bad Request`, …). The error's own message never reaches the reader; it is logged under scope `http` with the path (without the query string). See `src/server/errorResponse.ts`.

## Health and alerts

- `GET /healthz` answers `200 {"ok":true}` while the server can read the content database and the readers' database, and `503 {"ok":false,"failed":[…]}` otherwise. It is never cached. Point an uptime monitor at it and have it look for `"ok":true`.
- **Error alerts:** when the server logs an `error`, the admins (`ADMIN_EMAILS`) get a mail: at once for the first, then at most one an hour with everything since. On in production when a real mail transport is configured; `ERROR_ALERTS=off` turns it off. The mail carries the redacted log lines only.
