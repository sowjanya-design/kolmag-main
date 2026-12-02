import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero, CheckList } from '../components/ui.jsx';
import { site } from '../data/site.js';

export default function Employers() {
  return (
    <>
      <Seo />
      <PageHero
        crumbs={[{ label: 'Hire talent' }]}
        eyebrow="For employers"
        title="Hire screened SAP and IT professionals"
        lead="Share your requirement once. We refine the brief with you, screen candidates against a written rubric, and submit only profiles that pass."
      />
      <section className="section">
        <div className="container split">
          <div>
            <h2 className="sr-only">How we work with employers</h2>
            <div className="stack">
              {[
                { icon: 'target', t: 'A clear brief', s: 'We confirm must-have skills, notice-period limits, location and budget before sourcing starts.' },
                { icon: 'clipboard', t: 'Two-stage screening', s: 'HR screen for availability and fit, then a technical screen written for your role.' },
                { icon: 'file', t: 'Scorecards, not just CVs', s: 'Every submission includes the evaluation and recruiter notes.' },
                { icon: 'calendar', t: 'Interview coordination', s: 'We schedule rounds, collect feedback and keep candidates engaged through notice periods.' },
              ].map((b) => (
                <div className="card reveal" key={b.t} style={{ display: 'flex', gap: '1rem' }}>
                  <div className="ic" style={{ marginBottom: 0, flex: 'none' }}><Icon name={b.icon} /></div>
                  <div><h3>{b.t}</h3><p>{b.s}</p></div>
                </div>
              ))}
            </div>
            <div className="card mt-2" style={{ background: 'var(--bg-tint)' }}>
              <h3>What happens next</h3>
              <CheckList items={['A recruiter calls to confirm the brief', 'We agree commercial terms in writing before sourcing', 'You receive a screened shortlist with scorecards']} />
              <p className="small muted mt-1 mb-0">Prefer email? Write to <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
            </div>
          </div>
          <SmartForm name="employer" />
        </div>
      </section>
    </>
  );
}
