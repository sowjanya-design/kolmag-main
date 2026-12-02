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
      <section className="section section-dark">
        <div className="container">
          <SectionHead eyebrow="How engagements work" title="From first call to handover" />
          <ol className="process" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            {[
              ['Discovery', 'A short call to understand the outcome you need, constraints and timelines.'],
              ['Proposal', 'A written scope with deliverables, assumptions and a fixed or time-based estimate.'],
              ['Delivery', 'Short iterations with demos, so you see progress and can change direction early.'],
              ['Quality', 'Code review, testing and security checks before anything goes live.'],
              ['Handover', 'Documentation, credentials and an optional support plan.'],
            ].map(([t, s]) => <li key={t}><strong>{t}</strong><p>{s}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <SectionHead eyebrow="Build or hire?" title="Need people rather than a project?">
              If you would rather grow your own team, our staffing services source and screen developers, cloud engineers and security specialists for you.
            </SectionHead>
            <div className="btn-row"><Link to="/staffing" className="btn btn-secondary">Staffing services <Icon name="arrow" /></Link></div>
          </div>
          <div className="faq">
            {[
              ['What size of project do you take on?', 'Focused projects with a clear outcome — an application, an integration, a security review or a cloud setup — rather than open-ended outsourcing.'],
              ['Do you sign an NDA?', 'Yes. We are happy to sign a mutual NDA before you share details of your systems or product.'],
              ['Who owns the code?', 'You do. Ownership of deliverables transfers to you on payment, as written in the proposal.'],
            ].map(([q, a], i) => (
              <details key={q} open={i === 0}><summary>{q}<Icon name="down" /></summary><p>{a}</p></details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Have a project in mind?" text="Tell us the outcome you need; we will reply with an honest view of scope and fit." primary={{ to: '/contact', label: 'Contact us' }} secondary={null} />
    </>
  );
}
