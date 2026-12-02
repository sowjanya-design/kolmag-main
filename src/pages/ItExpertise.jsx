import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { categoryIcon } from '../lib/format.js';
import { PageHero, SectionHead, CtaBand, CheckList, Chips } from '../components/ui.jsx';
import { findItCategory, itCategories } from '../data/expertise.js';
import { openJobs } from '../data/jobs.js';
import JobCard, { OpenRolesPanel } from '../components/JobCard.jsx';
import NotFound from './NotFound.jsx';

export default function ItExpertise() {
  const { slug } = useParams();
  const c = findItCategory(slug);
  if (!c) return <NotFound />;
  const jobs = openJobs().filter((j) => j.category === c.slug);
  const others = itCategories.filter((x) => x.slug !== c.slug);

  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: c.title }]} eyebrow="Recruitment expertise" title={`${c.title} recruitment`} lead={c.intro}>
        <div className="btn-row">
          <Link to="/employers" className="btn btn-primary">Hire {c.title.toLowerCase()} talent <Icon name="arrow" /></Link>
          <Link to={`/jobs?category=${c.slug}`} className="btn btn-ghost-light">View openings</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <h2 className="sr-only">Overview</h2>
        <div className="mb-2"><Chips items={c.skills} /></div>
          <div className="grid grid-2">
            <div className="card reveal">
              <div className="ic"><Icon name={categoryIcon[c.slug]} /></div>
              <h3>Roles we recruit</h3>
              <CheckList items={c.roles} />
            </div>
            <div className="card card-feature reveal">
              <div className="ic" style={{ background: 'rgba(6,182,212,.15)', color: 'var(--cyan)' }}><Icon name="clipboard" /></div>
              <h3>How we screen</h3>
              <CheckList items={c.screening} />
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHead eyebrow="Open roles" title={`${c.title} openings`} />
          {jobs.length ? <div className="grid grid-2">{jobs.map((j) => <JobCard key={j.slug} job={j} />)}</div> : <OpenRolesPanel label={c.title} />}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="More expertise" title="Other recruitment areas" />
          <div className="grid grid-3">
            <Link to="/expertise/sap" className="card"><div className="ic"><Icon name="layers" /></div><h3>SAP recruitment</h3><p>Technical and functional SAP roles.</p></Link>
            {others.slice(0, 5).map((o) => (
              <Link key={o.slug} to={`/expertise/${o.slug}`} className="card"><div className="ic"><Icon name={categoryIcon[o.slug]} /></div><h3>{o.title}</h3><p>{o.intro}</p></Link>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
