import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { sapModules } from '../data/expertise.js';

// Accessible tabbed explorer: arrow keys move between modules (WAI-ARIA tabs pattern).
export default function SapExplorer() {
  const mods = sapModules.filter((m) => m.phase === 'launch');
  const [i, setI] = useState(0);
  const refs = useRef([]);
  const m = mods[i];

  const onKey = (e) => {
    const n = mods.length;
    const next = { ArrowRight: (i + 1) % n, ArrowDown: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setI(next);
    refs.current[next]?.focus();
  };

  return (
    <div className="sx">
      <div className="sx-tabs" role="tablist" aria-label="SAP modules" aria-orientation="vertical" onKeyDown={onKey}>
        {mods.map((x, k) => (
          <button key={x.slug} ref={(el) => (refs.current[k] = el)} role="tab" id={`sx-tab-${x.slug}`} aria-controls="sx-panel"
            aria-selected={k === i} tabIndex={k === i ? 0 : -1} onClick={() => setI(k)}>
            <span className="sx-code">{x.code}</span>
            <span className="sx-area">{x.area}</span>
          </button>
        ))}
      </div>
      <div className="sx-panel" role="tabpanel" id="sx-panel" aria-labelledby={`sx-tab-${m.slug}`} key={m.slug}>
        <div className="sx-head">
          <div>
            <span className="badge badge-cyan">{m.area}</span>
            <h3>{m.name}</h3>
            <p>{m.intro}</p>
          </div>
          <span className="sx-mark" aria-hidden="true">{m.code}</span>
        </div>
        <div className="sx-cols">
          <div>
            <h4><Icon name="briefcase" /> Roles</h4>
            <ul className="check-list">{m.roles.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div>
            <h4><Icon name="layers" /> Skills</h4>
            <ul className="check-list">{m.skills.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
          <div>
            <h4><Icon name="clipboard" /> Screen covers</h4>
            <ul className="check-list">{m.screening.map((r) => <li key={r}>{r}</li>)}</ul>
          </div>
        </div>
        <div className="btn-row">
          <Link to={`/expertise/sap/${m.slug}`} className="btn btn-primary btn-sm">{m.name} hiring guide <Icon name="arrow" /></Link>
          <Link to="/employers" className="btn btn-secondary btn-sm">Request {m.code} talent</Link>
        </div>
      </div>
    </div>
  );
}
