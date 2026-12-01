import Seo from '../components/Seo.jsx';
import SmartForm from '../components/SmartForm.jsx';
import { PageHero, SectionHead, Chips, Notice } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';
import { trainingTracks, trainingFormat } from '../data/training.js';
import { site } from '../data/site.js';

export default function Training() {
  return (
    <>
      <Seo />
      <PageHero crumbs={[{ label: 'Training academy' }]} eyebrow="Kolmag academy" title="Training that builds real, demonstrable skills" lead="Project-based tracks for students, graduates and career switchers. Training is run separately from our recruitment services.">
        <div className="btn-row"><a href="#enquire" className="btn btn-primary">Enquire about a batch <Icon name="arrow" /></a></div>
      </PageHero>

      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Tracks" title="Choose a track" />
          <div className="grid grid-3">
            {trainingTracks.map((t) => (
              <div className="card hover reveal" key={t.id}>
                <h3>{t.title}</h3>
                <p className="mb-1">{t.text}</p>
                <Chips items={t.topics} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container">
          <SectionHead eyebrow="Format" title="How the academy works" />
          <div className="grid grid-4">
            {trainingFormat.map((f) => <div className="card reveal" key={f.title}><h3>{f.title}</h3><p>{f.text}</p></div>)}
          </div>
          <div className="mt-2">
            <Notice><p><strong>No placement guarantee.</strong> Training and internships are educational. They do not guarantee employment, placement or stipends, and enrolling does not count as a job application. Job applications are made separately through our <a href="/jobs">jobs board</a> or by email to <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a>.</p></Notice>
          </div>
        </div>
      </section>

      <section className="section" id="enquire">
        <div className="container container-narrow">
          <SmartForm name="training" />
        </div>
      </section>
    </>
  );
}
