import { Suspense, useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Icon from './Icon.jsx';
import { primaryNav, site } from '../data/site.js';

const YEAR = new Date().getFullYear();

function Brand({ white = false }) {
  return (
    <Link to="/" className="brand" aria-label="KOLMAG Cyber Technologies — home">
      <img src={`${import.meta.env.BASE_URL}assets/${white ? 'mark-white.png' : 'mark.png'}`} alt="" width="30" height="38" />
      <span className="brand-name">KOLMAG<small>CYBER TECHNOLOGIES</small></span>
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setOpen(false); setExpanded(null); } // close menu on navigation
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (item) => pathname === item.to || (item.children || []).some((c) => pathname.startsWith(c.to)) || (item.to !== '/' && pathname.startsWith(item.to));

  return (
    <header className={`site-header${scrolled || open ? ' scrolled' : ' on-dark'}`}>
      <div className="container header-inner">
        <Brand white={!scrolled && !open} />
        <nav className="nav" aria-label="Primary">
          {primaryNav.map((item) => (
            <div className="nav-item" key={item.label}>
              {item.children ? (
                <>
                  <Link to={item.to} className={`nav-link${isActive(item) ? ' active' : ''}`} aria-haspopup="true">
                    {item.label} <Icon name="down" />
                  </Link>
                  <div className="dropdown" role="menu">
                    {item.children.map((c) => (
                      <NavLink key={c.to} to={c.to} role="menuitem" end>
                        {c.label}{c.note && <small>{c.note}</small>}
                      </NavLink>
                    ))}
                  </div>
                </>
              ) : (
                <NavLink to={item.to} className={({ isActive: a }) => `nav-link${a ? ' active' : ''}`}>{item.label}</NavLink>
              )}
            </div>
          ))}
        </nav>
        <div className="header-cta">
          <Link to="/jobs" className="btn btn-secondary btn-sm">Explore jobs</Link>
          <Link to="/employers" className="btn btn-primary btn-sm">Hire talent</Link>
        </div>
        <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((o) => !o)}>
          <Icon name={open ? 'x' : 'menu'} />
        </button>
      </div>
      <div id="mobile-nav" className={`mobile-panel${open ? ' open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Mobile">
          {primaryNav.map((item) => (
            <div className="m-group" key={item.label}>
              {item.children ? (
                <>
                  <button className={`m-link${isActive(item) ? ' active' : ''}`} aria-expanded={expanded === item.label} onClick={() => setExpanded(expanded === item.label ? null : item.label)}>
                    {item.label} <Icon name="down" />
                  </button>
                  {expanded === item.label && (
                    <div className="m-sub">
                      {item.children.map((c) => <NavLink key={c.to} to={c.to} end>{c.label}</NavLink>)}
                    </div>
                  )}
                </>
              ) : (
                <NavLink to={item.to} className="m-link">{item.label}</NavLink>
              )}
            </div>
          ))}
        </nav>
        <div className="btn-row">
          <Link to="/employers" className="btn btn-primary btn-block">Hire talent</Link>
          <Link to="/jobs" className="btn btn-secondary btn-block">Explore jobs</Link>
          <Link to="/vendors" className="btn btn-secondary btn-block">Partner with us</Link>
        </div>
      </div>
    </header>
  );
}

function Footer() {
  const address = [site.streetAddress, site.city, site.region, site.postalCode, site.country].filter(Boolean).join(', ');
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Brand white />
            <p>{site.tagline} SAP is our flagship recruitment category.</p>
            <ul className="footer-contact">
              <li><Icon name="mail" /><a href={`mailto:${site.email}`}>{site.email}</a></li>
              <li><Icon name="briefcase" /><span>Careers: <a href={`mailto:${site.careersEmail}`}>{site.careersEmail}</a></span></li>
              {site.phone && <li><Icon name="phone" /><a href={`tel:${site.phoneHref}`}>{site.phone}</a></li>}
              <li><Icon name="pin" /><span>{address}</span></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Hire</h2>
            <ul>
              <li><Link to="/employers">Request talent</Link></li>
              <li><Link to="/staffing">Staffing services</Link></li>
              <li><Link to="/vendors">Vendor partnership</Link></li>
              <li><Link to="/expertise/sap">SAP recruitment</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Candidates</h2>
            <ul>
              <li><Link to="/jobs">Explore jobs</Link></li>
              <li><Link to="/submit-resume">Submit resume</Link></li>
              <li><Link to="/training">Training academy</Link></li>
              <li><Link to="/privacy#candidates">Candidate privacy</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Expertise</h2>
            <ul>
              <li><Link to="/expertise/sap/fico">SAP FICO</Link></li>
              <li><Link to="/expertise/sap/btp">SAP BTP & CAP</Link></li>
              <li><Link to="/expertise/software-engineering">Software engineering</Link></li>
              <li><Link to="/expertise/cloud-devops">Cloud & DevOps</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="foot-h">Company</h2>
            <ul>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/services">Technology services</Link></li>
              <li><Link to="/insights">Insights</Link></li>
              <li><Link to="/careers">Careers</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              {site.social.linkedin && <li><a href={site.social.linkedin} rel="noopener" target="_blank">LinkedIn</a></li>}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {YEAR} {site.legalName}. All rights reserved.</span>
          <nav aria-label="Legal">
            <Link to="/privacy">Privacy notice</Link>
            <Link to="/terms">Terms of use</Link>
            <a href="/sitemap.xml">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}

function useScrollAndReveal() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach((e) => e.classList.add('in'));
      return;
    }
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    const scan = () => document.querySelectorAll('.reveal:not(.in):not([data-io])').forEach((e) => { e.dataset.io = '1'; io.observe(e); });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('main'), { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
}

function useSpotlight() {
  useEffect(() => {
    const onMove = (e) => {
      const card = e.target.closest?.('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);
}

function ScrollHelpers() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement.scrollHeight - innerHeight;
        setP(h > 0 ? Math.min(1, scrollY / h) : 0);
      });
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return (
    <>
      <div className="scroll-progress" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />
      <button className={`to-top${p > 0.15 ? ' show' : ''}`} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top" tabIndex={p > 0.15 ? 0 : -1}>
        <Icon name="arrow" style={{ transform: 'rotate(-90deg)' }} />
      </button>
    </>
  );
}

export default function Layout() {
  useScrollAndReveal();
  useSpotlight();
  return (
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <Header />
      <main id="main"><Suspense fallback={<div className="route-loading" role="status"><span className="sr-only">Loading…</span></div>}><Outlet /></Suspense></main>
      <ScrollHelpers />
      <Footer />
    </>
  );
}
