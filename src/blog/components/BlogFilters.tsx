import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { X, ChevronDown } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import { useBlogContext } from '../context/BlogContext'
import { useReadSnapshot } from '../readState'
import { ESSAY_CATEGORY, TAB_CATEGORY, type BlogTag } from '../types'

// ─── Tag definitions (themed) ──────────────────────────────────────────────

const BLOG_TAGS: BlogTag[] = [
  { name: 'arquitectura', label: 'Arquitectura', labelEn: 'Architecture', color: 'red' },
  { name: '.NET', label: '.NET', labelEn: '.NET', color: 'blue' },
  { name: 'clean architecture', label: 'Clean Architecture', labelEn: 'Clean Architecture', color: 'green' },
  { name: 'DDD', label: 'DDD', labelEn: 'DDD', color: 'purple' },
  { name: 'patrones', label: 'Patrones', labelEn: 'Patterns', color: 'orange' },
  { name: 'C#', label: 'C#', labelEn: 'C#', color: 'blue' },
  { name: 'design patterns', label: 'Design Patterns', labelEn: 'Design Patterns', color: 'green' },
]

const CATEGORIES = ['arquitectura', ESSAY_CATEGORY]

// ─── Component ─────────────────────────────────────────────────────────────

export function BlogFilters() {
  const { lang } = useTranslation()
  const { posts, filter, setFilter, clearFilters, unreadOnly, setUnreadOnly } = useBlogContext()
  const readState = useReadSnapshot()
  const readCount = posts.filter((p) => readState.stateOf(p.slug) === 'read').length
  const [showCategory, setShowCategory] = useState(false)
  const [showDateRange, setShowDateRange] = useState(false)

  // Escape and a press outside close the open menu; Escape gives the focus back to its button.
  const controlsRef = useRef<HTMLDivElement>(null)
  const menuOpen = showCategory || showDateRange
  useEffect(() => {
    if (!menuOpen) return
    const close = () => {
      setShowCategory(false)
      setShowDateRange(false)
    }
    const onPointerDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest('[data-filter-menu]')) close()
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      controlsRef.current?.querySelector<HTMLElement>('[aria-expanded="true"]')?.focus()
      close()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  // A category that is exactly a tab is shown by the tab (BlogTabs), not as a filter chip.
  const category = Object.values(TAB_CATEGORY).includes(filter.category) ? null : filter.category
  const activeCount = (filter.tags?.length ?? 0) + (category ? 1 : 0) + (filter.dateRange ? 1 : 0)

  // ─── Tag toggle ──────────────────────────────────────────────────────────
  const handleTagToggle = (tagName: string) => {
    const current = filter.tags ?? []
    const next = current.includes(tagName)
      ? current.filter((t) => t !== tagName)
      : [...current, tagName]
    setFilter({ ...filter, tags: next })
  }

  // ─── Category select ─────────────────────────────────────────────────────
  const handleCategorySelect = (cat: string | null) => {
    setFilter({ ...filter, category: cat })
    setShowCategory(false)
  }

  // ─── Date range ──────────────────────────────────────────────────────────
  const handleDateStart = (value: string) => {
    setFilter({
      ...filter,
      dateRange: { start: value, end: filter.dateRange?.end ?? '' },
    })
  }

  const handleDateEnd = (value: string) => {
    setFilter({
      ...filter,
      dateRange: { start: filter.dateRange?.start ?? '', end: value },
    })
  }

  const clearDateRange = () => {
    setFilter({ ...filter, dateRange: null })
    setShowDateRange(false)
  }

  // ─── Get tag info ────────────────────────────────────────────────────────
  const getTagInfo = (name: string) =>
    BLOG_TAGS.find((t) => t.name === name) ?? {
      name,
      label: name,
      labelEn: name,
      color: 'purple' as const,
    }

  return (
    <div className="mb-8">
      {/* Active filter chips */}
      {activeCount > 0 && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-4 mb-4">
          {filter.tags?.map((tag) => {
            const info = getTagInfo(tag)
            const label = lang === 'es' ? info.label : info.labelEn
            return (
              <motion.span
                key={`tag-${tag}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="skill-tag flex items-center gap-1.5 pr-1"
              >
                {label}
                <button
                  onClick={() => handleTagToggle(tag)}
                  className="hit-44 px-1.5 -mx-0.5 hover:text-accent transition-colors cursor-pointer"
                  aria-label={lang === 'es' ? `Quitar el filtro ${label}` : `Remove ${label} filter`}
                >
                  <X size={10} />
                </button>
              </motion.span>
            )
          })}

          {category && (
            <motion.span
              key="cat-chip"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="skill-tag flex items-center gap-1.5 pr-1"
            >
              {category}
              <button
                onClick={() => handleCategorySelect(null)}
                className="hit-44 px-1.5 -mx-0.5 hover:text-accent transition-colors cursor-pointer"
                aria-label={lang === 'es' ? 'Quitar el filtro de categoría' : 'Remove category filter'}
              >
                <X size={10} />
              </button>
            </motion.span>
          )}

          {filter.dateRange && (
            <motion.span
              key="date-chip"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="skill-tag flex items-center gap-1.5 pr-1"
            >
              {filter.dateRange.start} – {filter.dateRange.end}
              <button
                onClick={clearDateRange}
                className="hit-44 px-1.5 -mx-0.5 hover:text-accent transition-colors cursor-pointer"
                aria-label={lang === 'es' ? 'Quitar el filtro de fechas' : 'Remove date range filter'}
              >
                <X size={10} />
              </button>
            </motion.span>
          )}

          {/* Clear all */}
          <button
            onClick={clearFilters}
            className="hit-44 font-mono text-[11px] uppercase tracking-wider text-accent hover:text-accent-dark underline transition-colors cursor-pointer"
          >
            {lang === 'es' ? 'Limpiar todo' : 'Clear all'}
          </button>
        </div>
      )}

      {/* Filter controls row. Rows sit 44px apart so the hit areas of the
          chips (.hit-44 in base.css) never overlap. */}
      <div ref={controlsRef} className="flex flex-wrap items-center gap-x-3 gap-y-4">
        {/* Unread: composes with every other filter */}
        <button
          data-filter-unread
          aria-pressed={unreadOnly}
          onClick={() => setUnreadOnly(!unreadOnly)}
          className={`
            skill-tag font-bold uppercase cursor-pointer transition-all duration-75
            ${unreadOnly ? 'bg-ink text-paper hover:bg-ink hover:text-paper' : ''}
          `}
        >
          {lang === 'es' ? 'No leídos' : 'Unread'}
        </button>

        {/* Tag chips */}
        <div className="flex flex-wrap gap-x-1.5 gap-y-4">
          {BLOG_TAGS.map((tag) => {
            const isActive = filter.tags?.includes(tag.name) ?? false
            const label = lang === 'es' ? tag.label : tag.labelEn
            return (
              <button
                key={tag.name}
                onClick={() => handleTagToggle(tag.name)}
                className={`
                  skill-tag cursor-pointer transition-all duration-75
                  ${isActive ? 'bg-ink text-paper hover:bg-ink hover:text-paper' : ''}
                `}
              >
                {label}
              </button>
            )
          })}
        </div>

        {/* Category dropdown */}
        <div data-filter-menu className="relative">
          <button
            aria-expanded={showCategory}
            onClick={() => { setShowCategory(!showCategory); setShowDateRange(false) }}
            className="skill-tag flex items-center gap-1 cursor-pointer"
          >
            {category
              ? category
              : lang === 'es'
                ? 'Categoría'
                : 'Category'}
            <ChevronDown size={10} />
          </button>

          <AnimatePresence>
            {showCategory && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-1 z-20 border-2 border-rule bg-paper shadow-pixel-sm min-w-[140px]"
              >
                <button
                  onClick={() => handleCategorySelect(null)}
                  className="block w-full min-h-11 text-left font-mono text-xs px-3 py-2 hover:bg-paper-dark transition-colors cursor-pointer"
                >
                  {lang === 'es' ? 'Todas' : 'All'}
                </button>
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => handleCategorySelect(cat)}
                    className={`block w-full min-h-11 text-left font-mono text-xs px-3 py-2 hover:bg-paper-dark transition-colors cursor-pointer ${filter.category === cat ? 'bg-ink text-paper' : ''}`}
                  >
                    {cat}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Date range toggle */}
        <div data-filter-menu className="relative">
          <button
            aria-expanded={showDateRange}
            onClick={() => { setShowDateRange(!showDateRange); setShowCategory(false) }}
            className="skill-tag flex items-center gap-1 cursor-pointer"
          >
            {filter.dateRange
              ? `${filter.dateRange.start} – ${filter.dateRange.end}`
              : lang === 'es'
                ? 'Fechas'
                : 'Dates'}
          </button>

          <AnimatePresence>
            {showDateRange && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute top-full left-0 mt-1 z-20 border-2 border-rule bg-paper shadow-pixel-sm p-3 flex flex-col gap-2"
              >
                <label htmlFor="blog-date-from" className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  {lang === 'es' ? 'Desde' : 'From'}
                </label>
                <input
                  id="blog-date-from"
                  type="date"
                  value={filter.dateRange?.start ?? ''}
                  onChange={(e) => handleDateStart(e.target.value)}
                  className="border-2 border-rule bg-paper-dark font-mono text-xs px-2 py-1"
                />
                <label htmlFor="blog-date-to" className="font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                  {lang === 'es' ? 'Hasta' : 'To'}
                </label>
                <input
                  id="blog-date-to"
                  type="date"
                  value={filter.dateRange?.end ?? ''}
                  onChange={(e) => handleDateEnd(e.target.value)}
                  className="border-2 border-rule bg-paper-dark font-mono text-xs px-2 py-1"
                />
                {filter.dateRange && (
                  <button
                    onClick={clearDateRange}
                    className="font-mono text-xs text-accent hover:text-accent-dark underline min-h-11 cursor-pointer"
                  >
                    {lang === 'es' ? 'Limpiar' : 'Clear'}
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* How much of the blog the reader has finished */}
        <p data-read-counter role="status" className="read-counter md:ml-auto">
          {readCount === 0
            ? lang === 'es'
              ? `Aún no has leído ninguno de ${posts.length}`
              : `You have not read any of ${posts.length} yet`
            : lang === 'es'
              ? `Leíste ${readCount} de ${posts.length}`
              : `You have read ${readCount} of ${posts.length}`}
        </p>
      </div>
    </div>
  )
}
