import Icon from './Icon.jsx';

// Illustrative "candidate dossier" — shows what a Kolmag submission looks like.
// Example only: no real person, no performance claims.
const scores = [
  { l: 'Core module expertise', w: 88 },
  { l: 'Practical scenario', w: 81 },
  { l: 'Project & communication', w: 76 },
  { l: 'Availability', w: 92 },
];
const stages = ['Applied', 'HR screen', 'Technical', 'Submitted'];

export default function HeroVisual() {
  return (
    <div className="hv" aria-hidden="true">
      <div className="hv-orbit" />
      <div className="hv-card">
        <div className="hv-head">
          <div className="hv-avatar">AR</div>
          <div>
            <strong>SAP BTP / CAP Developer</strong>
            <span>6 yrs · Hyderabad · 30-day notice</span>
          </div>
          <span className="hv-req">KR-1042</span>
        </div>
        <div className="hv-chips">
          {['CAP Node.js', 'Fiori elements', 'HANA Cloud', 'XSUAA'].map((c) => <span key={c}>{c}</span>)}
        </div>
        <div className="hv-label">Technical scorecard</div>
        {scores.map((s, i) => (
          <div className="hv-score" key={s.l}>
            <span>{s.l}</span>
            <div className="hv-bar"><i style={{ '--w': `${s.w}%`, '--d': `${0.5 + i * 0.15}s` }} /></div>
          </div>
        ))}
        <div className="hv-stages">
          {stages.map((s, i) => (
            <div key={s} className="hv-stage" style={{ '--d': `${1.3 + i * 0.35}s` }}>
              <span className="dot"><Icon name="check" /></span>{s}
            </div>
          ))}
        </div>
        <div className="hv-foot">Illustrative example</div>
      </div>
      <div className="hv-float hv-f1"><Icon name="layers" /> Duplicate check passed</div>
      <div className="hv-float hv-f2"><Icon name="lock" /> Consent recorded</div>
    </div>
  );
}
