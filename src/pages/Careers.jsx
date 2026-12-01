import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, Notice } from '../components/ui.jsx';
import { site } from '../data/site.js';

// Internal Kolmag roles only. Client/vendor vacancies live on /jobs.
const internalRoles = [];

export default function Careers() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Careers' }]} eyebrow="Work at Kolmag" title="Careers at Kolmag" lead="Roles on the Kolmag team itself — recruiters, screening specialists and engineers.">
        <div className="btn-row"><Link to="/jobs" className="btn btn-ghost-light">Looking for client roles? Explore jobs <Icon name="arrow" /></Link></div>
      </PageHero>
      <section className="section">
        <div className="container container-narrow">
          <Notice info><p>This page lists internal Kolmag positions only. Vacancies we recruit for on behalf of vendors and employers are on the <Link to="/jobs">jobs board</Link>.</p></Notice>
          <div className="mt-2">
            <SectionHead title="Open internal roles" />
            {internalRoles.length ? (
              <div className="stack">{internalRoles.map((r) => <div className="card" key={r.title}><h3>{r.title}</h3><p>{r.summary}</p></div>)}</div>
            ) : (
              <div className="empty">
                <div className="ic"><Icon name="users" /></div>
                <h3>No internal openings right now</h3>
                <p>We are always glad to hear from experienced IT and SAP recruiters. Send your resume and a short note to <a href={`mailto:${site.careersEmail}?subject=Careers%20at%20Kolmag`}>{site.careersEmail}</a>.</p>
              </div>
            )}
          </div>
          <div className="grid grid-3 mt-3">
            {[{ icon: 'target', t: 'Real requirements', s: 'Work on genuine roles with clear ownership.' }, { icon: 'book', t: 'Learn the domain', s: 'Structured SAP and IT screening knowledge.' }, { icon: 'scale', t: 'Fair process', s: 'Documented, evidence-based hiring decisions.' }].map((b) => (
              <div className="card" key={b.t}><div className="ic"><Icon name={b.icon} /></div><h3>{b.t}</h3><p>{b.s}</p></div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
