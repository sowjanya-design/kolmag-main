import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import SmartForm from '../components/SmartForm.jsx';
import JobCard, { SaveButton, LoadError } from '../components/JobCard.jsx';
import { Crumbs, Notice } from '../components/ui.jsx';
import { jobPostingLd } from '../lib/jobLd.js';
import { useJob, useOpenJobs, postedAgo, expLabel, salaryLabel, initials } from '../lib/jobsApi.js';
import { categoryLabel } from '../lib/jobSchema.js';
import { site } from '../data/site.js';
import NotFound from './NotFound.jsx';

const fmtDate = (d) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export default function JobDetail() {
  const { slug } = useParams();
  const { job: j, loading, error } = useJob(slug);
  const { jobs: all } = useOpenJobs();
  const [copied, setCopied] = useState(false);

  if (loading) return <DetailSkeleton />;
  if (error) return <section className="section"><div className="container"><LoadError onRetry={() => window.location.reload()} /></div></section>;
  if (!j) return <NotFound />;

  const closed = j.status !== 'open';
  const salary = salaryLabel(j);
  const similar = all.filter((x) => x.slug !== j.slug && (x.category === j.category || x.skills.some((s) => j.skills.includes(s)))).slice(0, 3);
  const share = async () => {
    const url = `${window.location.origin}/jobs/${j.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: j.title, text: `${j.title} — ${j.location}`, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch { /* cancelled or blocked */ }
  };
  const facts = [
    { icon: 'briefcase', k: 'Experience', v: expLabel(j) },
    { icon: 'pin', k: 'Location', v: j.location },
    { icon: 'office', k: 'Work mode', v: j.workMode },
    { icon: 'file', k: 'Job type', v: j.employmentType },
    salary && { icon: 'award', k: 'Salary', v: salary },
    j.openings > 1 && { icon: 'users', k: 'Openings', v: j.openings },
    { icon: 'calendar', k: 'Posted', v: j.datePosted ? `${fmtDate(j.datePosted)} · ${postedAgo(j.datePosted)}` : '—' },
    j.validThrough && { icon: 'clock', k: 'Apply by', v: fmtDate(j.validThrough) },
  ].filter(Boolean);

  return (
    <>
      <Seo title={`${j.title} — ${j.location} | Kolmag`} description={j.summary.slice(0, 155)} jsonLd={closed ? null : jobPostingLd(j)} noindex={closed} />
      <section className="page-hero jd-hero">
        <div className="container">
          <Crumbs items={[{ label: 'Jobs', to: '/jobs' }, { label: j.title }]} />
          <div className="jd-card">
            <span className="jc-logo lg" aria-hidden="true">{initials(j.hiringOrganization === 'Confidential client' ? categoryLabel(j.category) : j.hiringOrganization)}</span>
            <div className="jd-main">
              <div className="chips mb-1">
                <span className="badge badge-cyan">{categoryLabel(j.category)}</span>
                <span className="badge">{j.requirementId}</span>
                {closed && <span className="badge badge-warn">Closed</span>}
              </div>
              <h1>{j.title}</h1>
              <p className="jd-org">{j.hiringOrganization} · Recruiting through Kolmag</p>
              <div className="jd-chips">
                <span><Icon name="briefcase" />{expLabel(j)}</span>
                <span><Icon name="pin" />{j.location} · {j.workMode}</span>
                {salary && <span>{salary}</span>}
                <span><Icon name="calendar" />{postedAgo(j.datePosted)}</span>
              </div>
            </div>
            <div className="jd-actions">
              {!closed && <a href="#apply" className="btn btn-cyan btn-lg">Apply now <Icon name="arrow" /></a>}
              <div className="btn-row">
                <SaveButton slug={j.slug} title={j.title} onDark />
                <button type="button" className="save-btn on-dark" onClick={share}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13" /></svg>
                  <span>{copied ? 'Link copied' : 'Share'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-sm">
        <div className="container job-detail">
          <div>
            {closed && (
              <div className="mb-2"><Notice><p><strong>This opening is closed</strong> and no longer accepting applications. <Link to="/jobs">See current openings</Link> or <Link to="/submit-resume">join the talent pool</Link>.</p></Notice></div>
            )}
            <div className="facts">
              {facts.map((f) => (
                <div key={f.k}><Icon name={f.icon} /><span>{f.k}</span><strong>{f.v}</strong></div>
              ))}
            </div>
            <article className="prose jd-body">
              <h2>About the role</h2>
              <p>{j.summary}</p>
              <h2>Key skills</h2>
              <div className="jc-skills lg">{j.skills.map((s) => <span key={s}>{s}</span>)}</div>
              <h2>Responsibilities</h2>
              <ul>{j.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
              <h2>Qualifications</h2>
              <ul>{j.qualifications.map((r) => <li key={r}>{r}</li>)}</ul>
              {j.eligibility?.length > 0 && (<><h2>Eligibility questions</h2><p>Please answer these in your application:</p><ol>{j.eligibility.map((r) => <li key={r}>{r}</li>)}</ol></>)}
            </article>
            <div className="card how-card">
              <h3>How hiring works for this role</h3>
              <ol className="process" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))' }}>
                {[['Apply', 'Send your profile here.'], ['HR screen', 'A recruiter calls you.'], ['Technical screen', 'Role-specific questions.'], ['Submission', 'Only with your consent.'], ['Interviews', 'With the hiring company.']].map(([t, s]) => <li key={t}><strong>{t}</strong><p>{s}</p></li>)}
              </ol>
              <p className="small muted mb-0">Kolmag is the recruiter for this role, not the employer, and never charges candidates. Questions: <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a>.</p>
            </div>
          </div>
          <div className="sticky-card" id="apply">
            {closed ? (
              <div className="form-card">
                <h2 className="form-title">This role is closed</h2>
                <p className="muted">Applications are no longer being accepted.</p>
                <div className="btn-row"><Link to="/jobs" className="btn btn-primary">See open roles</Link><Link to="/submit-resume" className="btn btn-secondary">Join talent pool</Link></div>
              </div>
            ) : (
              <SmartForm name="application" hidden={{ jobTitle: j.title, requirementId: j.requirementId }} />
            )}
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section-sm section-soft">
          <div className="container">
            <h2 className="mb-2">Similar jobs</h2>
            <div className="grid grid-3">{similar.map((s) => <JobCard key={s.slug} job={s} />)}</div>
          </div>
        </section>
      )}

      {!closed && (
        <div className="apply-bar">
          <div><strong>{j.title}</strong><span>{j.location} · {expLabel(j)}</span></div>
          <a href="#apply" className="btn btn-primary btn-sm">Apply</a>
        </div>
      )}
    </>
  );
}

function DetailSkeleton() {
  return (
    <>
      <section className="page-hero jd-hero" aria-busy="true"><div className="container"><div className="jd-card"><span className="jc-logo lg sk" /><div className="jd-main"><span className="sk sk-line w30 dark" /><span className="sk sk-line w60 dark tall" /><span className="sk sk-line w50 dark" /></div></div><h1 className="sr-only">Loading job…</h1></div></section>
      <section className="section-sm"><div className="container"><span className="sk sk-line w100" /><span className="sk sk-line w80" /><span className="sk sk-line w60" /></div></section>
    </>
  );
}
