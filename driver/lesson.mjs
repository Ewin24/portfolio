/**
 * Checks one course lesson before and after it is registered:
 *   node driver/lesson.mjs <post file without .ts> [--shots <dir>]
 *
 * Text: words per language, snippets identical in both languages and short,
 * figure ids that exist, the same figures in both languages, links to posts
 * that exist. Figures: every one drawn (no fallback), no sideways overflow and
 * no text under 12px at 375 and 768, in both languages. `--shots` saves a
 * picture of each figure.
 *
 * Needs the dev server: npx vite --port 4231 --strictPort (DEV_URL to change it).
 * Exits 0 when every check passes.
 */
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { newPage, openBrowser } from './helpers.mjs'

const DEV_URL = process.env.DEV_URL || 'http://localhost:4231/portfolio/'
const [name] = process.argv.slice(2)
const shotsAt = process.argv.indexOf('--shots')
const shots = shotsAt > 0 ? process.argv[shotsAt + 1] : null
const LIMITS = { words: [1300, 2350], snippetLines: 22, figures: [3, 6] }

const failures = []
const check = (what, ok, extra = '') => {
  if (!ok) failures.push(`  ✗ ${what}${extra ? ` — ${extra}` : ''}`)
}

// Posts and descriptions hold only erasable types, so Node runs them as they are.
const load = (file) => import(pathToFileURL(path.resolve(file)).href)

const post = Object.values(await load(`src/blog/content/posts/${name}.ts`))[0]
const specFile = `src/blog/figures/specs/${name}.ts`
const specs = fs.existsSync(specFile) ? (await load(specFile)).default : {}
const slugs = new Set(
  ['src/blog/content/posts.ts', ...fs.readdirSync('src/blog/content/posts').map((f) => `src/blog/content/posts/${f}`)].flatMap((f) =>
    [...fs.readFileSync(f, 'utf8').matchAll(/^\s+slug: '([^']+)'/gm)].map((m) => m[1]),
  ),
)

const fences = (text) => [...text.matchAll(/^```([\w#+-]*)\n([\s\S]*?)^```$/gm)].map((m) => m[0])
const figures = (text) => [...text.matchAll(/^!\[[^\]]+\]\(figure\/([\w-]+) "[^"]+"\)$/gm)].map((m) => m[1])
const words = (text) => text.replace(/^```[\s\S]*?^```$/gm, '').split(/\s+/).filter(Boolean).length
const { content: es, contentEn: en } = post

for (const [lang, text] of [['es', es], ['en', en]]) {
  const n = words(text)
  check(`${lang}: ${LIMITS.words.join('-')} words`, n >= LIMITS.words[0] && n <= LIMITS.words[1], String(n))
  for (const [, slug] of text.matchAll(/#blog\/article\/([\w-]+)/g)) check(`${lang}: link to ${slug}`, slugs.has(slug), 'no such post')
  check(`${lang}: no raw HTML outside code`, !/<\/?[a-z][\w-]*[^>]*>/i.test(text.replace(/^```[\s\S]*?^```$/gm, '').replace(/`[^`\n]+`/g, '')))
  check(`${lang}: every figure line is well formed`, (text.match(/\(figure\//g) ?? []).length === figures(text).length)
}
check('snippets identical in both languages', JSON.stringify(fences(es)) === JSON.stringify(fences(en)))
for (const fence of fences(es)) {
  const lines = fence.split('\n').length - 2
  check(`snippet of at most ${LIMITS.snippetLines} lines`, lines <= LIMITS.snippetLines, `${lines}: ${fence.split('\n')[1]}`)
}
const used = figures(es)
check('same figures in both languages', JSON.stringify(used) === JSON.stringify(figures(en)))
check(`${LIMITS.figures.join('-')} figures`, used.length >= LIMITS.figures[0] && used.length <= LIMITS.figures[1], String(used.length))
check('figures placed and described match', JSON.stringify([...used].sort()) === JSON.stringify(Object.keys(specs).sort()), `${used} / ${Object.keys(specs)}`)

const browser = await openBrowser()
for (const lang of ['es', 'en']) {
  for (const width of [375, 768]) {
    const { ctx, page } = await newPage(browser, { name: String(width), width, height: 900 }, lang, { reducedMotion: 'reduce' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(`${DEV_URL}driver/lesson-gallery.html?spec=${name}&lang=${lang}`, { waitUntil: 'networkidle' })
    const state = await page.evaluate(() =>
      [...document.querySelectorAll('figure[data-figure]')].map((f) => {
        const fig = f.querySelector('.fig')
        if (!fig) return { id: f.dataset.figure, drawn: false }
        const right = fig.getBoundingClientRect().right
        const leaves = [...fig.querySelectorAll('.fig-stage *')].filter((n) => [...n.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()))
          // Headings kept only for screen readers are clipped to a pixel.
          .filter((n) => n.getBoundingClientRect().width > 1)
        return {
          id: f.dataset.figure,
          drawn: true,
          out: leaves.filter((n) => n.getBoundingClientRect().right > right + 1 || n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== 'inline').map((n) => n.textContent.slice(0, 30)),
          small: leaves.filter((n) => parseFloat(getComputedStyle(n).fontSize) < 12).map((n) => n.textContent.slice(0, 30)),
        }
      }),
    )
    for (const f of state) {
      const at = `${f.id} ${lang} ${width}`
      check(`${at}: drawn`, f.drawn, 'fell back to its alt text: unknown type or a step out of range')
      if (!f.drawn) continue
      check(`${at}: nothing overflows`, f.out.length === 0, f.out.join(' | '))
      check(`${at}: no text under 12px`, f.small.length === 0, f.small.join(' | '))
      if (shots) {
        fs.mkdirSync(shots, { recursive: true })
        await page.locator(`figure[data-figure="${f.id}"]`).screenshot({ path: path.join(shots, `${f.id}-${lang}-${width}.png`) })
      }
    }
    await ctx.close()
  }
}
await browser.close()

console.log(`${name}: ${words(es)}/${words(en)} words, ${fences(es).length} snippets, ${used.length} figures`)
if (failures.length) {
  console.log(failures.join('\n'))
  process.exit(1)
}
console.log('ALL PASSED')
