import { Link } from 'react-router-dom';
import Seo from '../components/Seo.jsx';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found | Kolmag" description="The page you are looking for does not exist." noindex />
      <section className="section">
        <div className="container container-narrow center">
          <div className="eyebrow">404</div>
          <h1 style={{ fontSize: 'clamp(2rem,4vw,3rem)' }}>We could not find that page</h1>
          <p className="lead">It may have moved during our site update. These links might help:</p>
          <div className="btn-row mt-2" style={{ justifyContent: 'center' }}>
            <Link to="/" className="btn btn-primary">Home <Icon name="arrow" /></Link>
            <Link to="/jobs" className="btn btn-secondary">Jobs</Link>
            <Link to="/staffing" className="btn btn-secondary">Staffing</Link>
            <Link to="/contact" className="btn btn-secondary">Contact</Link>
          </div>
        </div>
      </section>
    </>
  );
}
