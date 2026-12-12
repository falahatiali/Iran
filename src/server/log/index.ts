/* The server's one way to log: a JSON object per line on stdout (info, debug) or stderr (warn, error), which Docker's
 * json-file driver keeps and rotates. A line never carries a reader's address, a token or an IP: every string passes
 * through ./redact.ts first. LOG_LEVEL (debug | info | warn | error) sets the lowest level written; default info. */
import { redact, redactText } from './redact'

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'
export type LogFields = Record<string, unknown>
export interface LogEntry extends LogFields { t: string; level: LogLevel; scope: string; msg: string }
export type LogSink = (entry: LogEntry) => void

const RANK: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40 }

export function parseLevel(raw: string | undefined, fallback: LogLevel = 'info'): LogLevel {
  const v = (raw ?? '').trim().toLowerCase()
  return v in RANK ? (v as LogLevel) : fallback
}

/** What a log line says about a thrown value: its kind, its (redacted) message, its code and, for the server's eyes
 * only, where it came from. */
export function describeError(e: unknown): LogFields {
  if (!(e instanceof Error)) return { error: redactText(String(e)) }
  const code = (e as { code?: unknown }).code
  return {
    error: redactText(e.message),
    errorName: e.name,
    ...(typeof code === 'string' || typeof code === 'number' ? { errorCode: code } : {}),
    ...(e.stack ? { stack: redactText(e.stack.split('\n').slice(1, 9).map((l) => l.trim()).join(' | ')) } : {}),
  }
}

const stdoutSink: LogSink = (entry) => {
  const line = JSON.stringify(entry)
  if (RANK[entry.level] >= RANK.warn) console.error(line)
  else console.info(line)
}

const sinks = new Set<LogSink>()
/** Also hand every written entry to `sink` (the alerter does). Returns the way to stop. */
export function onLog(sink: LogSink): () => void {
  sinks.add(sink)
  return () => { sinks.delete(sink) }
}

export interface Logger {
  debug(msg: string, fields?: LogFields): void
  info(msg: string, fields?: LogFields): void
  warn(msg: string, fields?: LogFields): void
  /** `cause` is the thrown value; it is described by describeError */
  error(msg: string, cause?: unknown, fields?: LogFields): void
}

export interface LoggerOptions { level?: LogLevel; sink?: LogSink; now?: () => Date }

export function createLogger(scope: string, opts: LoggerOptions = {}): Logger {
  const write = (level: LogLevel, msg: string, fields?: LogFields) => {
    const min = opts.level ?? parseLevel(process.env.LOG_LEVEL)
    if (RANK[level] < RANK[min]) return
    const entry: LogEntry = { ...(fields ? (redact(fields) as LogFields) : {}), t: (opts.now?.() ?? new Date()).toISOString(), level, scope, msg: redactText(msg) }
    try { (opts.sink ?? stdoutSink)(entry) } catch { /* a log line must never break the request */ }
    if (!opts.sink) for (const s of sinks) { try { s(entry) } catch { /* nor may a listener */ } }
  }
  return {
    debug: (msg, fields) => write('debug', msg, fields),
    info: (msg, fields) => write('info', msg, fields),
    warn: (msg, fields) => write('warn', msg, fields),
    error: (msg, cause, fields) => write('error', msg, { ...fields, ...(cause === undefined ? {} : describeError(cause)) }),
  }
}
