import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero, Chips, Notice } from '../components/ui.jsx';
import { expLabel } from '../lib/format.js';
import { findJob, isOpen } from '../data/jobs.js';
import { site } from '../data/site.js';
import { jobPostingLd } from '../lib/jobLd.js';
import NotFound from './NotFound.jsx';

export default function JobDetail() {
  const { slug } = useParams();
  const j = findJob(slug);
  const [copied, setCopied] = useState(false);
  if (!j) return <NotFound />;
  const closed = !isOpen(j);

  return (
    <>
      <Seo jsonLd={closed ? null : jobPostingLd(j)} noindex={closed} />
      <PageHero crumbs={[{ label: 'Jobs', to: '/jobs' }, { label: j.title }]} eyebrow={`${j.requirementId} · ${j.hiringOrganization || 'Confidential client'}`} title={j.title}>
        <div className="meta-line">
          <span><Icon name="pin" />{j.location} · {j.workMode}</span>
          <span><Icon name="briefcase" />{expLabel(j)}</span>
          <span><Icon name="file" />{j.employmentType}</span>
          <span><Icon name="calendar" />Posted {new Date(j.datePosted).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          {j.validThrough && <span><Icon name="clock" />Apply by {new Date(j.validThrough).toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}</span>}
        </div>
        <div className="btn-row">
          {!closed && <a href="#apply" className="btn btn-primary">Apply now <Icon name="arrow" /></a>}
          <button type="button" className="btn btn-ghost-light" onClick={async () => {
            try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* clipboard blocked */ }
          }}>{copied ? 'Link copied' : 'Copy job link'}</button>
        </div>
      </PageHero>

      <section className="section">
        <div className="container job-detail">
          <article className="prose">
            <p className="lead">{j.summary}</p>
            <Chips items={j.skills} />
            <h2>Responsibilities</h2>
            <ul>{j.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
            <h2>Qualifications</h2>
            <ul>{j.qualifications.map((r) => <li key={r}>{r}</li>)}</ul>
            {j.eligibility?.length > 0 && (<><h2>Eligibility questions</h2><p>Please answer these in your application:</p><ol>{j.eligibility.map((r) => <li key={r}>{r}</li>)}</ol></>)}
            <div className="mt-2">
              <Notice info><p>Kolmag is the recruiter for this role, not the employer. We screen applications and submit profiles to the hiring company only with your permission. Questions: <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a>.</p></Notice>
            </div>
          </article>
          <div className="sticky-card" id="apply">
            {closed ? (
              <div className="form-card">
                <h3>This role is closed</h3>
                <p className="muted">Applications are no longer being accepted.</p>
                <div className="btn-row"><Link to="/jobs" className="btn btn-primary">See open roles</Link><Link to="/submit-resume" className="btn btn-secondary">Join talent pool</Link></div>
              </div>
            ) : (
              <SmartForm name="application" hidden={{ jobTitle: j.title, requirementId: j.requirementId }} />
            )}
          </div>
        </div>
      </section>
      {!closed && (
        <div className="apply-bar">
          <div><strong>{j.title}</strong><span>{j.location} · {expLabel(j)}</span></div>
          <a href="#apply" className="btn btn-primary btn-sm">Apply</a>
        </div>
      )}
    </>
  );
}
