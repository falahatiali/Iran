import { STORIES, type Story } from '../../data/nuqal'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const rfc822 = (ymd: string) => new Date(`${ymd}T08:00:00Z`).toUTCString()

const hms = (s: number) => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')

/** A podcast feed of the recorded stories, or null while there are none (the route then answers 404, so no empty feed
 * is ever offered to a directory). */
export function nuqalFeed(origin: string, stories: readonly Story[] = STORIES): string | null {
  const done = stories.filter((s): s is Story & { audio: NonNullable<Story['audio']> } => !!s.audio)
  if (!done.length) return null
  const items = done.map((s) => [
    '    <item>',
    `      <title>${esc(s.title)}</title>`,
    `      <link>${esc(origin + s.read.href)}</link>`,
    `      <guid isPermaLink="false">nuqal-${esc(s.slug)}</guid>`,
    `      <pubDate>${rfc822(s.audio.published)}</pubDate>`,
    `      <enclosure url="${esc(origin + s.audio.src)}" length="${s.audio.bytes}" type="${s.audio.mime}"/>`,
    `      <itunes:duration>${hms(s.audio.seconds)}</itunes:duration>`,
    `      <description>${esc(`خواندهٔ متن صفحهٔ «${s.read.label}». ${s.audio.voice === 'synthetic' ? 'صدا ساختگی است: ' : 'خواننده: '}${s.audio.credit}`)}</description>`,
    '    </item>',
  ].join('\n'))
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd">',
    '  <channel>',
    '    <title>نقال: تاریخ ایران برای شنیدن</title>',
    `    <link>${esc(origin)}/nuqal</link>`,
    '    <language>fa</language>',
    '    <description>متن صفحه‌های ایران، با صدا. هر قسمت همان متن صفحه است و هیچ چیز بر آن نیفزوده‌ایم.</description>',
    ...items,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n')
}
