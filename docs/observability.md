# Monitoring, tracing and alerts

What this gives the owner: one place that shows **errors, slow pages, slow database queries, memory, disk, Postgres
health and whether the site is up**, with a trace of any single request, and a message when something is wrong.
It is built for the 4 GB / 2 core server: about 0.8 GB of memory and one core in all, two weeks of data.

## The pieces

```
 the site (Node)  --OTLP/HTTP-->  OpenObserve  <--Prometheus write / HTTP--  Vector
 traces, metrics, logs            (one Rust binary:                         host CPU/memory/disk/network,
 DB timing per query               store, search, dashboards, alerts)       Postgres numbers (from the site),
                                                                            "is https://iiraan.com up?" every 30 s
```

- **In the site** (`src/server/observability/`, plugin `server/plugins/observability.ts`): a request becomes one trace;
  every SQL statement (SQLite and Postgres) is a child span with its operation and table (never its values); request
  and query durations and counts, memory, CPU and event-loop delay are metrics; every log line of the server's logger
  (`src/server/log`) is also sent, with the trace id so a log line opens its request. Failed (5xx) and slow requests keep
  their whole trace; of the rest 10 % are kept (`OTEL_TRACES_SAMPLER_ARG`). It is a small OTLP/JSON sender written for
  this repo, not the OpenTelemetry SDK: no new dependency, nothing added to the browser build.
- **OpenObserve** (`docker-compose.obs.yml`): stores and shows it all; the web interface listens on the server's loopback only.
- **Vector** (`deploy/observability/vector.yaml`): sees what the site's own code cannot: the machine, Postgres, and an outside check that the site is up. (The Docker container logs are an opt-in extra, see "Limits".)

Off by default: nothing is sent unless `OTEL_ENABLED=on`. With it on, a dead collector only pauses sending (queues are
bounded, 5 s timeout, back-off up to 5 min); a request never waits for telemetry and never fails because of it.

## Privacy

A trace, metric or log record carries no IP address, cookie, header, query string, user id or SQL value (the SQL only holds
`?`). The path is the URL's path through the logger's redaction, and metrics group pages as `/king/:x`. Who read what stays
in the journey log of the admin panel; this is the server's health view and is separate from it.

## Switching it on (server steps, in this order)

1. Deploy this code as usual. Nothing changes: telemetry is off.
2. Add to the one env file (`/home/deploy/envFiles/.env.iran-history`):
   ```
   ZO_ROOT_USER_EMAIL=you@example.com
   ZO_ROOT_USER_PASSWORD=a-long-random-password
   ```
3. Copy two files to the server (only `docker-compose.prod.yml` is copied by the deploy): `docker-compose.obs.yml` to
   `/opt/iran-history/` and `deploy/observability/vector.yaml` to `/opt/iran-history/deploy/observability/vector.yaml`.
   Start the collector (a separate project, like the database; a site deploy never restarts it):
   ```
   cd /opt/iran-history
   docker-compose -p iran-obs -f docker-compose.obs.yml up -d
   docker-compose -p iran-obs -f docker-compose.obs.yml ps
   ```
   The `iran-internal` network must exist (the site's own compose creates it).
4. Tell the site where to send. Make the header once and add the three lines to the same env file:
   ```
   printf 'you@example.com:a-long-random-password' | base64
   ```
   ```
   OTEL_ENABLED=on
   OTEL_EXPORTER_OTLP_ENDPOINT=http://openobserve:5080/api/default
   OTEL_EXPORTER_OTLP_HEADERS=Authorization=Basic <the base64 text>
   ```
   Then recreate the site: `docker-compose -f docker-compose.prod.yml -p iran-history up -d --force-recreate`.
5. Look. The web interface listens on port **5080** of the server's loopback only. From your computer:
   ```
   ssh -L 5080:127.0.0.1:5080 <user>@<server>
   ```
   leave that window open and open http://127.0.0.1:5080 in the browser; sign in with `ZO_ROOT_USER_EMAIL` / `ZO_ROOT_USER_PASSWORD`.
   Streams: logs `default` (the site's lines), `uptime`, `uptime_failures`; traces `default`; metrics `http_server_*`,
   `db_client_*`, `process_*`, `nodejs_*`, `host_*`, `postgresql_*` (the last once the site telemetry is on, step 5). Menus: *Logs* and *Traces* to search, *Metrics* for
   the charts, *Dashboards* to pin what you want on one screen.
6. Alerts (optional; without them nothing is sent anywhere and you only see problems by looking). An alert needs a place to
   go. With a webhook (a Telegram bot works: `https://api.telegram.org/bot<token>/sendMessage?chat_id=<id>`):
   `O2_USER=you@example.com O2_PASS='...' ALERT_WEBHOOK_URL='<url>' ./scripts/observability/setup-alerts.sh`
   (it POSTs `{"text": "..."}`). Run it again after a day: rules for streams that had no data yet (Postgres) are skipped
   the first time. The site's own error mail (`src/server/alerts.ts`) works with or without all this.

Off again: remove `OTEL_ENABLED` and recreate the site; `docker-compose -p iran-obs -f docker-compose.obs.yml down` stops the collector
(the volume `iran-obs-data` keeps its data; `docker volume rm iran-obs-data` is the only thing that deletes it).

## Alert rules (`scripts/observability/setup-alerts.sh`)

| Rule | Fires when |
| --- | --- |
| site-down | the outside check of `/healthz` failed twice in 3 min |
| server-errors | 5 error log lines in 5 min |
| failed-requests | 5 requests answered 5xx (or that threw) in 5 min |
| slow-requests | 10 page requests over 3 s in 10 min |
| slow-queries | 10 database statements over 0.5 s in 10 min |
| disk-almost-full | a filesystem is over 85 % full |
| memory-low | the machine has under 300 MB available |
| app-memory-high | the site's process holds over 800 MB (its limit is 1 GB) |
| app-event-loop-slow | the event loop stalled over 0.5 s, repeatedly |
| postgres-down | the site's own Postgres queries failed (`postgresql_up` = 0) |

The site's existing error mail (`src/server/alerts.ts`) stays as it is. Not covered: that last night's backup reached R2 (a
backup failure is an error log line, so `server-errors` catches a failing one, but not one that never ran).

## Useful searches

- Slowest pages: traces, `select operation_name, avg(duration) from "default" where operation_name like 'GET %' group by operation_name`.
- One slow request: open its trace; the child spans show which statement took the time.
- Errors with their request: logs `default`, `severity = 'ERROR'`; the `trace_id` opens the trace.
- Postgres: the `postgresql_*` metrics (connections, locks, deadlocks, cache hit ratio, database size).

## Limits and honest notes

- Tested against OpenObserve **v0.14.7** (traces, metrics, logs, alerts and webhooks all verified on it, together with
  Vector 0.43.1); the compose file pins that image. To upgrade, change `OPENOBSERVE_IMAGE` and run the alert script again.
- **Docker container logs are off by default.** Reading them needs Vector to mount the Docker socket; a read-only mount only
  protects the socket file, and whoever controls that container controls Docker (Vector is a pinned image that listens on no
  port). If you accept that, start with both files:
  `docker-compose -p iran-obs -f docker-compose.obs.yml -f docker-compose.obs-docker.yml up -d` (copy `docker-compose.obs-docker.yml`
  and `deploy/observability/docker-logs.yaml` too). The `docker_logs` stream then holds the site, Postgres and Traefik lines.
  The site's own log lines reach OpenObserve without this.
- Postgres' own numbers (connections by state, locks waiting, longest query, commits/rollbacks, cache hits, deadlocks, temp files,
  checkpoints, size, `postgresql_up`) are read by the site itself every 30 s from its own pool (`src/server/observability/pgStats.ts`),
  not by Vector: Vector's `postgresql_metrics` source (0.43 to 0.64 tried) fails on Postgres 17/18 ("invalid column checkpoints_timed").
  Tested against Postgres 18.7. They appear only while `OTEL_ENABLED=on` and the readers' database is Postgres.
- Disk figures are those of the filesystem the containers live on, which is the server's disk.
- Telemetry costs a little CPU on every request; sampling and the 14-day retention keep it light. If the server feels tight,
  lower `OTEL_TRACES_SAMPLER_ARG` (for example `0.02`).
