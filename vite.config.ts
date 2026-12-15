import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'
import { blogPostsMeta } from './build/posts'
import { preloadStaticContent } from './build/seo'

export default defineConfig({
  // GitHub Pages serves the site under /portfolio/. Cloudflare Workers Builds (WORKERS_CI=1),
  // Cloudflare Pages (CF_PAGES=1) and Vercel (VERCEL=1)
  // set those variables at build time and serve the site at the root.
  base: process.env.WORKERS_CI || process.env.CF_PAGES || process.env.VERCEL ? '/' : '/portfolio/',
  plugins: [react(), tailwindcss(), blogPostsMeta(), preloadStaticContent()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // An article's text and its figures come from two files with the same name.
        chunkFileNames: (chunk) =>
          `assets/${chunk.facadeModuleId?.includes('/figures/specs/') ? 'figures-' : ''}[name]-[hash].js`,
      },
    },
    modulePreload: {
      // Every chunk shared by several lazy imports would add a <link rel="modulepreload">
      // to the page's <head>. The browser still fetches those chunks when it needs them;
      // this only removes the upfront hint.
      resolveDependencies: () => [],
    },
  },
})
