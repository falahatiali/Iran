import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Story } from '../../data/nuqal'
import { STORIES } from '../../data/nuqal'
import { nuqalFeed } from './feed'

const story: Story = {
  slug: 'x', title: 'الف & ب', read: { href: '/battle/carrhae', label: 'نبرد' },
  audio: { src: '/media/nuqal/x.mp3', mime: 'audio/mpeg', bytes: 1234, seconds: 3725, voice: 'human', credit: 'خواننده', published: '2026-12-20' },
}

test('no recordings, no feed', () => assert.equal(nuqalFeed('https://iiraan.com', [{ ...story, audio: undefined }]), null))

test('a recorded story becomes an item with an enclosure', () => {
  const xml = nuqalFeed('https://iiraan.com', [story])!
  assert.match(xml, /<enclosure url="https:\/\/iiraan\.com\/media\/nuqal\/x\.mp3" length="1234" type="audio\/mpeg"\/>/)
  assert.match(xml, /<itunes:duration>01:02:05<\/itunes:duration>/)
  assert.match(xml, /الف &amp; ب/)
})

test('the shelf points to pages of the site and keeps audio on our own host', () => {
  for (const s of STORIES) {
    assert.ok(s.read.href.startsWith('/'))
    if (s.audio) assert.ok(s.audio.src.startsWith('/media/nuqal/'))
  }
})
