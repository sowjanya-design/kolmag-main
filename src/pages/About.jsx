import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, CtaBand, CheckList } from '../components/ui.jsx';
import { operatingModel } from '../data/staffing.js';
import { site } from '../data/site.js';

export default function About() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'About' }]} eyebrow="About Kolmag" title="A recruitment-first technology company" lead={`${site.legalName} is based in ${site.city}. We help employers and recruitment vendors hire SAP and IT professionals through structured, evidence-based screening.`} />

      <section className="section">
        <div className="container split">
          <div className="reveal">
            <SectionHead eyebrow="What we do" title="Our business model" />
            <p>Vendors and employers share genuine job requirements. We publish the ones approved for publication, source candidates, run HR and technical screening, and submit qualified profiles with a written evaluation. We coordinate interviews and follow candidates through to joining.</p>
            <p>Alongside recruitment, we run a technology services line (software, security, cloud and AI) and a training academy. Each is kept separate so that candidates, clients and students always know which service they are using.</p>
          </div>
          <div className="card reveal">
            <h3>Principles we hold ourselves to</h3>
            <CheckList items={[
              'Publish only genuine, approved requirements',
              'Never present ourselves as the employer when acting as recruiter',
              'No candidate profile shared without consent',
              'No unverified claims, metrics, clients or partnerships',
              'Evaluations based on role-relevant evidence, never protected attributes',
              'Confidential client and commercial details stay private',
            ]} />
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <SectionHead eyebrow="Recruitment methodology" title="How every requirement is handled" />
          <ol className="process">{operatingModel.map((s) => <li key={s.step}><strong>{s.step}</strong><p>{s.text}</p></li>)}</ol>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Our services" title="Three lines, one company" />
          <div className="grid grid-3">
            <Link to="/staffing" className="card"><div className="ic"><Icon name="users" /></div><h3>Staffing & recruitment</h3><p>IT and SAP hiring, vendor support and technical screening. Our primary focus.</p></Link>
            <Link to="/services" className="card"><div className="ic"><Icon name="code" /></div><h3>Technology services</h3><p>Software, security, cloud and AI delivery projects.</p></Link>
            <Link to="/training" className="card"><div className="ic"><Icon name="grad" /></div><h3>Training academy</h3><p>Project-based skill tracks, separate from job applications.</p></Link>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
