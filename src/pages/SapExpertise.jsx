import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, CtaBand, Chips, Notice } from '../components/ui.jsx';
import { sapGroups, sapModules } from '../data/expertise.js';
import { openJobs } from '../data/jobs.js';
import JobCard from '../components/JobCard.jsx';

const faq = [
  { q: 'Do you recruit both SAP technical and functional consultants?', a: 'Yes. We recruit technical roles (BTP, CAP, ABAP/RAP, Fiori, Integration Suite, Basis, Security) and functional consultants, starting with FICO, MM and SD and expanding to PP, EWM, QM, PM and TM.' },
  { q: 'How do you screen SAP candidates?', a: 'Each module has its own technical screen. Candidates explain real scenarios, solve a configuration or debugging problem and walk through project responsibilities. You receive the scorecard and notes with the profile.' },
  { q: 'Is Kolmag an SAP partner or implementation firm?', a: 'No. Kolmag recruits SAP professionals; we do not claim SAP partner status or deliver SAP implementations.' },
];

export default function SapExpertise() {
  const launch = sapModules.filter((m) => m.phase === 'launch');
  const expansion = sapModules.filter((m) => m.phase === 'expansion');
  const jobs = openJobs().filter((j) => j.category === 'sap').slice(0, 4);
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };

  return (
    <>
      <Seo jsonLd={faqLd} />
      <PageHero
        crumbs={[{ label: 'SAP recruitment' }]}
        eyebrow="Flagship category"
        title="SAP staffing and recruitment"
        lead="Screened SAP technical and functional professionals for recruitment vendors and employers — from BTP developers to S/4HANA finance consultants."
      >
        <div className="btn-row">
          <Link to="/employers" className="btn btn-primary">Request SAP talent <Icon name="arrow" /></Link>
          <Link to="/jobs?category=sap" className="btn btn-ghost-light">SAP jobs</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="What we recruit" title="SAP skill families" />
          <div className="grid grid-3">
            {sapGroups.map((g) => (
              <div className="card reveal" key={g.id}>
                <h3>{g.title}</h3>
                <p className="mb-1">{g.text}</p>
                <Chips items={g.skills} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHead eyebrow="Module hiring guides" title="Core modules and roles">
            Each page lists the roles we recruit, the skills we look for and the questions our technical screen covers.
          </SectionHead>
          <div className="grid grid-3">
            {launch.map((m) => (
              <Link to={`/expertise/sap/${m.slug}`} className="card reveal" key={m.slug}>
                <span className="badge badge-cobalt">{m.code}</span>
                <h3 className="mt-1">{m.name}</h3>
                <p>{m.area}. {m.intro}</p>
                <span className="text-link more">Hiring guide <Icon name="arrow" /></span>
              </Link>
            ))}
          </div>
          <h2 className="mt-3" style={{ fontSize: "1.2rem" }}>Expansion modules</h2>
          <div className="grid grid-4 mt-1">
            {expansion.map((m) => (
              <Link to={`/expertise/sap/${m.slug}`} className="card reveal" key={m.slug}>
                <span className="badge">{m.code}</span>
                <h3 className="mt-1 mb-0" style={{ fontSize: "1rem" }}>{m.name}</h3>
                <p className="small">{m.area}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {jobs.length > 0 && (
        <section className="section">
          <div className="container">
            <SectionHead eyebrow="Open roles" title="Current SAP openings" />
            <div className="grid grid-2">{jobs.map((j) => <JobCard key={j.slug} job={j} />)}</div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container container-narrow">
          <SectionHead eyebrow="FAQ" title="SAP recruitment questions" />
          {faq.map((f) => (
            <details className="card mb-1" key={f.q}>
              <summary style={{ cursor: 'pointer', fontFamily: 'var(--font-head)', fontWeight: 700, color: 'var(--ink)' }}>{f.q}</summary>
              <p className="mt-1">{f.a}</p>
            </details>
          ))}
          <div className="mt-2">
            <Notice info><p>Kolmag recruits SAP professionals. We do not claim SAP partner status, official certification or SAP implementation delivery.</p></Notice>
          </div>
        </div>
      </section>

      <CtaBand title="Hiring for SAP?" text="Share the module, landscape and timeline — we will propose a screening plan." primary={{ to: '/employers', label: 'Request SAP talent' }} />
    </>
  );
}
