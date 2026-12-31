/* The private keepsake: a page whose data stays in this browser (localStorage), can be saved to a file and brought
 * back, and be cleared. Shared by «از خودش بپرس» and «طومار خاندان». Nothing here talks to a server. Browser calls
 * take their environment as an argument so tests can pass fakes; read in effects and handlers, never while rendering. */
export interface KeepEnv {
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
}
const browser = (): KeepEnv => ({ storage: localStorage })

/** read and clean what is saved under `key`; null when nothing, broken, or not accepted by `clean` */
export function loadKeep<T>(key: string, clean: (raw: unknown) => T | null, env: KeepEnv = browser()): T | null {
  try { return clean(JSON.parse(env.storage.getItem(key) ?? 'null')) } catch { return null }
}
/** save `value` under `key`, or remove it when null; storage being denied is not an error */
export function saveKeep(key: string, value: unknown | null, env: KeepEnv = browser()): void {
  try { if (value === null || value === undefined) env.storage.removeItem(key); else env.storage.setItem(key, JSON.stringify(value)) } catch { /* storage denied */ }
}
/** an imported file's size limit, in bytes */
export const MAX_FILE = 400_000
export const fileTooBig = (size: number) => size > MAX_FILE
/** the text of a file envelope `{ v: 1, kind, data }`, or null when it is not one of ours */
export const packKeep = (kind: string, data: unknown): string => JSON.stringify({ v: 1, kind, data })
export function unpackKeep<T>(text: string, kind: string, clean: (raw: unknown) => T | null): T | null {
  try {
    const j = JSON.parse(text) as { v?: unknown; kind?: unknown; data?: unknown } | null
    return j?.v === 1 && j.kind === kind ? clean(j.data) : null
  } catch { return null }
}

/** hand text to the reader as a file download (browser only) */
export function saveToFile(name: string, content: BlobPart, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url)
}
