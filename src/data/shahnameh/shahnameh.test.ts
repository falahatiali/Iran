import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  SHAHNAMEH_OPENING,
  catalog,
  comingSoon,
  getCommentary,
  getEntry,
  getStory,
  neighbors,
  noteKey,
  photos,
  loadStoryPoem,
  POEM_SLUGS,
  readyStories,
  shahnamehSitemapPaths,
  shahnamehSources,
  storyPhoto,
} from './index'
import type { StoryPoemText } from './poems/types'
import { poemCtaLabel, poemTabLabel } from './poemLabel'

const filled = (s: string | undefined) => typeof s === 'string' && s.trim().length > 0

test('nineteen stories are ready, in order from Keyumars to Anushirvan', () => {
  assert.equal(readyStories.length, 19)
  assert.deepEqual(readyStories.map((s) => s.slug), [
    'keyumars', 'hushang', 'tahmuras', 'jamshid', 'zahhak', 'fereydun', 'iraj',
    'manuchehr', 'zal', 'rostam-birth', 'haft-khan', 'sohrab', 'siyavash',
    'kay-khosrow', 'bizhan-manizheh', 'rostam-esfandiar', 'rostam-shaghad', 'bahram-gur', 'anushirvan',
  ])
  const orders = catalog.map((e) => e.order)
  assert.deepEqual(orders, [...orders].sort((a, b) => a - b))
  assert.equal(new Set(catalog.map((e) => e.slug)).size, catalog.length)
})

test('every ready story has a child-friendly retelling, labelled commentary, characters and a prompt', () => {
  for (const s of readyStories) {
    assert.ok(s.sections.length >= 2, s.slug)
    assert.ok(s.sections.every((sec) => filled(sec.title) && sec.paragraphs.every(filled)), s.slug)
    assert.ok(s.ourView.length >= 2 && s.ourView.every(filled), s.slug)
    assert.match(s.ourView.join('\n'), /نگاه ما|این برداشت ماست|برداشت ماست/)
    assert.ok(s.characters.length >= 2, s.slug)
    assert.ok(s.interactive.options.length >= 2, s.slug)
    assert.ok(s.verses.length >= 2, s.slug)
    assert.ok(filled(s.lede) && filled(s.summary) && filled(s.summaryEn), s.slug)
  }
})

test('reading time follows the length of each story page', () => {
  // About 75 words a minute: verses are read slowly, with their meanings beside them.
  for (const s of readyStories) {
    const text = [
      s.lede,
      ...s.sections.flatMap((sec) => sec.paragraphs),
      ...s.verses.flatMap((v) => [...v.lines, v.meaning ?? '']),
      ...s.characters.map((c) => c.blurb),
      ...s.ourView,
    ].join(' ')
    const words = text.split(/\s+/).filter(Boolean).length
    const expected = Math.round(words / 75)
    assert.ok(Math.abs(s.readingMinutes - expected) <= 1, `${s.slug}: ${s.readingMinutes} min for ${words} words, expected about ${expected}`)
  }
})

test('verses are exact couplets cited to Ganjoor', () => {
  for (const s of readyStories) {
    for (const v of s.verses) {
      assert.equal(v.lines.length, 2, `${s.slug}:${v.n}`)
      assert.ok(filled(v.lines[0]) && filled(v.lines[1]), `${s.slug}:${v.n}`)
      assert.match(v.poemUrl, /^https:\/\/ganjoor\.net\/ferdousi\/shahname\//)
      assert.ok(v.n > 0)
      assert.ok(filled(v.meaning) && filled(v.poemTitle))
    }
  }
  const jamshid = getStory('jamshid')!
  assert.ok(jamshid.verses.some((v) => v.lines[0] === 'به جمشید بر گوهر افشاندند' && v.lines[1] === 'مر آن روز را روز نو خواندند'))
  const kaveh = getStory('fereydun')!
  assert.ok(kaveh.verses.some((v) => v.lines[1] === 'که شاها منم کاوهٔ دادخواه'))
  const sohrab = getStory('sohrab')!
  assert.ok(sohrab.verses.some((v) => v.lines[0] === 'اگر تندبادی براید ز کنج'))
  const kay = getStory('kay-khosrow')!
  assert.ok(kay.verses.some((v) => v.lines[1] === 'ز چشم مهان شاه شد ناپدید'))
  const bizhan = getStory('bizhan-manizheh')!
  assert.ok(bizhan.verses.some((v) => v.lines[0] === 'شبی چون شبه روی شسته به قیر'))
  const esf = getStory('rostam-esfandiar')!
  assert.ok(esf.verses.some((v) => v.lines[0] === 'بزد تیر بر چشم اسفندیار'))
  const shaghad = getStory('rostam-shaghad')!
  assert.ok(shaghad.verses.some((v) => v.lines[0] === 'درخت و برادر بهم بر بدوخت'))
  const bahram = getStory('bahram-gur')!
  assert.ok(bahram.verses.some((v) => v.lines[0] === 'نخواهم خراج از جهان هفت سال'))
  const kasra = getStory('anushirvan')!
  assert.ok(kasra.verses.some((v) => v.lines[0] === 'اگر پادشا را بود پیشه داد'))
})

test('the landing opening couplet matches Ganjoor’s first line', () => {
  assert.deepEqual(SHAHNAMEH_OPENING, ['به نام خداوندِ جان و خرد', 'کز این برتر، اندیشه، بر نگذرد'])
})

test('every photo file exists, is WebP, and is listed in ATTRIBUTION.txt', () => {
  const attribution = readFileSync('public/media/ATTRIBUTION.txt', 'utf8')
  for (const p of photos) {
    assert.ok(existsSync(`public${p.src}`), p.src)
    assert.ok(existsSync(`public${p.src800}`), p.src800)
    for (const webp of [p.src, p.src800]) assert.ok(existsSync(`public${webp.replace(/\.webp$/, '.avif')}`), `AVIF beside ${webp}`)
    assert.match(p.src, /^\/media\/shahnameh\/[\w-]+\.webp$/)
    assert.ok(p.page.startsWith('https://commons.wikimedia.org/wiki/File:'), p.id)
    assert.ok(attribution.includes(p.src.split('/').pop()!), p.id)
    assert.ok(filled(p.alt) && filled(p.license) && filled(p.manuscript), p.id)
  }
})

test('each ready story has a local hero painting', () => {
  for (const s of readyStories) {
    const photo = storyPhoto(s)
    assert.ok(photo, s.slug)
    assert.equal(photo!.id, s.heroId)
  }
})

test('previous and next walk the catalog, and unknown slugs are missing', () => {
  assert.equal(getEntry('no-such-story'), undefined)
  const first = neighbors('keyumars')
  assert.equal(first.prev, undefined)
  assert.equal(first.next?.slug, 'hushang')
  const lastReady = neighbors('siyavash')
  assert.equal(lastReady.prev?.slug, 'sohrab')
  assert.equal(lastReady.next?.slug, 'kay-khosrow')
  assert.equal(neighbors('anushirvan').next, undefined)
  assert.ok(comingSoon.every((s) => s.status === 'soon'))
})

test('sitemap lists the landing pages and every ready story', () => {
  const paths = shahnamehSitemapPaths()
  assert.ok(paths.includes('/shahnameh'))
  assert.ok(paths.includes('/en/shahnameh'))
  for (const s of readyStories) assert.ok(paths.includes(`/shahnameh/${s.slug}`), s.slug)
  assert.ok(paths.includes('/shahnameh/kay-khosrow'))
  assert.ok(paths.includes('/shahnameh/anushirvan'))
})

test('stories only cite sources that exist in the bibliography', () => {
  const ids = new Set(shahnamehSources.map((s) => s.id))
  for (const s of readyStories) {
    assert.ok(s.sources.length > 0, s.slug)
    assert.deepEqual(s.sources.filter((id) => !ids.has(id)), [])
  }
})

test('never names the excluded commentator', () => {
  assert.doesNotMatch(JSON.stringify({ catalog, readyStories, shahnamehSources, poems: POEM_SLUGS.map(readPoem) }), /جنت|Jannat/i)
})


const strip = (s: string) => s.replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ').trim()

function readPoem(slug: string): StoryPoemText {
  return JSON.parse(readFileSync(new URL(`./poems/${slug}.json`, import.meta.url), 'utf8')) as StoryPoemText
}

test('every ready story has a fetched Ganjoor poem with complete couplets', () => {
  assert.deepEqual([...POEM_SLUGS], readyStories.map((s) => s.slug))
  for (const slug of POEM_SLUGS) {
    const poem = readPoem(slug)
    assert.equal(poem.slug, slug)
    assert.equal(poem.source, 'https://api.ganjoor.net')
    assert.match(poem.edition, /مسکو/)
    assert.ok(poem.poems.length >= 1, slug)
    assert.equal(poem.coupletCount, poem.poems.reduce((n, p) => n + p.couplets.length, 0), slug)
    for (const section of poem.poems) {
      assert.match(section.url, /^https:\/\/ganjoor\.net\/ferdousi\/shahname\//)
      assert.match(section.apiUrl, /^https:\/\/api\.ganjoor\.net\/api\/ganjoor\/poem\/\d+$/)
      assert.ok(section.ganjoorId > 0, section.url)
      assert.equal(section.couplets.length, section.coupletCount, section.url)
      section.couplets.forEach((c, i) => {
        assert.equal(c.n, i + 1, `${section.url}:${c.n}`)
        assert.ok(strip(c.a).length > 0 && strip(c.b).length > 0, `${section.url}:${c.n}`)
      })
    }
  }
})

test('quoted highlight verses appear in the fetched full poem', () => {
  for (const story of readyStories) {
    const poem = readPoem(story.slug)
    const hay = poem.poems.flatMap((p) => p.couplets.map((c) => `${strip(c.a)}|${strip(c.b)}`))
    for (const v of story.verses) {
      const needle = `${strip(v.lines[0])}|${strip(v.lines[1])}`
      assert.ok(hay.includes(needle), `${story.slug} missing «${v.lines[0]}»`)
    }
  }
})

test('complete commentaries explain every couplet and in-progress ones stay labelled', () => {
  for (const slug of POEM_SLUGS) {
    const poem = readPoem(slug)
    const commentary = getCommentary(slug)
    if (commentary.status === 'complete') {
      for (const section of poem.poems) {
        for (const c of section.couplets) {
          const note = commentary.notes[noteKey(section.ganjoorId, c.n)]
          assert.ok(note && strip(note.meaning).length > 12, `${slug} ${section.ganjoorId}:${c.n}`)
        }
      }
    } else {
      assert.equal(commentary.status, 'in-progress', slug)
    }
  }
})

function normalizePersianTokens(s: string): string[] {
  const normalized = s
    .replace(/ي/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/\u200c/g, ' ')
    .replace(/[^\u0600-\u06FFa-zA-Z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return normalized ? normalized.split(' ') : []
}

function tokenJaccard(a: string, b: string): number {
  const left = new Set(normalizePersianTokens(a))
  const right = new Set(normalizePersianTokens(b))
  if (left.size === 0 || right.size === 0) return 0
  let inter = 0
  for (const token of left) if (right.has(token)) inter += 1
  return inter / (left.size + right.size - inter)
}

test('complete commentary meanings are not near-copies of their verses', () => {
  const failures: string[] = []
  for (const slug of POEM_SLUGS) {
    const commentary = getCommentary(slug)
    if (commentary.status !== 'complete') continue
    const poem = readPoem(slug)
    for (const section of poem.poems) {
      for (const c of section.couplets) {
        const note = commentary.notes[noteKey(section.ganjoorId, c.n)]
        if (!note) continue
        const j = tokenJaccard(`${c.a} ${c.b}`, note.meaning)
        if (j >= 0.6) {
          failures.push(`${slug} ${section.ganjoorId}:${c.n} j=${j.toFixed(3)}`)
        }
      }
    }
  }
  assert.equal(failures.length, 0, failures.join('\n'))
})

test('story URLs open the full poem from ?view=poem, #poem, or a verse deep link', async () => {
  const { parseStoryViewSearch, storyViewFromLocation } = await import('./storyView')
  assert.equal(storyViewFromLocation('?view=poem', ''), 'poem')
  assert.equal(storyViewFromLocation('view=poem', ''), 'poem')
  assert.equal(storyViewFromLocation('', '#poem'), 'poem')
  assert.equal(storyViewFromLocation('', '#v-1398-12'), 'poem')
  assert.equal(storyViewFromLocation('', '#scene-1398'), 'poem')
  assert.equal(storyViewFromLocation('', '#cast-h'), 'tale')
  assert.equal(storyViewFromLocation('?view=tale', ''), 'tale')
  assert.equal(storyViewFromLocation('', ''), 'tale')
  assert.equal(storyViewFromLocation('?view=secrets', ''), 'secrets')
  assert.equal(storyViewFromLocation('', '#raz-doors'), 'secrets')
  assert.deepEqual(parseStoryViewSearch({ view: 'poem' }), { view: 'poem' })
  assert.deepEqual(parseStoryViewSearch({ view: 'secrets' }), { view: 'secrets' })
  assert.deepEqual(parseStoryViewSearch({ view: 'tale' }), {})
  assert.deepEqual(parseStoryViewSearch({}), {})
})

test('the poem tab labels Hushang as «شعر کامل · ۳۸ بیت», not ۳۸۰', async () => {
  const hushang = await loadStoryPoem('hushang')
  assert.ok(hushang)
  assert.equal(hushang.coupletCount, 38)
  const visible = poemTabLabel(38).replace(/\u200f/g, '')
  assert.equal(visible, 'شعر کامل · ۳۸ بیت')
  assert.equal(poemTabLabel(hushang.coupletCount).replace(/\u200f/g, ''), 'شعر کامل · ۳۸ بیت')
  assert.ok(!visible.includes('۳۸۰'))
  assert.equal(poemCtaLabel(38).replace(/\u200f/g, ''), 'شعر کامل را بخوانید · ۳۸ بیت')
})

test('loadStoryPoem dynamically imports the Ganjoor text used on the story page', async () => {
  const zahhak = await loadStoryPoem('zahhak')
  assert.ok(zahhak)
  assert.equal(zahhak.slug, 'zahhak')
  assert.equal(zahhak.coupletCount, 195)
  assert.ok(zahhak.poems.length >= 1)
  assert.equal(zahhak.poems.reduce((n, section) => n + section.couplets.length, 0), 195)
  assert.match(zahhak.poems[0].couplets[0].a, /\S/)
  assert.equal(await loadStoryPoem('no-such-story'), undefined)
})

test('the lazy commentary loader serves every story its own commentary', async () => {
  const { COMMENTARY_SLUGS, loadCommentary } = await import('./commentary/load')
  for (const s of readyStories) {
    assert.ok(COMMENTARY_SLUGS.includes(s.slug), `${s.slug} has a lazy commentary loader`)
    const lazy = await loadCommentary(s.slug)
    assert.equal(lazy.slug, s.slug)
    assert.deepEqual(lazy, getCommentary(s.slug))
  }
  assert.deepEqual(await loadCommentary('no-such-story'), getCommentary('no-such-story'))
})
