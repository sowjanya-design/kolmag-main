# Kolmag — kolmagtech.com

Staffing-first website for Kolmag Cyber Technologies: IT & SAP recruitment, vendor recruitment support and technical screening, with technology services and a training academy as secondary lines. Built from the *Website Redesign & Staffing Strategy* (1 Dec 2026).

**Stack:** React 19 · Vite 8 · React Router 7 · plain CSS design system (navy `#081526`, cobalt `#2563EB`, cyan `#06B6D4`; Manrope + Inter, self-hosted) · Netlify.

```bash
npm install
npm run dev       # http://localhost:5173 (forms log to console in dev)
npm run build     # vite build + scripts/prerender.mjs
npm run preview
npm run lint
```

## Where things live
| What | File |
|---|---|
| Company facts (email, phone, address, LinkedIn) | `src/data/site.js` |
| Navigation | `src/data/site.js` → `primaryNav` |
| Staffing models, process, scorecard | `src/data/staffing.js` |
| SAP modules & IT categories (each gets its own page) | `src/data/expertise.js` |
| **Job openings** | `src/data/jobs.js` (template: `jobs.example.js`) |
| Articles | `src/data/insights.js` |
| Training tracks | `src/data/training.js` |
| Technology services | `src/data/services.js` |
| Page titles & meta descriptions | `src/data/routes.js` |
| Form fields | `src/data/forms.js` |
| Styles | `src/styles/global.css` |

### Publishing a job
1. Copy the object from `src/data/jobs.example.js` into the `jobs` array in `src/data/jobs.js`.
2. Fill every field from the **vendor-approved** JD. Use `Confidential client` unless the client approved its name.
3. Deploy. The job gets its own page `/jobs/<slug>`, JobPosting structured data, a sitemap entry and an apply form.
4. To close: set `status: 'closed'` — applications stop and the structured data is removed.

## Forms → email
Six forms (employer, vendor, job application, resume, training, general contact) with validation, file type/size checks (PDF/Word ≤ 5 MB), consent checkboxes and a honeypot.

Every submission is **emailed to `career@kolmagtech.com`** through [FormSubmit](https://formsubmit.co) (free, no server needed). Resumes and JDs arrive as attachments, field names are shown as readable labels, the subject line names the form and person, and **Reply** goes straight to the submitter.

- **One-time activation (required):** after the site is live, submit any form once. FormSubmit emails an *Activate Form* link to career@kolmagtech.com, so click it. Until then, submissions are held and visitors see an error.
- **Change a recipient:** edit `formRecipients` in `src/data/site.js` (e.g. send employer forms to contact@). Each new address needs its own one-time activation.
- **Local dev:** forms log to the console instead of sending. Run with `VITE_SEND_IN_DEV=1 npm run dev` to send for real.
- **Own backend instead:** set `VITE_FORM_ENDPOINT`, and forms POST multipart data there with a `form-name` field.

## SEO
- Every route is pre-rendered to its own HTML file with title, description, canonical, Open Graph and JSON-LD (Organization, BreadcrumbList, FAQ, Article, JobPosting on vacancy pages only).
- `sitemap.xml` and `robots.txt` are generated at build.
- `public/_redirects` 301-maps the old `.html` URLs and previous routes; unknown URLs return a real 404.
- Security headers and caching live in `netlify.toml`.

## Before launch — management checklist
- [ ] Verify phone, email, city in `site.js`; add street address, postal code and LinkedIn URL.
- [ ] Have a recruiter / SAP practitioner review each article and set `reviewedBy`.
- [ ] Legal review of `/privacy` and `/terms` (incl. DPDP Act 2023).
- [ ] Confirm which staffing models are offered (contract/C2H and volume hiring are marked "By agreement").
- [ ] Add genuine, approved jobs (the site currently shows an honest "no open roles" state).
- [ ] Activate FormSubmit for career@kolmagtech.com (submit one test form after launch, click the email link).
- [ ] Connect GA4, Search Console and Bing Webmaster Tools; submit the sitemap. Don't send form data to analytics.
- [ ] Inventory existing backlinks and confirm the redirect map in `public/_redirects`.
- [ ] Confirm the logo usage and the generated `og-image.png`.

## Not in this phase
From the strategy's Phase 2/3: ATS/recruiter portal, multi-company access, screening and submission tracking, commercial dashboards, AI matching. The strategy suggests Next.js for the public site. This build gets most of the SEO benefit by pre-rendering metadata, so a framework migration can wait until the ATS is built.
