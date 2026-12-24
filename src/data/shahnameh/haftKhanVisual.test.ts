import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { HAFT_KHAN_IMAGE_WIDTHS, haftKhanImageSrc, haftKhanPanels, haftKhanVerseUrl } from './haftKhanVisual'
import type { StoryPoemText } from './poems/types'

const repo = path.resolve(import.meta.dirname, '../../..')
const poem = JSON.parse(readFileSync(path.join(repo, 'src/data/shahnameh/poems/haft-khan.json'), 'utf8')) as StoryPoemText

test('illustrated Haft Khan: every verse is the exact couplet in the poem JSON', () => {
  let checked = 0
  for (const panel of haftKhanPanels) {
    assert.ok(panel.verses.length >= 1 && panel.verses.length <= 2, panel.id + ' has one or two verses')
    for (const v of [...panel.verses, ...(panel.moreVerses ?? [])]) {
      const section = poem.poems.find((p) => p.url.endsWith('/sh' + v.section))
      assert.ok(section, 'section sh' + v.section + ' exists')
      const couplet = section.couplets.find((c) => c.n === v.n)
      assert.ok(couplet, 'sh' + v.section + ' couplet ' + v.n + ' exists')
      assert.deepEqual(v.lines, [couplet.a, couplet.b], panel.id + ' verse sh' + v.section + ':' + v.n)
      assert.equal(haftKhanVerseUrl(v), section.url)
      checked++
    }
  }
  assert.equal(checked, 25)
})

test('illustrated Haft Khan: images 01..16 each appear once, in order, with every responsive file present', () => {
  const ids = haftKhanPanels.flatMap((p) => p.images.map((i) => i.id))
  assert.deepEqual(ids, Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, '0')))
  for (const id of ids) {
    for (const ext of ['avif', 'webp'] as const) {
      for (const w of HAFT_KHAN_IMAGE_WIDTHS) {
        const file = '/media/shahnameh/haft-khan/haft-khan-' + id + (w === 1200 ? '' : '-' + w) + '.' + ext
        assert.ok(existsSync(path.join(repo, 'public', file)), file + ' exists')
      }
      const { srcSet } = haftKhanImageSrc(id, ext)
      assert.ok(srcSet.includes('haft-khan-' + id + '-480.' + ext + ' 480w'), srcSet)
      assert.ok(srcSet.includes('haft-khan-' + id + '.' + ext + ' 1200w'), srcSet)
    }
  }
})

test('illustrated Haft Khan: panels have unique anchors and Persian alt text', () => {
  const anchors = haftKhanPanels.map((p) => p.id)
  assert.equal(new Set(anchors).size, anchors.length)
  for (const p of haftKhanPanels) for (const img of p.images) assert.match(img.alt, /[\u0600-\u06FF]/)
})
