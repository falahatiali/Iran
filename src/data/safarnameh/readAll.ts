/* All sections read from disk at once, for tests and scripts only (pages load one section at a time: see load.ts). */
import { readFileSync } from 'node:fs'
import type { SectionText } from '../../lib/safarnameh/model'

export const SAFARNAMEH_TEXT: Record<number, SectionText> = Object.fromEntries(
  Array.from({ length: 100 }, (_, i) => [i + 1, JSON.parse(readFileSync(new URL(`./sections/${i + 1}.json`, import.meta.url), 'utf8')) as SectionText]))
