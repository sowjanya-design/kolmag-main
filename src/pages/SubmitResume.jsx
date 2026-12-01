import Seo from '../components/Seo.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero, CheckList } from '../components/ui.jsx';
import { Link } from 'react-router-dom';
import { site } from '../data/site.js';

export default function SubmitResume() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Submit resume' }]} eyebrow="Talent pool" title="Submit your resume" lead="Join our talent pool for SAP and IT roles. We contact you only when a genuine, approved requirement matches your profile." />
      <section className="section">
        <div className="container split">
          <div>
            <div className="card mb-1">
              <h3>How we use your profile</h3>
              <CheckList items={[
                'A recruiter reviews your resume against open and upcoming requirements.',
                'If there is a match, we call you first to discuss the role.',
                'Your profile is shared with a hiring company only with your explicit permission.',
                'We never ask for identity documents or fees at this stage.',
              ]} />
            </div>
            <div className="card" style={{ background: 'var(--bg-tint)' }}>
              <h3>Your choices</h3>
              <p>You can ask us to update or delete your details at any time. Optional consent to keep your profile for future roles lasts up to 12 months. See the <Link to="/privacy#candidates">candidate privacy notice</Link>.</p>
              <p className="mb-0">Questions about an application? Email <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a>.</p>
            </div>
          </div>
          <SmartForm name="resume" />
        </div>
      </section>
    </>
  );
}
