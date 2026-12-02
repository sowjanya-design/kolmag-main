import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, Notice, CheckList, CtaBand } from '../components/ui.jsx';
import { site } from '../data/site.js';

// Internal Kolmag roles only. Client/vendor vacancies live on /jobs.
// Add an object here to publish a role: { title, team, location, type, summary, points: [] }
const internalRoles = [];

const teams = [
  { icon: 'users', title: 'Recruitment', text: 'IT and SAP recruiters who own requirements end to end — intake, sourcing, screening coordination and candidate follow-through.', points: ['Sourcing for niche technical skills', 'HR screening and candidate care', 'Vendor and employer coordination'] },
  { icon: 'clipboard', title: 'Technical screening', text: 'SAP and IT practitioners who write role-specific rubrics and run the technical screens behind every submission.', points: ['Module- and stack-specific assessments', 'Written scorecards and evidence', 'Calibrating with hiring panels'] },
  { icon: 'handshake', title: 'Partnerships & delivery', text: 'People who build vendor and employer relationships and keep every requirement moving on time.', points: ['Vendor onboarding and MoUs', 'Requirement tracking and reporting', 'Client communication'] },
  { icon: 'code', title: 'Technology', text: 'Engineers for our technology services line and internal platforms.', points: ['Web and cloud development', 'Security and DevOps', 'Data and automation'] },
];

const process = [
  { step: 'Apply', text: `Email your resume and a short note to ${site.careersEmail}, naming the team you are interested in.` },
  { step: 'Intro call', text: 'A 20–30 minute conversation about your experience and what you are looking for.' },
  { step: 'Role exercise', text: 'A practical task based on real work — a sourcing plan, a screening rubric or a technical problem.' },
  { step: 'Team interview', text: 'Meet the people you would work with and walk through your exercise.' },
  { step: 'Offer', text: 'A written offer with clear role, terms and start date.' },
];

export default function Careers() {
  const mail = `mailto:${site.careersEmail}?subject=${encodeURIComponent('Careers at Kolmag — ')}`;
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Careers' }]} eyebrow="Work at Kolmag" title="Build a career in technical recruitment" lead="Join the team that screens and places SAP and IT professionals — recruiters, technical screeners, partnership managers and engineers.">
        <div className="btn-row">
          <a href={mail} className="btn btn-primary">Email {site.careersEmail} <Icon name="arrow" /></a>
          <Link to="/jobs" className="btn btn-ghost-light">Looking for client roles? Explore jobs</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <Notice info><p>This page is about working <strong>at Kolmag</strong>. Vacancies we recruit for on behalf of vendors and employers are on the <Link to="/jobs">jobs board</Link>.</p></Notice>
          <div className="mt-3">
            <SectionHead eyebrow="Open positions" title="Current openings at Kolmag" />
            {internalRoles.length ? (
              <div className="stack">
                {internalRoles.map((r) => (
                  <div className="card" key={r.title}>
                    <div className="flex-between">
                      <h3 className="mb-0">{r.title}</h3>
                      <div className="chips"><span className="badge badge-cobalt">{r.team}</span><span className="badge">{r.type}</span><span className="badge">{r.location}</span></div>
                    </div>
                    <p className="mt-1">{r.summary}</p>
                    <CheckList items={r.points} />
                    <a className="btn btn-primary btn-sm mt-1" href={`mailto:${site.careersEmail}?subject=${encodeURIComponent(`Application — ${r.title}`)}`}>Apply by email <Icon name="arrow" /></a>
                  </div>
                ))}
              </div>
            ) : (
              <div className="orp">
                <div className="orp-side">
                  <span className="ic"><Icon name="mail" /></span>
                  <div>
                    <h3>No advertised openings right now</h3>
                    <p>We still want to hear from experienced IT and SAP recruiters and technical screeners. Send your resume and the team you are interested in — we keep strong profiles on file.</p>
                    <a href={mail} className="btn btn-primary btn-sm">Send your resume <Icon name="arrow" /></a>
                  </div>
                </div>
                <div className="orp-side">
                  <span className="ic"><Icon name="grad" /></span>
                  <div>
                    <h3>Students and freshers</h3>
                    <p>Internships and learning tracks run through our training academy, separately from hiring.</p>
                    <Link to="/training" className="btn btn-secondary btn-sm">Training academy <Icon name="arrow" /></Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHead eyebrow="Teams" title="Where you could work" />
          <div className="grid grid-4">
            {teams.map((t) => (
              <div className="card hover reveal" key={t.title}>
                <div className="ic"><Icon name={t.icon} /></div>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
                <CheckList items={t.points} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <SectionHead eyebrow="How we hire" title="A fair, evidence-based process">
              We hire the way we ask our clients to: clear criteria, practical exercises and written decisions.
            </SectionHead>
            <div className="grid grid-2">
              {[{ icon: 'target', t: 'Real requirements', s: 'Work on genuine roles with clear ownership.' }, { icon: 'book', t: 'Learn the domain', s: 'Structured SAP and IT screening knowledge.' }, { icon: 'scale', t: 'Fair process', s: 'Evidence-based, documented decisions.' }, { icon: 'zap', t: 'Real impact', s: 'Every placement is someone’s next career step.' }].map((b) => (
                <div className="card" key={b.t}><div className="ic"><Icon name={b.icon} /></div><h3>{b.t}</h3><p>{b.s}</p></div>
              ))}
            </div>
          </div>
          <ol className="process" style={{ gridTemplateColumns: '1fr' }}>
            {process.map((s) => <li key={s.step}><strong>{s.step}</strong><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      <CtaBand title="Interested in joining Kolmag?" text={`Send your resume to ${site.careersEmail} and tell us which team fits you.`} primary={{ to: '/contact', label: 'Contact us' }} secondary={{ to: '/jobs', label: 'Client jobs' }} />
    </>
  );
}
