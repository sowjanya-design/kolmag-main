import { useCallback, useEffect, useRef, useState } from 'react';
import { ToastCtx, STATUS_META } from './util.js';
import Icon from '../components/Icon.jsx';

// ---------- Toasts ----------

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((message, tone = 'ok') => {
    const id = Math.random().toString(36).slice(2);
    setItems((s) => [...s, { id, message, tone }]);
    setTimeout(() => setItems((s) => s.filter((t) => t.id !== id)), 4200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast ${t.tone}`}><Icon name={t.tone === 'error' ? 'warn' : 'check'} />{t.message}</div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// ---------- Confirm dialog (native <dialog>: focus trap + Esc for free) ----------
export function ConfirmDialog({ open, title, body, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel, busy = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className="adm-dialog" onCancel={(e) => { e.preventDefault(); onCancel(); }} aria-labelledby="dlg-title">
      <div className={`adm-dialog-ic${danger ? ' danger' : ''}`}><Icon name={danger ? 'warn' : 'info'} /></div>
      <h2 id="dlg-title">{title}</h2>
      <div className="adm-dialog-body">{body}</div>
      <div className="adm-dialog-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm} disabled={busy} autoFocus>
          {busy ? 'Working…' : confirmLabel}
        </button>
      </div>
    </dialog>
  );
}

export function StatusPill({ status }) {
  const m = STATUS_META[status] || STATUS_META.draft;
  return <span className={`pill pill-${m.tone}`}><i aria-hidden="true" />{m.label}</span>;
}
