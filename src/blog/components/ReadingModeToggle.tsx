import { useEffect, useLayoutEffect, useState } from 'react'
import { BookOpen } from 'lucide-react'
import { useTranslation } from '../../hooks/useTranslation'
import { useTheme } from '../../context/ThemeContext'

/**
 * Reading mode for the article page: hides the site chrome, narrows the
 * column and lets the reader pick a text size and a column width.
 *
 * The state lives on <html> (`data-reading="on"`, `data-reading-size="1|2|3"`,
 * `data-reading-width="1|2|3"`) so `src/styles/reading.css` can reach chrome this component does not own.
 * The choice is remembered, but the attributes are only present while an
 * article is open — leaving it always gives the chrome back.
 * Storage is guarded the same way `readState.ts` is: never a thrown error.
 */

const MODE_KEY = 'portfolio-reading-mode'
const SIZE_KEY = 'portfolio-reading-size'
const WIDTH_KEY = 'portfolio-reading-width'

/** Text above this line of the window is behind the sticky toolbar. */
const TOOLBAR_PX = 52

const STEPS = ['1', '2', '3'] as const
type Step = (typeof STEPS)[number]
type StepLabels = Record<Step, { es: string; en: string; glyph: string }>

const SIZE_LABELS: StepLabels = {
  '1': { es: 'Texto pequeño', en: 'Small text', glyph: 'text-xs' },
  '2': { es: 'Texto mediano', en: 'Medium text', glyph: 'text-sm' },
  '3': { es: 'Texto grande', en: 'Large text', glyph: 'text-lg' },
}

// The glyph is the column itself: two margins, closer or further apart.
const WIDTH_LABELS: StepLabels = {
  '1': { es: 'Columna angosta', en: 'Narrow column', glyph: 'w-1.5' },
  '2': { es: 'Columna mediana', en: 'Medium column', glyph: 'w-3' },
  '3': { es: 'Columna ancha', en: 'Wide column', glyph: 'w-[1.125rem]' },
}

function stored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Persistence is a nicety; the choice still holds for this session.
  }
}

/** A remembered step; the middle one when there is none or it makes no sense. */
function storedStep(key: string): Step {
  const saved = stored(key)
  return STEPS.find((s) => s === saved) ?? '2'
}

/**
 * Runs a change that reflows the article and keeps the reader where they were:
 * the block at the top of the window stays there. Above the body nothing moves.
 */
function holdPlace(change: () => void): void {
  const blocks = [...(document.querySelector('.blog-article-body')?.children ?? [])]
  const top = (el: Element) => el.getBoundingClientRect().top
  const reading = blocks.length > 0 && top(blocks[0]) < TOOLBAR_PX
  const block = reading ? blocks.find((el) => el.getBoundingClientRect().bottom > TOOLBAR_PX) : undefined
  const before = block ? top(block) : 0
  // Transitions off meanwhile: with one running, the new layout is not there to
  // measure yet (under reduced motion every property has a 0.01ms one).
  const root = document.documentElement
  root.dataset.readingShift = ''
  change()
  if (block) window.scrollBy({ top: top(block) - before, behavior: 'instant' })
  delete root.dataset.readingShift
}

const onArticle = () => /^#\/?blog\/article\//.test(window.location.hash)

const BUTTON =
  'reading-btn hit-44 bg-paper border-2 border-rule font-mono font-bold text-ink hover:bg-ink hover:text-paper aria-pressed:bg-ink aria-pressed:text-paper cursor-pointer'

export function ReadingModeToggle() {
  const { lang } = useTranslation()
  const { theme } = useTheme()
  const [on, setOn] = useState(() => stored(MODE_KEY) === 'on')
  const [size, setSize] = useState(() => storedStep(SIZE_KEY))
  const [width, setWidth] = useState(() => storedStep(WIDTH_KEY))

  // The XP theme has its own window chrome; reading mode is not offered there.
  const active = theme !== 'xp' && on

  // Layout effect, so a remembered reading mode never paints the chrome first.
  useLayoutEffect(() => {
    const root = document.documentElement
    const clear = () => {
      delete root.dataset.reading
      delete root.dataset.readingSize
      delete root.dataset.readingWidth
    }
    const apply = () => {
      if (active && onArticle()) {
        root.dataset.reading = 'on'
        root.dataset.readingSize = size
        root.dataset.readingWidth = width
      } else {
        clear()
      }
    }
    holdPlace(apply)
    window.addEventListener('hashchange', apply)
    window.addEventListener('popstate', apply)
    return () => {
      window.removeEventListener('hashchange', apply)
      window.removeEventListener('popstate', apply)
      // Unmounted because the reader left the article: give the chrome back.
      // (Prev/next remounts this while still on an article; leave it alone.)
      if (!onArticle()) clear()
    }
  }, [active, size, width])

  const setMode = (next: boolean) => {
    setOn(next)
    store(MODE_KEY, next ? 'on' : 'off')
  }

  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        setOn(false)
        store(MODE_KEY, 'off')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active])

  if (theme === 'xp') return null

  const es = lang === 'es'

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2 ml-auto">
      {on && (
        <div role="group" aria-label={es ? 'Tamaño del texto' : 'Text size'} className="flex gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s}
              type="button"
              data-reading-size-btn={s}
              aria-pressed={size === s}
              onClick={() => {
                setSize(s)
                store(SIZE_KEY, s)
              }}
              className={`${BUTTON} w-8 h-8 flex items-center justify-center`}
            >
              <span aria-hidden="true" className={SIZE_LABELS[s].glyph}>A</span>
              <span className="sr-only">{SIZE_LABELS[s][lang]}</span>
            </button>
          ))}
        </div>
      )}

      {/* Not offered on a window too narrow for the widths to differ. */}
      {on && (
        <div role="group" aria-label={es ? 'Ancho de la columna' : 'Column width'} className="hidden md:flex gap-1.5">
          {STEPS.map((s) => (
            <button
              key={s}
              type="button"
              data-reading-width-btn={s}
              aria-pressed={width === s}
              onClick={() => {
                setWidth(s)
                store(WIDTH_KEY, s)
              }}
              className={`${BUTTON} w-8 h-8 flex items-center justify-center`}
            >
              <span aria-hidden="true" className={`h-3.5 border-x-2 border-current ${WIDTH_LABELS[s].glyph}`} />
              <span className="sr-only">{WIDTH_LABELS[s][lang]}</span>
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        data-reading-toggle
        aria-pressed={on}
        onClick={() => setMode(!on)}
        className={`${BUTTON} h-8 px-3 flex items-center gap-1.5 text-[11px] uppercase tracking-widest`}
      >
        <BookOpen size={12} aria-hidden="true" />
        {es ? 'Modo lectura' : 'Reading mode'}
      </button>

      {on && (
        <span className="font-mono text-[11px] text-ink-muted uppercase tracking-wider">
          {es ? 'Esc para salir' : 'Esc to exit'}
        </span>
      )}
    </div>
  )
}
