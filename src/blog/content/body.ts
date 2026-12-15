import { byFileName } from '../../lib/byFileName'
import type { BlogPost } from '../types'

export type PostBody = Pick<BlogPost, 'content' | 'contentEn'>

const files = byFileName(import.meta.glob<Record<string, PostBody>>('./posts/*/*.ts'))

/** The text of one article, downloaded when it is opened. build/posts.ts checks that every id has its file. */
export async function loadBody(id: string): Promise<PostBody> {
  return Object.values(await files.get(id)!())[0]
}
