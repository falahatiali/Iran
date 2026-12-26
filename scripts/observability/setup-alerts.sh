#!/usr/bin/env bash
# Creates (or updates) the alert rules of docs/observability.md in OpenObserve, over its HTTP API. Safe to run again:
# a rule that exists is replaced, nothing else is touched. It needs curl and nothing else.
#
#   O2_USER=you@example.com O2_PASS='...' ALERT_WEBHOOK_URL='https://...' ./scripts/observability/setup-alerts.sh
#
#   O2_URL              default http://127.0.0.1:5080 (run it on the server, or through the SSH tunnel)
#   O2_USER, O2_PASS    the root login of docker-compose.obs.yml (ZO_ROOT_USER_EMAIL / ZO_ROOT_USER_PASSWORD)
#   ALERT_WEBHOOK_URL   where an alert is POSTed as {"text": "..."} (a Telegram bot's sendMessage URL with chat_id in the
#                       query works: https://api.telegram.org/bot<token>/sendMessage?chat_id=<id>). Optional if you
#                       made a destination in the web interface; then name it in ALERT_DESTINATION.
#   ALERT_DESTINATION   default iiraan-alerts (the webhook this script makes)
set -euo pipefail

O2_URL="${O2_URL:-http://127.0.0.1:5080}"
ORG="${O2_ORG:-default}"
DEST="${ALERT_DESTINATION:-iiraan-alerts}"
: "${O2_USER:?set O2_USER}"; : "${O2_PASS:?set O2_PASS}"
api() { curl -fsS -u "$O2_USER:$O2_PASS" -H 'Content-Type: application/json' "$@"; }
BASE="$O2_URL/api/$ORG"

if [ -n "${ALERT_WEBHOOK_URL:-}" ]; then
  # {alert_name}, {stream_name}, {alert_count}, {alert_period} are OpenObserve's own placeholders
  TEMPLATE='{"name":"iiraan-text","body":"{\"text\":\"[iiraan] {alert_name}: {alert_count} matching records on {stream_name} in the last {alert_period} min. Open OpenObserve for the details.\"}","isDefault":false}'
  api -X POST "$BASE/alerts/templates" -d "$TEMPLATE" >/dev/null 2>&1 || api -X PUT "$BASE/alerts/templates/iiraan-text" -d "$TEMPLATE" >/dev/null
  DESTINATION="{\"name\":\"$DEST\",\"url\":\"$ALERT_WEBHOOK_URL\",\"method\":\"post\",\"template\":\"iiraan-text\",\"headers\":{},\"skip_tls_verify\":false}"
  api -X POST "$BASE/alerts/destinations" -d "$DESTINATION" >/dev/null 2>&1 || api -X PUT "$BASE/alerts/destinations/$DEST" -d "$DESTINATION" >/dev/null
  echo "destination $DEST ready"
fi

# rule NAME STREAM_TYPE STREAM "SQL" PERIOD_MIN THRESHOLD_ROWS SILENCE_MIN "what it means"
# An alert fires when the SQL returns at least THRESHOLD_ROWS rows in the last PERIOD_MIN minutes; it is evaluated
# every minute and stays quiet for SILENCE_MIN minutes after it fired.
rule() {
  local name="$1" stype="$2" stream="$3" sql="$4" period="$5" threshold="$6" silence="$7" desc="$8"
  local body
  body=$(cat <<JSON
{"name":"$name","stream_type":"$stype","stream_name":"$stream","is_real_time":false,
 "query_condition":{"type":"sql","sql":"$sql","conditions":null,"aggregation":null,"promql_condition":null,"vrl_function":null,"multi_time_range":null},
 "trigger_condition":{"period":$period,"operator":">=","threshold":$threshold,"frequency":1,"cron":"","frequency_type":"minutes","silence":$silence},
 "destinations":["$DEST"],"context_attributes":{},"enabled":true,"description":"$desc"}
JSON
)
  api -X DELETE "$BASE/$stream/alerts/$name?type=$stype" >/dev/null 2>&1 || true
  # a metric appears in OpenObserve with its first sample: a rule for one that has not arrived yet is skipped, run again later
  if api -X POST "$BASE/$stream/alerts?type=$stype" -d "$body" >/dev/null 2>&1 || api -X POST "$BASE/$stream/alerts" -d "$body" >/dev/null 2>&1; then
    echo "rule $name ready"
  else
    echo "rule $name SKIPPED (stream $stream does not exist yet; run this script again after the first data has arrived)"
  fi
}

# the site itself, seen from outside (Vector's uptime check, every 30 s)
rule site-down logs uptime_failures "select check from uptime_failures" 3 2 15 "https://iiraan.com/healthz failed twice in three minutes"
# the server's own error log lines
rule server-errors logs default "select body from \\\"default\\\" where severity = 'ERROR'" 5 5 30 "five error log lines in five minutes"
# traces: failed requests, and slow ones (duration is in microseconds)
rule failed-requests traces default "select trace_id from \\\"default\\\" where span_status = 'ERROR' and operation_name not like 'select%' and operation_name not like 'insert%' and operation_name not like 'update%' and operation_name not like 'delete%'" 5 5 30 "five failed (5xx) requests in five minutes"
rule slow-requests traces default "select trace_id from \\\"default\\\" where duration > 3000000 and operation_name like 'GET %'" 10 10 60 "ten requests slower than three seconds in ten minutes"
# the machine
rule disk-almost-full metrics host_filesystem_used_ratio "select value from host_filesystem_used_ratio where value > 0.85" 10 1 360 "a disk is more than 85 percent full"
rule memory-low metrics host_memory_available_bytes "select value from host_memory_available_bytes where value < 300000000" 10 3 60 "less than 300 MB of memory left on the machine"
# the Node process (the container is limited to 1 GB)
rule app-memory-high metrics process_memory_rss "select value from process_memory_rss where value > 800000000" 10 2 60 "the site's process holds more than 800 MB"
rule app-event-loop-slow metrics nodejs_eventloop_delay_p99 "select value from nodejs_eventloop_delay_p99 where value > 500" 10 3 60 "the site stopped answering for more than half a second, repeatedly"
# the database
rule postgres-down metrics postgresql_up "select value from postgresql_up where value = 0" 5 1 15 "the site cannot read Postgres (postgresql.up is 0)"
rule slow-queries logs default "select body from \\\"default\\\" where log_scope = 'db' and body = 'slow database statement'" 10 10 60 "ten statements slower than half a second in ten minutes"
echo "done: $(date -u +%FT%TZ)"
