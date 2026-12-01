import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero, SectionHead, CheckList, Notice } from '../components/ui.jsx';

export default function Vendors() {
  return (
    <>
      <Seo />
      <PageHero
        crumbs={[{ label: 'Vendor partnership' }]}
        eyebrow="Partner with us"
        title="Recruitment support for vendors"
        lead="Share approved requirements and receive screened, duplicate-checked candidate submissions — with status updates through to joining."
      >
        <div className="btn-row"><a href="#register" className="btn btn-primary">Register as a vendor <Icon name="arrow" /></a></div>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="The partnership" title="What you get" />
          <div className="grid grid-4">
            {[
              { icon: 'layers', t: 'One requirement ID', s: 'Every candidate is checked against the requirement before submission, so you never receive duplicates.' },
              { icon: 'clipboard', t: 'Screened profiles', s: 'HR and technical screening with a scorecard attached.' },
              { icon: 'lock', t: 'Confidentiality', s: 'Client identity and commercial terms stay private. Public postings are published only with your approval.' },
              { icon: 'eye', t: 'Visibility', s: 'Status updates from submission through interview, offer and joining.' },
            ].map((b) => (
              <div className="card reveal" key={b.t}><div className="ic"><Icon name={b.icon} /></div><h3>{b.t}</h3><p>{b.s}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="register">
        <div className="container split">
          <div>
            <SectionHead eyebrow="How onboarding works" title="From registration to first submission" />
            <ol className="process" style={{ gridTemplateColumns: '1fr' }}>
              {[
                ['Register', 'Share business details, hiring scope and expected volume.'],
                ['Agree terms', 'Ownership, guarantee, invoicing, confidentiality and non-circumvention — agreed in a written MoU.'],
                ['Share requirements', 'Send approved JDs. Tell us what may be published publicly.'],
                ['Receive submissions', 'Screened profiles with scorecards, sent only with candidate consent.'],
              ].map(([t, s]) => <li key={t}><strong>{t}</strong><p>{s}</p></li>)}
            </ol>
            <div className="mt-2">
              <Notice info><p>Commercial terms, including any revenue-sharing arrangement, are discussed privately and apply only once signed. Nothing on this page is an offer of terms.</p></Notice>
            </div>
            <div className="card mt-2">
              <h3>Publishing rules we follow</h3>
              <CheckList items={['Only vendor-approved job descriptions are published', 'Confidential client names are never shown', 'We do not present ourselves as the employer', 'We never scrape or repost third-party listings']} />
            </div>
          </div>
          <SmartForm name="vendor" />
        </div>
      </section>
    </>
  );
}
