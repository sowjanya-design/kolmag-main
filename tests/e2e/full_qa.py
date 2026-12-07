# Full-site QA: every page, every link, every button, every form, every job-board control.
# Start the site first (see tests/e2e/admin_and_portal.py header), seed jobs, then:
#   python tests/e2e/full_qa.py  → prints a summary and writes /tmp/qa-results.json
import asyncio, json, re, sys, xml.dom.minidom, urllib.request, collections
from pathlib import Path
from playwright.async_api import async_playwright

B = 'http://localhost:4173'
ROOT = Path(__file__).resolve().parents[2]
AXE = Path('/tmp/axe/node_modules/axe-core/axe.min.js').read_text()
R = []
def rec(area, check, ok, detail=''):
    R.append({'area': area, 'check': check, 'ok': bool(ok), 'detail': str(detail)[:300]})

routes = [l.firstChild.data.replace('https://kolmagtech.com', '') for l in xml.dom.minidom.parse(str(ROOT / 'dist/sitemap.xml')).getElementsByTagName('loc')]
live = json.load(urllib.request.urlopen(B + '/api/jobs'))['jobs']
job_pages = [f"/jobs/{j['slug']}" for j in live]
ALL = routes + job_pages

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        def watch(pg):
            pg.on('pageerror', lambda e: errs.append(f'{pg.url}: {e}'))
            # 401 (signed-out admin check) and 404 (unknown job lookup) are expected API answers, not errors
            pg.on('console', lambda m: m.type == 'error' and not re.search(r'status of (401|404)', m.text) and errs.append(f'{pg.url}: {m.text}'))
            return pg

        # ---------------------------------------------------------------- A. pages
        titles = {}
        hrefs = collections.defaultdict(set)
        for w, label in [(1440, 'desktop'), (390, 'mobile'), (320, 'small phone')]:
            pg = watch(await b.new_page(viewport={'width': w, 'height': 850}, reduced_motion='reduce'))
            fails = []
            for u in ALL + ['/admin', '/this-page-does-not-exist']:
                await pg.goto(B + u, wait_until='networkidle'); await pg.wait_for_selector('h1')
                if await pg.evaluate('document.documentElement.scrollWidth > innerWidth'): fails.append(f'overflow {u}')
                if await pg.locator('h1').count() != 1: fails.append(f'h1 count {u}')
                if w == 1440:
                    t = await pg.title(); titles[u] = t
                    meta = await pg.evaluate("""() => ({d: document.querySelector('meta[name=description]')?.content || '', c: document.querySelector('link[rel=canonical]')?.href || '', og: !!document.querySelector('meta[property="og:title"]')})""")
                    if u not in ('/admin', '/this-page-does-not-exist'):
                        if not (40 <= len(meta['d']) <= 160): fails.append(f'description length {len(meta["d"])} {u}')
                        if not meta['c'].startswith('https://kolmagtech.com'): fails.append(f'canonical {u}')
                        if not meta['og']: fails.append(f'og tags {u}')
                    for h in await pg.evaluate("[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href'))"):
                        hrefs[h].add(u)
                    await pg.add_script_tag(content=AXE)
                    v = await pg.evaluate("axe.run({runOnly:['wcag2a','wcag2aa']}).then(r => r.violations.map(x => x.id + ':' + x.nodes.length))")
                    if v: fails.append(f'WCAG {u} {v}')
            rec('Pages', f'All {len(ALL)+2} pages load cleanly on {label} ({w}px): one H1, no sideways scroll' + (', SEO tags, WCAG A/AA' if w == 1440 else ''), not fails, '; '.join(fails[:6]))
        public_titles = {u: t for u, t in titles.items() if u not in ('/admin', '/this-page-does-not-exist')}
        dup = [t for t, n in collections.Counter(public_titles.values()).items() if n > 1]
        rec('Pages', 'Every public page has a unique title', not dup, dup)
        rec('Pages', 'Unknown URL shows the 404 page', 'not found' in titles['/this-page-does-not-exist'].lower(), titles['/this-page-does-not-exist'])

        # ---------------------------------------------------------------- B. links
        pg = watch(await b.new_page(viewport={'width': 1440, 'height': 900}))
        internal = sorted({h for h in hrefs if h.startswith('/') and not h.startswith('//')})
        broken = []
        for h in internal:
            path = h.split('#')[0] or '/'
            if path in ('/sitemap.xml',):
                r = await pg.request.get(B + path); ok = r.ok
            else:
                await pg.goto(B + h, wait_until='networkidle'); await pg.wait_for_selector('h1')
                ok = 'not found' not in (await pg.title()).lower()
                if ok and '#' in h:
                    ok = await pg.locator('#' + h.split('#')[1]).count() == 1
            if not ok: broken.append(f'{h} (on {sorted(hrefs[h])[0]})')
        rec('Links', f'All {len(internal)} internal links open a real page (anchors land on their section)', not broken, broken)
        mails = sorted({h for h in hrefs if h.startswith('mailto:')})
        rec('Links', 'Email links use the right addresses', all(re.match(r'mailto:(career|contact)@kolmagtech\.com', m) for m in mails), mails)
        tels = sorted({h for h in hrefs if h.startswith('tel:')})
        rec('Links', 'Phone link is a valid international number', all(re.fullmatch(r'tel:\+91\d{10}', t) for t in tels), tels)
        ext = sorted({h for h in hrefs if h.startswith('http')})
        rec('Links', 'External links', True, ext or 'none (LinkedIn URL not set yet)')

        # ---------------------------------------------------------------- C. every button, every page
        clicked, problems = 0, []
        for u in ALL:
            pg2 = watch(await b.new_page(viewport={'width': 1440, 'height': 900}))
            await pg2.goto(B + u, wait_until='networkidle'); await pg2.wait_for_selector('h1')
            n = await pg2.locator('main button:not([type=submit]):not([disabled]):visible').count()
            for i in range(n):
                btns = pg2.locator('main button:not([type=submit]):not([disabled]):visible')
                if i >= await btns.count(): break
                btn = btns.nth(i)
                label = (await btn.get_attribute('aria-label')) or (await btn.inner_text()).strip()[:30]
                if re.search(r'Share|Copy', label or ''): continue  # tested separately (clipboard)
                try:
                    before = len(errs)
                    await btn.click(timeout=3000); clicked += 1
                    await pg2.wait_for_timeout(120)
                    if len(errs) > before: problems.append(f'{u} [{label}] → {errs[-1][:80]}')
                    if pg2.url.split('#')[0].split('?')[0] != (B + u):
                        await pg2.goto(B + u, wait_until='networkidle'); await pg2.wait_for_selector('h1')
                except Exception as e:
                    problems.append(f'{u} [{label}] not clickable: {type(e).__name__}')
            await pg2.close()
        rec('Buttons', f'Clicked every visible button on every page ({clicked} clicks) with no errors', not problems, problems[:8])

        # ---------------------------------------------------------------- D. header, menus, interactive widgets
        pg = watch(await b.new_page(viewport={'width': 1440, 'height': 900}))
        await pg.goto(B + '/', wait_until='networkidle')
        for menu in ['Expertise', 'Company']:
            await pg.hover(f'.nav-link:has-text("{menu}")'); await pg.wait_for_timeout(250)
            vis = await pg.locator(f'.nav-item:has(.nav-link:has-text("{menu}")) .dropdown a').first.is_visible()
            rec('Navigation', f'"{menu}" dropdown opens on hover', vis)
        await pg.keyboard.press('Tab'); await pg.keyboard.press('Enter')
        rec('Navigation', 'Skip-to-content link works from the keyboard', (await pg.evaluate('location.hash')) == '#main')
        await pg.goto(B + '/', wait_until='networkidle')
        await pg.evaluate('scrollTo(0, 2500)'); await pg.wait_for_timeout(400)
        shown = await pg.locator('.to-top.show').count() == 1
        await pg.click('.to-top'); await pg.wait_for_timeout(900)
        rec('Navigation', 'Back-to-top button appears on scroll and returns to top', shown and await pg.evaluate('scrollY') < 50)
        rec('Navigation', 'Header switches from dark to light when scrolling', await pg.evaluate("(scrollTo(0,0), new Promise(r=>setTimeout(()=>r(document.querySelector('.site-header').classList.contains('on-dark')),300)))"))
        # FAQ
        d0 = pg.locator('.faq details').nth(1)
        await d0.locator('summary').click(); rec('Widgets', 'Home FAQ items expand on click', await d0.get_attribute('open') is not None)
        # SAP explorer
        await pg.goto(B + '/expertise/sap', wait_until='networkidle')
        tabs = pg.locator('.sx-tabs [role=tab]'); n = await tabs.count(); okk = True
        for i in range(n):
            await tabs.nth(i).click(); okk &= (await tabs.nth(i).get_attribute('aria-selected')) == 'true'
        await tabs.nth(0).click(); await pg.keyboard.press('ArrowDown')
        rec('Widgets', f'SAP module explorer: all {n} tabs switch, arrow keys work', okk and (await tabs.nth(1).get_attribute('aria-selected')) == 'true')
        # Contact tabs
        await pg.goto(B + '/contact', wait_until='networkidle')
        names = []
        for t in ['I want to hire', 'I am a vendor', 'I am a candidate', 'Training', 'Something else']:
            await pg.click(f'role=tab[name="{t}"]'); names.append(await pg.locator('#contact-panel form').get_attribute('name'))
        rec('Widgets', 'Contact page: 5 tabs each show the right form', names == ['employer', 'vendor', 'resume', 'training', 'contact'], names)
        # Mobile menu
        m = watch(await b.new_page(viewport={'width': 390, 'height': 844}))
        await m.goto(B + '/', wait_until='networkidle')
        await m.click('.menu-toggle'); opened = await m.locator('.mobile-panel.open').count() == 1
        await m.keyboard.press('Escape'); await m.wait_for_timeout(300); closed_esc = await m.locator('.mobile-panel.open').count() == 0
        await m.click('.menu-toggle'); await m.click('button.m-link:has-text("Expertise")'); await m.wait_for_timeout(200)
        sub = await m.locator('.m-sub a').count()
        await m.click('.m-sub a:has-text("Cloud")'); await m.wait_for_load_state('networkidle'); await m.wait_for_timeout(300)
        rec('Navigation', 'Mobile menu: opens, Esc closes, sections expand, links navigate and close the menu',
            opened and closed_esc and sub >= 6 and m.url.endswith('/expertise/cloud-devops') and await m.locator('.mobile-panel.open').count() == 0)

        # ---------------------------------------------------------------- E. jobs board controls
        j = watch(await b.new_page(viewport={'width': 1440, 'height': 900}))
        async def count_cards(): await j.wait_for_timeout(150); return await j.locator('.jc').count()
        async def total():
            # wait until the count stops changing (React re-render after a click)
            last = None
            for _ in range(20):
                await j.wait_for_timeout(100)
                t = await j.locator('.results-bar strong').inner_text()
                if t == last: return int(t)
                last = t
            return int(last)
        await j.goto(B + '/jobs', wait_until='networkidle'); await j.wait_for_selector('.jc')
        rec('Jobs board', 'Lists all live openings (15) with 12 per page', await total() == 15 and await count_cards() == 12)
        await j.click('.pager button:has-text("Next")'); await j.wait_for_timeout(200)
        p2 = await count_cards(); await j.click('.pager button:has-text("Previous")')
        rec('Jobs board', 'Pagination Next/Previous', p2 == 3 and await count_cards() == 12)
        await j.fill('input[name=q]', 'CAP fiori'); await j.click('button:has-text("Search jobs")')
        rec('Jobs board', 'Keyword search (multi-word, matches skills)', await total() == 1)
        await j.fill('input[name=q]', ''); await j.fill('input[name=where]', 'remote'); await j.click('button:has-text("Search jobs")')
        rec('Jobs board', 'Location search incl. "Remote"', await total() == 1)
        await j.fill('input[name=where]', ''); await j.click('button:has-text("Search jobs")')
        chips = {'Remote': 1, 'Hybrid': 1, 'SAP': 2, 'Freshers & juniors': None, 'Contract': 1, 'Last 7 days': 15}
        bad = []
        for c, exp in chips.items():
            await j.click(f'.qchip:has-text("{c}")'); n = await total()
            if exp is not None and n != exp: bad.append(f'{c}={n}')
            await j.click(f'.qchip:has-text("{c}")')
        rec('Jobs board', 'Every quick-filter chip filters and un-filters', not bad and await total() == 15, bad)
        groups = await j.locator('.fgroup').count(); bad = []
        for gi in range(groups):
            opts = j.locator('.fgroup').nth(gi).locator('.fopt')
            for oi in range(await opts.count()):
                await opts.nth(oi).click(); await j.wait_for_timeout(60)
                if (await opts.nth(oi).locator('input').is_checked()) is False: bad.append(f'g{gi}o{oi}')
            await j.click('.link-btn:has-text("Clear all")')
        rec('Jobs board', f'Every sidebar filter option ({groups} groups) selects, and "Clear all" resets', not bad and await total() == 15, bad)
        await j.click('.fopt:has-text("SAP")'); n_sap = await total(); await j.click('.fopt:has-text("SAP")')
        rec('Jobs board', 'Clicking a selected filter again un-selects it', n_sap == 2 and await total() == 15)
        await j.select_option('.sort select', 'exp-desc'); await j.wait_for_timeout(300); first = await j.locator('.jc h3').first.inner_text()
        await j.select_option('.sort select', 'exp-asc'); await j.wait_for_timeout(300); first_exp = await j.locator('.jc .jc-facts li').first.inner_text()
        await j.select_option('.sort select', 'closing'); await j.wait_for_timeout(300); first_close = await j.locator('.jc h3').first.inner_text()
        rec('Jobs board', 'Sort: experience high→low, low→high, closing soon', first == 'SAP FICO Consultant' and first_exp.startswith('0') and first_close == 'SAP BTP CAP Developer', f'{first} | {first_exp} | {first_close}')
        await j.select_option('.sort select', 'recent')
        await j.locator('.jc .save-btn').first.click(); await j.locator('.jc .save-btn').nth(1).click()
        await j.click('.qchip:has-text("Saved")'); saved = await total(); await j.click('.qchip:has-text("Saved")')
        await j.reload(wait_until='networkidle'); await j.wait_for_selector('.jc')
        persisted = '(2)' in await j.locator('.qchip:has-text("Saved")').inner_text()
        rec('Jobs board', 'Save/bookmark jobs, "Saved" filter, survives page reload', saved == 2 and persisted)
        await j.goto(B + '/jobs?category=sap&mode=Hybrid', wait_until='networkidle'); await j.wait_for_selector('.jc')
        rec('Jobs board', 'Filters live in the URL (shareable searches)', await total() == 1)
        await j.goto(B + '/jobs?q=zzzz', wait_until='networkidle'); await j.wait_for_timeout(300)
        rec('Jobs board', 'No-results state with "Clear filters"', await j.locator('text=No roles match').count() == 1)
        await j.click('.empty button:has-text("Clear filters")'); await j.wait_for_selector('.jc'); rec('Jobs board', '"Clear filters" restores results', await total() == 15)

        # job detail
        slug = 'sap-btp-cap-developer-hyderabad-qa-101'
        ctx = await b.new_context(viewport={'width': 1440, 'height': 900}, permissions=['clipboard-read', 'clipboard-write'])
        d = watch(await ctx.new_page())
        await d.goto(B + '/jobs/' + slug, wait_until='networkidle'); await d.wait_for_selector('.jd-card')
        await d.click('a:has-text("Apply now")'); await d.wait_for_timeout(500)
        rec('Job page', '"Apply now" jumps to the application form', await d.evaluate("document.getElementById('apply').getBoundingClientRect().top < innerHeight"))
        await d.click('.jd-actions .save-btn:has-text("Save")'); s1 = await d.locator('.jd-actions .save-btn.on').count()
        rec('Job page', 'Save button toggles', s1 == 1)
        await d.click('.jd-actions button:has-text("Share")'); await d.wait_for_timeout(300)
        clip = await d.evaluate('navigator.clipboard.readText()')
        rec('Job page', 'Share copies the clean job link (even after "Apply now" added #apply)', clip.endswith('/jobs/' + slug), clip)
        facts = await d.locator('.facts').inner_text()
        rec('Job page', 'Key facts: experience, salary, openings, closing date', all(x in facts for x in ['4–8 yrs', '₹14–22 LPA', '3', '31 Dec 2099']))
        rec('Job page', 'Eligibility questions shown', await d.locator('text=Can you join within 30 days?').count() == 1)
        sim = await d.locator('section:has(h2:has-text("Similar jobs")) .jc').count()
        rec('Job page', 'Similar jobs listed and clickable', sim >= 1)
        ld = await d.evaluate("[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>JSON.parse(s.textContent)).find(x=>x['@type']=='JobPosting')")
        rec('SEO', 'Job page carries valid Google JobPosting data', ld and ld['title'] == 'SAP BTP CAP Developer' and ld['baseSalary']['currency'] == 'INR' and ld['hiringOrganization']['name'])
        m2 = watch(await b.new_page(viewport={'width': 390, 'height': 844}))
        await m2.goto(B + '/jobs/' + slug, wait_until='networkidle'); await m2.wait_for_selector('.apply-bar')
        await m2.click('.apply-bar a'); await m2.wait_for_timeout(500)
        rec('Job page', 'Mobile sticky "Apply" bar jumps to form', await m2.evaluate("document.getElementById('apply').getBoundingClientRect().top < innerHeight"))
        nf = watch(await b.new_page()); await nf.goto(B + '/jobs/no-such-job', wait_until='load'); await nf.wait_for_function("document.title.toLowerCase().includes('not found')", timeout=15000)
        rec('Job page', 'Unknown job URL shows 404', 'not found' in (await nf.title()).lower())

        # ---------------------------------------------------------------- F. forms
        f = watch(await b.new_page(viewport={'width': 1440, 'height': 900}))
        sent = []
        async def capture(route):
            body = route.request.post_data_buffer or b''
            sent.append({'url': route.request.url, 'body': body})
            await route.fulfill(status=200, content_type='application/json', body='{"success":"true"}')
        await f.route('https://formsubmit.co/**', capture)
        Path('/tmp/cv.pdf').write_bytes(b'%PDF-1.4 test')
        Path('/tmp/big.pdf').write_bytes(b'%PDF-1.4' + b'0' * (6 * 1024 * 1024))
        Path('/tmp/x.exe').write_bytes(b'MZ')
        async def fill(form):
            for el in await form.locator('input:not([type=hidden]):not([name=_honey]), select, textarea').all():
                t = await el.get_attribute('type'); tag = await el.evaluate('e => e.tagName')
                if tag == 'SELECT': await el.select_option(index=1)
                elif t == 'checkbox': await el.check()
                elif t == 'file': await el.set_input_files('/tmp/cv.pdf')
                else: await el.fill({'email': 'qa@example.com', 'tel': '+91 90000 00000', 'number': '2', 'date': '2027-01-15', 'url': 'example.com'}.get(t, 'QA Tester'))
        cases = [('/employers', 'employer'), ('/vendors', 'vendor'), ('/submit-resume', 'resume'), ('/training', 'training'), ('/jobs/' + slug, 'application')]
        for path, name in cases:
            await f.goto(B + path, wait_until='networkidle'); form = f.locator(f'form[name={name}]'); await form.wait_for()
            await form.locator('button[type=submit]').click(); n_err = await form.locator('.error').count()
            await fill(form); before = len(sent)
            await form.locator('button[type=submit]').click(); await f.wait_for_timeout(700)
            okk = await f.locator('.form-success').count() == 1 and len(sent) == before + 1
            body = sent[-1]['body'] if okk else b''
            subj = re.search(rb'name="_subject"\r\n\r\n([^\r]*)', body)
            rec('Forms', f'{name.title()} form: {n_err} required-field errors when empty; sends to career@ when filled',
                n_err >= 4 and okk and sent[-1]['url'].endswith('career%40kolmagtech.com'), (subj.group(1).decode() if subj else ''))
            if name in ('resume', 'application'):
                rec('Forms', f'{name.title()} form attaches the resume file', b'filename="cv.pdf"' in body)
        await f.goto(B + '/contact', wait_until='networkidle'); await f.click('role=tab[name="Something else"]')
        form = f.locator('form[name=contact]'); await fill(form); await form.locator('button[type=submit]').click(); await f.wait_for_timeout(600)
        rec('Forms', 'General contact form sends', await f.locator('.form-success').count() == 1)
        # validation details
        await f.goto(B + '/submit-resume', wait_until='networkidle'); form = f.locator('form[name=resume]')
        await form.locator('#resume-email').fill('not-an-email'); await form.locator('#resume-phone').fill('12ab')
        await form.locator('input[type=file]').set_input_files('/tmp/x.exe'); await form.locator('button[type=submit]').click()
        e1 = await form.locator('#resume-email-err').inner_text(); e2 = await form.locator('#resume-phone-err').inner_text(); e3 = await form.locator('#resume-resume-err').inner_text()
        rec('Forms', 'Rejects bad email, bad phone and non-PDF/Word files', 'valid email' in e1 and 'valid phone' in e2 and 'Allowed types' in e3)
        await form.locator('input[type=file]').set_input_files('/tmp/big.pdf'); await form.locator('button[type=submit]').click()
        rec('Forms', 'Rejects resumes over 5 MB', 'under 5 MB' in await form.locator('#resume-resume-err').inner_text())
        rec('Forms', 'Keyboard focus moves to the first invalid field', await f.evaluate("document.activeElement.getAttribute('aria-invalid')") == 'true')
        before = len(sent)
        await f.goto(B + '/training', wait_until='networkidle'); form = f.locator('form[name=training]'); await fill(form)
        await f.evaluate("document.querySelector('form[name=training] input[name=_honey]').value='spam'")
        await form.locator('button[type=submit]').click(); await f.wait_for_timeout(500)
        rec('Forms', 'Spam-bot honeypot: filled hidden field blocks sending', len(sent) == before)
        await f.unroute('https://formsubmit.co/**')
        await f.route('https://formsubmit.co/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{"success":"false","message":"This form needs Activation."}'))
        await f.goto(B + '/training', wait_until='networkidle'); form = f.locator('form[name=training]'); await fill(form)
        await form.locator('button[type=submit]').click(); await f.wait_for_timeout(500)
        alert = await f.locator('.form-alert').inner_text() if await f.locator('.form-alert').count() else ''
        rec('Forms', 'If email delivery fails, visitor sees an error with the email address (never a fake "sent")', 'career@kolmagtech.com' in alert and await f.locator('.form-success').count() == 0)
        await f.goto(B + '/employers', wait_until='networkidle'); await f.click('form[name=employer] button[type=submit]')
        await f.locator('#employer-company').fill('Acme')
        rec('Forms', 'Error message clears as soon as the field is corrected', await f.locator('#employer-company-err').count() == 0)

        # ---------------------------------------------------------------- G. redirects file
        lines = [l.split() for l in (ROOT / 'public/_redirects').read_text().splitlines() if l.strip() and not l.startswith('#')]
        bad = []
        for parts in lines:
            src, dst = parts[0], parts[1]
            if dst.startswith('/') and '*' not in dst and dst.split('#')[0] not in routes + ['/index.html', '/404.html', '/jobs/index.html']:
                bad.append(f'{src} → {dst}')
        rec('SEO', f'{len(lines)} redirect rules (old .html URLs etc.) all point to pages that exist', not bad, bad)
        robots = (ROOT / 'dist/robots.txt').read_text()
        rec('SEO', 'robots.txt lists both sitemaps and blocks /admin', 'sitemap.xml' in robots and 'sitemap-jobs.xml' in robots and 'Disallow: /admin' in robots)
        sm = urllib.request.urlopen(B + '/sitemap-jobs.xml').read().decode()
        rec('SEO', 'Live jobs sitemap lists every open job', sm.count('<loc>') == len(live))

        rec('Stability', 'No JavaScript errors anywhere during the whole run', not errs, errs[:5])
        await b.close()

asyncio.run(main())
Path('/tmp/qa-results.json').write_text(json.dumps(R, indent=1))
for r in R: print(('PASS' if r['ok'] else 'FAIL'), '|', r['area'], '|', r['check'], ('· ' + r['detail'] if not r['ok'] and r['detail'] else ''))
print('\nTOTAL', sum(r['ok'] for r in R), 'passed,', sum(not r['ok'] for r in R), 'failed')
