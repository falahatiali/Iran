import assert from 'node:assert/strict'
import { test } from 'node:test'
import { browserRtlAnchors } from './posterClient'

test('browserRtlAnchors swaps end/start only on rtl text, so browser posters match the resvg layout', () => {
  const svg = '<svg><text x="1" text-anchor="end" direction="rtl">الف</text>'
    + '<text x="2" text-anchor="start" direction="rtl">ب</text>'
    + '<text x="3" text-anchor="middle" direction="rtl">پ</text>'
    + '<text x="4" text-anchor="start">iiraan.com</text></svg>'
  const out = browserRtlAnchors(svg)
  assert.ok(out.includes('<text x="1" text-anchor="start" direction="rtl">الف</text>'))
  assert.ok(out.includes('<text x="2" text-anchor="end" direction="rtl">ب</text>'))
  assert.ok(out.includes('<text x="3" text-anchor="middle" direction="rtl">پ</text>'))
  assert.ok(out.includes('<text x="4" text-anchor="start">iiraan.com</text>'))
  assert.equal(browserRtlAnchors(out), svg)
})
