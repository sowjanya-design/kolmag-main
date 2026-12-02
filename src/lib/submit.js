// Form submission transport — emails every submission (with attachments) to the inbox
// configured in src/data/site.js → formRecipients, via FormSubmit (https://formsubmit.co).
//
// ONE-TIME ACTIVATION: the first submission after going live makes FormSubmit send an
// "Activate form" email to the recipient address. Click the link in it once; every submission
// after that is delivered. Until then, submissions are held and the form shows an error.
//
// Override: set VITE_FORM_ENDPOINT to post to your own backend instead (multipart FormData,
// with a `form-name` field identifying the form).
import { site, formRecipients } from '../data/site.js';
import { forms } from '../data/forms.js';

const CUSTOM = import.meta.env.VITE_FORM_ENDPOINT;

const subjects = {
  employer: (d) => `New hiring requirement — ${d.get('role') || 'role'} @ ${d.get('company') || 'company'}`,
  vendor: (d) => `New vendor registration — ${d.get('company') || 'vendor'}`,
  application: (d) => `Job application — ${d.get('jobTitle') || 'role'} (${d.get('requirementId') || '-'}) — ${d.get('name') || ''}`,
  resume: (d) => `Resume submitted — ${d.get('category') || ''} — ${d.get('name') || ''}`,
  training: (d) => `Training enquiry — ${d.get('track') || ''} — ${d.get('name') || ''}`,
  contact: (d) => `Website enquiry — ${d.get('topic') || ''} — ${d.get('name') || ''}`,
};

export const recipientFor = (formName) => formRecipients[formName] || site.careersEmail;

const special = { consent: 'Privacy consent', futureConsent: 'Keep profile 12 months', jobTitle: 'Job title', requirementId: 'Requirement ID' };

// Email shows human labels ("Notice period") instead of field names ("notice").
function relabel(formName, fd) {
  const labels = Object.fromEntries((forms[formName]?.fields || []).map((f) => [f.name, f.label]));
  const out = new FormData();
  for (const [k, v] of fd.entries()) {
    if (k === 'form-name') continue;
    const key = k.startsWith('_') ? k : special[k] || labels[k] || k;
    out.append(key, v);
  }
  return out;
}

export async function submitForm(formName, formData) {
  formData.set('form-name', formName);

  if (CUSTOM) {
    const res = await fetch(CUSTOM, { method: 'POST', body: formData, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Submission failed (${res.status})`);
    return;
  }

  if (import.meta.env.DEV && !import.meta.env.VITE_SEND_IN_DEV) {
    console.info('[dev] not emailed (set VITE_SEND_IN_DEV=1 to send):', formName, Object.fromEntries(formData));
    await new Promise((r) => setTimeout(r, 500));
    return;
  }

  const subject = (subjects[formName] || (() => `Website form — ${formName}`))(formData);
  formData = relabel(formName, formData);

  // FormSubmit control fields
  formData.set('_subject', subject);
  formData.set('_template', 'table');
  formData.set('_captcha', 'false');
  const email = formData.get('Email') || formData.get('Work email');
  if (email) formData.set('_replyto', email);
  formData.set('Submitted from', window.location.href);
  formData.set('Form', forms[formName]?.title || formName);

  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipientFor(formName))}`, {
    method: 'POST',
    body: formData, // multipart: files arrive as email attachments (10 MB total per submission)
    headers: { Accept: 'application/json' },
  });
  let data = {};
  try { data = await res.json(); } catch { /* non-JSON error page */ }
  if (!res.ok || String(data.success) === 'false') {
    throw new Error(data.message || `Submission failed (${res.status})`);
  }
}
