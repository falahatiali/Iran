/* One section of the book at a time: each is its own small chunk, so a page carries only the text it shows. */
import type { SectionText } from '../../lib/safarnameh/model'

const sections = import.meta.glob<SectionText>('./sections/*.json', { import: 'default' })
export const loadSection = (n: number): Promise<SectionText> => sections[`./sections/${n}.json`]()
export const loadTitles = (): Promise<Record<number, string>> => import('./titles.json').then((m) => m.default as Record<number, string>)
