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
| **Job openings** | Managed in the admin panel at `/admin` (stored in MongoDB) |
| Articles | `src/data/insights.js` |
| Training tracks | `src/data/training.js` |
| Technology services | `src/data/services.js` |
| Page titles & meta descriptions | `src/data/routes.js` |
| Form fields | `src/data/forms.js` |
| Styles | `src/styles/global.css` |

## Admin panel — job openings
Go to **`/admin`** (e.g. `https://kolmagtech.com/admin`) and sign in.

| Action | What happens |
|---|---|
| **New opening → Save draft** | Saved privately; only admins see it. Only a title is needed. |
| **Publish** | Appears on `/jobs` immediately with its own page, Google *JobPosting* data and an apply form (emails career@). Needs category, location, work mode, job type, experience, a skill, a 40+ character summary, a responsibility and a qualification. |
| **Edit a live opening** | Changes go live on save. Its URL never changes once published. |
| **Archive** | Removed from the jobs board; its page stays online marked **Closed** (no apply form, not indexed). |
| **Restore** | Archived → draft, ready to edit and republish. |
| **Duplicate** | Copies an opening as a new draft with a new requirement ID. |
| **Delete** | Permanent (asks for confirmation). Prefer Archive to keep a record. |
| **Closing date** | After "Applications close", the opening leaves the board automatically and shows as *Expired* in the dashboard. |

*Internal notes* are never shown publicly. Requirement IDs must be unique (blank = auto, e.g. `KR-1004`).

### Deploying the backend (Netlify, one-time)
1. **MongoDB Atlas** (free M0 tier is enough): create a cluster (region Mumbai `ap-south-1`), a database user with read/write on `kolmag`, and allow network access from `0.0.0.0/0` (Netlify Functions have no fixed IP). Copy the connection string (Connect → Drivers). Collections and indexes are created automatically on first use.
2. Deploy this repo to Netlify (build `npm run build`, publish `dist`, functions in `netlify/functions`; all set in `netlify.toml`).
3. In **Site configuration → Environment variables**, add:
   - `MONGODB_URI`: the Atlas connection string.
   - `MONGODB_DB` (optional): defaults to `kolmag`.
   - `ADMIN_PASSWORD`: a long, unique password (the admin is disabled until this is set).
   - `ADMIN_SESSION_SECRET`: any random string of 32+ characters (e.g. from a password generator).
   - `ADMIN_USERNAME` (optional): defaults to `admin`.
4. Redeploy, open `/api/health` (expect `"ok": true`), then sign in at `/admin`.

Security: sessions are signed, HttpOnly, SameSite=Strict cookies that last 12 hours. 5 wrong passwords lock that IP out for 15 minutes. Every change requires a valid session plus a same-origin admin header. Changing `ADMIN_PASSWORD` or `ADMIN_SESSION_SECRET` signs everyone out.

### Running locally
`npm run dev` runs the same backend code. With `MONGODB_URI` set it uses MongoDB; otherwise it uses a local JSON-file store in `./.data` that applies the same unique-ID rules. The local admin password is `kolmag-local-admin` unless you set `ADMIN_PASSWORD`.

### API
| | |
|---|---|
| `GET /api/jobs` | Live openings (public) |
| `GET /api/jobs/:slug` | One opening, open or closed (public; drafts 404) |
| `POST /api/admin/login` · `logout` · `GET me` | Session |
| `GET/POST /api/admin/jobs` · `GET/PUT/DELETE /api/admin/jobs/:id` · `POST …/:id/{publish,archive,unarchive,duplicate}` | Admin |
| `GET /api/health` | Deploy check: database reachable, admin configured (no secrets) |
| `GET /sitemap-jobs.xml` | Live sitemap of open job pages (listed in robots.txt) |

## Tests
- `npm test` runs 21 backend tests on the file store; `TEST_MONGODB_URI="mongodb+srv://…" npm test` runs the same 21 against MongoDB (uses a temporary database and drops it). Covered: auth, lockout, tampered or expired sessions, cross-site blocking, validation, the full lifecycle, public visibility, expiry, duplicate IDs, and input sanitising.
- Browser tests (Python Playwright): `tests/e2e/admin_and_portal.py` (43 admin + portal steps) and `tests/e2e/full_qa.py` (58 checks: every page at 3 widths, every link and button, every form, every jobs-board control).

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
- [ ] Set `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` in Netlify, sign in at /admin, and publish the first genuine openings.
- [ ] Activate FormSubmit for career@kolmagtech.com (submit one test form after launch, click the email link).
- [ ] Connect GA4, Search Console and Bing Webmaster Tools; submit the sitemap. Don't send form data to analytics.
- [ ] Inventory existing backlinks and confirm the redirect map in `public/_redirects`.
- [ ] Confirm the logo usage and the generated `og-image.png`.

## Not in this phase
From the strategy's Phase 2/3: full ATS (candidate pipeline, submission tracking), multi-company access, screening and submission tracking, commercial dashboards, AI matching. The strategy suggests Next.js for the public site. This build gets most of the SEO benefit by pre-rendering metadata, so a framework migration can wait until the ATS is built.
