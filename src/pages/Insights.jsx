import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero } from '../components/ui.jsx';
import { articles } from '../data/insights.js';

export default function Insights() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Insights' }]} eyebrow="Insights" title="SAP and IT hiring, explained" lead="Practical guides for employers, vendors and candidates, written from day-to-day recruitment work." />
      <section className="section">
        <div className="container grid grid-3">
          {articles.map((a) => (
            <Link to={`/insights/${a.slug}`} className="card reveal" key={a.slug}>
              <span className="badge badge-cyan">{a.category}</span>
              <h3 className="mt-1">{a.title}</h3>
              <p>{a.description}</p>
              <span className="text-link more">Read · {a.readMinutes} min <Icon name="arrow" /></span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
