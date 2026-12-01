import { useState } from 'react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero } from '../components/ui.jsx';
import { site } from '../data/site.js';

const routes = [
  { id: 'employer', label: 'I want to hire', icon: 'briefcase' },
  { id: 'vendor', label: 'I am a vendor', icon: 'handshake' },
  { id: 'resume', label: 'I am a candidate', icon: 'usercheck' },
  { id: 'training', label: 'Training', icon: 'grad' },
  { id: 'contact', label: 'Something else', icon: 'mail' },
];

export default function Contact() {
  const [tab, setTab] = useState('employer');
  const address = [site.streetAddress, site.city, site.region, site.postalCode, site.country].filter(Boolean).join(', ');
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Contact' }]} eyebrow="Contact" title="Talk to the right team" lead="Choose who you are so your message reaches the right person first time." />
      <section className="section">
        <div className="container split">
          <div>
            <div className="tabs" role="tablist" aria-label="Enquiry type">
              {routes.map((r) => (
                <button key={r.id} role="tab" id={`tab-${r.id}`} aria-selected={tab === r.id} aria-controls="contact-panel" onClick={() => setTab(r.id)}>{r.label}</button>
              ))}
            </div>
            <div id="contact-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-2">
              <SmartForm key={tab} name={tab} />
            </div>
          </div>
          <aside className="stack">
            <div className="card">
              <h3>Contact details</h3>
              <ul className="check-list" style={{ listStyle: 'none' }}>
                <li>General: <a href={`mailto:${site.email}`}>{site.email}</a></li>
                <li>Jobs & resumes: <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a></li>
                {site.phone && <li><a href={`tel:${site.phoneHref}`}>{site.phone}</a></li>}
                <li>{address}</li>
              </ul>
            </div>
            <div className="card" style={{ background: 'var(--bg-tint)' }}>
              <h3>Looking for a job?</h3>
              <p>Browse approved openings and apply directly to the role.</p>
              <Link to="/jobs" className="text-link">Explore jobs <Icon name="arrow" /></Link>
            </div>
            <div className="card">
              <h3>Response times</h3>
              <p className="mb-0">We aim to reply to employer and vendor enquiries within one business day. Candidate profiles are reviewed against open requirements.</p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
