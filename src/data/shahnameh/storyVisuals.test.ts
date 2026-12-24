import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { STORY_IMAGE_WIDTHS, storyImageSrc, storyVisuals } from './storyVisuals'
import type { StoryPoemText } from './poems/types'

const repo = path.resolve(import.meta.dirname, '../../..')

function poemFor(slug: string) {
  return JSON.parse(readFileSync(path.join(repo, 'src/data/shahnameh/poems/' + slug + '.json'), 'utf8')) as StoryPoemText
}

test('illustrated stories: every verse is the exact couplet in that story poem JSON', () => {
  for (const story of Object.values(storyVisuals)) {
    const poem = poemFor(story.slug)
    let checked = 0
    for (const panel of story.panels) {
      assert.ok(panel.verses.length >= 1 && panel.verses.length <= 2, story.slug + ' ' + panel.id + ' has one or two verses')
      for (const v of [...panel.verses, ...(panel.moreVerses ?? [])]) {
        const section = poem.poems.find((p) => p.url === v.url)
        assert.ok(section, story.slug + ' section ' + v.url + ' exists in poems/' + story.slug + '.json')
        assert.ok(section.url.endsWith('/sh' + v.section), story.slug + ' section number matches ' + v.url)
        const couplet = section.couplets.find((c) => c.n === v.n)
        assert.ok(couplet, v.url + ' couplet ' + v.n + ' exists')
        assert.deepEqual(v.lines, [couplet.a, couplet.b], panel.id + ' verse ' + v.url + ':' + v.n)
        checked++
      }
    }
    assert.ok(checked >= story.panels.length, story.slug + ' checked ' + checked + ' verses')
  }
})

test('illustrated stories: every image id is in its manifest and every responsive file exists', () => {
  for (const story of Object.values(storyVisuals)) {
    const manifestPath = path.join(repo, 'public/media/shahnameh', story.slug, 'manifest.json')
    assert.ok(existsSync(manifestPath), manifestPath)
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, unknown>
    const ids = story.panels.flatMap((p) => p.images.map((i) => i.id))
    assert.equal(new Set(ids).size, ids.length, story.slug + ' image ids are unique')
    for (const id of ids) {
      assert.ok(manifest[id], story.slug + ' image ' + id + ' is in manifest.json')
      for (const ext of ['avif', 'webp'] as const) {
        for (const w of STORY_IMAGE_WIDTHS) {
          const file = '/media/shahnameh/' + story.slug + '/' + story.slug + '-' + id + (w === 1200 ? '' : '-' + w) + '.' + ext
          assert.ok(existsSync(path.join(repo, 'public', file)), file + ' exists')
        }
        const { srcSet } = storyImageSrc(story.slug, id, ext)
        assert.ok(srcSet.includes(story.slug + '-' + id + '-480.' + ext + ' 480w'), srcSet)
        assert.ok(srcSet.includes(story.slug + '-' + id + '.' + ext + ' 1200w'), srcSet)
      }
    }
    for (const id of Object.keys(manifest)) {
      assert.ok(ids.includes(id), story.slug + ' manifest image ' + id + ' is used by a panel')
    }
  }
})

test('illustrated stories: panels have unique anchors and Persian alt text', () => {
  for (const story of Object.values(storyVisuals)) {
    const anchors = story.panels.map((p) => p.id)
    assert.equal(new Set(anchors).size, anchors.length, story.slug)
    for (const p of story.panels) {
      assert.ok(p.setting.length > 0 && p.characters.length > 0, p.id)
      for (const img of p.images) assert.match(img.alt, /[\u0600-\u06FF]/)
    }
  }
})

test('illustrated Haft Khan keeps its heading id and nine panels', () => {
  const hk = storyVisuals['haft-khan']
  assert.equal(hk.headingId, 'hk-visual-h')
  assert.equal(hk.panels.length, 9)
  assert.equal(hk.panels.flatMap((p) => p.images).length, 16)
})
