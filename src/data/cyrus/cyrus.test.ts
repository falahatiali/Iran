import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cyrusDossier as dossier, cyrusEvents, cyrus as king, cyrusPhotos, cyrusSourceIds } from './index'
import { dynasties } from '../dynasties'

const filled = (s: string | undefined) => typeof s === 'string' && s.trim().length > 0

test('cyrus events are ordered, sourced, bilingual and inside the reign', () => {
  for (const list of [cyrusEvents, king.campaign?.events ?? []]) {
    for (let i = 1; i < list.length; i++) assert.ok(list[i].year >= list[i - 1].year, list[i].id)
    assert.equal(new Set(list.map((e) => e.id)).size, list.length)
  }
  for (const e of cyrusEvents) assert.ok(e.year >= king.span[0] && e.year <= king.span[1], e.id)
  for (const e of [...cyrusEvents, ...(king.campaign?.events ?? [])]) {
    for (const s of e.sources) assert.ok(cyrusSourceIds.has(s), `${e.id} → ${s}`)
    for (const f of [e.title, e.body, e.when]) assert.ok(filled(f.fa) && filled(f.en), e.id)
    if (e.certainty !== 'secure') assert.ok(filled(e.certaintyNote?.fa) && filled(e.certaintyNote?.en), e.id)
  }
})

test('Herodotus-only claims are never marked secure', () => {
  for (const e of [...cyrusEvents, ...(king.campaign?.events ?? [])])
    if (e.sources.length && e.sources.every((s) => s === 'hdt' || s === 'dandamayev') && e.sources.includes('hdt')) assert.notEqual(e.certainty, 'secure', e.id)
})

test('local photos carry licences and every section ref resolves', () => {
  const ids = new Set(cyrusPhotos.map((p) => p.id))
  for (const p of cyrusPhotos) {
    assert.ok(p.src.startsWith('/media/cyrus/') && p.src.endsWith('.webp'), p.id)
    assert.ok(p.page.startsWith('https://commons.wikimedia.org/wiki/File:'), p.id)
    if (p.license.startsWith('CC BY')) assert.ok(p.licenseUrl, p.id)
  }
  for (const s of dossier) {
    for (const id of s.photos ?? []) assert.ok(ids.has(id), `${s.id} → ${id}`)
    for (const src of s.sources) assert.ok(cyrusSourceIds.has(src), `${s.id} → ${src}`)
    for (const q of s.quotes ?? []) assert.ok(cyrusSourceIds.has(q.source) && filled(q.ref) && filled(q.fa), s.id)
    for (const layer of [s.historical, s.interpretation, s.modern]) assert.ok(layer.fa.length === layer.en.length && layer.fa.every(filled), s.id)
  }
  assert.equal(new Set(dossier.map((s) => s.id)).size, dossier.length)
})

test('the biography flags its myths and labels its reading', () => {
  const sec = (id: string) => dossier.find((s) => s.id === id)!
  assert.match(sec('babylon').interpretation.en.join(' '), /not “the first charter of human rights”/)
  assert.match(sec('property').interpretation.en.join(' '), /our reading/)
  assert.match(sec('titles').interpretation.en.join(' '), /novel, not history/)
  assert.equal(sec('tomb').embed, 'cyrus-tomb')
  for (const id of ['lineage', 'babylon', 'judeans', 'death', 'tomb', 'garden', 'inside', 'alexander', 'form', 'later']) assert.ok(sec(id), id)
})

test('the English style of Cyrus II is “the Great”, not a typo', () => {
  const row = dynasties.flatMap((d) => d.rulers).find((r) => r.id === 'cyrus-ii')
  assert.equal(row?.latin, 'Cyrus II the Great')
  assert.doesNotMatch(row?.latin ?? '', /Greet/)
})

test('the flagship header: key facts are sourced, pull quotes are verbatim Cylinder lines', async () => {
  const { cylinderLines } = await import('../research/cylinderLines')
  assert.ok((king.keyFacts?.length ?? 0) >= 6)
  for (const f of king.keyFacts ?? []) {
    assert.ok(filled(f.value.fa) && filled(f.value.en) && f.sources.length, f.label.en)
    for (const s of f.sources) assert.ok(cyrusSourceIds.has(s), `${f.label.en} → ${s}`)
  }
  const quotes = [...(king.pullQuotes?.quotes ?? []), ...dossier.flatMap((s) => s.quotes ?? []).filter((q) => q.source === 'rogers')]
  assert.ok(quotes.length >= 4)
  for (const q of quotes) {
    const ns = [...q.ref.matchAll(/\d+/g)].map(Number).filter((n) => n < 50)
    const first = cylinderLines.find((l) => l.n === ns[0])!
    // each quote opens with its first line's printed text, word for word
    assert.ok(q.text.startsWith(first.en!.replace(/[,;]?\s*(and)?\s*$/, '').slice(0, 40)), q.ref)
    assert.ok(q.fa.startsWith(first.fa!.slice(0, 20)), q.ref)
  }
  assert.equal(king.hero, 'tomb')
  assert.ok(cyrusPhotos.some((p) => p.id === king.hero))
})

test('the dossier covers the Cylinder text and Cyrus’ legacy, with layers kept apart', () => {
  const sec = (id: string) => dossier.find((s) => s.id === id)!
  assert.ok(sec('cylinder') && sec('legacy'))
  assert.match(sec('legacy').interpretation.en.join(' '), /In our view/)
  assert.match(sec('cylinder').modern.en.join(' '), /twentieth century/)
})

test('the plain story stays short, names its tellers and keeps legend and label apart', () => {
  const story = king.story!
  const lens = king.lens!
  assert.equal(story.chapters.length, 9)
  // short enough to read in about five minutes: no paragraph runs long
  for (const c of story.chapters) for (const p of c.paras.fa) assert.ok(p.length <= 520, `${c.id}: ${p.length}`)
  const ch = (id: string) => story.chapters.find((c) => c.id === id)!.paras.fa.join(' ')
  assert.match(ch('anshan'), /به گفتهٔ هرودوت/)
  assert.match(ch('anshan'), /افسانه است/)
  assert.match(ch('babylon'), /۱۲ اکتبر/)
  assert.match(ch('babylon'), /۲۹ اکتبر/)
  assert.match(ch('babylon'), /کشته شدند/) // Opis is not left out
  assert.match(ch('cylinder'), /سدهٔ بیستم/)
  assert.match(ch('death'), /هرودوت/)
  assert.match(ch('death'), /کتسیاس/)
  assert.match(ch('death'), /گزنفون/)
  // the reading says it is a reading, and does not claim a modern right of property
  assert.match(lens.paras.fa.join(' '), /برداشت ما/)
  assert.match(lens.paras.fa.join(' '), /هنوز «حق مالکیت» به معنای امروزی نیست/)
})

test('wife and children: Cassandane from Herodotus and Iranica, the chronicle link marked as probable', () => {
  const fam = dossier.find((s) => s.id === 'family')!
  assert.ok(fam.sources.includes('ir-cassandane') && fam.sources.includes('hdt') && fam.sources.includes('abc7'))
  assert.match(fam.historical.fa.join(' '), /۲۱ تا ۲۶ مارس ۵۳۸ پ\.م\./)
  assert.match(fam.interpretation.fa.join(' '), /قطعی نیست/)
  assert.ok(king.keyFacts?.some((f) => f.label.en === 'Wife') && king.keyFacts.some((f) => f.label.en === 'Children'))
})
