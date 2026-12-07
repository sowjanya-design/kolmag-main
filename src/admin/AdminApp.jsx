import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import Icon from '../components/Icon.jsx';
import { api } from './adminApi.js';
import { ToastProvider } from './ui.jsx';
import { useToast } from './util.js';
import Dashboard from './Dashboard.jsx';
import JobEditor from './JobEditor.jsx';
import './admin.css';

export default function AdminApp() {
  const [state, setState] = useState({ status: 'checking', user: null, error: null });
  useEffect(() => {
    let live = true;
    if (import.meta.env.VITE_PREVIEW_DEMO === '1') {
      Promise.resolve().then(() => live && setState({ status: 'out', user: null, error: 'This is a static design preview with no server, so the admin panel can\'t sign in here. It works on the deployed site and with npm run dev.' }));
      return () => { live = false; };
    }
    api.me().then(
      (d) => live && setState({ status: 'in', user: d.user, error: null }),
      (e) => live && setState({ status: 'out', user: null, error: e.status === 503 ? e.message : null }),
    );
    return () => { live = false; };
  }, []);

  return (
    <ToastProvider>
      <title>Kolmag Admin</title>
      <meta name="robots" content="noindex, nofollow" />
      {state.status === 'checking' && <div className="adm-splash" role="status"><span className="adm-spinner" /> <span className="sr-only">Checking session…</span></div>}
      {state.status === 'out' && <Login configError={state.error} onIn={(user) => setState({ status: 'in', user, error: null })} />}
      {state.status === 'in' && <Shell user={state.user} onOut={() => setState({ status: 'out', user: null, error: null })} />}
    </ToastProvider>
  );
}

function Login({ onIn, configError }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true); setError('');
    try {
      await api.login(fd.get('username'), fd.get('password'));
      const me = await api.me();
      onIn(me.user);
    } catch (err) {
      setError(err.message);
    } finally { setBusy(false); }
  };
  return (
    <main className="adm-login">
      <div className="adm-login-art" aria-hidden="true">
        <div className="adm-login-copy">
          <img src={`${import.meta.env.BASE_URL}assets/mark-white.png`} alt="" width="44" height="56" />
          <h2>Kolmag Admin</h2>
          <p>Publish genuine, approved openings. Archive them when they close. Everything you publish appears on the public jobs board instantly.</p>
          <ul>
            <li><Icon name="check" /> Create and edit openings</li>
            <li><Icon name="check" /> Archive or delete past roles</li>
            <li><Icon name="check" /> Google-ready job pages</li>
          </ul>
        </div>
      </div>
      <div className="adm-login-panel">
        <form className="adm-login-form" onSubmit={submit} noValidate>
          <h1>Sign in</h1>
          <p className="muted">Admin access for Kolmag staff only.</p>
          {configError && <div className="form-alert" role="alert">{configError}</div>}
          <div className="field">
            <label htmlFor="adm-user">Username</label>
            <input id="adm-user" name="username" className="input" autoComplete="username" defaultValue="admin" required />
          </div>
          <div className="field">
            <label htmlFor="adm-pass">Password</label>
            <div className="adm-pass">
              <input id="adm-pass" name="password" className="input" type={show ? 'text' : 'password'} autoComplete="current-password" required autoFocus />
              <button type="button" className="link-btn" onClick={() => setShow((s) => !s)} aria-pressed={show}>{show ? 'Hide' : 'Show'}</button>
            </div>
          </div>
          {error && <div className="form-alert" role="alert">{error}</div>}
          <button className="btn btn-primary btn-block btn-lg" disabled={busy || !!configError}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <Link to="/" className="text-link adm-back">← Back to website</Link>
        </form>
      </div>
    </main>
  );
}

function Shell({ user, onOut }) {
  const toast = useToast();
  const navigate = useNavigate();
  const signOut = async () => {
    try { await api.logout(); } catch { /* cookie may already be gone */ }
    toast('Signed out');
    onOut();
    navigate('/admin');
  };
  return (
    <div className="adm">
      <header className="adm-top">
        <Link to="/admin" className="adm-brand"><img src={`${import.meta.env.BASE_URL}assets/mark-white.png`} alt="" width="26" height="33" /><span>KOLMAG <em>Admin</em></span></Link>
        <nav className="adm-nav" aria-label="Admin">
          <NavLink to="/admin" end>Openings</NavLink>
          <NavLink to="/admin/jobs/new">New opening</NavLink>
          <a href="/jobs" target="_blank" rel="noopener">View jobs board ↗</a>
        </nav>
        <div className="adm-user">
          <span className="adm-avatar" aria-hidden="true">{(user || 'A')[0].toUpperCase()}</span>
          <span className="adm-user-name">{user}</span>
          <button className="btn btn-sm btn-ghost-light" onClick={signOut}>Sign out</button>
        </div>
      </header>
      <main className="adm-main" id="main">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="jobs/new" element={<JobEditor key="new" onAuthLost={onOut} />} />
          <Route path="jobs/:id" element={<JobEditor onAuthLost={onOut} />} />
          <Route path="*" element={<Dashboard />} />
        </Routes>
      </main>
    </div>
  );
}
