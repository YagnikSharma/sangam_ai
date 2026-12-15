import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// Serves /api/* during `npm run dev` with the same handlers Vercel runs (reads .env.local).
function localApi() {
  return {
    name: 'sangam-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const m = (req.url || '').match(/^\/api\/([a-z]+)(?:\?.*)?$/)
        if (!m) return next()
        try {
          const mod = await server.ssrLoadModule(`/api/${m[1]}.js`)
          const fn = mod[req.method]
          if (!fn) { res.statusCode = 405; return res.end() }
          const chunks = []
          for await (const c of req) chunks.push(c)
          const body = chunks.length ? Buffer.concat(chunks) : undefined
          const request = new Request('http://localhost' + req.url, { method: req.method, headers: req.headers, body: req.method === 'GET' ? undefined : body })
          const out = await fn(request)
          res.statusCode = out.status
          out.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await out.arrayBuffer()))
        } catch (e) { res.statusCode = 500; res.end(JSON.stringify({ error: 'dev_api_failed', detail: String(e && e.message) })) }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  // make .env.local values visible to the local /api handlers (server only; nothing is exposed to the browser)
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return {
    plugins: [react(), localApi()],
    // base './' so the built app works from any folder or static host (Vercel, claude.ai artifact)
    base: './',
    build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 1200 },
  }
})
