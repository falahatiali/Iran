import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ENTRIES } from '../../data/rasti/entries'
import { RASTI_SIZES, type RastiSize } from '../rasti/model'
import { rastiCardSvg } from './rastiCard'

const measure = (s: string, _f: string, size: number) => s.length * size * 0.5
test('every entry draws on every size: the sentence, the verdict, the person and the address, inside the frame', () => {
  for (const e of ENTRIES) for (const size of Object.keys(RASTI_SIZES) as RastiSize[]) {
    const svg = rastiCardSvg(e, size, measure)
    assert.ok(svg.startsWith('<svg') && svg.includes(`iiraan.com/rasti/${e.id}`), e.id)
    assert.ok(svg.includes(e.person) && svg.includes(e.circulates[0].slice(0, 8)), `${e.id} ${size}`)
    for (const m of svg.matchAll(/ y="([\d.]+)"/g)) assert.ok(+m[1] < RASTI_SIZES[size].h, `${e.id} ${size} text below the card`)
  }
})
