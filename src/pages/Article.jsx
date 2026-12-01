import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, CtaBand } from '../components/ui.jsx';
import { findArticle, articles } from '../data/insights.js';
import { site } from '../data/site.js';
import NotFound from './NotFound.jsx';

export default function Article() {
  const { slug } = useParams();
  const a = findArticle(slug);
  if (!a) return <NotFound />;
  const ld = {
    '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.description,
    datePublished: a.date, dateModified: a.date, author: { '@type': 'Organization', name: a.author },
    publisher: { '@type': 'Organization', name: site.legalName, url: site.url },
    mainEntityOfPage: `${site.url}/insights/${a.slug}`,
  };
  const firstP = a.body.findIndex((b) => b.p);

  return (
    <>
      <Seo jsonLd={ld} type="article" />
      <PageHero crumbs={[{ label: 'Insights', to: '/insights' }, { label: a.category }]} eyebrow={a.category} title={a.title} lead={a.description}>
        <div className="meta-line">
          <span><Icon name="users" />{a.author}</span>
          {a.reviewedBy && <span><Icon name="usercheck" />Reviewed by {a.reviewedBy}</span>}
          <span><Icon name="calendar" />{new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          <span><Icon name="clock" />{a.readMinutes} min read</span>
        </div>
      </PageHero>
      <section className="section">
        <div className="container container-narrow">
          <article className="prose">
            {a.body.map((b, i) => {
              if (b.h) return <h2 key={i}>{b.h}</h2>;
              if (b.p) {
                return <p key={i} className={i === firstP ? 'answer' : undefined}>{b.p}</p>;
              }
              if (b.ul) return <ul key={i}>{b.ul.map((x) => <li key={x}>{x}</li>)}</ul>;
              if (b.ol) return <ol key={i}>{b.ol.map((x) => <li key={x}>{x}</li>)}</ol>;
              return null;
            })}
          </article>
          <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '3rem 0 2rem' }} />
          <h3>More insights</h3>
          <div className="stack mt-1">
            {articles.filter((x) => x.slug !== a.slug).map((x) => (
              <Link key={x.slug} to={`/insights/${x.slug}`} className="card"><h4 className="mb-0">{x.title}</h4><p className="small mt-1">{x.description}</p></Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
