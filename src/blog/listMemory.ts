/**
 * Where the reader was in the list, for the session: how much of it was open
 * and which card was opened. The list unmounts while an article is on screen,
 * so its state alone would send the reader back to the first page.
 */
let page = 1
let showAll = false
let openedSlug: string | null = null

export const rememberedPage = () => page
export const rememberedShowAll = () => showAll

export function rememberPage(next: number): void {
  page = next
}

export function rememberShowAll(): void {
  showAll = true
}

/**
 * Also takes over the return: on Back the browser scrolls smoothly to the old
 * offset by itself, and that scroll could override the jump to the card. The
 * setting belongs to this history entry, so it goes before the article's.
 */
export function rememberOpenedCard(slug: string): void {
  history.scrollRestoration = 'manual'
  openedSlug = slug
}

/** The card the reader opened, once: an article reached any other way has none. */
export function takeOpenedCard(): string | null {
  const slug = openedSlug
  openedSlug = null
  return slug
}
