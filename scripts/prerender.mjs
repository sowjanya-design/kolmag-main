// Post-build step (runs after `vite build`):
//  1. Writes dist/<route>/index.html for every public route with its own <title>, description,
//     canonical, Open Graph tags and JSON-LD, so crawlers and link previews see correct metadata
//     without executing JavaScript.
//  2. (Forms are emailed via FormSubmit — see src/lib/submit.js.)
//  3. Generates sitemap.xml, robots.txt and 404.html.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allRoutes } from '../src/data/routes.js';
import { site } from '../src/data/site.js';
import { jobs, isOpen } from '../src/data/jobs.js';
import { jobPostingLd } from '../src/lib/jobLd.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (obj) => `<script type="application/ld+json" data-pre>${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const orgLd = {
  '@context': 'https://schema.org', '@type': 'EmploymentAgency', name: site.legalName, alternateName: site.name,
  url: site.url, logo: `${site.url}/assets/kolmag-logo-transparent.webp`, email: site.email, telephone: site.phoneHref,
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: 'IN' },
};

function head({ path, title, description, type, noindex }) {
  const url = site.url + (path === '/' ? '/' : path);
  const tags = [
    `<title data-pre>${esc(title)}</title>`,
    `<meta data-pre name="description" content="${esc(description)}" />`,
    `<link data-pre rel="canonical" href="${url}" />`,
    `<meta data-pre property="og:type" content="${type === 'article' ? 'article' : 'website'}" />`,
    `<meta data-pre property="og:title" content="${esc(title)}" />`,
    `<meta data-pre property="og:description" content="${esc(description)}" />`,
    `<meta data-pre property="og:url" content="${url}" />`,
  ];
  if (noindex) tags.push('<meta data-pre name="robots" content="noindex, nofollow" />');
  if (path === '/') tags.push(ld(orgLd));
  if (type === 'job') {
    const job = jobs.find((j) => `/jobs/${j.slug}` === path);
    if (job && isOpen(job)) tags.push(ld(jobPostingLd(job)));
  }
  return tags.join('\n    ');
}

function render(route) {
  let html = template.replace('<!--seo-->', head(route));
  html = html.replace('<!--forms-->', '');
  return html;
}

const routes = allRoutes();
for (const r of routes) {
  const file = r.path === '/' ? join(dist, 'index.html') : join(dist, r.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(r));
}
writeFileSync(join(dist, '404.html'), render({ path: '/404', title: 'Page not found | Kolmag', description: 'The page you are looking for does not exist.', noindex: true }));

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${site.url}${r.path === '/' ? '/' : r.path}</loc><lastmod>${today}</lastmod><priority>${(r.priority ?? 0.5).toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /portal\n\nSitemap: ${site.url}/sitemap.xml\n`);

console.log(`prerender: ${routes.length} routes, sitemap.xml, robots.txt, 404.html, forms → FormSubmit`);
