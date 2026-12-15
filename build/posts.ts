import type { Plugin } from 'vite'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { blogPosts } from '../src/blog/content/posts'
import type { LeadFigure, PostMeta } from '../src/blog/types'

const MODULE = 'virtual:blog-posts'

// The app loads an article's text by file name (src/blog/content/body.ts).
for (const p of blogPosts) {
  if (!existsSync(path.resolve(__dirname, `../src/blog/content/posts/${p.id}.ts`))) {
    throw new Error(`${p.id}: the post's file must be named src/blog/content/posts/${p.id}.ts`)
  }
  // Its figures too (src/blog/figures/registry.ts): one described elsewhere would show only its alt text.
  const specs = path.resolve(__dirname, `../src/blog/figures/specs/${p.id}.ts`)
  const described = existsSync(specs) ? readFileSync(specs, 'utf8') : ''
  for (const [, id] of (p.content + p.contentEn).matchAll(/\(figure\/([\w-]+)/g)) {
    if (!described.includes(`'${id}'`)) throw new Error(`${p.id}: figure "${id}" must be described in src/blog/figures/specs/${p.id}.ts`)
  }
}

/** `![alt](figure/<id> "caption")`: the article's first figure, with its alt text. */
function leadFigure(content: string): LeadFigure | null {
  const m = /!\[([^\]]*)\]\(figure\/([\w-]+)/.exec(content)
  return m && { id: m[2], alt: m[1] }
}

/**
 * `virtual:blog-posts`: every post without its text. The home page lists, filters and
 * searches posts but shows no article, so it must not download all of them.
 */
export function blogPostsMeta(): Plugin {
  return {
    name: 'blog-posts-meta',
    resolveId: (id) => (id === MODULE ? `\0${MODULE}` : undefined),
    load(id) {
      if (id !== `\0${MODULE}`) return
      const posts: PostMeta[] = blogPosts.map(({ content, contentEn, ...meta }) => ({
        ...meta,
        leadFigure: { es: leadFigure(content), en: leadFigure(contentEn) },
      }))
      return `export const blogPosts = ${JSON.stringify(posts)}`
    },
  }
}
