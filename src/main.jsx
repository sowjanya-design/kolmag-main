import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './styles/global.css';
import App from './App.jsx';

// Static metadata baked in by scripts/prerender.mjs is replaced by React-managed tags at runtime.
document.head.querySelectorAll('[data-pre]').forEach((el) => el.remove());

// Hash routing only for static previews that can't rewrite URLs (VITE_HASH_ROUTER=1).
const Router = import.meta.env.VITE_HASH_ROUTER ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
);
