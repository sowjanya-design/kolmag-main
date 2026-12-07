import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import JobCard, { NoJobs, JobCardSkeleton, LoadError } from '../components/JobCard.jsx';
import { Crumbs } from '../components/ui.jsx';
import { useOpenJobs, useSavedJobs } from '../lib/jobsApi.js';
import { CATEGORIES, WORK_MODES, EMPLOYMENT_TYPES } from '../lib/jobSchema.js';
import { site } from '../data/site.js';

const PAGE = 12;
const expBands = [{ v: '0-2', l: '0–2 yrs' }, { v: '3-5', l: '3–5 yrs' }, { v: '6-9', l: '6–9 yrs' }, { v: '10-99', l: '10+ yrs' }];
const quick = [
  { k: 'mode', v: 'Remote', l: 'Remote' },
  { k: 'mode', v: 'Hybrid', l: 'Hybrid' },
  { k: 'category', v: 'sap', l: 'SAP' },
  { k: 'exp', v: '0-2', l: 'Freshers & juniors' },
  { k: 'type', v: 'Contract', l: 'Contract' },
  { k: 'posted', v: '7', l: 'Last 7 days' },
];

export default function Jobs() {
  const [params, setParams] = useSearchParams();
  const { jobs: all, loading, error, reload } = useOpenJobs();
  const { saved } = useSavedJobs();
  const [showFilters, setShowFilters] = useState(false);
  const [now] = useState(() => Date.now());
  const get = (k) => params.get(k) || '';
  const update = (changes, { keepPage = false } = {}) => {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) { if (v) p.set(k, v); else p.delete(k); }
    if (!keepPage) p.delete('page');
    setParams(p, { replace: true });
  };
  const toggle = (k, v) => update({ [k]: get(k) === v ? '' : v });
  const q = get('q'), where = get('where'), category = get('category'), type = get('type'), mode = get('mode'), exp = get('exp'), posted = get('posted'), sort = get('sort') || 'recent', view = get('view');
  const page = Math.max(1, parseInt(get('page') || '1', 10));

  const locations = [...new Set(all.map((j) => j.location))].sort();
  const filtered = all.filter((j) => {
    if (view === 'saved' && !saved.includes(j.slug)) return false;
    if (q) {
      const hay = [j.title, j.summary, j.hiringOrganization, j.requirementId, ...j.skills].join(' ').toLowerCase();
      if (!q.toLowerCase().split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    if (where && !j.location.toLowerCase().includes(where.toLowerCase()) && !(where.toLowerCase() === 'remote' && j.workMode === 'Remote')) return false;
    if (category && j.category !== category) return false;
    if (type && j.employmentType !== type) return false;
    if (mode && j.workMode !== mode) return false;
    if (exp) {
      const [lo, hi] = exp.split('-').map(Number);
      const jMax = j.maxExperience ?? j.minExperience ?? 0;
      if (jMax < lo || (j.minExperience ?? 0) > hi) return false;
    }
    if (posted && (now - new Date(`${j.datePosted}T00:00:00+05:30`)) / 86400000 > Number(posted)) return false;
    return true;
  }).sort((a, b) => {
    if (sort === 'exp-asc') return (a.minExperience ?? 0) - (b.minExperience ?? 0);
    if (sort === 'exp-desc') return (b.minExperience ?? 0) - (a.minExperience ?? 0);
    if (sort === 'closing') return (a.validThrough || '9999').localeCompare(b.validThrough || '9999');
    return (b.datePosted || '').localeCompare(a.datePosted || '');
  });

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));
  const shown = filtered.slice((page - 1) * PAGE, page * PAGE);
  const activeFilters = [q, where, category, type, mode, exp, posted].filter(Boolean).length;
  const reset = () => setParams({}, { replace: true });

  const onSearch = (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    update({ q: fd.get('q').trim(), where: fd.get('where').trim() });
  };

  return (
    <>
      <Seo />
      <section className="page-hero jobs-hero">
        <div className="container">
          <Crumbs items={[{ label: 'Jobs' }]} />
          <div className="eyebrow">For candidates</div>
          <h1>Find your next SAP or IT role</h1>
          <p className="lead">Genuine openings approved for publication by our vendor and employer partners. Kolmag is the recruiter; we never charge candidates.</p>
          <form className="jsearch" role="search" onSubmit={onSearch} key={`${q}|${where}`}>
            <label className="jsearch-field">
              <Icon name="search" /><span className="sr-only">Job title, skill or company</span>
              <input name="q" defaultValue={q} placeholder="Job title, skill or SAP module" autoComplete="off" />
            </label>
            <label className="jsearch-field">
              <Icon name="pin" /><span className="sr-only">Location</span>
              <input name="where" defaultValue={where} placeholder="City or Remote" list="job-locations" autoComplete="off" />
              <datalist id="job-locations">{locations.map((l) => <option key={l} value={l} />)}<option value="Remote" /></datalist>
            </label>
            <button className="btn btn-primary btn-lg" type="submit">Search jobs</button>
          </form>
          <div className="qchips" aria-label="Quick filters">
            {quick.map((c) => (
              <button key={c.l} type="button" className={`qchip${get(c.k) === c.v ? ' on' : ''}`} aria-pressed={get(c.k) === c.v} onClick={() => toggle(c.k, c.v)}>{c.l}</button>
            ))}
            <button type="button" className={`qchip${view === 'saved' ? ' on' : ''}`} aria-pressed={view === 'saved'} onClick={() => toggle('view', 'saved')}>
              Saved{saved.length ? ` (${saved.length})` : ''}
            </button>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container jobs-layout">
          <aside className={`filters${showFilters ? ' open' : ''}`} aria-label="Filter jobs" id="job-filters">
            <h2 className="filters-title">
              <span>Filters{activeFilters ? ` (${activeFilters})` : ''}</span>
              {activeFilters > 0 && <button className="link-btn" onClick={reset}>Clear all</button>}
            </h2>
            <FilterGroup label="Category" value={category} onChange={(v) => update({ category: v })} options={CATEGORIES.map((c) => ({ value: c.value, label: c.label, count: all.filter((j) => j.category === c.value).length }))} />
            <FilterGroup label="Experience" value={exp} onChange={(v) => update({ exp: v })} options={expBands.map((e) => ({ value: e.v, label: e.l }))} />
            <FilterGroup label="Work mode" value={mode} onChange={(v) => update({ mode: v })} options={WORK_MODES.map((t) => ({ value: t, label: t, count: all.filter((j) => j.workMode === t).length }))} />
            <FilterGroup label="Job type" value={type} onChange={(v) => update({ type: v })} options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t, count: all.filter((j) => j.employmentType === t).length }))} />
            <FilterGroup label="Posted" value={posted} onChange={(v) => update({ posted: v })} options={[{ value: '1', label: 'Last 24 hours' }, { value: '7', label: 'Last 7 days' }, { value: '30', label: 'Last 30 days' }]} />
            <div className="filters-cta">
              <p className="small muted">Not seeing the right role?</p>
              <Link to="/submit-resume" className="btn btn-secondary btn-sm btn-block">Join the talent pool</Link>
              <p className="small muted mt-1 mb-0">Questions? <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a></p>
            </div>
          </aside>

          <div>
            <div className="results-bar">
              <p aria-live="polite">
                {loading ? 'Loading jobs…' : <><strong>{filtered.length}</strong> {filtered.length === 1 ? 'job' : 'jobs'}{activeFilters || view ? ' match' : ' open'}</>}
              </p>
              <div className="results-tools">
                <button type="button" className="btn btn-secondary btn-sm filters-toggle" aria-expanded={showFilters} aria-controls="job-filters" onClick={() => setShowFilters((s) => !s)}>
                  <Icon name="filter" /> Filters{activeFilters ? ` (${activeFilters})` : ''}
                </button>
                <label className="sort"><span>Sort</span>
                  <select className="select" value={sort} onChange={(e) => update({ sort: e.target.value === 'recent' ? '' : e.target.value }, { keepPage: true })}>
                    <option value="recent">Most recent</option>
                    <option value="closing">Closing soon</option>
                    <option value="exp-asc">Experience: low to high</option>
                    <option value="exp-desc">Experience: high to low</option>
                  </select>
                </label>
              </div>
            </div>

            {error && !all.length ? <LoadError onRetry={reload} />
              : loading && !all.length ? <div className="stack">{[0, 1, 2].map((i) => <JobCardSkeleton key={i} />)}</div>
                : shown.length ? <div className="stack">{shown.map((j) => <JobCard key={j.slug} job={j} />)}</div>
                  : <NoJobs filtered={!!activeFilters && all.length > 0} saved={view === 'saved'} onReset={reset} />}

            {pages > 1 && (
              <nav className="pager" aria-label="Pagination">
                <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => { update({ page: String(page - 1) }, { keepPage: true }); window.scrollTo(0, 0); }}>Previous</button>
                <span>Page {page} of {pages}</span>
                <button className="btn btn-secondary btn-sm" disabled={page === pages} onClick={() => { update({ page: String(page + 1) }, { keepPage: true }); window.scrollTo(0, 0); }}>Next</button>
              </nav>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

function FilterGroup({ label, value, onChange, options }) {
  const name = 'f-' + label.toLowerCase().replace(/\s+/g, '-');
  return (
    <fieldset className="fgroup">
      <legend>{label}</legend>
      {options.map((o) => (
        <label key={o.value} className={`fopt${value === o.value ? ' on' : ''}`}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)}
            onClick={() => value === o.value && onChange('')} />
          <span>{o.label}</span>
          {o.count !== undefined && <em>{o.count}</em>}
        </label>
      ))}
    </fieldset>
  );
}
