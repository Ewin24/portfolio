import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { preloadStaticContent } from './build/seo'

export default defineConfig({
  // GitHub Pages serves the site under /portfolio/. Cloudflare Workers Builds (WORKERS_CI=1),
  // Cloudflare Pages (CF_PAGES=1) and Vercel (VERCEL=1)
  // set those variables at build time and serve the site at the root.
  base: process.env.WORKERS_CI || process.env.CF_PAGES || process.env.VERCEL ? '/' : '/portfolio/',
  plugins: [react(), tailwindcss(), preloadStaticContent()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    modulePreload: {
      // The book layer's lazy boundary (src/components/book/lazy.tsx) adds
      // several small dynamic-import points that share eager infrastructure
      // (React, ThemeContext, useTranslation...). Rolldown's default chunk
      // splitting extracts those into their own chunks once enough async
      // entry points reference them, which would otherwise add new
      // <link rel="modulepreload"> tags to every page's <head> — none of it
      // crawler-visible content, but it would fail the GEO byte-diff gate
      // and it is not something worth spending that budget on here. The
      // browser still fetches these chunks exactly when it needs them;
      // this only removes the upfront hint.
      resolveDependencies: () => [],
    },
  },
})
