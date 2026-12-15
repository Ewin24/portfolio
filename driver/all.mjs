/**
 * Every browser test, against the build in dist/: `npm test`.
 *
 *   node driver/all.mjs [--only a,b] [--skip a,b]
 *
 * Serves dist/ on port 4193 by itself and runs the drivers a few at a time. Only the
 * output of the ones that fail is printed.
 */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'

const AT_ONCE = 4
const dir = path.dirname(fileURLToPath(import.meta.url))
// Not tests of the site: the shared code, this file, and the checker of one lesson.
const NOT_TESTS = ['helpers', 'all', 'lesson']
const list = (flag) => {
  const at = process.argv.indexOf(flag)
  return at < 0 ? null : (process.argv[at + 1] ?? '').split(',').filter(Boolean)
}
const only = list('--only')
const skip = list('--skip') ?? []

const names = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.slice(0, -4)).filter((n) => !NOT_TESTS.includes(n))
const unknown = [...(only ?? []), ...skip].filter((n) => !names.includes(n))
if (unknown.length) throw new Error(`no such test: ${unknown.join(', ')}`)

const queue = names
  .filter((n) => (!only || only.includes(n)) && !skip.includes(n))
  // promo has two halves: the page, and the files of the build.
  .flatMap((n) => (n === 'promo' ? [[n], [n, 'dist']] : [[n]]))
if (!queue.length) throw new Error('nothing to run')

const run = ([name, ...args]) => new Promise((done) => {
  const started = Date.now()
  let output = ''
  const child = spawn(process.execPath, [path.join(dir, `${name}.mjs`), ...args], { cwd: path.join(dir, '..') })
  child.stdout.on('data', (d) => { output += d })
  child.stderr.on('data', (d) => { output += d })
  child.on('close', (code) => {
    const label = [name, ...args].join(' ')
    console.log(`${code === 0 ? '✓' : '✗'} ${label} (${Math.round((Date.now() - started) / 1000)} s)`)
    if (code !== 0) console.log(output)
    done({ label, ok: code === 0 })
  })
})

const server = await preview({ preview: { port: 4193, strictPort: true }, logLevel: 'error' })
const results = []
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  while (queue.length) results.push(await run(queue.shift()))
}))
await server.close()

const failed = results.filter((r) => !r.ok)
console.log(failed.length ? `\n${failed.length} of ${results.length} failed: ${failed.map((r) => r.label).join(', ')}` : `\nAll ${results.length} passed`)
process.exit(failed.length ? 1 : 0)
