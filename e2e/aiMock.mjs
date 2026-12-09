/* A tiny OpenAI-compatible Chat Completions stand-in for e2e. It answers with a story built only from the fact ids
 * in the prompt, so the site's validation passes; a prompt for ۲۹ اسفند gets a 503 (the calm failure path).
 * A «بیشتر از این روز» prompt gets a deliberately messy list (HTML, a link, a bad item, a low-confidence item, a
 * duplicate, world before Iran) so the site's cleaning is exercised; for ۳۰ بهمن it answers with garbage.
 * GET /flaky/on?day=… and /flaky/off?day=… make that day's story fail until switched off (the retry button's path). */
import http from 'node:http'
import process from 'node:process'
import { URL } from 'node:url'

const port = Number(process.env.AI_MOCK_PORT ?? 3413)
/** «روایت» prompts for these day labels (e.g. «۲۷ اسفند») fail until switched off, so e2e can show «دوباره امتحان کن»
 * and then recover */
const flaky = new Set()
http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200).end('ok'); return }
  if (req.url?.startsWith('/flaky/')) {
    const u = new URL(req.url, 'http://mock')
    const day = u.searchParams.get('day') ?? ''
    if (u.pathname === '/flaky/on') flaky.add(day); else flaky.delete(day)
    res.writeHead(200).end(String(flaky.has(day))); return
  }
  if (req.method !== 'POST' || !req.url?.endsWith('/chat/completions')) { res.writeHead(404).end(); return }
  let body = ''
  req.on('data', (c) => { body += c })
  req.on('end', () => {
    const { messages = [] } = JSON.parse(body || '{}')
    const user = String(messages.find((m) => m.role === 'user')?.content ?? '')
    if (user.includes('۲۹ اسفند')) { res.writeHead(503).end('{"error":"down"}'); return }
    const system = String(messages.find((m) => m.role === 'system')?.content ?? '')
    if ([...flaky].some((d) => d && user.includes(d)) && !system.includes('رویدادهای بیشتری را که در همان روز')) { res.writeHead(503).end('{"error":"down"}'); return }
    if (system.includes('رویدادهای بیشتری را که در همان روز')) {
      const reply = (content) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ model: 'e2e-mock', choices: [{ message: { role: 'assistant', content } }] })) }
      if (user.includes('۳۰ بهمن')) { reply('I cannot help with that.'); return }
      const more = [
        { title: 'رویداد آزمایشی جهانی', description: 'توضیح آزمایشی دربارهٔ یک رویداد جهانی در این روز.', yearGregorian: 1900, category: 'world', iran: false, confidence: 'high' },
        { title: '<b>رویداد آزمایشی ایرانی</b>', description: 'توضیح آزمایشی دربارهٔ یک رویداد ایرانی در این روز. <a href="https://example.com">پیوند</a>', yearGregorian: '۱۲۵۰', yearJalali: 629, category: 'تاریخ ایران', iran: true, confidence: 'high' },
        { title: 'رویداد آزمایشی ایرانی', description: 'همین مورد دوباره، که باید حذف شود.', yearGregorian: 1250, category: 'iran', confidence: 'high' },
        { title: 'مورد کم‌اطمینان', description: 'این مورد را مدل با اطمینان کم داده است.', yearGregorian: 1500, category: 'science', confidence: 'low' },
        { title: 'بی‌سال', description: 'این مورد سال ندارد و باید حذف شود.', category: 'culture', confidence: 'high' },
        { title: 'زادروز آزمایشی یک دانشمند', description: 'توضیح آزمایشی دربارهٔ زادروز یک دانشمند در این روز.', yearGregorian: 'حدود ۱۶۴۳', category: 'birth', confidence: 'medium' },
      ]
      reply('Here you go:\n```json\n' + JSON.stringify({ events: more }) + '\n```')
      return
    }
    const ids = [...user.matchAll(/^([a-z][\w-]*): /gm)].map((m) => m[1])
    const first = ids[0] ?? 'm'
    const story = {
      title: 'روایت آزمایشی این روز',
      narrative: 'این روایتی آزمایشی است که فقط از واقعیت‌های داده‌شده ساخته شده است.',
      scene: 'آن روزها هم این روز می‌گذشت.',
      narrativeRefs: [first],
      connections: ids.length > 1 ? [{ text: 'دو واقعیت این روز به هم پیوند دارند.', refs: ids.slice(0, 2) }] : [],
      funFacts: [{ text: 'نکته‌ای کوتاه از همین واقعیت‌ها.', refs: [ids.at(-1) ?? first] }],
    }
    res.writeHead(200, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ model: 'e2e-mock', choices: [{ message: { role: 'assistant', content: JSON.stringify(story) } }] }))
  })
}).listen(port, '127.0.0.1')
