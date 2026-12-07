import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { useSavedJobs, postedAgo, isNew, expLabel, salaryLabel, initials } from '../lib/jobsApi.js';
import { categoryLabel } from '../lib/jobSchema.js';

export function SaveButton({ slug, title, compact = false, onDark = false }) {
  const { isSaved, toggle } = useSavedJobs();
  const saved = isSaved(slug);
  return (
    <button type="button" className={`save-btn${saved ? ' on' : ''}${compact ? ' compact' : ''}${onDark ? ' on-dark' : ''}`}
      aria-pressed={saved} aria-label={saved ? `Remove ${title} from saved jobs` : `Save ${title}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(slug); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /></svg>
      {!compact && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}

export default function JobCard({ job }) {
  const salary = salaryLabel(job);
  return (
    <article className="jc">
      <div className="jc-top">
        <span className="jc-logo" aria-hidden="true">{initials(job.hiringOrganization === 'Confidential client' ? categoryLabel(job.category) : job.hiringOrganization)}</span>
        <div className="jc-head">
          <h3><Link to={`/jobs/${job.slug}`}>{job.title}</Link></h3>
          <p className="jc-org">{job.hiringOrganization}<span aria-hidden="true"> · </span><span className="jc-req">{job.requirementId}</span></p>
        </div>
        <SaveButton slug={job.slug} title={job.title} compact />
      </div>
      <ul className="jc-facts">
        <li><Icon name="briefcase" />{expLabel(job)}</li>
        <li><Icon name="pin" />{job.location}{job.workMode && job.workMode !== 'On-site' ? ` · ${job.workMode}` : ''}</li>
        {salary && <li className="jc-salary">{salary}</li>}
        <li><Icon name="file" />{job.employmentType}</li>
      </ul>
      {job.summary && <p className="jc-summary">{job.summary}</p>}
      <div className="jc-foot">
        <div className="jc-skills">
          {job.skills.slice(0, 4).map((s) => <span key={s}>{s}</span>)}
          {job.skills.length > 4 && <span className="more">+{job.skills.length - 4}</span>}
        </div>
        <div className="jc-meta">
          {isNew(job.datePosted) && <span className="badge badge-cyan">New</span>}
          {job.openings > 1 && <span className="jc-openings">{job.openings} openings</span>}
          <time dateTime={job.datePosted}>{postedAgo(job.datePosted)}</time>
        </div>
      </div>
    </article>
  );
}

export function JobCardSkeleton() {
  return (
    <div className="jc jc-skel" aria-hidden="true">
      <div className="jc-top"><span className="jc-logo sk" /><div className="jc-head"><span className="sk sk-line w60" /><span className="sk sk-line w30" /></div></div>
      <span className="sk sk-line w80" /><span className="sk sk-line w100" /><span className="sk sk-line w50" />
    </div>
  );
}

export function NoJobs({ filtered = false, onReset, saved = false }) {
  return (
    <div className="empty">
      <div className="ic"><Icon name={saved ? 'book' : 'search'} /></div>
      <h3>{saved ? 'No saved jobs yet' : filtered ? 'No roles match these filters' : 'No open roles are published right now'}</h3>
      <p>
        {saved
          ? 'Tap the bookmark on any job to keep it here. Saved jobs stay in this browser.'
          : filtered
            ? 'Try removing a filter, or join the talent pool and we will contact you when a matching role opens.'
            : 'We publish only genuine, vendor-approved requirements. Join the talent pool and a recruiter will contact you when a role matches your profile.'}
      </p>
      <div className="btn-row">
        {(filtered || saved) && <button className="btn btn-secondary" onClick={onReset}>{saved ? 'Show all jobs' : 'Clear filters'}</button>}
        <Link to="/submit-resume" className="btn btn-primary">Submit your resume <Icon name="arrow" /></Link>
      </div>
    </div>
  );
}

export function LoadError({ onRetry }) {
  return (
    <div className="empty" role="alert">
      <div className="ic"><Icon name="warn" /></div>
      <h3>We couldn't load jobs right now</h3>
      <p>Please check your connection and try again.</p>
      <div className="btn-row"><button className="btn btn-primary" onClick={onRetry}>Try again</button></div>
    </div>
  );
}

// Shown on expertise pages when no role in that area is published.
export function OpenRolesPanel({ label }) {
  return (
    <div className="orp">
      <div className="orp-side">
        <span className="ic"><Icon name="usercheck" /></span>
        <div>
          <h3>{label} professional?</h3>
          <p>No {label} role is published right now. Join the talent pool and a recruiter will call you when an approved requirement matches.</p>
          <Link to="/submit-resume" className="btn btn-primary btn-sm">Submit your resume <Icon name="arrow" /></Link>
        </div>
      </div>
      <div className="orp-side">
        <span className="ic"><Icon name="briefcase" /></span>
        <div>
          <h3>Hiring {label} talent?</h3>
          <p>Share the requirement and we will propose a screening plan with realistic timelines for your role.</p>
          <Link to="/employers" className="btn btn-secondary btn-sm">Share a requirement <Icon name="arrow" /></Link>
        </div>
      </div>
    </div>
  );
}

/** Live openings for an expertise area, or the panel when there are none. */
export function AreaJobs({ jobs, loading, label }) {
  if (loading) return <div className="grid grid-2"><JobCardSkeleton /><JobCardSkeleton /></div>;
  if (!jobs.length) return <OpenRolesPanel label={label} />;
  return <div className="grid grid-2">{jobs.slice(0, 6).map((j) => <JobCard key={j.slug} job={j} />)}</div>;
}
