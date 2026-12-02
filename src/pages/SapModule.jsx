import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, CtaBand, CheckList } from '../components/ui.jsx';
import { findSapModule, sapModules } from '../data/expertise.js';
import { openJobs } from '../data/jobs.js';
import JobCard, { OpenRolesPanel } from '../components/JobCard.jsx';
import NotFound from './NotFound.jsx';

export default function SapModule() {
  const { slug } = useParams();
  const m = findSapModule(slug);
  if (!m) return <NotFound />;
  const jobs = openJobs().filter((j) => j.category === 'sap' && j.skills.some((s) => s.toLowerCase().includes(m.code.toLowerCase().split('/')[0])));
  const related = sapModules.filter((x) => x.slug !== m.slug && x.phase === 'launch').slice(0, 3);

  return (
    <>
      <Seo />
      <PageHero
        crumbs={[{ label: 'SAP recruitment', to: '/expertise/sap' }, { label: m.name }]}
        eyebrow={`SAP · ${m.area}`}
        title={`${m.name} recruitment`}
        lead={m.intro}
      >
        <div className="btn-row">
          <Link to="/employers" className="btn btn-primary">Hire {m.name} talent <Icon name="arrow" /></Link>
          <Link to="/submit-resume" className="btn btn-ghost-light">I work in {m.code}</Link>
        </div>
      </PageHero>

      <section className="section">
        <h2 className="sr-only">Overview</h2>
        <div className="container grid grid-3">
          <div className="card reveal">
            <div className="ic"><Icon name="briefcase" /></div>
            <h3>Roles we recruit</h3>
            <CheckList items={m.roles} />
          </div>
          <div className="card reveal">
            <div className="ic"><Icon name="layers" /></div>
            <h3>Skills we look for</h3>
            <CheckList items={m.skills} />
          </div>
          <div className="card card-feature reveal">
            <div className="ic" style={{ background: 'rgba(6,182,212,.15)', color: 'var(--cyan)' }}><Icon name="clipboard" /></div>
            <h3>What our screen covers</h3>
            <CheckList items={m.screening} />
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHead eyebrow="Open roles" title={`${m.name} openings`} />
          {jobs.length ? <div className="grid grid-2">{jobs.map((j) => <JobCard key={j.slug} job={j} />)}</div> : <OpenRolesPanel label={m.name} />}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Related" title="Other SAP hiring guides" />
          <div className="grid grid-3">
            {related.map((r) => (
              <Link key={r.slug} to={`/expertise/sap/${r.slug}`} className="card">
                <span className="badge badge-cobalt">{r.code}</span>
                <h3 className="mt-1">{r.name}</h3>
                <p>{r.area}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={`Need ${m.name} consultants?`} primary={{ to: '/employers', label: 'Share requirement' }} />
    </>
  );
}
