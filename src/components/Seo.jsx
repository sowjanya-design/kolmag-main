import { useLocation } from 'react-router-dom';
import { site } from '../data/site.js';
import { metaFor } from '../data/routes.js';

// React 19 hoists <title>/<meta>/<link> into <head>.
// The same metadata is baked into static HTML at build time by scripts/prerender.mjs.
export default function Seo({ title, description, noindex = false, jsonLd, type = 'website' }) {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : '/';
  const meta = metaFor(path) || {};
  const t = title || meta.title || `${site.name} — IT & SAP Staffing`;
  const d = description || meta.description || site.tagline;
  const canonical = site.url + (path === '/' ? '/' : path);
  const blocks = [breadcrumbLd(path, t), ...(Array.isArray(jsonLd) ? jsonLd : jsonLd ? [jsonLd] : [])].filter(Boolean);

  return (
    <>
      <title>{t}</title>
      <meta name="description" content={d} />
      <link rel="canonical" href={canonical} />
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={t} />
      <meta property="og:description" content={d} />
      <meta property="og:url" content={canonical} />
      {blocks.map((b, i) => (
        <script key={i} type="application/ld+json">{JSON.stringify(b)}</script>
      ))}
    </>
  );
}

const labels = { expertise: 'Expertise', sap: 'SAP', jobs: 'Jobs', insights: 'Insights', services: 'Services' };

function breadcrumbLd(path, title) {
  if (path === '/') return null;
  const parts = path.split('/').filter(Boolean);
  const items = [{ name: 'Home', url: site.url + '/' }];
  let acc = '';
  parts.forEach((p, i) => {
    acc += '/' + p;
    const last = i === parts.length - 1;
    if (p === 'expertise' && !last) return; // no /expertise index page
    items.push({ name: last ? title.split(' | ')[0].split(' — ')[0] : labels[p] || p, url: site.url + acc });
  });
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: it.url })),
  };
}
