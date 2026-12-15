import { byFileName } from '../../lib/byFileName'
import type { FigureBase, FigureSet, Renderer } from './types'

// Both folders are discovered, so a new renderer or a new article's figures
// are one new file and no edit here. Renderers are shared and few: they come
// with the shell. Descriptions grow with every article: each file is downloaded
// when something shows one of its figures.
const renderers = byFileName(import.meta.glob<Renderer>('./renderers/*.tsx', { eager: true, import: 'default' }))
const specFiles = byFileName(import.meta.glob<FigureSet>('./specs/**/*.ts', { import: 'default' }))

const sets = new Map<string, FigureSet>()

export const figuresLoaded = (set: string) => sets.has(set)

/**
 * Downloads the file of `specs/` named `set`. Never rejects: without the file (an article with no
 * figures, or a failed download) the set is empty and its figures show their alt text.
 */
export async function loadFigures(set: string): Promise<void> {
  if (sets.has(set)) return
  const figures = await specFiles.get(set)?.().catch(() => undefined)
  sets.set(set, figures ?? {})
}

export interface ResolvedFigure {
  figure: FigureBase
  renderer: Renderer
}

/**
 * The description and its renderer, or null when the id is unknown, the type
 * has no renderer, or the description is not playable (no steps, or an element
 * placed on a step that does not exist). Null means: show the fallback.
 */
export function resolveFigure(set: string, id: string): ResolvedFigure | null {
  const figure = sets.get(set)?.[id]
  const renderer = figure && renderers.get(figure.type)
  const count = figure && Array.isArray(figure.steps) ? figure.steps.length : 0
  const why = !figure
    ? `${set}.ts has no description with this id`
    : !renderer
      ? `no renderer for type "${figure.type}"`
      : count === 0
        ? 'it has no steps'
        : !renderer.stepsUsed(figure).every((s) => Number.isInteger(s) && s >= 1 && s <= count)
          ? 'an element sits on a step that does not exist'
          : null
  if (why || !figure || !renderer) {
    // The reader gets the alt text either way; the author gets the reason while writing.
    if (import.meta.env.DEV) console.warn(`[figures] "${id}" falls back to its alt text: ${why}`)
    return null
  }
  return { figure, renderer }
}
