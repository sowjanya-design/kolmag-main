import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, CtaBand } from '../components/ui.jsx';
import { techServices } from '../data/services.js';

export default function Services() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Technology services' }]} eyebrow="Technology services" title="Software, security, cloud and AI delivery" lead="Alongside recruitment, Kolmag delivers focused technology projects. Looking to hire instead? See our staffing services.">
        <div className="btn-row">
          <Link to="/contact" className="btn btn-primary">Discuss a project <Icon name="arrow" /></Link>
          <Link to="/staffing" className="btn btn-ghost-light">Staffing services</Link>
        </div>
      </PageHero>
      <section className="section">
        <div className="container">
          <SectionHead title="What we deliver" />
          <div className="grid grid-2">
            {techServices.map((s) => (
              <Link to={`/services/${s.slug}`} key={s.slug} className="card reveal">
                <div className="ic"><Icon name={s.icon} /></div>
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
                <span className="text-link more">Learn more <Icon name="arrow" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand title="Have a project in mind?" text="Tell us the outcome you need; we will reply with an honest view of scope and fit." primary={{ to: '/contact', label: 'Contact us' }} secondary={null} />
    </>
  );
}
