// Form submission transport.
//
// Default: Netlify Forms (the site deploys to Netlify — see netlify.toml). Submissions appear in
// Netlify → Forms with email notifications; file uploads are stored privately by Netlify.
//
// Alternative: set VITE_FORM_ENDPOINT (e.g. a Formspree endpoint or your own API) and every form
// POSTs multipart FormData there instead, with a `form-name` field identifying the form.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT;

export async function submitForm(formName, formData) {
  formData.set('form-name', formName);

  if (!ENDPOINT && import.meta.env.DEV) {
    // Local dev server cannot receive Netlify submissions.
    console.info('[dev] form submission not sent:', formName, Object.fromEntries(formData));
    await new Promise((r) => setTimeout(r, 500));
    return;
  }

  const res = await fetch(ENDPOINT || '/', {
    method: 'POST',
    body: formData,
    headers: ENDPOINT ? { Accept: 'application/json' } : undefined,
  });
  if (!res.ok) throw new Error(`Submission failed (${res.status})`);
}
