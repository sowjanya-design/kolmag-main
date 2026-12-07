import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { categoryIcon } from '../lib/format.js';
import JobCard, { NoJobs, JobCardSkeleton } from '../components/JobCard.jsx';
import { SectionHead, CtaBand, CheckList, Chips } from '../components/ui.jsx';
import { staffingModels, operatingModel, screeningScorecard } from '../data/staffing.js';
import { sapGroups, itCategories } from '../data/expertise.js';
import { techServices } from '../data/services.js';
import { articles } from '../data/insights.js';
import { useOpenJobs } from '../lib/jobsApi.js';
import { site } from '../data/site.js';
import HeroVisual from '../components/HeroVisual.jsx';

const skillsBand = ['SAP BTP', 'CAP', 'ABAP on S/4HANA', 'RAP', 'Fiori / SAPUI5', 'Integration Suite', 'FICO', 'MM', 'SD', 'EWM', 'SuccessFactors', 'Java', '.NET', 'Python', 'React', 'Node.js', 'AWS', 'Azure', 'Kubernetes', 'DevOps', 'SOC / SIEM', 'Data engineering', 'QA automation'];


const faq = [
  { q: 'What does Kolmag do?', a: 'Kolmag is an IT and SAP staffing company in Hyderabad. We source and screen candidates for employers and recruitment vendors, and submit only profiles that pass an HR screen and a role-specific technical screen, each with a written scorecard.' },
  { q: 'How does vendor recruitment support work?', a: 'A vendor shares an approved requirement. We publish it only if the vendor allows, source and screen candidates, check every profile against one master requirement ID to prevent duplicates, and submit with the candidate\'s consent.' },
  { q: 'Which SAP roles do you recruit for?', a: 'SAP technical roles such as BTP, CAP, ABAP/RAP, Fiori, Integration Suite, Basis and Security, and functional consultants for FICO, MM and SD, expanding to PP, EWM, QM, PM and TM.' },
  { q: 'Do candidates pay any fee to apply?', a: 'No. Candidates never pay to apply or to be submitted, and we do not ask for identity documents at the application stage.' },
  { q: 'Is Kolmag the employer for the jobs listed?', a: 'No. Kolmag acts as the recruiter. The hiring company is the vendor or client, shown on the job page where they have approved it.' },
];

const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'EmploymentAgency',
  name: site.legalName,
  alternateName: site.name,
  url: site.url,
  logo: `${site.url}/assets/kolmag-logo-transparent.webp`,
  email: site.email,
  telephone: site.phoneHref,
  address: { '@type': 'PostalAddress', addressLocality: site.city, addressRegion: site.region, addressCountry: 'IN' },
  areaServed: 'IN',
  knowsAbout: ['IT staffing', 'SAP recruitment', 'Technical screening', 'Vendor recruitment support'],
};

export default function Home() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const { jobs: liveJobs, loading: jobsLoading } = useOpenJobs();
  const featured = liveJobs.slice(0, 4);

  return (
    <>
      <Seo jsonLd={[orgLd, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }, { '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url }]} />

      {/* Hero */}
      <section className="hero hero-home">
        <div className="container hero-grid">
          <div>
            <div className="eyebrow">IT & SAP staffing · Hyderabad</div>
            <h1>Screened SAP and IT talent, <span className="accent">submitted with evidence.</span></h1>
            <p className="lead">
              Kolmag helps employers and recruitment vendors fill technical roles. Every candidate we submit has passed an HR screen and a
              role-specific technical screen — and comes with a written scorecard.
            </p>
            <div className="btn-row">
              <Link to="/employers" className="btn btn-primary btn-lg">Hire talent <Icon name="arrow" /></Link>
              <Link to="/jobs" className="btn btn-ghost-light btn-lg">Explore jobs</Link>
              <Link to="/vendors" className="btn btn-ghost-light btn-lg">Partner with us</Link>
            </div>
          </div>
          <HeroVisual />
        </div>
        <div className="marquee" aria-label="Skills we recruit for">
          <div className="marquee-track">
            {[0, 1].map((k) => (
              <div className="marquee-group" key={k} aria-hidden={k === 1}>
                {skillsBand.map((t) => <span key={t}>{t}</span>)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Audience paths */}
      <section className="paths-wrap">
        <div className="container">
          <div className="paths">
            {[
              { to: '/employers', icon: 'briefcase', t: 'I need to hire', s: 'Share a requirement, get a screened shortlist' },
              { to: '/vendors', icon: 'handshake', t: 'I am a recruitment vendor', s: 'Duplicate-checked submissions' },
              { to: '/jobs', icon: 'search', t: 'I am looking for a job', s: 'Approved SAP & IT openings' },
              { to: '/training', icon: 'grad', t: 'I want to build skills', s: 'Project-based training academy' },
            ].map((p) => (
              <Link key={p.to} to={p.to} className="path">
                <span className="ic"><Icon name={p.icon} /></span>
                <strong>{p.t}</strong>
                <span>{p.s}</span>
                <Icon name="arrow" className="go" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Principles (no unverified metrics) */}
      <section className="section-sm">
        <div className="container">
          <div className="principles reveal">
            <div><Icon name="clipboard" /><strong>Two-stage screening</strong><span>HR screen, then a role-specific technical screen.</span></div>
            <div><Icon name="file" /><strong>Scorecard with every profile</strong><span>Documented evaluation, not just a CV.</span></div>
            <div><Icon name="layers" /><strong>One requirement ID</strong><span>Duplicate checks before every submission.</span></div>
            <div><Icon name="lock" /><strong>Consent first</strong><span>No profile is shared without candidate permission.</span></div>
          </div>
        </div>
      </section>

      {/* Staffing models */}
      <section className="section">
        <div className="container">
          <div className="flex-between mb-2">
            <SectionHead eyebrow="Staffing services" title="Hiring models built around your requirement">
              Choose the engagement that fits the role. We publish only models our team can actually deliver.
            </SectionHead>
          </div>
          <div className="grid grid-3">
            {staffingModels.slice(0, 3).map((m) => (
              <div className="card hover reveal" key={m.id}>
                <div className="ic"><Icon name={m.icon} /></div>
                <h3>{m.title}</h3>
                <p>{m.summary}</p>
                <CheckList items={m.points} />
              </div>
            ))}
          </div>
          <div className="mt-2"><Link to="/staffing" className="text-link">All staffing models <Icon name="arrow" /></Link></div>
        </div>
      </section>

      {/* SAP flagship */}
      <section className="section section-dark">
        <div className="container split v-center">
          <div className="reveal">
            <div className="eyebrow">Flagship category</div>
            <h2>SAP recruitment — technical and functional</h2>
            <p className="lead" style={{ color: '#9fb0c6' }}>
              From BTP and CAP developers to FICO, MM and SD consultants. Our screens are written per module, so a FICO candidate is tested
              on posting logic and close, and a BTP developer on CDS, XSUAA and deployment.
            </p>
            <div className="btn-row mt-2">
              <Link to="/expertise/sap" className="btn btn-cyan">Explore SAP hiring <Icon name="arrow" /></Link>
              <Link to="/employers" className="btn btn-ghost-light">Request SAP talent</Link>
            </div>
          </div>
          <div className="grid">
            {sapGroups.map((g) => (
              <div className="card card-dark reveal" key={g.id}>
                <h3>{g.title}</h3>
                <p className="mb-1">{g.text}</p>
                <Chips items={g.skills.slice(0, 8)} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Other IT */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Beyond SAP" title="Recruitment across IT and business roles" />
          <div className="grid grid-3">
            {itCategories.map((c) => (
              <Link to={`/expertise/${c.slug}`} className="card reveal" key={c.slug}>
                <div className="ic"><Icon name={categoryIcon[c.slug]} /></div>
                <h3>{c.title}</h3>
                <p>{c.skills.slice(0, 5).join(' · ')}</p>
                <span className="text-link more">Hiring guide <Icon name="arrow" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Jobs */}
      <section className="section section-soft">
        <div className="container">
          <div className="split v-center mb-2">
            <SectionHead eyebrow="For candidates" title="Approved openings from our partners">
              Every role here is a genuine requirement approved for publication by the hiring vendor or employer.
            </SectionHead>
            <form className="search-bar" role="search" onSubmit={(e) => { e.preventDefault(); navigate(`/jobs${q ? `?q=${encodeURIComponent(q)}` : ''}`); }}>
              <label className="input-wrap"><Icon name="search" /><span className="sr-only">Search jobs</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Role, skill or module — e.g. SAP FICO" />
              </label>
              <button className="btn btn-primary" type="submit">Search</button>
            </form>
          </div>
          {jobsLoading && !featured.length ? (
            <div className="grid grid-2"><JobCardSkeleton /><JobCardSkeleton /></div>
          ) : featured.length ? (
            <>
              <div className="grid grid-2">{featured.map((j) => <JobCard key={j.slug} job={j} />)}</div>
              {liveJobs.length > featured.length && <div className="mt-2"><Link to="/jobs" className="btn btn-secondary">View all {liveJobs.length} jobs <Icon name="arrow" /></Link></div>}
            </>
          ) : (
            <NoJobs />
          )}
        </div>
      </section>

      {/* Process */}
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="How it works" title="From requirement to joining" center>
            One accountable process for vendors, employers and candidates.
          </SectionHead>
          <ol className="process timeline reveal">
            {operatingModel.map((s) => <li key={s.step}><strong>{s.step}</strong><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      {/* Screening */}
      <section className="section section-tint">
        <div className="container split v-center">
          <div className="reveal">
            <div className="eyebrow">Screening methodology</div>
            <h2>Evidence you can review before the interview</h2>
            <p className="lead">
              Each technical screen follows a role-specific rubric. You receive the scorecard and the recruiter's notes with every profile,
              so your panel spends its time on the right candidates.
            </p>
            <CheckList items={['Questions written per role and module', 'Practical scenario, debugging or configuration task', 'No protected attributes in evaluation', 'Human review of every decision']} />
          </div>
          <div className="card reveal" style={{ boxShadow: 'var(--shadow)' }}>
            <div className="flex-between mb-1">
              <h3 className="mb-0">Example SAP scorecard</h3>
              <span className="badge badge-warn">Proposed weights</span>
            </div>
            {screeningScorecard.map((s) => (
              <div className="score-row" key={s.criterion}>
                <span>{s.criterion}</span><b>{s.weight}%</b>
                <div className="score-bar"><i style={{ width: `${s.weight * 2.5}%` }} /></div>
              </div>
            ))}
            <p className="small muted mt-1 mb-0">Weights are adjusted per requirement; they are not fixed selection thresholds.</p>
          </div>
        </div>
      </section>

      {/* Tech services + training */}
      <section className="section">
        <div className="container">
          <div className="grid grid-2">
            <div className="card card-feature reveal">
              <div className="eyebrow">Technology services</div>
              <h3 style={{ fontSize: '1.5rem' }}>Software, security, cloud and AI delivery</h3>
              <p>A separate service line for organisations that need delivery rather than hiring.</p>
              <div className="chips mt-1 mb-2">{techServices.map((s) => <span className="chip" key={s.slug} style={{ background: 'rgba(255,255,255,.06)', color: '#c7d2e1', borderColor: 'rgba(255,255,255,.14)' }}>{s.title}</span>)}</div>
              <Link to="/services" className="btn btn-ghost-light">Technology services <Icon name="arrow" /></Link>
            </div>
            <div className="card reveal" style={{ background: 'var(--bg-tint)' }}>
              <div className="eyebrow">Training academy</div>
              <h3 style={{ fontSize: '1.5rem' }}>Build job-ready skills</h3>
              <p>Project-based tracks in SAP foundations, full-stack, cybersecurity, cloud and data. Training is separate from job applications and carries no placement guarantee.</p>
              <Link to="/training" className="btn btn-secondary mt-1">Explore training <Icon name="arrow" /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Insights */}
      <section className="section section-soft">
        <div className="container">
          <div className="flex-between mb-2">
            <SectionHead eyebrow="Insights" title="Practical guides on SAP and IT hiring" />
            <Link to="/insights" className="text-link">All articles <Icon name="arrow" /></Link>
          </div>
          <div className="grid grid-3">
            {articles.map((a) => (
              <Link to={`/insights/${a.slug}`} className="card reveal" key={a.slug}>
                <span className="badge badge-cyan">{a.category}</span>
                <h3 className="mt-1">{a.title}</h3>
                <p>{a.description}</p>
                <span className="text-link more">Read · {a.readMinutes} min <Icon name="arrow" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section">
        <div className="container split">
          <div>
            <SectionHead eyebrow="FAQ" title="Questions we hear most">
              Straight answers for employers, vendors and candidates.
            </SectionHead>
            <div className="btn-row"><Link to="/contact" className="btn btn-secondary">Ask us something else <Icon name="arrow" /></Link></div>
          </div>
          <div className="faq">
            {faq.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>{f.q}<Icon name="down" /></summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand title="Are you a recruitment vendor?" text="Share approved requirements and receive screened, duplicate-checked submissions under one requirement ID." primary={{ to: '/vendors', label: 'Partner with us' }} secondary={{ to: '/employers', label: 'Hire talent' }} />
    </>
  );
}
