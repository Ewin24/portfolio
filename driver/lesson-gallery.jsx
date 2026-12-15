/**
 * Dev only: every figure of one description file, finished, as the article
 * shows it. `driver/lesson.mjs` opens it; it is not part of the build.
 * ?spec=<file in src/blog/figures/specs without .ts>&lang=es|en
 */
import { createRoot } from 'react-dom/client'
import { AppProvider } from '../src/context/AppContext'
import { ThemeProvider } from '../src/theme/ThemeContext'
import { Figure } from '../src/blog/figures/Figure'
import '../src/index.css'

const query = new URLSearchParams(location.search)
localStorage.setItem('portfolio-lang', query.get('lang') ?? 'es')
const specs = import.meta.glob('../src/blog/figures/specs/*.ts', { eager: true })
const set = specs[`../src/blog/figures/specs/${query.get('spec')}.ts`]?.default ?? {}

createRoot(document.getElementById('root')).render(
  <ThemeProvider>
    <AppProvider>
      <article className="blog-article-body" style={{ maxWidth: 736, margin: '0 auto', padding: 16 }}>
        {Object.keys(set).map((id) => (
          <figure key={id} data-figure={id}>
            <Figure id={id} alt={id} />
          </figure>
        ))}
      </article>
    </AppProvider>
  </ThemeProvider>,
)
