import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const here = path.dirname(fileURLToPath(import.meta.url))

/* `npm run dev` also runs the dashboard API and local database. */
function hamperley() {
  let site
  return {
    name: 'hamperley-api',
    apply: 'serve',
    async configureServer(server) {
      const { createApi } = await import('./server/api.mjs')
      site = await createApi({ dataDir: process.env.DATA_DIR || path.join(here, '../data') })
      server.middlewares.use((req, res, next) => {
        if (/^\/(api|uploads)\//.test(req.url)) return site.app(req, res)
        if (/^\/admin(\/|\?|$)/.test(req.url)) req.url = '/admin.html'
        next()
      })
    },
    async transformIndexHtml(html, ctx) {
      if (!html.includes('<!--site-head-->')) return html
      const { renderIndex } = await import('./server/render.mjs')
      return renderIndex(html, await site.published(), ctx.originalUrl || '/')
    },
  }
}

export default defineConfig({
  plugins: [react(), hamperley()],
  build: {
    assetsDir: 'build',
    rollupOptions: { input: { site: path.join(here, 'index.html'), admin: path.join(here, 'admin.html') } },
  },
})
