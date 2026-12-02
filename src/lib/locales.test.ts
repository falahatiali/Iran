import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ENABLED_LOCALES, isEnglishPath, isLocaleEnabled, localeAlternates, toFarsiPath } from './locales'
import { languageAlternates, publicPaths } from './publicPaths'

test('ENABLED_LOCALES currently serves Persian only, and can be extended with English later', () => {
  assert.deepEqual([...ENABLED_LOCALES], ['fa'])
  assert.equal(isLocaleEnabled('fa'), true)
  assert.equal(isLocaleEnabled('en'), false)
})

test('toFarsiPath strips the /en prefix and leaves Persian paths alone', () => {
  assert.equal(toFarsiPath('/en'), '/')
  assert.equal(toFarsiPath('/en/'), '/')
  assert.equal(toFarsiPath('/en/cylinder'), '/cylinder')
  assert.equal(toFarsiPath('/en/king/darius-i'), '/king/darius-i')
  assert.equal(toFarsiPath('/en/battle/carrhae?x=1'), '/battle/carrhae')
  assert.equal(toFarsiPath('/cylinder'), '/cylinder')
})

test('isEnglishPath recognises only the English prefix', () => {
  assert.equal(isEnglishPath('/en'), true)
  assert.equal(isEnglishPath('/en/about'), true)
  assert.equal(isEnglishPath('/engine'), false)
  assert.equal(isEnglishPath('/about'), false)
})

test('when English is off, the sitemap and hreflang omit /en URLs', () => {
  if (!isLocaleEnabled('en')) {
    assert.equal(publicPaths().some(isEnglishPath), false)
    assert.equal(Object.keys(languageAlternates()).length, 0)
    assert.deepEqual(localeAlternates('/cylinder', '/en/cylinder').map((a) => a.hrefLang), ['fa', 'x-default'])
  }
})
