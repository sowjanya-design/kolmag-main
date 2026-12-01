import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import { PageHero, SectionHead, CtaBand, CheckList, Notice } from '../components/ui.jsx';
import { staffingModels, operatingModel, hiringUseCases, screeningScorecard } from '../data/staffing.js';

export default function Staffing() {
  return (
    <>
      <Seo />
      <PageHero
        crumbs={[{ label: 'Staffing' }]}
        eyebrow="Staffing services"
        title="IT staffing and vendor recruitment support"
        lead="We source, screen and submit candidates for permanent and vendor-managed roles — with a documented technical evaluation behind every profile."
      >
        <div className="btn-row">
          <Link to="/employers" className="btn btn-primary">Share a requirement <Icon name="arrow" /></Link>
          <Link to="/vendors" className="btn btn-ghost-light">Vendor partnership</Link>
        </div>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Hiring models" title="How we can work with you" />
          <div className="grid grid-3">
            {staffingModels.map((m) => (
              <div className="card hover reveal" key={m.id} id={m.id}>
                <div className="ic"><Icon name={m.icon} /></div>
                {m.conditional && <span className="badge badge-warn" style={{ position: 'absolute', top: '1.3rem', right: '1.3rem' }}>By agreement</span>}
                <h3>{m.title}</h3>
                <p>{m.summary}</p>
                <CheckList items={m.points} />
              </div>
            ))}
          </div>
          <div className="mt-2">
            <Notice info>
              <p><strong>By agreement:</strong> contract/C2H sourcing and volume hiring are offered only once scope, recruiter capacity and — for contract roles — the
              employing entity and statutory arrangements are agreed in writing. Kolmag acts as recruiter, not as the employer of record.</p>
            </Notice>
          </div>
        </div>
      </section>

      <section className="section section-dark">
        <div className="container">
          <SectionHead eyebrow="Operating model" title="From approved requirement to joining">
            Every step is recorded against one master requirement ID, so vendors and employers can see exactly where each candidate stands.
          </SectionHead>
          <ol className="process">
            {operatingModel.map((s) => <li key={s.step}><strong>{s.step}</strong><p>{s.text}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div>
            <SectionHead eyebrow="Use cases" title="Where we help most" />
            <div className="stack">
              {hiringUseCases.map((u) => (
                <div className="card reveal" key={u.title}><h3>{u.title}</h3><p>{u.text}</p></div>
              ))}
            </div>
          </div>
          <div>
            <SectionHead eyebrow="Technical screening" title="What a screen covers" />
            <div className="card reveal">
              {screeningScorecard.map((s) => (
                <div className="score-row" key={s.criterion}>
                  <span>{s.criterion}</span><b>{s.weight}%</b>
                  <div className="score-bar"><i style={{ width: `${s.weight * 2.5}%` }} /></div>
                </div>
              ))}
              <p className="small muted mt-1 mb-0">Example weighting for SAP roles. Rubrics are written per requirement, avoid protected attributes and always include human review.</p>
            </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
