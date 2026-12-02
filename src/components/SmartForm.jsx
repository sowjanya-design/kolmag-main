import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';
import { forms } from '../data/forms.js';
import { submitForm, recipientFor } from '../lib/submit.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\-\s\d]{8,20}$/;

function validate(field, value, file) {
  if (field.type === 'consent') return field.required && !value ? 'Please confirm to continue.' : '';
  if (field.type === 'file') {
    if (!file) return field.required ? 'Please attach a file.' : '';
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    if (field.accept && !field.accept.split(',').includes(ext)) return `Allowed types: ${field.accept.replaceAll(',', ', ')}`;
    if (field.maxMB && file.size > field.maxMB * 1024 * 1024) return `File must be under ${field.maxMB} MB.`;
    return '';
  }
  const v = (value || '').trim();
  if (!v) return field.required ? 'This field is required.' : '';
  if (field.type === 'email' && !EMAIL.test(v)) return 'Enter a valid email address.';
  if (field.type === 'tel' && !PHONE.test(v)) return 'Enter a valid phone number.';
  if (field.type === 'url' && !/^https?:\/\/\S+\.\S+/.test(v) && !/^\S+\.\S+$/.test(v)) return 'Enter a valid website.';
  if (v.length > 4000) return 'Please shorten this text.';
  return '';
}

export default function SmartForm({ name, hidden = {}, title, intro, compact = false }) {
  const def = forms[name];
  const formRef = useRef(null);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | done | error
  const id = (f) => `${name}-${f}`;

  const onSubmit = async (e) => {
    e.preventDefault();
    const fd = new FormData(formRef.current);
    if (fd.get('_honey')) return; // honeypot (bots fill hidden fields)
    const errs = {};
    for (const f of def.fields) {
      const msg = validate(f, f.type === 'consent' ? fd.get(f.name) : fd.get(f.name), f.type === 'file' ? files[f.name] : null);
      if (msg) errs[f.name] = msg;
    }
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = def.fields.find((f) => errs[f.name]);
      document.getElementById(id(first.name))?.focus();
      return;
    }
    for (const f of def.fields) if (f.type === 'file' && !files[f.name]) fd.delete(f.name);
    setState('sending');
    try {
      await submitForm(name, fd);
      setState('done');
      window.dataLayer?.push({ event: 'form_submit', form_name: name }); // no personal data
    } catch {
      setState('error');
    }
  };

  if (state === 'done') {
    return (
      <div className={compact ? '' : 'form-card'}>
        <div className="form-success" role="status" aria-live="polite">
          <div className="ic"><Icon name="check" /></div>
          <h2 className="form-title">Received</h2>
          <p className="muted">{def.success}</p>
          <button className="btn btn-secondary btn-sm mt-1" onClick={() => { setState('idle'); setFiles({}); }}>Send another</button>
        </div>
      </div>
    );
  }

  const clear = (n) => errors[n] && setErrors((e) => ({ ...e, [n]: '' }));

  return (
    <div className={compact ? '' : 'form-card'}>
      {(title ?? def.title) && <h2 className="form-title">{title ?? def.title}</h2>}
      {(intro ?? def.intro) && <p>{intro ?? def.intro}</p>}
      <form ref={formRef} name={name} method="POST" encType="multipart/form-data" noValidate onSubmit={onSubmit}>
        <input type="hidden" name="form-name" value={name} />
        {(def.hidden || []).map((h) => <input key={h} type="hidden" name={h} value={hidden[h] || ''} />)}
        <p className="hp" aria-hidden="true"><label>Leave empty <input name="_honey" tabIndex={-1} autoComplete="off" /></label></p>
        <div className="form-grid">
          {def.fields.map((f) => {
            const err = errors[f.name];
            const describedBy = [f.hint && `${id(f.name)}-hint`, err && `${id(f.name)}-err`].filter(Boolean).join(' ') || undefined;
            const common = { id: id(f.name), name: f.name, 'aria-invalid': !!err, 'aria-describedby': describedBy, onChange: () => clear(f.name) };
            if (f.type === 'consent') {
              return (
                <div key={f.name} className={`field full${err ? ' invalid' : ''}`}>
                  <label className="check" htmlFor={id(f.name)}>
                    <input type="checkbox" value="yes" {...common} />
                    <span>{f.label}{f.name === 'consent' && <> <Link to="/privacy" target="_blank">Privacy notice</Link>.</>}</span>
                  </label>
                  {err && <div className="error" id={`${id(f.name)}-err`}>{err}</div>}
                </div>
              );
            }
            return (
              <div key={f.name} className={`field${f.full || f.type === 'textarea' ? ' full' : ''}${err ? ' invalid' : ''}`}>
                <label htmlFor={id(f.name)}>{f.label}{f.required && <span className="req" aria-hidden="true">*</span>}</label>
                {f.type === 'select' ? (
                  <select className="select" defaultValue="" {...common} required={f.required}>
                    <option value="" disabled>Select…</option>
                    {f.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea className="textarea" rows={4} maxLength={4000} {...common} required={f.required} />
                ) : f.type === 'file' ? (
                  <div className="file-drop">
                    <Icon name="upload" />
                    <div>
                      <strong>{files[f.name]?.name || 'Choose a file'}</strong>
                      <span>{files[f.name] ? `${(files[f.name].size / 1024).toFixed(0)} KB` : 'Click to browse'}</span>
                    </div>
                    <input type="file" accept={f.accept} {...common} required={f.required}
                      onChange={(e) => { setFiles((s) => ({ ...s, [f.name]: e.target.files[0] })); clear(f.name); }} />
                  </div>
                ) : (
                  <input className="input" type={f.type || 'text'} min={f.min} maxLength={300}
                    autoComplete={{ name: 'name', email: 'email', phone: 'tel', company: 'organization', location: 'address-level2' }[f.name]}
                    {...common} required={f.required} />
                )}
                {f.hint && !err && <div className="hint" id={`${id(f.name)}-hint`}>{f.hint}</div>}
                {err && <div className="error" id={`${id(f.name)}-err`}>{err}</div>}
              </div>
            );
          })}
        </div>
        <div className="form-foot">
          <small>Fields marked <span style={{ color: 'var(--danger)' }}>*</span> are required. We never share your details without a documented reason.</small>
          <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
            {state === 'sending' ? 'Sending…' : def.submitLabel} {state !== 'sending' && <Icon name="arrow" />}
          </button>
        </div>
        {state === 'error' && (
          <div className="form-alert" role="alert">
            We couldn't send the form just now. Please try again in a minute, or email{' '}
            <a href={`mailto:${recipientFor(name)}`}>{recipientFor(name)}</a> directly.
          </div>
        )}
      </form>
    </div>
  );
}
