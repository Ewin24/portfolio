// Generates the downloadable CV (public/cv/Edwin-Trigos-CV-{ES,EN}.pdf). Roles,
// periods and education come from the content the site renders; the selling texts
// come from src/content/cv.ts.
// Plain one-column HTML with real text: ATS parsers read it, recruiters print it.
// Usage: npm run cv
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { workExperience } from '../src/content/experience.ts'
import { education } from '../src/content/education.ts'
import { cvProjects, cvRoles, cvSummary } from '../src/content/cv.ts'
import { caseStudies } from '../src/content/case-studies.ts'
import { t } from '../src/i18n/translations.ts'
import { periodLabel as period } from '../src/lib/text.ts'

const OUT = new URL('../public/cv/', import.meta.url)

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

const LABELS = {
  es: { summary: 'Perfil', experience: 'Experiencia', projects: 'Proyectos destacados', education: 'Formación', stack: 'Stack' },
  en: { summary: 'Profile', experience: 'Experience', projects: 'Selected projects', education: 'Education', stack: 'Stack' },
}

// Spanish words that must never reach the English CV. Fails the build of the
// PDF instead of shipping it, since nothing else reads the generated text.
const SPANISH_IN_EN = /\b(Presente|Proyecto de grado|Tiempo completo|Contrato|Remoto|Cliente)\b/

function html(lang) {
  const L = LABELS[lang]
  const es = lang === 'es'
  const jobs = [...workExperience].sort((a, b) => b.order - a.order)
  const cv = (job) => {
    if (!cvRoles[job.id]) throw new Error(`src/content/cv.ts has no text for the role "${job.id}"`)
    return cvRoles[job.id]
  }
  const cases = cvProjects.map((project) => {
    const study = caseStudies.find((c) => c.id === project.id)
    if (!study) throw new Error(`src/content/cv.ts names an unknown case study "${project.id}"`)
    return { ...study, text: project.text[lang], heading: project.title?.[lang] ?? (es ? study.title : study.titleEn) }
  })
  const edu = [...education].sort((a, b) => b.order - a.order)

  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><title>Edwin Trigos — CV</title>
<style>
  @page { size: A4; margin: 11mm 13mm; }
  body { font: 9.5pt/1.4 Georgia, 'Times New Roman', serif; color: #1a1a1a; margin: 0; }
  p { margin: 0; }
  a { color: inherit; text-decoration: none; }
  header { border-top: 4px solid #1a1a1a; border-bottom: 1px solid #1a1a1a; padding: 10px 0; }
  h1 { font-size: 25pt; line-height: 1.1; margin: 0; }
  .role { font-size: 12pt; font-style: italic; color: #c41e1e; margin: 3px 0 7px; }
  .meta { font: 8pt/1.55 Consolas, monospace; color: #4a4a4a; }
  h2 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .1em; color: #c41e1e; border-bottom: 1.5px solid #1a1a1a; margin: 12px 0 7px; padding-bottom: 2px; break-after: avoid; }
  /* Dates in their own column: the career reads down the left edge. */
  .item { display: grid; grid-template-columns: 31mm 1fr; column-gap: 5mm; margin-bottom: 9px; break-inside: avoid; }
  .when { font: 8pt/1.5 Consolas, monospace; color: #4a4a4a; padding-top: 1.5px; }
  .when b { display: block; color: #1a1a1a; }
  h3 { font-size: 10.5pt; line-height: 1.3; margin: 0; }
  .sub { font-style: italic; color: #4a4a4a; }
  .steps { border-left: 2px solid #1a1a1a; margin: 5px 0; padding-left: 8px; }
  .steps b { font: bold 8pt Consolas, monospace; }
  ul { margin: 3px 0 0 14px; padding: 0; }
  li { margin: 2px 0; }
  li::marker { color: #c41e1e; }
  .stack { font: 7.5pt/1.45 Consolas, monospace; color: #555; margin-top: 4px; }
  .edu .item { margin-bottom: 6px; }
</style></head><body>
<header>
<h1>Edwin Trigos Guevara</h1>
<p class="role">${esc(t('hero.role', lang))}</p>
<p class="meta">${esc(t('hero.availability', lang))}<br>
edwintrigos24@gmail.com · <a href="https://portfolio.edwintrigos.workers.dev/">portfolio.edwintrigos.workers.dev</a><br>
<a href="https://www.linkedin.com/in/edwintrigosguevara">linkedin.com/in/edwintrigosguevara</a> · <a href="https://github.com/Ewin24">github.com/Ewin24</a></p>
</header>

<h2>${L.summary}</h2>
<p>${esc(cvSummary[lang])}</p>

<h2>${L.experience}</h2>
${jobs.map((j) => `<div class="item">
  <div class="when"><b>${esc(period(j.period, lang))}</b>${esc(t(`experience.employment.${j.employment}`, lang))}</div>
  <div>
    <h3>${esc(es ? j.role : j.roleEn)}</h3>
    <div class="sub">${esc(cv(j).company?.[lang] ?? j.company)} · ${esc(es ? j.location : (j.locationEn ?? j.location))}</div>
    ${j.previousRoles ? `<div class="steps"><b>${esc(t('experience.evolution', lang))}</b>
      ${[...j.previousRoles].reverse().concat(j).map((r) => `<div>${esc(period(r.period, lang))}: ${esc(es ? r.role : r.roleEn)}</div>`).join('')}</div>` : ''}
    <ul>${cv(j).achievements.map((a) => `<li>${esc(a[lang])}</li>`).join('')}</ul>
    <div class="stack">${L.stack}: ${(cv(j).stack ?? j.stack).map(esc).join(', ')}</div>
  </div>
</div>`).join('')}

<h2>${L.projects}</h2>
${cases.map((c) => `<div class="item">
  <div class="when"><b>${esc(period(c.period, lang))}</b></div>
  <div>
    <h3>${esc(c.heading)}</h3>
    <p>${esc(c.text)}</p>
    <div class="stack">${L.stack}: ${c.stack.map(esc).join(', ')}</div>
  </div>
</div>`).join('')}

<h2>${L.education}</h2>
<div class="edu">${edu.map((e) => `<div class="item">
  <div class="when"><b>${esc(period(e.period, lang))}</b></div>
  <div><h3>${esc(es ? e.degree : e.degreeEn)}</h3><div class="sub">${esc(e.institution)}</div></div>
</div>`).join('')}</div>
</body></html>`
}

mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage()
for (const lang of ['es', 'en']) {
  await page.setContent(html(lang), { waitUntil: 'load' })
  const leak = lang === 'en' && (await page.innerText('body')).match(SPANISH_IN_EN)
  if (leak) throw new Error(`English CV contains Spanish text: "${leak[0]}"`)
  const path = fileURLToPath(new URL(`Edwin-Trigos-CV-${lang.toUpperCase()}.pdf`, OUT))
  await page.pdf({ path, format: 'A4', printBackground: true })
  console.log(`wrote ${path}`)
}
await browser.close()
