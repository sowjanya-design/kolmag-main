import Seo from '../components/Seo.jsx';
import { PageHero } from '../components/ui.jsx';
import { site } from '../data/site.js';

// Draft text — have it reviewed by counsel (incl. India's DPDP Act 2023) before launch.
const UPDATED = '1 December 2026';

export function Privacy() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Privacy notice' }]} title="Privacy notice" lead={`Last updated ${UPDATED}. How ${site.legalName} collects, uses and protects personal data.`} />
      <section className="section">
        <div className="container container-narrow prose">
          <h2>Who we are</h2>
          <p>{site.legalName} ("Kolmag", "we") is based in {site.city}, {site.country}. Contact us about privacy at <a href={`mailto:${site.email}`}>{site.email}</a>.</p>

          <h2>What we collect</h2>
          <ul>
            <li><strong>Employers and vendors:</strong> business contact details and the hiring requirements you share.</li>
            <li><strong>Candidates:</strong> name, contact details, resume, experience, skills, location, notice period and answers to role-specific questions.</li>
            <li><strong>Training enquiries:</strong> contact details and the track you are interested in.</li>
            <li><strong>Website usage:</strong> aggregated analytics. We do not send form contents or personal data to analytics tools.</li>
          </ul>
          <p>We do not ask for identity documents, bank details or fees when you apply or submit a resume.</p>

          <h2 id="candidates">Candidate data</h2>
          <ul>
            <li>We use your details to assess your fit for approved requirements and to contact you about them.</li>
            <li>We share your profile with a hiring company or vendor <strong>only with your permission</strong>, and we record who received it.</li>
            <li>If you give optional consent, we keep your profile for future opportunities for up to 12 months. Otherwise we keep it only as long as needed for the role you applied to.</li>
            <li>You can ask us to access, correct or delete your candidate data at any time by emailing <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a>.</li>
          </ul>

          <h2>How we protect data</h2>
          <p>Resumes and form submissions are stored with access restricted to authorised staff. We apply least-privilege access, and review our security controls regularly.</p>

          <h2>Sharing</h2>
          <p>We share data only with the recipients described above and with service providers who host our website and forms on our behalf. We do not sell personal data.</p>

          <h2>Your rights</h2>
          <p>You may request access, correction, deletion, or withdrawal of consent by writing to <a href={`mailto:${site.email}`}>{site.email}</a>. We will respond within a reasonable time.</p>

          <h2>Changes</h2>
          <p>We will update this notice when our practices change and show the date of the latest revision above.</p>
        </div>
      </section>
    </>
  );
}

export function Terms() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Terms of use' }]} title="Terms of use" lead={`Last updated ${UPDATED}.`} />
      <section className="section">
        <div className="container container-narrow prose">
          <h2>Use of this website</h2>
          <p>This website provides information about {site.legalName}'s recruitment, technology and training services. By using it you agree to these terms.</p>
          <h2>Job listings</h2>
          <p>Vacancies are published on behalf of vendors and employers with their approval. Kolmag acts as a recruiter and is not the employer unless a listing states otherwise. Listings may close or change without notice.</p>
          <h2>No guarantees</h2>
          <p>Submitting an application or resume does not guarantee an interview or employment. Training programmes do not guarantee placement, employment or stipends.</p>
          <h2>Accuracy</h2>
          <p>We aim to keep content accurate but it is provided for general information. Commercial terms for vendors and employers apply only when agreed in writing.</p>
          <h2>Intellectual property</h2>
          <p>Content on this site belongs to {site.legalName} unless otherwise stated and may not be reproduced without permission.</p>
          <h2>Contact</h2>
          <p>Questions about these terms: <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
        </div>
      </section>
    </>
  );
}
