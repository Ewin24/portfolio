/**
 * Blog deep-link routes.
 *
 * Sitemaps, llms files and JSON-LD once published `#/blog/article/<slug>`, while
 * every router in the app reads `#blog/article/<slug>`. Both forms must open the
 * article, on first load and when the hash changes in an already-open tab.
 *
 * Needs a preview server (BASE_URL, default http://localhost:4193/portfolio/).
 * Exits 0 when every check passes.
 */
import { BASE_URL, VIEWPORTS, newPage, openBrowser } from './helpers.mjs'

const SLUG = 'getdate-vs-sysdatetime-reloj-que-retrocede'
const TITLE = 'GETDATE()'
/** An article whose text links to other articles. */
const LINKING_SLUG = 'la-memoria-de-un-agente-es-curaduria'

const failures = []
let checks = 0
function check(name, cond, extra = '') {
  checks++
  if (!cond) failures.push(`  ✗ ${name}${extra ? ` — ${extra}` : ''}`)
  else console.log(`  ✓ ${name}`)
}

/** Waits for the article heading (or times out and reports what rendered instead). */
async function articleState(page) {
  await page
    .waitForFunction((t) => document.querySelector('h1')?.textContent?.includes(t), TITLE, { timeout: 10_000 })
    .catch(() => {})
  return page.evaluate(() => ({
    h1: document.querySelector('h1')?.textContent ?? '',
    hash: location.hash,
  }))
}

async function run() {
  const browser = await openBrowser()
  try {
    for (const hash of [`#blog/article/${SLUG}`, `#/blog/article/${SLUG}`]) {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'en')
      try {
        await page.goto(`${BASE_URL}${hash}`, { waitUntil: 'networkidle' })
        const s = await articleState(page)
        check(`first load ${hash.slice(0, 15)}… opens the article`, s.h1.includes(TITLE), JSON.stringify(s))
        check(`first load ${hash.slice(0, 15)}… ends on the canonical hash`, s.hash === `#blog/article/${SLUG}`, s.hash)
        // The article carries one interactive figure: it drew (not its alt-text fallback) and kept its caption.
        await page.waitForSelector('.blog-article-body figure[data-figure] .fig', { timeout: 5_000 }).catch(() => {})
        const fig = await page.evaluate(() => {
          const figure = document.querySelector('.blog-article-body figure[data-figure]')
          if (!figure) return null
          return { width: figure.querySelector('.fig')?.getBoundingClientRect().width ?? 0, caption: figure.querySelector('figcaption')?.textContent ?? '' }
        })
        check(`first load ${hash.slice(0, 15)}… renders the figure with its caption`, !!fig && fig.width > 0 && fig.caption.length > 0, JSON.stringify(fig))
      } finally { await ctx.close() }
    }

    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'es')
      try {
        await page.goto(BASE_URL, { waitUntil: 'networkidle' })
        const lang = await page.evaluate(() => document.documentElement.lang)
        check('the document declares the language it is shown in', lang === 'es', lang)
      } finally { await ctx.close() }
    }

    const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'en')
    try {
      await page.goto(BASE_URL, { waitUntil: 'networkidle' })
      await page.evaluate((h) => { location.hash = h }, `#/blog/article/${SLUG}`)
      const s = await articleState(page)
      check('hashchange to #/blog/… in an open tab opens the article', s.h1.includes(TITLE), JSON.stringify(s))
      check('hashchange to #/blog/… ends on the canonical hash', s.hash === `#blog/article/${SLUG}`, s.hash)
    } finally { await ctx.close() }

    // Previous/next swap the article in place and push a history entry without
    // an event. The browser's Back must bring the earlier article back, not
    // only its address, and the article left behind must not end up read
    // because Back restored a scroll position near the end of the page.
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'en')
      try {
        await page.goto(`${BASE_URL}#blog/article/${SLUG}`, { waitUntil: 'networkidle' })
        await articleState(page)
        const next = page.locator('.blog-full nav button').last()
        await next.scrollIntoViewIfNeeded()
        await page.waitForTimeout(400)
        await next.click()
        await page.waitForFunction((t) => !document.querySelector('.blog-full h1')?.textContent?.includes(t), TITLE, { timeout: 10_000 }).catch(() => {})
        const moved = await page.evaluate(() => ({ h1: document.querySelector('.blog-full h1')?.textContent ?? '', slug: location.hash.replace('#blog/article/', '') }))
        check('next opens another article in place', !moved.h1.includes(TITLE) && moved.slug !== SLUG, JSON.stringify(moved))
        await page.waitForTimeout(1200)
        await page.goBack()
        const back = await articleState(page)
        check('browser Back after next shows the earlier article again', back.h1.includes(TITLE) && back.hash === `#blog/article/${SLUG}`, JSON.stringify(back))
        await page.waitForTimeout(4000)
        const read = await page.evaluate(() => localStorage.getItem('portfolio-read-posts') ?? '')
        check('the article left behind is not marked read by going Back', !read.includes(moved.slug), read)
      } finally { await ctx.close() }
    }

    // A link in the text of an article to another one changes the hash. The
    // other article must take its place: once, at the top, with nothing above.
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'en')
      const onScreen = () => page.evaluate(() => ({
        titles: [...document.querySelectorAll('.blog-full h1')].map((h) => h.textContent),
        top: Math.round(document.querySelector('.blog-full h1:last-of-type')?.getBoundingClientRect().top ?? -1),
        scrollY: Math.round(scrollY),
        hash: location.hash,
      }))
      try {
        await page.goto(`${BASE_URL}#blog/article/${LINKING_SLUG}`, { waitUntil: 'networkidle' })
        await page.waitForSelector('.blog-full .blog-article-body')
        const from = await onScreen()
        const link = page.locator('.blog-article-body a[href^="#blog/article/"]').first()
        const href = await link.getAttribute('href')
        await link.click()
        await page.waitForFunction((t) => [...document.querySelectorAll('.blog-full h1')].some((h) => h.textContent !== t), from.titles[0], { timeout: 10_000 }).catch(() => {})
        await page.waitForTimeout(2000)
        const to = await onScreen()
        check('a link between articles opens the other one', to.hash === href && to.titles.every((t) => t !== from.titles[0]), JSON.stringify(to))
        check('and leaves one article on the page, at its top', to.titles.length === 1 && to.scrollY === 0 && to.top < 720, JSON.stringify(to))
        await page.goBack()
        await page.waitForTimeout(2000)
        const back = await onScreen()
        check('browser Back after that link shows the first article, once', back.titles.join() === from.titles[0], JSON.stringify(back))
      } finally { await ctx.close() }
    }

    // Leaving an article lands on the blog section of the page, not at its top:
    // the article that fades out holds a #blog of its own.
    for (const reducedMotion of ['no-preference', 'reduce']) {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'en', { reducedMotion })
      try {
        await page.goto(`${BASE_URL}#blog/article/${SLUG}`, { waitUntil: 'networkidle' })
        await articleState(page)
        await page.getByRole('button', { name: 'Back to portfolio' }).click()
        await page.waitForFunction(() => Math.abs(document.querySelector('#main #blog')?.getBoundingClientRect().top ?? 9999) < 120, null, { timeout: 5_000 }).catch(() => {})
        const at = await page.evaluate(() => ({ scrollY: Math.round(scrollY), blog: Math.round(document.querySelector('#main #blog')?.getBoundingClientRect().top ?? 9999) }))
        check(`leaving an article lands on the blog section (${reducedMotion})`, at.scrollY > 0 && Math.abs(at.blog) < 120, JSON.stringify(at))
      } finally { await ctx.close() }
    }

    // Spanish browser throughout: English on the page can only come from the address.
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[1], 'es')
      const lang = () => page.evaluate(() => document.documentElement.lang)
      try {
        await page.goto(`${BASE_URL}?lang=en`, { waitUntil: 'networkidle' })
        check('?lang=en shows the page in English', (await lang()) === 'en', await lang())
        const nav = await page.evaluate(() => { const n = document.querySelector('header nav'); return n.scrollWidth - n.clientWidth })
        check('the header fits a 768px window', nav <= 0, `${nav}px over`)
        await page.locator('header button[aria-label="Menu"]').click()
        await page.locator('header button', { hasText: /^EN$/ }).locator('visible=true').click()
        check('choosing a language wins over the address', (await lang()) === 'es' && !page.url().includes('lang='), page.url())

        const card = page.locator('#blog [data-blog-grid] article[data-slug]').first()
        const slug = await card.getAttribute('data-slug')
        await card.click({ position: { x: 10, y: 10 } })
        check('a card opens its article from any point', await page.evaluate(() => location.hash) === `#blog/article/${slug}`)

        // The page that fades out reads the same address for a moment: let it go first.
        await page.waitForFunction(() => !document.querySelector('#main'), null, { timeout: 5_000 }).catch(() => {})
        await page.evaluate(() => { location.hash = '#blog/article/no-such-article' })
        await page.waitForSelector('[data-article-not-found]', { timeout: 5_000 }).catch(() => {})
        const missing = await page.locator('[data-article-not-found] a[href="#blog"]').count()
        check('an unknown article says so', missing === 1, String(missing))
      } finally { await ctx.close() }
    }

    for (const id of ['about', 'blog', 'contact']) {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'es')
      try {
        await page.goto(`${BASE_URL}#${id}`, { waitUntil: 'networkidle' })
        await page.waitForTimeout(500)
        const s = await page.evaluate((i) => {
          const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
          return { top: Math.round(document.getElementById(i).getBoundingClientRect().top), atEnd }
        }, id)
        check(`a link to #${id} opens on that section`, Math.abs(s.top) <= 60 || (s.atEnd && s.top > 0), JSON.stringify(s))
      } finally { await ctx.close() }
    }

    // The section a link opened is held in place while the page loads. Opening an article
    // meanwhile lets go of it, or the article would be dragged down and count as read.
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[3], 'es')
      try {
        await page.goto(`${BASE_URL}#blog`, { waitUntil: 'networkidle' })
        await page.waitForSelector('#blog article[data-slug]')
        const held = await page.evaluate(async () => {
          const slug = document.querySelector('#blog article[data-slug]').dataset.slug
          let calls = 0
          const original = Element.prototype.scrollIntoView
          Element.prototype.scrollIntoView = function (...args) { calls++; return original.apply(this, args) }
          history.pushState(null, '', `#blog/article/${slug}`)
          window.dispatchEvent(new HashChangeEvent('hashchange'))
          await new Promise((done) => setTimeout(done, 1500))
          return { calls, y: Math.round(scrollY), open: !!document.querySelector('.blog-full .blog-article-body') }
        })
        check('opening an article lets go of the section a link opened', held.open && held.calls === 0 && held.y === 0, JSON.stringify(held))
      } finally { await ctx.close() }
    }

    // Back from an article: the same card, although it was on the second page of the list.
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[2], 'es')
      const requests = []
      page.on('request', (r) => requests.push(r.url()))
      try {
        await page.goto(BASE_URL, { waitUntil: 'networkidle' })
        const home = await page.title()
        await page.getByRole('button', { name: 'Cargar más' }).click()
        const card = page.locator('#blog [data-blog-grid] article[data-slug]').nth(9)
        const slug = await card.getAttribute('data-slug')
        const name = await card.locator('h3').textContent()
        await card.click()
        await page.waitForFunction((t) => document.title.startsWith(t), name.trim(), { timeout: 5_000 }).catch(() => {})
        check('the tab names the open article', (await page.title()) === `${name.trim()} | Edwin Trigos`, await page.title())
        await page.goBack()
        await page.waitForFunction(() => !document.querySelector('.blog-full'), null, { timeout: 5_000 }).catch(() => {})
        await page.waitForTimeout(400)
        const back = await page.evaluate((s) => {
          const r = document.querySelector(`#main #blog article[data-slug="${s}"]`)?.getBoundingClientRect()
          return r ? { top: Math.round(r.top), bottom: Math.round(r.bottom), h: innerHeight } : null
        }, slug)
        check('going back lands on the card that was opened', !!back && back.top < back.h - 100 && back.bottom > 100, JSON.stringify(back))
        check('and the tab has the page title again', (await page.title()) === home, await page.title())

        for (const name of ['Categoría', 'Fechas']) {
          const button = page.getByRole('button', { name, exact: true })
          const open = () => button.getAttribute('aria-expanded')
          await button.click()
          const opened = await open()
          await page.keyboard.press('Escape')
          const focused = await button.evaluate((b) => b === document.activeElement)
          check(`Escape closes "${name}" and returns the focus`, opened === 'true' && (await open()) === 'false' && focused)
          await button.click()
          await page.locator('#blog h2').first().click()
          check(`a press outside closes "${name}"`, (await open()) === 'false')
        }

        await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
        await page.waitForTimeout(300)
        const current = await page.locator('header .nav-link[aria-current]').getAttribute('href')
        check('the end of the page marks Contact in the menu', current === '#contact', current)
        const thirdParty = requests.filter((u) => /fonts\.(googleapis|gstatic)/.test(u))
        check('the fonts come from the site', thirdParty.length === 0 && requests.some((u) => u.includes('.woff2')), thirdParty[0])
      } finally { await ctx.close() }
    }
    {
      const { ctx, page } = await newPage(browser, VIEWPORTS[0], 'es')
      try {
        await page.goto(BASE_URL, { waitUntil: 'networkidle' })
        const button = page.locator('header button[aria-label="Menu"]')
        await button.click()
        await page.keyboard.press('Escape')
        check('Escape closes the mobile menu and returns the focus',
          (await button.getAttribute('aria-expanded')) === 'false' && await button.evaluate((b) => b === document.activeElement))
      } finally { await ctx.close() }
    }
  } finally {
    await browser.close()
  }

  console.log(`\nRoute checks: ${checks - failures.length}/${checks} passed`)
  if (failures.length) {
    console.log('FAILED:')
    console.log(failures.join('\n'))
    process.exit(1)
  }
  console.log('ALL PASSED')
}

run().catch((e) => { console.error(e); process.exit(1) })
