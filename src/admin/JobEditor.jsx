import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import JobCard from '../components/JobCard.jsx';
import { api } from './adminApi.js';
import { StatusPill } from './ui.jsx';
import { useToast, fmt } from './util.js';
import { CATEGORIES, WORK_MODES, EMPLOYMENT_TYPES, normalizeJob, validateJob } from '../lib/jobSchema.js';

const EMPTY = {
  title: '', requirementId: '', category: '', skills: [], location: '', workMode: '', employmentType: 'Full-time',
  minExperience: '', maxExperience: '', salaryMinLpa: '', salaryMaxLpa: '', openings: '1', hiringOrganization: 'Confidential client',
  validThrough: '', summary: '', responsibilities: [''], qualifications: [''], eligibility: [], internalNotes: '',
};
const toForm = (j) => ({
  ...EMPTY, ...j,
  minExperience: j.minExperience ?? '', maxExperience: j.maxExperience ?? '', salaryMinLpa: j.salaryMinLpa ?? '', salaryMaxLpa: j.salaryMaxLpa ?? '',
  openings: j.openings ?? '1', validThrough: j.validThrough || '',
  responsibilities: j.responsibilities?.length ? j.responsibilities : [''], qualifications: j.qualifications?.length ? j.qualifications : [''],
  eligibility: j.eligibility || [], internalNotes: j.internalNotes || '',
});

export default function JobEditor({ onAuthLost }) {
  const { id } = useParams();
  const isNew = !id;
  const navigate = useNavigate();
  const toast = useToast();
  const [record, setRecord] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(null);
  const [dirty, setDirty] = useState(false);
  const errRef = useRef(null);
  const [today] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (isNew) return;
    let live = true;
    api.get(id).then((j) => { if (live) { setRecord(j); setForm(toForm(j)); setLoading(false); } }, (e) => {
      if (!live) return;
      if (e.status === 401) onAuthLost();
      toast(e.message, 'error'); navigate('/admin');
    });
    return () => { live = false; };
  }, [id, isNew, navigate, toast, onAuthLost]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const set = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setDirty(true); if (errors[k]) setErrors((e) => ({ ...e, [k]: '' })); };
  const normalized = normalizeJob(form);
  const status = record?.status || 'draft';
  const live = status === 'open';
  const publishIssues = validateJob(normalized, { forPublish: true });
  const checklist = [
    ['Title, category and location', !publishIssues.title && !publishIssues.category && !publishIssues.location],
    ['Work mode, job type and experience', !publishIssues.workMode && !publishIssues.employmentType && !publishIssues.minExperience],
    ['At least one skill', !publishIssues.skills],
    ['Summary of 40+ characters', !publishIssues.summary],
    ['Responsibilities and qualifications', !publishIssues.responsibilities && !publishIssues.qualifications],
    ['Closing date valid', !publishIssues.validThrough],
  ];

  const save = async (publish) => {
    const strict = publish || live;
    const clientErrors = validateJob(normalized, { forPublish: strict });
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      toast(strict ? 'Complete the highlighted fields to publish.' : 'Please fix the highlighted fields.', 'error');
      setTimeout(() => errRef.current?.querySelector('[aria-invalid="true"]')?.focus(), 0);
      return;
    }
    setSaving(publish ? 'publish' : 'save');
    try {
      const saved = isNew ? await api.create(normalized, publish) : await api.update(id, normalized, publish);
      setDirty(false);
      setRecord(saved); setForm(toForm(saved)); setErrors({});
      toast(publish ? `"${saved.title}" is live on the jobs board` : live ? 'Changes are live' : 'Draft saved');
      if (isNew) navigate(`/admin/jobs/${saved.id}`, { replace: true });
    } catch (e) {
      if (e.status === 401) { onAuthLost(); return; }
      setErrors(e.details || {});
      toast(e.message, 'error');
    } finally { setSaving(null); }
  };

  if (loading) return <div className="adm-page"><span className="sk sk-line w30 tall" /><span className="sk sk-line w100 tall" /><span className="sk sk-line w80 tall" /></div>;

  const bind = (name) => ({ name, value: form[name], error: errors[name], onChange: (v) => set(name, v) });

  return (
    <div className="adm-page">
      <div className="adm-head">
        <div>
          <Link to="/admin" className="text-link adm-crumb">← All openings</Link>
          <h1>{isNew ? 'New opening' : form.title || 'Untitled opening'}</h1>
          {!isNew && (
            <p className="muted adm-sub">
              <StatusPill status={record.effectiveStatus} /> {record.requirementId} · Updated {fmt(record.updatedAt)}
              {record.status !== 'draft' && <> · <a href={`/jobs/${record.slug}`} target="_blank" rel="noopener">Public page ↗</a></>}
            </p>
          )}
        </div>
      </div>

      <div className="adm-editor" ref={errRef}>
        <form className="adm-form" noValidate onSubmit={(e) => { e.preventDefault(); save(false); }}>
          <section className="adm-sec">
            <h2><span>1</span> The role</h2>
            <div className="form-grid">
              <Field {...bind('title')} label="Job title" required full placeholder="e.g. SAP FICO Consultant" />
              <Field {...bind('category')} label="Category" required type="select" options={CATEGORIES.map((c) => [c.value, c.label])} />
              <Field {...bind('requirementId')} label="Requirement ID" hint="Leave blank to auto-generate (e.g. KR-1042). Must be unique." placeholder="KR-1042" />
              <div className={`field full${errors.skills ? ' invalid' : ''}`}>
                <label htmlFor="f-skills">Key skills<span className="req" aria-hidden="true">*</span></label>
                <TagInput id="f-skills" value={form.skills} onChange={(v) => set('skills', v)} invalid={!!errors.skills} />
                {errors.skills ? <div className="error">{errors.skills}</div> : <div className="hint">Press Enter or comma after each skill. Up to 20.</div>}
              </div>
            </div>
          </section>

          <section className="adm-sec">
            <h2><span>2</span> Location, type & pay</h2>
            <div className="form-grid">
              <Field {...bind('location')} label="Location" required placeholder="Hyderabad, or Remote" />
              <Field {...bind('workMode')} label="Work mode" required type="select" options={WORK_MODES.map((v) => [v, v])} />
              <Field {...bind('employmentType')} label="Job type" required type="select" options={EMPLOYMENT_TYPES.map((v) => [v, v])} />
              <Field {...bind('openings')} label="Number of openings" type="number" min="1" />
              <Field {...bind('minExperience')} label="Min experience (years)" required type="number" min="0" />
              <Field {...bind('maxExperience')} label="Max experience (years)" type="number" min="0" />
              <Field {...bind('salaryMinLpa')} label="Salary from (₹ LPA)" type="number" min="0" step="0.5" hint="Optional. Shown publicly." />
              <Field {...bind('salaryMaxLpa')} label="Salary to (₹ LPA)" type="number" min="0" step="0.5" />
              <Field {...bind('hiringOrganization')} label="Hiring company (shown publicly)" hint="Use “Confidential client” unless the client approved its name." />
              <Field {...bind('validThrough')} label="Applications close" type="date" hint="Optional. The opening leaves the board after this date." />
            </div>
          </section>

          <section className="adm-sec">
            <h2><span>3</span> Description</h2>
            <div className="form-grid">
              <Field {...bind('summary')} label="Summary" required type="textarea" full rows={4} hint={`${form.summary.length}/1200 — shown on the job card and at the top of the job page.`} />
              <ListEditor label="Responsibilities" required name="responsibilities" value={form.responsibilities} error={errors.responsibilities} onChange={(v) => set('responsibilities', v)} placeholder="e.g. Configure GL, AP and AR" />
              <ListEditor label="Qualifications" required name="qualifications" value={form.qualifications} error={errors.qualifications} onChange={(v) => set('qualifications', v)} placeholder="e.g. 5+ years of SAP FICO" />
              <ListEditor label="Eligibility questions (optional)" name="eligibility" value={form.eligibility} error={errors.eligibility} onChange={(v) => set('eligibility', v)} placeholder="e.g. Can you join within 30 days?" />
            </div>
          </section>

          <section className="adm-sec">
            <h2><span>4</span> Internal notes</h2>
            <div className="form-grid">
              <Field {...bind('internalNotes')} label="Notes for the team" type="textarea" full rows={3} hint="Never shown publicly — e.g. vendor contact, rate, submission rules." />
            </div>
          </section>

          <div className="adm-savebar">
            <span className="muted small">{dirty ? 'Unsaved changes' : record ? `Saved ${fmt(record.updatedAt)}` : 'Not saved yet'}</span>
            <div className="btn-row">
              {!live && (
                <button type="button" className="btn btn-secondary" disabled={!!saving} onClick={() => save(false)}>{saving === 'save' ? 'Saving…' : status === 'archived' ? 'Save' : 'Save draft'}</button>
              )}
              {live ? (
                <button type="button" className="btn btn-primary" disabled={!!saving} onClick={() => save(false)}>{saving ? 'Saving…' : 'Save changes'}</button>
              ) : (
                <button type="button" className="btn btn-primary" disabled={!!saving} onClick={() => save(true)}>{saving === 'publish' ? 'Publishing…' : status === 'archived' ? 'Republish' : 'Publish'} <Icon name="arrow" /></button>
              )}
            </div>
          </div>
        </form>

        <aside className="adm-side">
          <div className="adm-side-card">
            <h2>Preview</h2>
            <p className="muted small">How it appears on the jobs board.</p>
            <div className="adm-preview" inert>
              <JobCard job={{ ...normalized, slug: 'preview', title: normalized.title || 'Job title', location: normalized.location || 'Location', employmentType: normalized.employmentType || 'Full-time', minExperience: normalized.minExperience ?? 0, requirementId: normalized.requirementId || 'KR-auto', datePosted: record?.datePosted || today }} />
            </div>
          </div>
          <div className="adm-side-card">
            <h2>Ready to publish?</h2>
            <ul className="adm-check">
              {checklist.map(([label, ok]) => <li key={label} className={ok ? 'ok' : ''}><Icon name={ok ? 'check' : 'info'} />{label}</li>)}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Field({ name, label, required, type = 'text', options, full, hint, error, value, onChange, rows, ...rest }) {
  const id = `f-${name}`;
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const common = { id, name, 'aria-invalid': !!error, 'aria-describedby': describedBy, value: value ?? '', onChange: (e) => onChange(e.target.value), ...rest };
  return (
    <div className={`field${full || type === 'textarea' ? ' full' : ''}${error ? ' invalid' : ''}`}>
      <label htmlFor={id}>{label}{required && <span className="req" aria-hidden="true">*</span>}</label>
      {type === 'select' ? (
        <select className="select" {...common}><option value="">Select…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      ) : type === 'textarea' ? (
        <textarea className="textarea" rows={rows || 4} {...common} />
      ) : (
        <input className="input" type={type} {...common} />
      )}
      {error ? <div className="error" id={`${id}-err`}>{error}</div> : hint && <div className="hint" id={`${id}-hint`}>{hint}</div>}
    </div>
  );
}

function TagInput({ id, value, onChange, invalid }) {
  const [draft, setDraft] = useState('');
  const add = (raw) => {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return;
    onChange([...new Set([...value, ...parts])].slice(0, 20));
    setDraft('');
  };
  return (
    <div className={`tag-input${invalid ? ' invalid' : ''}`} onClick={(e) => e.currentTarget.querySelector('input').focus()}>
      {value.map((t) => (
        <span className="tag" key={t}>{t}<button type="button" aria-label={`Remove ${t}`} onClick={() => onChange(value.filter((x) => x !== t))}>×</button></span>
      ))}
      <input id={id} value={draft} aria-invalid={invalid} placeholder={value.length ? '' : 'e.g. FICO, S/4HANA, Product costing'}
        onChange={(e) => (e.target.value.includes(',') ? add(e.target.value) : setDraft(e.target.value))}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); add(draft); }
          if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(draft)} />
    </div>
  );
}

function ListEditor({ label, name, value, onChange, error, required, placeholder }) {
  const refs = useRef([]);
  const items = value.length ? value : [''];
  const update = (i, v) => onChange(items.map((x, k) => (k === i ? v : x)));
  const addAt = (i) => { const next = [...items]; next.splice(i + 1, 0, ''); onChange(next); setTimeout(() => refs.current[i + 1]?.focus(), 0); };
  const remove = (i) => { const next = items.filter((_, k) => k !== i); onChange(next); setTimeout(() => refs.current[Math.max(0, i - 1)]?.focus(), 0); };
  return (
    <fieldset className={`field full list-editor${error ? ' invalid' : ''}`}>
      <legend className="label">{label}{required && <span className="req" aria-hidden="true">*</span>}</legend>
      {items.map((v, i) => (
        <div className="list-row" key={i}>
          <span className="list-num" aria-hidden="true">{i + 1}</span>
          <input ref={(el) => (refs.current[i] = el)} className="input" value={v} placeholder={i === 0 ? placeholder : ''} aria-label={`${label} ${i + 1}`} aria-invalid={!!error}
            maxLength={400} onChange={(e) => update(i, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') { e.preventDefault(); addAt(i); }
              if (e.key === 'Backspace' && !v && items.length > 1) { e.preventDefault(); remove(i); }
            }} />
          <button type="button" className="icon-btn" aria-label={`Remove ${label} ${i + 1}`} onClick={() => remove(i)} disabled={items.length === 1 && !v}><Icon name="x" /></button>
        </div>
      ))}
      <button type="button" className="link-btn" onClick={() => addAt(items.length - 1)} disabled={items.length >= 20}>+ Add {name === 'eligibility' ? 'question' : 'item'}</button>
      {error && <div className="error">{error}</div>}
      {!error && name !== 'eligibility' && <div className="hint">Press Enter to add the next one.</div>}
    </fieldset>
  );
}
