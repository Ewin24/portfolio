import { useState, useEffect, lazy, Suspense } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from './hooks/useTranslation'
import { useTheme } from './context/ThemeContext'
import { takeOpenedCard } from './blog/listMemory'
import { DarkToggle, Header } from './components/sections/Header'
import { BlogFallback } from './components/ui/BlogFallback'
import { ReadingProgress } from './components/ui/ReadingProgress'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { Projects } from './components/sections/Projects'
import { Skills } from './components/sections/Skills'
import { Experience } from './components/sections/Experience'
import { Education } from './components/sections/Education'
import { Contact } from './components/sections/Contact'
import { Footer } from './components/sections/Footer'

/**
 * The blog carries the heaviest dependencies in the app: the MiniSearch
 * index and the micromark parser. (An article's text is a chunk of its own,
 * loaded when it is opened: src/blog/content/body.ts.) None of it is needed to paint the Hero, and the on-page blog
 * section sits below the fold, so it loads as its own chunk.
 *
 * Both entry points below resolve to the same module, so the full-page
 * article view reuses the chunk the section already fetched.
 */
const BlogRoot = lazy(() =>
  import('./blog/BlogRoot').then((m) => ({ default: m.BlogRoot })),
)
const XPDesktop = lazy(() => import('./components/xp/Desktop'))
/** Reads the same post list as the blog, so it rides the same lazy boundary. */
const SeriesShowcase = lazy(() =>
  import('./blog/components/SeriesShowcase').then((m) => ({ default: m.SeriesShowcase })),
)

/**
 * Brings the reader back to the card they opened, or to the blog section when
 * they arrived another way, once the full-page article is gone.
 * It hangs on the unmount, not on the end of the exit animation: at that point
 * the article is still in the document, with a #blog of its own.
 */
function ReturnToBlog() {
  useEffect(() => {
    // The article's entry inherited 'manual' from the list; a reload keeps its place.
    history.scrollRestoration = 'auto'
    return () => {
      if (window.location.hash.startsWith('#blog/article/')) return
      history.scrollRestoration = 'auto'
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const slug = takeOpenedCard()
      const card = slug && document.querySelector<HTMLElement>(`#main #blog article[data-slug="${CSS.escape(slug)}"]`)
      if (card) {
        // At once: it is where the reader already was, not somewhere to travel to.
        card.scrollIntoView({ behavior: 'instant', block: 'center' })
        card.querySelector('a')?.focus({ preventScroll: true })
        return
      }
      document.querySelector('#main #blog')?.scrollIntoView({ behavior: still ? 'instant' : 'smooth' })
    }
  }, [])
  return null
}

function App() {
  const { lang } = useTranslation()
  const { theme } = useTheme()
  const reduceMotion = useReducedMotion()
  const [blogMode, setBlogMode] = useState(false)

  // The XP desktop metaphor lives inside App: when the XP theme is active the
  // Hero renders inside the first window, the other sections follow in their
  // own windows, and the taskbar docks at the bottom. The newspaper branch
  // below stays byte-identical.
  const xp = theme === 'xp'

  // Watch hash changes for blog full-page mode
  useEffect(() => {
    const check = () => {
      const hash = window.location.hash
      // Enter blog mode when hash is #blog/article/<slug>
      setBlogMode(hash.startsWith('#blog/article/'))
    }
    check()
    window.addEventListener('hashchange', check)
    window.addEventListener('popstate', check)
    return () => {
      window.removeEventListener('hashchange', check)
      window.removeEventListener('popstate', check)
    }
  }, [])

  // A link to a section (`/#contact`): the browser looks for it before React has drawn the page,
  // finds nothing and stays at the top, so the jump is made here. The blog and the GitHub data
  // arrive later and push the page down: the section is held in place until they have, or
  // until the visitor moves or goes somewhere else.
  useEffect(() => {
    const { hash } = window.location
    const main = document.getElementById('main')
    if (!main || !/^#[a-z]+$/.test(hash) || !document.querySelector(hash)) return
    const observer = new ResizeObserver(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' }))
    observer.observe(main)
    const moves = ['wheel', 'touchstart', 'pointerdown', 'keydown', 'hashchange', 'popstate'] as const
    const stop = () => {
      observer.disconnect()
      clearTimeout(settled)
      for (const move of moves) window.removeEventListener(move, stop)
    }
    const settled = setTimeout(stop, 3000)
    for (const move of moves) window.addEventListener(move, stop, { passive: true })
    return stop
  }, [])

  const fade = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: reduceMotion ? 0 : 0.2 },
  }

  return (
    <AnimatePresence mode="sync">
      {blogMode ? (
        <m.div key="blog-full" {...fade} className="blog-full min-h-screen bg-paper paper-grain">
          <ReturnToBlog />
          {/* Back to portfolio bar */}
          <div className="chrome-bar sticky top-0 z-50 bg-paper border-b-2 border-rule">
            <div className="max-w-7xl mx-auto px-6 py-2.5 flex items-center justify-between">
              <button
                onClick={() => {
                  history.pushState(null, '', '#blog')
                  window.dispatchEvent(new HashChangeEvent('hashchange'))
                }}
                className="hit-44 flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-ink-muted hover:text-accent transition-colors cursor-pointer"
              >
                <ArrowLeft size={14} />
                {lang === 'es' ? 'Volver al portfolio' : 'Back to portfolio'}
              </button>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-ink-muted uppercase tracking-widest">
                  Blog
                </span>
                {/* The article view has no site header, so the theme switch lives here too. */}
                {!xp && <DarkToggle />}
              </div>
            </div>
            <ReadingProgress />
          </div>

          {/* Full-page blog content */}
          <main>
            <Suspense fallback={<BlogFallback minHeight="100vh" />}>
              <BlogRoot />
            </Suspense>
          </main>
        </m.div>
      ) : (
        <m.div key="portfolio" {...fade} className="min-h-screen bg-paper paper-grain">
          <a href="#main" className="skip-link">
            {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
          </a>
          {!xp && <Header />}

          {/* The atmosphere layers sit at z-0, so the readable page is lifted
              above them explicitly rather than relying on which elements
              happen to be positioned. */}
          <div className="relative z-10">
            <main id="main" tabIndex={-1}>
              {xp ? (
                <Suspense fallback={<div className="xp-desktop" />}>
                  <XPDesktop />
                </Suspense>
              ) : (
                <>
                  <Hero />
                  <About />
                  <Projects />
                  <Skills />
                  <Experience />
                  <Education />
                  <Suspense fallback={<BlogFallback minHeight="24rem" id="blog" />}>
                    <SeriesShowcase />
                    <BlogRoot />
                  </Suspense>
                  <Contact />
                </>
              )}
            </main>
            <Footer />
          </div>
        </m.div>
      )}
    </AnimatePresence>
  )
}

export default App
