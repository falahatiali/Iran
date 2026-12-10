import assert from 'node:assert/strict'
import test from 'node:test'
import { altForms, chainOf, definitions, externalLinks, givenName, headTranscription, isCuneiform, isInscriptionalPahlavi, languageSection, persianSection, plain, subsections, topTemplates } from './wikitext'
import { attested, buildEntry, displaySteps, shahnamehPresence, slugify, wordPattern, type ShahPoem } from './build'

/* a trimmed copy of the real Wiktionary entry for سیاوش (CC BY-SA 4.0) */
const SIAVASH = `==Persian==
===Alternative forms===
* {{alt|fa|سیاووش<tr:{{fa-xlit|سِیَاوُوش}}>|سیاوخش<tr:{{fa-xlit|سِیَاوَخْش}}>||archaic}}

===Etymology===
{{inh+|fa|pal|sc=Phlv|tr=syyʾwhš|ts=siyāwaxš}}, from {{inh|fa|peo|*Θyāvaršā}} ~ {{m|peo||*Šyāvaršā|lit=having black stallions}}. Akin to {{cog|ae|𐬯𐬌𐬌𐬁𐬎𐬎𐬀𐬭𐬱𐬀𐬥}}.

===Proper noun===
{{fa-proper noun|cls=سِیَاوَش}}

# {{lb|fa|Iranian mythology}} {{w|Siavash}}
# {{given name|fa|male|xlit=Siyavash,Siavash,Syavash}}

==Tajik==
# not Persian
`

test('wikitext: the Persian section ends at the next language, sub-sections at the next heading of their level', () => {
  const p = persianSection(SIAVASH)!
  assert.ok(p.includes('Siavash'))
  assert.ok(!p.includes('not Persian'))
  assert.equal(languageSection(SIAVASH, 'Arabic'), null)
  const [ety] = subsections(p, 'Etymology')
  assert.ok(ety.startsWith('{{inh+'))
  assert.ok(!ety.includes('Proper noun'))
})

test('wikitext: templates nest; named and positional parameters are kept apart', () => {
  const [t] = topTemplates('x {{inh|fa|pal|a{{b|c}}d|t=river}} y')
  assert.equal(t.name, 'inh')
  assert.deepEqual(t.pos, ['fa', 'pal', 'a{{b|c}}d'])
  assert.deepEqual(t.named, { t: 'river' })
})

test('wikitext: the chain of ancestors, one step per language, and the plain reading with glosses', () => {
  const ety = subsections(persianSection(SIAVASH)!, 'Etymology')[0]
  assert.deepEqual(chainOf(ety).map((s) => [s.lang, s.ts ?? s.term]), [['pal', 'siyāwaxš'], ['peo', '*Θyāvaršā']])
  assert.match(plain(ety), /“having black stallions”/)
  assert.equal(plain("[[a|b]] '''c''' <ref>x</ref>{{unknown|z}}"), 'b c')
})

test('wikitext: alternative spellings, the given-name line, definitions and cited links', () => {
  const p = persianSection(SIAVASH)!
  assert.deepEqual(altForms(p), ['سیاووش', 'سیاوخش'])
  assert.deepEqual(givenName(p), { gender: 'male', xlit: ['Siyavash', 'Siavash', 'Syavash'] })
  assert.deepEqual(givenName('# {{given name|fa|female|xlit=Marjan|from=Arabic}}'), { gender: 'female', xlit: ['Marjan'], from: 'Arabic' })
  assert.equal(givenName('# [[spring]]'), null)
  assert.deepEqual(definitions(p), ['Siavash'])
  assert.deepEqual(externalLinks('<ref>[https://iranicaonline.org/articles/x "PERSONAL NAMES"] in EIr</ref>'), [{ url: 'https://iranicaonline.org/articles/x', title: 'PERSONAL NAMES' }])
  assert.equal(headTranscription('{{head|peo|proper noun|ts=Xšayāršā|g=m}}'), 'Xšayāršā')
})

test('scripts: only real Old Persian cuneiform and Inscriptional Pahlavi letters count', () => {
  assert.ok(isCuneiform('𐎤𐎢𐎽𐎢𐏁'))
  assert.ok(!isCuneiform('Kuruš'))
  assert.ok(isInscriptionalPahlavi('𐭠𐭥𐭲𐭧𐭱𐭲𐭥'))
  assert.ok(!isInscriptionalPahlavi('𐫖𐫀𐫗𐫏')) // Manichaean, not Pahlavi
  assert.ok(!isInscriptionalPahlavi(' '))
})

test('attested: every quoted word must be in a source; case, spaces and quote marks do not matter', () => {
  assert.ok(attested('Having  black “stallions”', ['having black "stallions"']))
  assert.ok(attested(['river', 'force'], ['river', 'force, power']))
  assert.ok(!attested(['river', 'forest'], ['river']))
  assert.ok(!attested(undefined, ['anything']))
})

test('steps: Iranian languages only, through the first Old Iranian form, at most three', () => {
  const steps = displaySteps([
    { lang: 'pal', term: '', ts: 'siyāwaxš' },
    { lang: 'peo', term: '*Θyāvaršā' },
    { lang: 'ira-pro', term: '*x' },
  ])
  assert.deepEqual(steps, [{ lang: 'pal', form: 'siyāwaxš' }, { lang: 'peo', form: '*Θyāvaršā' }])
  assert.deepEqual(displaySteps([{ lang: 'akk', term: 'kaiamānu' }]), [])
  assert.equal(displaySteps([{ lang: 'pal', term: 'a' }, { lang: 'xpr', term: 'b' }, { lang: 'sog', term: 'c' }, { lang: 'peo', term: 'd' }]).length, 3)
})

test('build: a meaning stays only when its words are in the source; otherwise it is dropped with a warning', () => {
  const docs = { wiktionary: { title: 'سیاوش', text: SIAVASH } }
  const ok = buildEntry({ n: 'سیاوش', m: 'دارندهٔ اسبان سیاه', b: 'having black stallions' }, docs)
  assert.ok('ok' in ok)
  assert.equal(ok.ok.meaning, 'دارندهٔ اسبان سیاه')
  assert.equal(ok.ok.slug, 'siyavash')
  assert.deepEqual(ok.ok.variants, ['سیاووش', 'سیاوخش'])
  assert.equal(ok.ok.sources[0].url, 'https://en.wiktionary.org/wiki/%D8%B3%DB%8C%D8%A7%D9%88%D8%B4#Persian')
  const invented = buildEntry({ n: 'سیاوش', m: 'شیر بیشه', b: 'lion of the forest' }, docs)
  assert.ok('ok' in invented)
  assert.equal(invented.ok.meaning, undefined)
  assert.match(invented.warnings[0], /meaning dropped/)
})

test('build: no source, a foreign given name, or nothing sourced means the name is left out', () => {
  assert.ok('drop' in buildEntry({ n: 'ناشناس' }, {}))
  assert.ok('drop' in buildEntry({ n: 'مرجان', m: 'مرجان', b: 'coral' }, { wiktionary: { title: 'مرجان', text: '==Persian==\n# [[coral]]\n# {{given name|fa|female|xlit=Marjan|from=Arabic}}\n' } }))
  assert.ok('drop' in buildEntry({ n: 'گلناز' }, { wiktionary: { title: 'گلناز', text: '==Persian==\n# {{given name|fa|female|xlit=Golnaz}}\n' } }))
})

test('build: a cuneiform form needs its own Old Persian entry; a Pahlavi spelling must be written in a source', () => {
  const ku = `==Persian==\n===Etymology===\nUltimately from {{uder|fa|peo|𐎤𐎢𐎽𐎢𐏁|tr=kuruš|sc=Xpeo}}, of disputed origin.\n# {{given name|fa|male|xlit=Kourosh}}\n`
  const page = { title: '𐎤𐎢𐎽𐎢𐏁', text: '==Old Persian==\n===Proper noun===\n{{head|peo|proper noun|ts=Kuruš}}\n' }
  const with_ = buildEntry({ n: 'کوروش', note: 'مورد اختلاف', nb: 'of disputed origin', cun: ['𐎤𐎢𐎽𐎢𐏁', 'kuruš'], pah: '𐭪𐭥𐭫𐭥𐭱' }, { wiktionary: { title: 'کوروش', text: ku }, cuneiform: page })
  assert.ok('ok' in with_)
  assert.deepEqual(with_.ok.cuneiform, { text: '𐎤𐎢𐎽𐎢𐏁', tr: 'Kuruš', source: 'https://en.wiktionary.org/wiki/%F0%90%8E%A4%F0%90%8E%A2%F0%90%8E%BD%F0%90%8E%A2%F0%90%8F%81' })
  assert.equal(with_.ok.pahlavi, undefined)
  const without = buildEntry({ n: 'کوروش', note: 'مورد اختلاف', nb: 'of disputed origin', cun: ['𐎤𐎢𐎽𐎢𐏁', 'kuruš'] }, { wiktionary: { title: 'کوروش', text: ku } })
  assert.ok('ok' in without && !without.ok.cuneiform)
})

test('slugs are plain Latin', () => {
  assert.equal(slugify('Šāpuhr Ārya'), 'sapuhr-arya')
})

const poems: ShahPoem[] = [
  { storySlug: 'siavosh', story: 'داستان سیاوش', part: 'بخش ۳', url: 'https://ganjoor.net/x/sh3', couplets: [['بسی برنیامد', 'سیاوشگرد را'], ['چنین گفت با سیاوش', 'که …']] },
  { storySlug: 'kkhosro', story: 'پادشاهی کیخسرو', part: 'بخش ۱', url: 'https://ganjoor.net/x/sh1', couplets: [['سیاوش', 'دوم']] },
]

test('Shahnameh: whole words only (not سیاوشگرد), the first couplet with its anchor, and the count', () => {
  assert.ok(!wordPattern(['سیاوش']).test('سیاوشگرد'))
  assert.ok(wordPattern(['پوران‌دخت']).test('چو پوران دخت'))
  const p = shahnamehPresence(['سیاوش'], poems)!
  assert.equal(p.first.url, 'https://ganjoor.net/x/sh3#bn2')
  assert.equal(p.couplets, 2)
  assert.equal(p.within, undefined)
  assert.equal(shahnamehPresence(['سیاوش'], poems, 'kkhosro')!.within, 'پادشاهی کیخسرو')
  assert.equal(shahnamehPresence(['کاوه'], poems), undefined)
})
