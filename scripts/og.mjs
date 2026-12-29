// Generates the image social networks show for a shared link (public/og.png, 1200x630).
// Set in the site's own fonts and colours; the role comes from the site's texts.
// Usage: npm run og
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { t } from '../src/i18n/translations.ts'

const font = (file) =>
  `url(data:font/woff2;base64,${readFileSync(new URL(`../src/assets/fonts/${file}`, import.meta.url)).toString('base64')})`
// Rows of shrinking dots, as in the hero.
const dots = Array.from({ length: 10 }, (_, i) =>
  (i % 2 ? [12] : [0, 24]).map((x) => `<circle cx="${x}" cy="${6 + i * 12}" r="${11 - i * 1.08}"/>`).join('')).join('')

const html = `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: Playfair; font-weight: 700 900; src: ${font('playfair-display.woff2')} }
  @font-face { font-family: Playfair; font-style: italic; font-weight: 700; src: ${font('playfair-display-italic.woff2')} }
  @font-face { font-family: Plex; font-weight: 500; src: ${font('ibm-plex-mono-500.woff2')} }
  * { margin: 0; box-sizing: border-box }
  body { width: 1200px; height: 630px; position: relative; background: #fafaf5; color: #1a1a1a; padding: 150px 80px 0 }
  svg { position: absolute; inset: 0; opacity: .12 }
  .top { border-top: 8px solid; padding-top: 8px }
  .top div { border-top: 2px solid; padding-top: 24px }
  h1 { font: 900 144px/1.05 Playfair; letter-spacing: -.02em }
  .role { font: italic 700 46px/1.3 Playfair; color: #c41e1e; margin: 14px 0 34px }
  .foot { border-top: 4px solid; padding-top: 22px; font: 500 25px/1.4 Plex; display: flex; justify-content: space-between }
</style><body>
<svg width="1200" height="120"><defs><pattern id="p" width="24" height="120" patternUnits="userSpaceOnUse">${dots}</pattern></defs><rect width="1200" height="120" fill="url(#p)"/></svg>
<div class="top"><div><h1>Edwin Trigos</h1></div></div>
<p class="role">${t('hero.role', 'es')}</p>
<p class="foot"><span>.NET · Clean Architecture · Fintech</span><span>Portfolio + Blog</span></p>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: fileURLToPath(new URL('../public/og.png', import.meta.url)) })
await browser.close()
