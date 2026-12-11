/* Where the readers' databases live: next to the content database (DATABASE_URL), on the same persistent volume,
 * unless their own variable says otherwise. Used by the stores themselves and by the backup. */
import path from 'node:path'

export type ReaderDb = 'comments' | 'engage'

const OVERRIDE: Record<ReaderDb, string> = { comments: 'COMMENTS_DATABASE_URL', engage: 'ENGAGE_DATABASE_URL' }

export function readerDbUrl(name: ReaderDb, env: NodeJS.ProcessEnv = process.env): string {
  const own = env[OVERRIDE[name]]
  if (own) return own
  const main = env.DATABASE_URL
  if (main?.startsWith('file:')) return `file:${path.join(path.dirname(main.slice(5)), `${name}.db`)}`
  return `file:${path.resolve(process.cwd(), `data/${name}.db`)}`
}

/** the file behind a `file:` URL, or null for a database that is not a local file (in memory, remote) */
export function dbFilePath(url: string): string | null {
  if (!url.startsWith('file:') || url.includes(':memory:')) return null
  return path.resolve(url.slice(5).split('?')[0])
}
