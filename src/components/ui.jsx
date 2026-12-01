import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

export function Crumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="crumbs">
        <li><Link to="/">Home</Link></li>
        {items.map((it, i) => (
          <li key={i}>{it.to && i < items.length - 1 ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ eyebrow, title, lead, crumbs, children }) {
  return (
    <section className="page-hero">
      <div className="container">
        {crumbs && <Crumbs items={crumbs} />}
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </div>
    </section>
  );
}

export function SectionHead({ eyebrow, title, children, center }) {
  return (
    <div className={`section-head${center ? ' center' : ''}`}>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h2>{title}</h2>
      {children && <p>{children}</p>}
    </div>
  );
}

export function CtaBand({ title = 'Have a requirement to fill?', text = 'Share the role and we will come back with a screening plan and realistic timelines.', primary = { to: '/employers', label: 'Hire talent' }, secondary = { to: '/vendors', label: 'Partner with us' } }) {
  return (
    <section className="section-sm">
      <div className="container">
        <div className="cta-band">
          <div>
            <h2>{title}</h2>
            <p>{text}</p>
          </div>
          <div className="btn-row">
            <Link className="btn btn-cyan" to={primary.to}>{primary.label} <Icon name="arrow" /></Link>
            {secondary && <Link className="btn btn-ghost-light" to={secondary.to}>{secondary.label}</Link>}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CheckList({ items }) {
  return <ul className="check-list">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

export function Notice({ children, info }) {
  return (
    <div className={`notice${info ? ' notice-info' : ''}`} role="note">
      <Icon name={info ? 'info' : 'warn'} />
      <div>{children}</div>
    </div>
  );
}

export function Chips({ items }) {
  return <div className="chips">{items.map((s) => <span className="chip" key={s}>{s}</span>)}</div>;
}
