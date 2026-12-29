import { useState } from 'react'
import { Clock, Tag, ArrowRight } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import { FadeIn } from '../../components/ui/FadeIn'
import { useBlogContext } from '../context/BlogContext'
import { partLabel, seriesOf } from '../content/series'
import { Figure } from '../figures/Figure'
import { formatPostDate } from '../content/postDate'
import { EmptyState } from './EmptyState'
import { useReadSnapshot } from '../readState'
import { ReadMark } from './ReadMark'
import { rememberOpenedCard, rememberShowAll, rememberedShowAll } from '../listMemory'
import { ESSAY_CATEGORY, type PostMeta } from '../types'

const PAGE_SIZE = 6

// ─── Blog Card ─────────────────────────────────────────────────────────────

/**
 * One article on the front. The lead is the same card set wide: a larger
 * headline, the whole excerpt and, when the article has a figure, that figure
 * as a still. Only the lead mounts a figure.
 */
function BlogCard({ post, lead = false }: { post: PostMeta; lead?: boolean }) {
  const { lang } = useTranslation()
  const { posts } = useBlogContext()

  const title = lang === 'es' ? post.title : post.titleEn
  const excerpt = lang === 'es' ? post.excerpt : post.excerptEn
  const readState = useReadSnapshot().stateOf(post.slug)
  const inSeries = seriesOf(post, posts)
  const isEssay = post.category === ESSAY_CATEGORY
  const figure = lead ? post.leadFigure[lang] : null

  return (
    <article
      data-slug={post.slug}
      data-read-state={readState}
      data-lead={lead || undefined}
      className={`blogfront-card px-card px-card-interactive bg-paper ${lead ? 'blogfront-lead' : 'px-card-quiet'}`}
    >
      <div className="blogfront-card-text">
        {/* Tags, and beside them the reading state: a stamp once read,
            "continue" once started. The mark has a column of its own, so the
            tags wrap before it instead of running under it. */}
        <div className="blogfront-card-head">
          <div className="flex flex-wrap gap-1">
            {post.tags.slice(0, lead ? 5 : 3).map((tag) => (
              <span key={tag} className="skill-tag flex items-center gap-1">
                <Tag size={8} aria-hidden="true" /> {tag}
              </span>
            ))}
          </div>
          <ReadMark slug={post.slug} />
        </div>

        {/* Kind of piece and place in its series */}
        {(isEssay || inSeries) && (
          <p className="blogfront-kind">
            {isEssay && <span className="kicker">{lang === 'es' ? 'Ensayo' : 'Essay'}</span>}
            {inSeries && (
              <span data-series-part>{partLabel(inSeries.index, inSeries.parts.length, inSeries.series, lang)}</span>
            )}
          </p>
        )}

        <h3 className="blogfront-card-title">
          {/* A link stretched over the card (blogfront.css): the whole card opens it, in a new tab too. */}
          <a href={`#blog/article/${post.slug}`} onClick={() => rememberOpenedCard(post.slug)} className="blogfront-card-link">{title}</a>
        </h3>

        <p className="blogfront-card-excerpt">{excerpt}</p>

        {/* Footer: date + reading time + read button */}
        <div className="blogfront-card-foot">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <time dateTime={post.date} className="font-mono text-xs text-ink-muted">
              {formatPostDate(post.date, lang)}
            </time>
            <span className="font-mono text-xs text-ink-muted flex items-center gap-1">
              <Clock size={10} aria-hidden="true" /> {post.readingTime} min
            </span>
          </div>
          <span aria-hidden="true" className="font-mono text-xs font-bold uppercase tracking-wider text-accent flex items-center gap-1">
            {lang === 'es' ? 'Leer' : 'Read'} <ArrowRight size={10} />
          </span>
        </div>
      </div>

      {figure && (
        <div className="blogfront-lead-figure">
          <Figure set={post.id} id={figure.id} alt={figure.alt} preview />
        </div>
      )}
    </article>
  )
}

// ─── Blog List ─────────────────────────────────────────────────────────────

/**
 * The front: the first article of the result as the lead, the rest as a grid
 * whose rows are level. While the reader is searching there is no lead.
 */
export function BlogList() {
  const { lang } = useTranslation()
  const { filteredPosts, page, setPage, searchQuery } = useBlogContext()
  const [showAll, setShowAll] = useState(rememberedShowAll)

  const totalPosts = filteredPosts.length
  const hasLead = searchQuery.trim() === ''
  // A page is six cards of the grid; the lead comes on top of the first one.
  const visibleCount = showAll ? totalPosts : Math.min(page * PAGE_SIZE + (hasLead ? 1 : 0), totalPosts)
  const hasMore = visibleCount < totalPosts

  const handleLoadMore = () => {
    setPage(page + 1)
  }

  const handleShowAll = () => {
    rememberShowAll()
    setShowAll(true)
  }

  if (totalPosts === 0) {
    return <EmptyState context="filters" />
  }

  const visible = filteredPosts.slice(0, visibleCount)
  const lead = hasLead ? visible[0] : null
  const rest = lead ? visible.slice(1) : visible

  return (
    <div>
      {lead && (
        <FadeIn key={lead.id} className="blogfront-lead-wrap">
          <BlogCard post={lead} lead />
        </FadeIn>
      )}

      <div data-blog-grid className="blogfront-grid">
        {rest.map((post, i) => (
          // The delay restarts on every page: counted over the whole list, the last of 64 waited five seconds.
          <FadeIn key={post.id} delay={(i % PAGE_SIZE) * 0.05} className="blogfront-cell">
            <BlogCard post={post} />
          </FadeIn>
        ))}
      </div>

      {/* Load more / Show all */}
      <div className="flex justify-center gap-3 mt-8">
        {hasMore && (
          <>
            <button
              onClick={handleLoadMore}
              className="px-btn"
            >
              {lang === 'es' ? 'Cargar más' : 'Load more'}
            </button>
            <button
              onClick={handleShowAll}
              className="px-btn px-btn-outline"
            >
              {lang === 'es' ? 'Mostrar todos' : 'Show all'}
            </button>
          </>
        )}
        {!hasMore && totalPosts > PAGE_SIZE && (
          <p className="font-mono text-xs text-ink-muted">
            {totalPosts} {lang === 'es' ? 'artículos' : 'articles'}
          </p>
        )}
      </div>
    </div>
  )
}
