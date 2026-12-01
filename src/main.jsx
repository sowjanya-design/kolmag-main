import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/inter';
import './styles/global.css';
import App from './App.jsx';

// Static metadata baked in by scripts/prerender.mjs is replaced by React-managed tags at runtime.
document.head.querySelectorAll('[data-pre]').forEach((el) => el.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
