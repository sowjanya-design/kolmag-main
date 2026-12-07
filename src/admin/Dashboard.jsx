import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from './adminApi.js';
import { ConfirmDialog, StatusPill } from './ui.jsx';
import { useToast, fmt } from './util.js';
import { categoryLabel } from '../lib/jobSchema.js';
import { expLabel } from '../lib/jobsApi.js';

const TABS = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Live' },
  { id: 'draft', label: 'Drafts' },
  { id: 'closed', label: 'Expired' },
  { id: 'archived', label: 'Archived' },
];

const daysLeft = (d, now) => (d ? Math.ceil((new Date(`${d}T23:59:59+05:30`) - now) / 86400000) : null);

export default function Dashboard() {
  const toast = useToast();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [confirm, setConfirm] = useState(null); // { job, kind }
  const [now] = useState(() => Date.now());

  const load = useCallback(() => api.list().then((j) => { setJobs(j); setError(null); }, (e) => setError(e)), []);
  useEffect(() => { load(); }, [load]);

  if (error) {
    return (
      <div className="adm-page"><div className="empty" role="alert"><div className="ic"><Icon name="warn" /></div><h2>Couldn't load openings</h2><p>{error.message}</p>
        <div className="btn-row"><button className="btn btn-primary" onClick={load}>Try again</button></div></div></div>
    );
  }

  const list = jobs || [];
  const count = (id) => (id === 'all' ? list.length : list.filter((j) => j.effectiveStatus === id).length);
  const expiring = list.filter((j) => j.effectiveStatus === 'open' && daysLeft(j.validThrough, now) !== null && daysLeft(j.validThrough, now) <= 7);
  const shown = list.filter((j) => (tab === 'all' || j.effectiveStatus === tab)
    && (!q || [j.title, j.requirementId, j.location, j.hiringOrganization, ...j.skills].join(' ').toLowerCase().includes(q.toLowerCase())));

  const run = async (job, action, message) => {
    setBusyId(job.id);
    try {
      const updated = await api.action(job.id, action);
      setJobs((s) => (action === 'duplicate' ? [updated, ...s] : s.map((j) => (j.id === job.id ? updated : j))));
      toast(message);
      if (action === 'duplicate') navigate(`/admin/jobs/${updated.id}`);
    } catch (e) {
      toast(e.details && Object.keys(e.details).length ? `${e.message} Open the editor to complete it.` : e.message, 'error');
      if (e.status === 422) navigate(`/admin/jobs/${job.id}`);
    } finally { setBusyId(null); }
  };

  const doConfirm = async () => {
    const { job, kind } = confirm;
    if (kind === 'delete') {
      setBusyId(job.id);
      try {
        await api.remove(job.id);
        setJobs((s) => s.filter((j) => j.id !== job.id));
        toast(`Deleted "${job.title}"`);
      } catch (e) { toast(e.message, 'error'); } finally { setBusyId(null); setConfirm(null); }
    } else {
      setConfirm(null);
      await run(job, 'archive', `Archived "${job.title}" — it's off the jobs board`);
    }
  };

  return (
    <div className="adm-page">
      <div className="adm-head">
        <div>
          <h1>Job openings</h1>
          <p className="muted">Live openings appear on the public jobs board straight away.</p>
        </div>
        <Link to="/admin/jobs/new" className="btn btn-primary"><Icon name="zap" /> New opening</Link>
      </div>

      <div className="adm-stats">
        {[
          { k: 'open', label: 'Live', icon: 'eye', tone: 'live' },
          { k: 'draft', label: 'Drafts', icon: 'file', tone: 'draft' },
          { k: 'closed', label: 'Expired', icon: 'clock', tone: 'expired' },
          { k: 'archived', label: 'Archived', icon: 'book', tone: 'archived' },
        ].map((s) => (
          <button key={s.k} type="button" className={`adm-stat ${s.tone}${tab === s.k ? ' on' : ''}`} onClick={() => setTab(s.k)} aria-pressed={tab === s.k}>
            <span className="ic"><Icon name={s.icon} /></span>
            <strong>{jobs ? count(s.k) : '–'}</strong>
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      {expiring.length > 0 && (
        <div className="notice mb-2"><Icon name="clock" /><div><p><strong>{expiring.length} live {expiring.length === 1 ? 'opening closes' : 'openings close'} within 7 days:</strong> {expiring.map((j) => j.title).join(', ')}. Extend the closing date or archive them.</p></div></div>
      )}

      <div className="adm-toolbar">
        <div className="tabs" role="tablist" aria-label="Filter by status">
          {TABS.map((t) => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}>{t.label} <span className="tab-count">{jobs ? count(t.id) : ''}</span></button>
          ))}
        </div>
        <label className="adm-search">
          <Icon name="search" /><span className="sr-only">Search openings</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, ID, skill…" />
        </label>
      </div>

      {!jobs ? (
        <div className="adm-table-skel">{[0, 1, 2, 3].map((i) => <span key={i} className="sk sk-line w100 tall" />)}</div>
      ) : shown.length === 0 ? (
        <div className="empty">
          <div className="ic"><Icon name={list.length ? 'search' : 'briefcase'} /></div>
          <h2>{list.length ? 'Nothing here' : 'No openings yet'}</h2>
          <p>{list.length ? 'No openings match this view.' : 'Create your first opening. Save it as a draft or publish it straight to the jobs board.'}</p>
          {!list.length && <div className="btn-row"><Link to="/admin/jobs/new" className="btn btn-primary">Create an opening</Link></div>}
        </div>
      ) : (
        <div className="adm-table" role="table" aria-label="Openings">
          <div className="adm-tr adm-th" role="row">
            <span role="columnheader">Opening</span><span role="columnheader">Status</span><span role="columnheader">Posted</span><span role="columnheader">Closes</span><span role="columnheader"><span className="sr-only">Actions</span></span>
          </div>
          {shown.map((j) => {
            const left = daysLeft(j.validThrough, now);
            const busy = busyId === j.id;
            return (
              <div className={`adm-tr${busy ? ' busy' : ''}`} role="row" key={j.id}>
                <div role="cell" className="adm-job">
                  <Link to={`/admin/jobs/${j.id}`} className="adm-job-title">{j.title}</Link>
                  <span className="adm-job-meta">{j.requirementId} · {categoryLabel(j.category) || 'No category'} · {j.location || 'No location'}{j.minExperience != null ? ` · ${expLabel(j)}` : ''}</span>
                </div>
                <div role="cell"><StatusPill status={j.effectiveStatus} /></div>
                <div role="cell" className="adm-date"><span className="adm-cell-label">Posted</span>{fmt(j.datePosted)}</div>
                <div role="cell" className="adm-date"><span className="adm-cell-label">Closes</span>{j.validThrough ? fmt(j.validThrough) : 'No date'}{j.effectiveStatus === 'open' && left !== null && left <= 7 && <em className="soon">{left <= 0 ? 'today' : `${left}d left`}</em>}</div>
                <div role="cell" className="adm-actions">
                  <Link className="icon-btn" to={`/admin/jobs/${j.id}`} title="Edit" aria-label={`Edit ${j.title}`}><Icon name="file" /></Link>
                  {j.effectiveStatus !== 'draft' && j.status !== 'draft' && (
                    <a className="icon-btn" href={`/jobs/${j.slug}`} target="_blank" rel="noopener" title="View public page" aria-label={`View ${j.title} on the jobs board`}><Icon name="eye" /></a>
                  )}
                  {j.status === 'draft' && <button className="btn btn-sm btn-primary" disabled={busy} onClick={() => run(j, 'publish', `"${j.title}" is live`)}>Publish</button>}
                  {j.status === 'open' && <button className="btn btn-sm btn-secondary" disabled={busy} onClick={() => setConfirm({ job: j, kind: 'archive' })}>Archive</button>}
                  {j.status === 'archived' && <button className="btn btn-sm btn-secondary" disabled={busy} onClick={() => run(j, 'unarchive', `"${j.title}" restored as a draft`)}>Restore</button>}
                  <button className="icon-btn" disabled={busy} onClick={() => run(j, 'duplicate', 'Copied as a new draft')} title="Duplicate" aria-label={`Duplicate ${j.title}`}><Icon name="layers" /></button>
                  <button className="icon-btn danger" disabled={busy} onClick={() => setConfirm({ job: j, kind: 'delete' })} title="Delete" aria-label={`Delete ${j.title}`}><Icon name="x" /></button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!confirm}
        danger={confirm?.kind === 'delete'}
        title={confirm?.kind === 'delete' ? 'Delete this opening permanently?' : 'Archive this opening?'}
        body={confirm && (confirm.kind === 'delete'
          ? <p><strong>{confirm.job.title}</strong> ({confirm.job.requirementId}) will be removed for good and its page will stop working. This can't be undone. To keep a record instead, archive it.</p>
          : <p><strong>{confirm.job.title}</strong> will be taken off the jobs board. Its page stays online marked "closed", and you can restore it later.</p>)}
        confirmLabel={confirm?.kind === 'delete' ? 'Delete permanently' : 'Archive'}
        busy={!!busyId}
        onConfirm={doConfirm}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
