import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import JobCard, { NoJobs } from '../components/JobCard.jsx';
import { PageHero } from '../components/ui.jsx';
import { openJobs } from '../data/jobs.js';
import { itCategories } from '../data/expertise.js';
import { site } from '../data/site.js';

const PAGE = 10;
const categories = [{ value: 'sap', label: 'SAP' }, ...itCategories.map((c) => ({ value: c.slug, label: c.title }))];
const expBands = [{ v: '0-2', l: '0–2 years' }, { v: '3-5', l: '3–5 years' }, { v: '6-9', l: '6–9 years' }, { v: '10-99', l: '10+ years' }];

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const all = openJobs();
  const get = (k) => params.get(k) || '';
  const set = (k, v) => { const p = new URLSearchParams(params); if (v) p.set(k, v); else p.delete(k); p.delete('page'); setParams(p, { replace: true }); };
  const q = get('q'), category = get('category'), location = get('location'), type = get('type'), mode = get('mode'), exp = get('exp');
  const page = Math.max(1, parseInt(get('page') || '1', 10));

  const locations = [...new Set(all.map((j) => j.location))].sort();
  const types = [...new Set(all.map((j) => j.employmentType))];

  const filtered = all.filter((j) => {
    if (q) {
      const hay = [j.title, j.summary, ...j.skills, j.location].join(' ').toLowerCase();
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (category && j.category !== category) return false;
    if (location && j.location !== location) return false;
    if (type && j.employmentType !== type) return false;
    if (mode && j.workMode !== mode) return false;
    if (exp) {
      const [lo, hi] = exp.split('-').map(Number);
      const jMax = j.maxExperience ?? j.minExperience;
      if (jMax < lo || j.minExperience > hi) return false;
    }
    return true;
  }).sort((a, b) => b.datePosted.localeCompare(a.datePosted));

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const anyFilter = q || category || location || type || mode || exp;

  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Jobs' }]} eyebrow="For candidates" title="SAP and IT jobs" lead="Genuine openings approved for publication by our vendor and employer partners. Kolmag is the recruiter; the hiring company is shown where they have approved it.">
        <form className="search-bar mt-2" role="search" onSubmit={(e) => { e.preventDefault(); set('q', new FormData(e.currentTarget).get('q').trim()); }}>
          <label className="input-wrap"><Icon name="search" /><span className="sr-only">Search jobs</span>
            <input name="q" defaultValue={q} key={q} placeholder="Job title, skill or SAP module" />
          </label>
          <button className="btn btn-primary" type="submit">Search</button>
        </form>
      </PageHero>

      <section className="section">
        <div className="container jobs-layout">
          <aside className="filters" aria-label="Filter jobs">
            <h2 className="filters-title">
              <span style={{ display: 'inline-flex', gap: '.4rem', alignItems: 'center' }}><Icon name="filter" width={16} height={16} /> Filters</span>
              {anyFilter && <button className="text-link" style={{ background: 'none', border: 0, cursor: 'pointer', fontSize: '.85rem' }} onClick={() => setParams({}, { replace: true })}>Clear</button>}
            </h2>
            <Filter label="Category" value={category} onChange={(v) => set('category', v)} options={categories} />
            <Filter label="Location" value={location} onChange={(v) => set('location', v)} options={locations.map((l) => ({ value: l, label: l }))} />
            <Filter label="Experience" value={exp} onChange={(v) => set('exp', v)} options={expBands.map((e) => ({ value: e.v, label: e.l }))} />
            <Filter label="Employment type" value={type} onChange={(v) => set('type', v)} options={(types.length ? types : ['Full-time', 'Contract', 'Contract-to-hire']).map((t) => ({ value: t, label: t }))} />
            <Filter label="Work mode" value={mode} onChange={(v) => set('mode', v)} options={['On-site', 'Hybrid', 'Remote'].map((t) => ({ value: t, label: t }))} />
            <hr style={{ border: 0, borderTop: '1px solid var(--line)', margin: '1.2rem 0' }} />
            <p className="small muted">Not seeing the right role?</p>
            <Link to="/submit-resume" className="btn btn-secondary btn-sm btn-block">Join the talent pool</Link>
            <p className="small muted mt-1 mb-0">Questions? <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a></p>
          </aside>

          <div>
            <p className="muted small mb-1" aria-live="polite">{filtered.length} {filtered.length === 1 ? 'role' : 'roles'}{anyFilter ? ' match your filters' : ' open'}</p>
            {shown.length ? (
              <div className="stack">{shown.map((j) => <JobCard key={j.slug} job={j} />)}</div>
            ) : (
              <NoJobs filtered={!!anyFilter && all.length > 0} onReset={() => setParams({}, { replace: true })} />
            )}
            {pages > 1 && (
              <nav className="btn-row mt-2" aria-label="Pagination" style={{ justifyContent: 'center' }}>
                {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={`btn btn-sm ${n === page ? 'btn-primary' : 'btn-secondary'}`} aria-current={n === page ? 'page' : undefined}
                    onClick={() => { const p = new URLSearchParams(params); p.set('page', n); setParams(p); window.scrollTo(0, 0); }}>{n}</button>
                ))}
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function Filter({ label, value, onChange, options }) {
  const id = 'f-' + label.toLowerCase().replace(/\s+/g, '-');
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
