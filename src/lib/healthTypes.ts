/* The admin's «سلامت سامانه» page: one card per thing worth knowing, each green, yellow or red with one plain
 * sentence on what it means and what to do. Shared by the server (which builds it) and the panel (which draws it). */
export type HealthStatus = 'ok' | 'warn' | 'bad' | 'info'
export interface HealthCard {
  id: 'site' | 'speed' | 'errors' | 'memory' | 'disk' | 'database' | 'deep' | 'backup'
  title: string
  status: HealthStatus
  /** the figure, short */
  value: string
  /** what it means, one sentence */
  meaning: string
  /** what to do, when something is wrong or worth doing */
  action?: string
}
export interface HealthLine { at: number; level: 'warn' | 'error'; scope: string; msg: string }
export interface HealthReport {
  at: number
  overall: Exclude<HealthStatus, 'info'>
  headline: string
  uptimeSec: number
  cards: HealthCard[]
  /** requests per minute and server errors per minute, the last 60 minutes (oldest first) */
  traffic: { t: number; requests: number; errors: number }[]
  lines: HealthLine[]
}

export type HealthRange = 'hour' | 'day' | 'week'
export interface HealthPoint {
  t: number; requests: number; errors: number; slow: number
  avgMs: number | null; p95Ms: number | null
  rssMb: number | null; diskFreeGb: number | null; pgConn: number | null; pgMax: number | null; pgSizeMb: number | null
}
export interface HealthHistory {
  range: HealthRange; step: number; from: number; to: number
  /** the first minute with a stored sample; before it there is no history */
  since: number | null
  points: HealthPoint[]
  memoryLimit: number
}
export interface PageRow { route: string; requests: number; avgMs: number; maxMs: number }
export interface HealthPayload {
  report: HealthReport
  /** null when the history could not be read */
  history: HealthHistory | null
  pages: { busiest: PageRow[]; slowest: PageRow[] }
}
