import { useLayoutEffect, type ReactNode } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import * as m from 'motion/react-m'
import { useTranslation } from '../hooks/useTranslation'
import { SectionOpening } from '../components/ui/SectionOpening'
import { BlogProvider, useBlogContext } from './context/BlogContext'
import { useBlogNavigation } from './hooks/useBlogNavigation'
import { BlogList } from './components/BlogList'
import { BlogArticle } from './components/BlogArticle'
import { BlogFilters } from './components/BlogFilters'
import { BlogSearch } from './components/BlogSearch'
import { BlogTabs } from './components/BlogTabs'
import { rememberedTab } from './blogTab'
import { TAB_CATEGORY } from './types'

/** An address that names no article: a mistyped link, or one from an old copy of the site. */
function ArticleNotFound() {
  const { lang } = useTranslation()
  const es = lang === 'es'
  return (
    <div data-article-not-found className="max-w-4xl mx-auto py-16 text-center">
      <h1 className="font-headline text-3xl md:text-5xl font-black text-ink mb-4">
        {es ? 'Este artículo no existe' : 'This article does not exist'}
      </h1>
      <p className="font-sans text-ink-light mb-8">
        {es ? 'El enlace puede estar mal escrito o ser antiguo.' : 'The link may be mistyped or out of date.'}
      </p>
      <a href="#blog" className="px-btn">{es ? 'Ver todos los artículos' : 'See all articles'}</a>
    </div>
  )
}

// ─── Inner Router ────────────────────────────────────────────────────────────

function BlogRouter() {
  const { t } = useTranslation()
  const reduceMotion = useReducedMotion()
  const nav = useBlogNavigation()
  const { posts, selectedPost, setSelectedPost, setFilter } = useBlogContext()

  // Find target article during render (no flicker — post resolved before paint)
  const targetPost =
    nav.currentRoute === 'article' && nav.selectedSlug
      ? posts.find((p) => p.slug === nav.selectedSlug) ?? null
      : null

  // Sync hash → context for non-article routes (tag, list, search). A route
  // resets the filters and keeps the tab.
  useLayoutEffect(() => {
    const category = TAB_CATEGORY[rememberedTab()]
    if (nav.currentRoute === 'tag' && nav.currentParams.tag) {
      setFilter({ tags: [nav.currentParams.tag], category, dateRange: null })
    } else if (nav.currentRoute === 'list' || nav.currentRoute === 'search') {
      setFilter({ tags: [], category, dateRange: null })
    }
    if (nav.currentRoute !== 'article') {
      setSelectedPost(null)
    }
  }, [nav.currentRoute, nav.selectedSlug, nav.currentParams.tag, setFilter, setSelectedPost])

  // Sync selectedPost for article route (useLayoutEffect = before paint)
  // nav.tick: after an in-place swap (previous/next, next in the series) the
  // route state still names the article the reader left, so going Back yields
  // the same target as before; the tick is what says the reader moved.
  useLayoutEffect(() => {
    if (targetPost && targetPost !== selectedPost) {
      setSelectedPost(targetPost)
    }
    // selectedPost is left out on purpose: an in-place swap changes it without
    // changing the route, and this effect must not undo that swap.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetPost, nav.tick])

  const renderView = (): ReactNode => {
    if (nav.currentRoute === 'article') {
      return targetPost ? <BlogArticle /> : <ArticleNotFound />
    }

    return (
      <BlogTabs>
        <BlogFilters />
        <BlogSearch defaultQuery={nav.currentRoute === 'search' ? nav.currentParams.q ?? '' : ''} />
        <BlogList />
      </BlogTabs>
    )
  }

  return (
    <section id="blog" className="py-20 px-6 max-w-7xl mx-auto">
      <SectionOpening
        title={t('blog.title')}
        subtitle={t('blog.subtitle')}
      />

      <AnimatePresence mode="sync">
        <m.div
          // One key for every article: BlogArticle swaps them itself. A key per article
          // kept the one that leaves on the page for good, invisible and above the new one.
          key={nav.currentRoute}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderView()}
        </m.div>
      </AnimatePresence>
    </section>
  )
}

// ─── Entry Point ─────────────────────────────────────────────────────────────

export function BlogRoot() {
  return (
    <BlogProvider>
      <BlogRouter />
    </BlogProvider>
  )
}
