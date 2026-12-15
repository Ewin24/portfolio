/**
 * An article's text and figures are downloaded when the article is opened, and only then.
 *
 * Checks that the home page asks for no article, that a slow download neither shows
 * an empty article nor marks it as read, that previous/next keep the article on
 * screen until the other one is here, and that a failed download says so. The home page
 * shows two figures, the lead article's and the stack map, and downloads those two only.
 *
 * Needs a server (BASE_URL, default http://localhost:4193/portfolio/).
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { BASE_URL, VIEWPORTS, newPage, openBrowser } from './helpers.mjs'

const posts = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'blog', 'content', 'posts')
const ids = fs.readdirSync(posts).map((f) => f.slice(0, -3))
/** The post whose text a request asks for, if it asks for one: assets/<id>-<hash>.js */
const postOf = (url) => ids.find((id) => new RegExp(`/assets/${id}-[\\w-]{8}\\.js$`).test(url)) ?? null
const SLUG_OF = (id) => /slug: '([^']+)'/.exec(fs.readFileSync(path.join(posts, `${id}.ts`), 'utf8'))[1]
/** The file of figures a request asks for, if it asks for one: assets/figures-<name>-<hash>.js */
const figuresOf = (url) => /\/assets\/figures-([\w-]+)-[\w-]{8}\.js$/.exec(url)?.[1] ?? null

const WITH_FIGURES = { id: 'getdate-vs-sysdatetime', slug: SLUG_OF('getdate-vs-sysdatetime') }
const ID = 'clean-architecture-los'
const SLUG = 'arquitectura-limpa-sistema-originacion-credito'
const BODY = '.blog-full .blog-article-body'
const stored = (page, slug) => page.evaluate((s) => (localStorage.getItem('portfolio-read-posts') ?? '').includes(s), slug)

const failures = []
let checks = 0
const check = (name, ok, extra = '') => {
  checks++
  if (ok) console.log(`  ✓ ${name}`)
  else failures.push(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`)
}

const browser = await openBrowser()
try {
  {
    const { ctx, page } = await newPage(browser, VIEWPORTS[3], 'es')
    const asked = []
    const figures = []
    page.on('request', (r) => {
      const id = postOf(r.url())
      const set = figuresOf(r.url())
      if (id) asked.push(id)
      if (set) figures.push(set)
    })
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) }
    })
    await page.waitForSelector('#blog article[data-slug]')
    check('the home page, scrolled to its end, downloads no article', asked.length === 0, asked.join(', '))
    const lead = await page.locator('#blog article[data-lead]').getAttribute('data-slug')
    const shown = ['stack-map', ...ids.filter((id) => SLUG_OF(id) === lead)].sort().join()
    check('and only the figures it shows', figures.sort().join() === shown, `${figures.join()} instead of ${shown}`)
    check('which are drawn', (await page.locator('#blog article[data-lead] .fig, [data-stack-map] .fig').count()) === 2)

    await page.evaluate((s) => { location.hash = `#blog/article/${s}` }, SLUG)
    await page.waitForSelector(BODY)
    check('opening an article downloads that one only', asked.join() === ID, asked.join(', '))

    // Next, with its download held back.
    let release
    const held = new Promise((r) => { release = r })
    await page.route((u) => postOf(u.href) !== null, async (route) => { await held; await route.continue() })
    const before = await page.locator('.blog-full h1').textContent()
    await page.locator('.blog-full nav [data-nav-slug]').first().click()
    await page.waitForTimeout(400)
    check('previous/next keep the article until the other is here',
      (await page.locator('.blog-full h1').textContent()) === before && (await page.locator(BODY).count()) === 1)
    release()
    const swapped = await page.waitForFunction((t) => { const h = document.querySelector('.blog-full h1'); return !!h && h.textContent !== t }, before, { timeout: 5_000 }).then(() => true, () => false)
    check('and then show the other', swapped)
    await ctx.close()
  }
  {
    const { ctx, page } = await newPage(browser, VIEWPORTS[3], 'es')
    let release
    const held = new Promise((r) => { release = r })
    await page.route((u) => postOf(u.href) === ID, async (route) => { await held; await route.continue() })
    await page.goto(`${BASE_URL}#blog/article/${SLUG}`)
    await page.waitForSelector('.blog-full [aria-busy="true"]')
    // Longer than the dwell that marks an article as read.
    await page.waitForTimeout(3_500)
    check('while the text downloads there is no article on screen', (await page.locator('.blog-full h1').count()) === 0)
    check('a slow download does not mark the article as read', !(await stored(page, SLUG)))
    release()
    await page.waitForSelector(BODY)
    await page.waitForTimeout(2_500)
    check('nor does its arrival, with the reader at the top', !(await stored(page, SLUG)))
    await ctx.close()
  }
  {
    const { ctx, page } = await newPage(browser, VIEWPORTS[3], 'es')
    const figures = []
    page.on('request', (r) => { const set = figuresOf(r.url()); if (set) figures.push(set) })
    await page.goto(`${BASE_URL}#blog/article/${WITH_FIGURES.slug}`, { waitUntil: 'networkidle' })
    const drawn = await page.waitForSelector(`${BODY} .figure-mount .fig`, { timeout: 5_000 }).then(() => true, () => false)
    check('an article draws its figures', drawn)
    check('and downloads no other', figures.every((set) => set === WITH_FIGURES.id) && figures.length === 1, figures.join())
    await ctx.close()
  }
  {
    const { ctx, page } = await newPage(browser, VIEWPORTS[3], 'es')
    await page.route((u) => figuresOf(u.href) === WITH_FIGURES.id, (route) => route.abort())
    await page.goto(`${BASE_URL}#blog/article/${WITH_FIGURES.slug}`)
    const fallback = page.locator(`${BODY} .figure-mount .fig-fallback`).first()
    await fallback.waitFor({ timeout: 5_000 }).catch(() => {})
    check('without its figures the article is shown, with their alt text', ((await fallback.textContent().catch(() => '')) ?? '').length > 20)
    await ctx.close()
  }
  for (const [lang, text] of [['es', 'No se pudo cargar'], ['en', 'could not be loaded']]) {
    const { ctx, page } = await newPage(browser, VIEWPORTS[0], lang)
    await page.route((u) => postOf(u.href) === ID, (route) => route.abort())
    await page.goto(`${BASE_URL}#blog/article/${SLUG}`)
    const alert = page.locator('.blog-full [role="alert"]')
    await alert.waitFor({ timeout: 5_000 }).catch(() => {})
    check(`[${lang}] a failed download says so`, (await alert.textContent().catch(() => '')).includes(text))
    await page.unrouteAll({ behavior: 'ignoreErrors' })
    await alert.locator('button').click()
    check(`[${lang}] its button brings the article`, await page.waitForSelector(BODY, { timeout: 10_000 }).then(() => true, () => false))
    await ctx.close()
  }
} finally {
  await browser.close()
}

console.log(`Loading checks: ${checks - failures.length}/${checks} passed`)
console.log(failures.length ? `FAILED:\n${failures.join('\n')}` : 'ALL PASSED')
process.exit(failures.length ? 1 : 0)
