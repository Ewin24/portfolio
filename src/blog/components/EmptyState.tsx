import { FadeIn } from '../../components/ui/FadeIn'
import { useTranslation } from '../../hooks/useTranslation'

type EmptyContext = 'filters' | 'search'

interface Props {
  context: EmptyContext
  searchQuery?: string
}

/**
 * Contextual empty state for blog views.
 * - filters: no posts match the active filters
 * - search: no results for the search query
 */
export function EmptyState({ context, searchQuery = '' }: Props) {
  const { lang } = useTranslation()

  const labels: Record<EmptyContext, { title: string; description: string }> = {
    filters: {
      title: lang === 'es' ? 'Sin resultados' : 'No results',
      description:
        lang === 'es'
          ? 'No hay artículos que coincidan con los filtros seleccionados. Prueba a ajustar los criterios.'
          : 'No posts match your current filters. Try adjusting your criteria.',
    },
    search: {
      title:
        lang === 'es'
          ? `Sin resultados para "${searchQuery}"`
          : `No results for "${searchQuery}"`,
      description:
        lang === 'es'
          ? 'No encontramos artículos con ese término. Prueba con otras palabras.'
          : "We couldn't find posts matching that term. Try different keywords.",
    },
  }

  const { title, description } = labels[context]

  return (
    <FadeIn>
      <div className="border-2 border-rule bg-paper-dark p-8 md:p-12 text-center">
        <div className="max-w-md mx-auto">
          <h3 className="font-headline text-xl md:text-2xl font-bold text-ink mb-3">
            {title}
          </h3>
          <p className="font-sans text-sm text-ink-light leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </FadeIn>
  )
}
