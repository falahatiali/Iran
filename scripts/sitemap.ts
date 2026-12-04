/* Generates public/sitemap.xml (an index), one public/sitemap-<section>.xml per section, and public/robots.txt. */
import fs from 'node:fs'
import path from 'node:path'
import { resolvePublicSiteUrl } from '../src/lib/siteUrl'
import { isLocaleEnabled } from '../src/lib/locales'
import { languageAlternates, publicPaths } from '../src/lib/publicPaths'
import { SITE_NAME } from '../src/lib/seo'
import { SITE_PAGES } from '../src/lib/sitePages'
import { buildSitemaps } from '../src/lib/sitemap'

/** Search and AI crawlers may index and quote the public history. Training is allowed because the pages are published reference text. */
const AI_AGENTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'] as const
const CONTENT_SIGNAL = 'Content-Signal: search=yes, ai-input=yes, ai-train=yes'

export function robotsTxt(host: string) {
  const group = (agent: string) => `User-agent: ${agent}\nAllow: /\nDisallow: /admin/\nDisallow: /account/\nDisallow: /me$\nDisallow: /me?\n${CONTENT_SIGNAL}\n`
  return `${group('*')}\n${AI_AGENTS.map(group).join('\n')}\nSitemap: ${host}/sitemap.xml\n`
}

export function llmsTxt(host: string) {
  const lines = SITE_PAGES.map((p) => `- [${p.fa.label}](${host}${p.fa.path}): ${p.fa.sub}`)
  const intro = isLocaleEnabled('en')
    ? 'مرجع فارسی تاریخ ایران: دودمان‌ها، فرمانروایان، رویدادها، کتابخانهٔ ادب پارسی، و منابع. English mirrors exist for selected pages.'
    : 'مرجع فارسی تاریخ ایران: دودمان‌ها، فرمانروایان، رویدادها، کتابخانهٔ ادب پارسی، و منابع. The English translation is in the repository but is temporarily disabled; see CONTRIBUTING.md to help complete it and re-enable it.'
  if (!isLocaleEnabled('en')) {
    return `# ${SITE_NAME}\n\n> ${intro}\n\n## Pages\n\n${lines.join('\n')}\n`
  }
  const en = SITE_PAGES.filter((p) => p.en).map((p) => `- [${p.en!.label}](${host}${p.en!.path}): ${p.en!.sub}`)
  return `# ${SITE_NAME}\n\n> ${intro}\n\n## Pages\n\n${lines.join('\n')}\n\n## English\n\n${en.join('\n')}\n`
}

/** Local `.env` files (Vite loads these; `tsx` does not). Never invent a placeholder. */
function loadDotenv() {
  const root = path.resolve(import.meta.dirname, '..')
  for (const name of ['.env.local', '.env.production', '.env']) {
    const file = path.join(root, name)
    if (!fs.existsSync(file)) continue
    for (const raw of fs.readFileSync(file, 'utf8').split('\n')) {
      const line = raw.trim()
      if (!line || line.startsWith('#')) continue
      const m = line.match(/^(?:export\s+)?(VITE_SITE_URL|APP_DOMAIN)=(.*)$/)
      if (!m) continue
      const key = m[1]
      const val = m[2].replace(/^['"]|['"]$/g, '').trim()
      if (!process.env[key]) process.env[key] = val
    }
  }
}

loadDotenv()

const host = resolvePublicSiteUrl({
  envUrl: process.env.VITE_SITE_URL,
  appDomain: process.env.APP_DOMAIN,
  strict: true,
})
const paths = publicPaths()
const lastmod = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, '../src/data/sitemap-lastmod.json'), 'utf8')) as Record<string, string>
const { files, counts } = buildSitemaps(host, paths, lastmod, languageAlternates())
const pub = path.resolve(import.meta.dirname, '../public')
for (const old of fs.readdirSync(pub)) if (/^sitemap.*\.xml$/.test(old)) fs.rmSync(path.join(pub, old))
for (const [name, xml] of Object.entries(files)) fs.writeFileSync(path.join(pub, name), xml)
fs.writeFileSync(path.join(pub, 'robots.txt'), robotsTxt(host))
fs.writeFileSync(path.join(pub, 'llms.txt'), llmsTxt(host))
console.log(`sitemap: ${paths.length} urls in ${Object.keys(files).length - 1} sitemaps`, counts)
