/* A tiny OpenAI-compatible Chat Completions stand-in for e2e. It answers with a story built only from the fact ids
 * in the prompt, so the site's validation passes; a prompt for ۲۹ اسفند gets a 503 (the calm failure path). */
import http from 'node:http'
import process from 'node:process'

const port = Number(process.env.AI_MOCK_PORT ?? 3413)
http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200).end('ok'); return }
  if (req.method !== 'POST' || !req.url?.endsWith('/chat/completions')) { res.writeHead(404).end(); return }
  let body = ''
  req.on('data', (c) => { body += c })
  req.on('end', () => {
    const { messages = [] } = JSON.parse(body || '{}')
    const user = String(messages.find((m) => m.role === 'user')?.content ?? '')
    if (user.includes('۲۹ اسفند')) { res.writeHead(503).end('{"error":"down"}'); return }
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
