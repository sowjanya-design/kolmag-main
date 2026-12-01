import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, CtaBand, CheckList } from '../components/ui.jsx';
import { findService, techServices } from '../data/services.js';
import NotFound from './NotFound.jsx';

const hiringLink = { 'software-development': '/expertise/software-engineering', cybersecurity: '/expertise/cybersecurity', 'cloud-devops': '/expertise/cloud-devops', 'ai-data': '/expertise/data-ai' };

export default function ServiceDetail() {
  const { slug } = useParams();
  const s = findService(slug);
  if (!s) return <NotFound />;
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Technology services', to: '/services' }, { label: s.title }]} eyebrow="Technology services" title={s.title} lead={s.summary}>
        <div className="btn-row">
          <Link to="/contact" className="btn btn-primary">Discuss a project <Icon name="arrow" /></Link>
          <Link to={hiringLink[s.slug]} className="btn btn-ghost-light">Hiring for this skill instead?</Link>
        </div>
      </PageHero>
      <section className="section">
        <h2 className="sr-only">Overview</h2>
        <div className="container grid grid-2">
          <div className="card reveal"><div className="ic"><Icon name={s.icon} /></div><h3>What we offer</h3><CheckList items={s.offerings} /></div>
          <div className="card card-feature reveal"><h3>How we work</h3>
            <ol className="process mt-1" style={{ gridTemplateColumns: '1fr' }}>{s.approach.map((a) => <li key={a}><p>{a}</p></li>)}</ol>
          </div>
        </div>
        <div className="container mt-2">
          <div className="chips">{techServices.filter((x) => x.slug !== s.slug).map((x) => <Link key={x.slug} to={`/services/${x.slug}`} className="chip" style={{ textDecoration: 'none' }}>{x.title}</Link>)}</div>
        </div>
      </section>
      <CtaBand title={`Talk to us about ${s.title.toLowerCase()}`} primary={{ to: '/contact', label: 'Contact us' }} secondary={null} />
    </>
  );
}
