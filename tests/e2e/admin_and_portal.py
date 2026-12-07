# End-to-end test (Python Playwright). Start: JOBS_STORE_DIR=/tmp/e2e-store ADMIN_PASSWORD='Test-Pass-2026!' npm run preview  then: python tests/e2e/admin_and_portal.py
import asyncio, json, re
from playwright.async_api import async_playwright, expect
B='http://localhost:4173'
results=[]
def ok(name, cond, extra=''):
    results.append(('PASS' if cond else 'FAIL', name, extra)); 
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]
    ctx=await b.new_context(viewport={'width':1440,'height':900}); pg=await ctx.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m: m.type=='error' and 'status of 401' not in m.text and errs.append(m.text))

    # 1. login
    await pg.goto(B+'/admin',wait_until='networkidle')
    ok('login screen shown', await pg.locator('h1:has-text("Sign in")').count()==1)
    await pg.screenshot(path='/tmp/shots/e2e/01-login.png')
    await pg.fill('#adm-pass','wrong'); await pg.click('button:has-text("Sign in")'); await pg.wait_for_selector('.form-alert')
    ok('wrong password rejected', 'Incorrect' in await pg.locator('.form-alert').inner_text())
    await pg.fill('#adm-pass','Test-Pass-2026!'); await pg.click('button:has-text("Sign in")')
    await pg.wait_for_selector('h1:has-text("Job openings")')
    ok('right password signs in', True)
    await pg.wait_for_selector('.adm-table, .empty', timeout=8000)
    ok('empty dashboard state', await pg.locator('text=No openings yet').count()==1)
    cookies=await ctx.cookies(); c=[x for x in cookies if x['name']=='kolmag_admin'][0]
    ok('session cookie HttpOnly + Strict', c['httpOnly'] and c['sameSite']=='Strict', c['path'])

    # 2. create — publish with missing fields
    await pg.click('a:has-text("New opening") >> nth=0'); await pg.wait_for_selector('h1:has-text("New opening")')
    await pg.fill('#f-title','SAP FICO Consultant')
    await pg.click('button:has-text("Publish")'); await pg.wait_for_timeout(300)
    n_err=await pg.locator('.adm-form .error').count()
    ok('publish blocked with field errors', n_err>=5, f'{n_err} errors')
    ok('focus moved to first invalid field', await pg.evaluate("document.activeElement.getAttribute('aria-invalid')")=='true')
    # fill
    await pg.select_option('#f-category','sap')
    for s in ['FICO','S/4HANA','Product costing']:
        await pg.fill('#f-skills', s); await pg.keyboard.press('Enter')
    await pg.fill('#f-location','Hyderabad'); await pg.select_option('#f-workMode','Hybrid'); await pg.select_option('#f-employmentType','Full-time')
    await pg.fill('#f-openings','2'); await pg.fill('#f-minExperience','5'); await pg.fill('#f-maxExperience','8')
    await pg.fill('#f-salaryMinLpa','18'); await pg.fill('#f-salaryMaxLpa','26'); await pg.fill('#f-validThrough','2099-01-31')
    await pg.fill('#f-summary','Lead finance and controlling workstreams on an S/4HANA programme for a manufacturing client.')
    r=pg.get_by_role('textbox', name='Responsibilities 1', exact=True); await r.fill('Configure GL, AP, AR and asset accounting'); await r.press('Enter')
    await pg.get_by_role('textbox', name='Responsibilities 2', exact=True).fill('Run month-end close and support UAT')
    await pg.get_by_role('textbox', name='Qualifications 1', exact=True).fill('5+ years of SAP FICO, 1 S/4HANA implementation')
    await pg.fill('#f-internalNotes','Vendor: Acme Staffing; rate confidential')
    await pg.screenshot(path='/tmp/shots/e2e/02-editor.png', full_page=True)
    ok('preview card reflects form', 'SAP FICO Consultant' in await pg.locator('.adm-preview').inner_text() and '₹18–26 LPA' in await pg.locator('.adm-preview').inner_text())
    ok('checklist all green', await pg.locator('.adm-check li.ok').count()==6)
    await pg.wait_for_timeout(4500)  # let the earlier validation toast clear
    await pg.click('button:has-text("Publish")'); await pg.wait_for_selector('.toast')
    toast=await pg.locator('.toast').last.inner_text()
    ok('publish succeeds with toast', 'live' in toast, toast)
    await pg.wait_for_url(re.compile(r'/admin/jobs/[0-9a-f-]{36}$'))
    ok('editor shows Live status', await pg.locator('.pill-live').count()>=1)

    # 3. draft #2
    await pg.goto(B+'/admin/jobs/new',wait_until='networkidle')
    await pg.fill('#f-title','Java Backend Developer'); await pg.click('button:has-text("Save draft")'); await pg.wait_for_selector('.toast')
    ok('draft saves with only a title', 'Draft saved' in await pg.locator('.toast').last.inner_text())

    # 4. dashboard
    await pg.goto(B+'/admin',wait_until='networkidle'); await pg.wait_for_selector('.adm-tr:not(.adm-th)')
    ok('dashboard lists 2', await pg.locator('.adm-tr:not(.adm-th)').count()==2)
    ok('stats: 1 live 1 draft', (await pg.locator('.adm-stat.live strong').inner_text())=='1' and (await pg.locator('.adm-stat.draft strong').inner_text())=='1')
    await pg.screenshot(path='/tmp/shots/e2e/03-dashboard.png', full_page=True)

    # 5. public
    pub=await (await ctx.new_page()).goto(B+'/api/jobs'); data=await pub.json()
    ok('public API: only the live job', data['count']==1 and data['jobs'][0]['title']=='SAP FICO Consultant')
    ok('internal notes not public', 'internalNotes' not in data['jobs'][0] and 'Acme' not in json.dumps(data))
    slug=data['jobs'][0]['slug']
    pp=await ctx.new_page(); pp.on('pageerror',lambda e:errs.append(str(e)))
    await pp.goto(B+'/jobs',wait_until='networkidle'); await pp.wait_for_selector('.jc')
    ok('job card on /jobs', await pp.locator('.jc h3').inner_text()=='SAP FICO Consultant')
    ok('draft not on /jobs', await pp.locator('text=Java Backend Developer').count()==0)
    await pp.screenshot(path='/tmp/shots/e2e/04-jobs.png', full_page=True)
    await pp.fill('input[name=q]','java'); await pp.click('button:has-text("Search jobs")'); await pp.wait_for_timeout(300)
    ok('search filters to none', await pp.locator('.jc').count()==0 and await pp.locator('text=No roles match').count()==1)
    await pp.fill('input[name=q]','fico'); await pp.click('button:has-text("Search jobs")'); await pp.wait_for_timeout(300)
    ok('search finds by skill', await pp.locator('.jc').count()==1)
    await pp.click('.qchip:has-text("Remote")'); await pp.wait_for_timeout(200)
    ok('quick chip filters (Remote → 0)', await pp.locator('.jc').count()==0)
    await pp.click('.qchip:has-text("Remote")')
    await pp.locator('.jc .save-btn').click(); await pp.click('.qchip:has-text("Saved")'); await pp.wait_for_timeout(200)
    ok('save + saved filter', await pp.locator('.jc').count()==1 and '(1)' in await pp.locator('.qchip:has-text("Saved")').inner_text())
    await pp.click('.jc h3 a'); await pp.wait_for_selector('.jd-card')
    ok('detail page title', await pp.locator('h1').inner_text()=='SAP FICO Consultant')
    lds=await pp.evaluate("[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>JSON.parse(s.textContent)['@type'])")
    ok('JobPosting schema present', 'JobPosting' in lds, str(lds))
    jp=await pp.evaluate("[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>JSON.parse(s.textContent)).find(x=>x['@type']=='JobPosting')")
    ok('JobPosting has salary/location/validThrough', jp['baseSalary']['value']['minValue']==1800000 and jp['jobLocation']['address']['addressLocality']=='Hyderabad' and jp['validThrough'].startswith('2099-01-31'))
    ok('document title set', 'SAP FICO Consultant' in await pp.title())
    ok('apply form present with requirement id', await pp.locator('form[name=application] input[name=requirementId]').get_attribute('value')==data['jobs'][0]['requirementId'])
    facts=await pp.locator('.facts').inner_text()
    ok('facts grid shows salary + openings', '₹18–26 LPA' in facts and '2' in facts)
    await pp.screenshot(path='/tmp/shots/e2e/05-detail.png', full_page=True)

    # 6. archive via dialog
    await pg.goto(B+'/admin',wait_until='networkidle'); await pg.wait_for_selector('.adm-tr:not(.adm-th)')
    row=pg.locator('.adm-tr', has_text='SAP FICO Consultant')
    await row.locator('button:has-text("Archive")').click()
    await pg.wait_for_selector('dialog[open]'); await pg.screenshot(path='/tmp/shots/e2e/06-archive-dialog.png')
    await pg.locator('dialog[open] button:has-text("Archive")').click(); await pg.wait_for_selector('.pill-archived')
    ok('archived in dashboard', await row.locator('.pill-archived').count()==1)
    d2=await (await ctx.new_page()).goto(B+'/api/jobs'); ok('archived job left public list', (await d2.json())['count']==0)
    await pp.goto(B+'/jobs/'+slug,wait_until='networkidle'); await pp.wait_for_selector('.jd-card')
    ok('archived page shows closed', await pp.locator('text=This opening is closed').count()==1 and await pp.locator('form[name=application]').count()==0)
    ok('closed page noindex + no JobPosting', await pp.locator('meta[name=robots][content*=noindex]').count()>=1 and 'JobPosting' not in await pp.evaluate("[...document.querySelectorAll('script[type=\"application/ld+json\"]')].map(s=>s.textContent).join()"))

    # 7. restore → draft, delete draft via dialog, cancel path
    await row.locator('button:has-text("Restore")').click(); await pg.wait_for_selector('text=restored')
    ok('restore makes it a draft', await row.locator('.pill-draft').count()==1)
    jrow=pg.locator('.adm-tr', has_text='Java Backend Developer')
    await jrow.locator('button[aria-label^="Delete"]').click(); await pg.wait_for_selector('dialog[open]')
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    ok('Esc cancels delete', await jrow.count()==1)
    await jrow.locator('button[aria-label^="Delete"]').click(); await pg.wait_for_selector('dialog[open]')
    await pg.locator('dialog[open] button:has-text("Delete permanently")').click(); await pg.wait_for_timeout(500)
    ok('delete removes row', await pg.locator('.adm-tr', has_text='Java Backend Developer').count()==0)

    # 8. duplicate + republish original
    await row.locator('button[aria-label^="Duplicate"]').click(); await pg.wait_for_url(re.compile(r'/admin/jobs/'))
    await pg.wait_for_selector('#f-title')
    ok('duplicate opens copy in editor', '(copy)' in await pg.input_value('#f-title'))
    await pg.goto(B+'/admin',wait_until='networkidle'); await pg.wait_for_selector('.adm-tr:not(.adm-th)')
    await pg.locator('.adm-tr', has_text='SAP FICO Consultant').filter(has_not_text='(copy)').locator('button:has-text("Publish")').click()
    await pg.wait_for_timeout(500)
    d3=await (await ctx.new_page()).goto(B+'/api/jobs'); ok('republished job is public again', (await d3.json())['count']==1)

    # 9. sign out
    await pg.click('button:has-text("Sign out")'); await pg.wait_for_selector('h1:has-text("Sign in")')
    r=await (await ctx.new_page()).goto(B+'/api/admin/jobs'); ok('after sign out API refuses', r.status==401)

    # 10. mobile
    m=await (await b.new_context(viewport={'width':390,'height':844})).new_page(); m.on('pageerror',lambda e:errs.append(str(e)))
    await m.goto(B+'/jobs',wait_until='networkidle'); await m.wait_for_selector('.jc')
    ok('mobile: filters hidden behind toggle', not await m.locator('.filters').is_visible())
    await m.click('.filters-toggle'); ok('mobile: filters open', await m.locator('.filters').is_visible())
    ok('mobile: no overflow', not await m.evaluate("document.documentElement.scrollWidth>innerWidth"))
    await m.click('.filters-toggle'); await m.screenshot(path='/tmp/shots/e2e/07-mobile-jobs.png', full_page=True)
    await m.goto(B+'/admin',wait_until='networkidle'); await m.fill('#adm-pass','Test-Pass-2026!'); await m.click('button:has-text("Sign in")'); await m.wait_for_selector('.adm-tr:not(.adm-th)')
    ok('mobile admin: no overflow', not await m.evaluate("document.documentElement.scrollWidth>innerWidth"))
    await m.screenshot(path='/tmp/shots/e2e/08-mobile-admin.png', full_page=True)

    ok('no JS errors', not errs, str(errs[:3]))
    await b.close()
asyncio.run(main())
for r in results: print(r[0], '-', r[1], ('· '+r[2]) if r[2] else '')
print('\nTOTAL', sum(r[0]=='PASS' for r in results), 'passed,', sum(r[0]=='FAIL' for r in results), 'failed')
