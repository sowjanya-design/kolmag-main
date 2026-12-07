// Vite plugin: serves the Netlify Functions in netlify/functions under /api/* during
// `npm run dev` and `npm run preview`, backed by a local JSON store in ./.data.
// Production uses the real Netlify runtime + Netlify Blobs; this is only for local work.
import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve(import.meta.dirname, '..');

function matcher(pattern) {
  const re = new RegExp('^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '/?$');
  return (p) => re.test(p);
}

async function loadRoutes() {
  const dir = join(ROOT, 'netlify/functions');
  const routes = [];
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.mjs'))) {
    const mod = await import(pathToFileURL(join(dir, file)).href + `?t=${Date.now()}`);
    const paths = [].concat(mod.config?.path || []);
    for (const p of paths) routes.push({ test: matcher(p), handler: mod.default });
  }
  return routes;
}

export default function netlifyFunctionsDev() {
  let routes;
  const middleware = async (req, res, next) => {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith('/api/') && url.pathname !== '/sitemap-jobs.xml') return next();
    if (!process.env.MONGODB_URI) process.env.JOBS_STORE_DIR ??= join(ROOT, '.data'); // MongoDB if configured
    process.env.ADMIN_PASSWORD ??= 'kolmag-local-admin'; // local only — set your own in Netlify
    routes ??= await loadRoutes();
    const route = routes.find((r) => r.test(url.pathname));
    if (!route) return next();
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
    const request = new Request(`http://${req.headers.host}${req.url}`, {
      method: req.method, headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
    });
    try {
      const response = await route.handler(request, { ip: req.socket.remoteAddress });
      res.statusCode = response.status;
      response.headers.forEach((v, k) => res.setHeader(k, v));
      res.end(Buffer.from(await response.arrayBuffer()));
    } catch (e) {
      console.error(e);
      res.statusCode = 500; res.end('Function error');
    }
  };
  return {
    name: 'kolmag-netlify-functions-dev',
    configureServer(server) { server.middlewares.use(middleware); },
    configurePreviewServer(server) { server.middlewares.use(middleware); },
  };
}
