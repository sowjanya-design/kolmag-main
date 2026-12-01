import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { expLabel } from '../lib/format.js';


export default function JobCard({ job }) {
  return (
    <article className="card hover job-card">
      <div>
        <div className="chips mb-1">
          <span className="badge badge-cobalt">{job.category === 'sap' ? 'SAP' : job.category}</span>
          <span className="badge">{job.employmentType}</span>
        </div>
        <h3><Link to={`/jobs/${job.slug}`}>{job.title}</Link></h3>
        <div className="job-meta mt-1">
          <span><Icon name="pin" />{job.location} · {job.workMode}</span>
          <span><Icon name="briefcase" />{expLabel(job)}</span>
          <span><Icon name="calendar" />Posted {new Date(job.datePosted).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
        </div>
      </div>
      <span className="text-link">View <Icon name="arrow" /></span>
    </article>
  );
}

export function NoJobs({ filtered = false, onReset }) {
  return (
    <div className="empty">
      <div className="ic"><Icon name="search" /></div>
      <h3>{filtered ? 'No roles match these filters' : 'No open roles are published right now'}</h3>
      <p>
        {filtered
          ? 'Try removing a filter, or join the talent pool and we will contact you when a matching role opens.'
          : 'We publish only genuine, vendor-approved requirements. Join the talent pool and a recruiter will contact you when a role matches your profile.'}
      </p>
      <div className="btn-row">
        {filtered && <button className="btn btn-secondary" onClick={onReset}>Clear filters</button>}
        <Link to="/submit-resume" className="btn btn-primary">Submit your resume <Icon name="arrow" /></Link>
      </div>
    </div>
  );
}
