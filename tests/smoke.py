"""Playwright functional checks against the same URLs served from GitHub Pages."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
import os, re
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_): pass
server=ThreadingHTTPServer(('127.0.0.1',0), partial(Quiet,directory=root.parent))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/{root.name}/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('HGX_CHROMIUM'),args=['--no-sandbox'])
    ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1)
    errors=[]
    # Test the file handoff contract; the OS share sheet is checked on a phone.
    ctx.add_init_script("""Object.defineProperty(navigator,'canShare',{value:(o)=>o.files?.[0]?.type==='application/pdf'});
        Object.defineProperty(navigator,'share',{value:async(o)=>{document.documentElement.dataset.testSharedPdf=o.files?.[0]?.name||'';}});""")
    ctx.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async(v)=>{window.copiedHandoff=v;}}});")
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base)
    expect(page.get_by_role('heading',name='Get the fit right.')).to_be_visible()
    expect(page.locator('#offline-status')).to_have_text('Core tools cached on this device.',timeout=15000)
    assert page.locator('.hg-logo').evaluate('(logo) => logo.complete && logo.naturalWidth === 642')
    expect(page.locator('.hg-tools h2')).to_have_text(['Chimney Caps','HY-GUARD EXCLUSION Pest Blok'])
    expect(page.locator('.hg-navrail a')).to_have_text(['All tools','Chimney Caps','HY-GUARD EXCLUSION Pest Blok','Job Summary'])
    header_logo_width=page.locator('.hg-logo').evaluate('(logo)=>logo.getBoundingClientRect().width')
    base_font=page.locator('body').evaluate('(body)=>getComputedStyle(body).fontFamily')
    page.locator('#hg-home-theme').click()
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    page.screenshot(path='/tmp/hgx-home-mobile-dark.png', full_page=True)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.locator('.hg-tools a[href="tools/pest-blok/"]').click()
    expect(page.locator('.hg-toolnav .hg-logo')).to_be_visible()
    assert page.locator('.hg-logo').evaluate('(logo) => logo.complete && logo.naturalWidth === 642')
    expect(page.locator('html')).to_have_attribute('data-theme','dark')
    page.locator('#themeBtn').click()
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    assert page.locator('.hg-logo').evaluate('(logo)=>logo.getBoundingClientRect().width')==header_logo_width
    assert page.locator('body').evaluate('(body)=>getComputedStyle(body).fontFamily')==base_font
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='/tmp/hgx-pest-mobile.png')
    page.locator('#pb-panelGrid [data-panel="ag"]').click()
    page.locator('#pb-edgeRow [data-edge="both"]').click()
    page.locator('#pb-feetSingle').fill('91')
    expect(page.locator('#pb-skuLine .lineSku')).to_have_text(['PBSATF30B','PBSABF30B'])
    expect(page.locator('#pb-skuLine .packNum')).to_have_text(['2','2'])
    page.get_by_role('button',name='Add to Job Summary').click()
    expect(page.get_by_role('link',name='View summary')).to_be_visible()
    page.get_by_role('link',name='All tools').click()
    page.locator('.hg-tools a[href="tools/chimney-caps/"]').click()
    expect(page.locator('.hg-toolnav .hg-logo')).to_be_visible()
    assert page.locator('.hg-logo').evaluate('(logo) => logo.complete && logo.naturalWidth === 642')
    expect(page.locator('html')).to_have_attribute('data-theme','light')
    assert page.locator('.hg-logo').evaluate('(logo)=>logo.getBoundingClientRect().width')==header_logo_width
    assert page.locator('body').evaluate('(body)=>getComputedStyle(body).fontFamily')==base_font
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='/tmp/hgx-cap-mobile.png')
    # Confirm edge and fractional values through the input screen.
    page.locator('#btn-bt').click()
    page.locator('#screen-0').get_by_role('button',name=re.compile('Next')).click()
    page.locator('#bt-crownL').fill('24 1/4')
    page.locator('#bt-crownW').fill('18¾')
    expect(page.locator('#bt-screenDisplay')).to_have_text('20.25" × 14.75"')
    page.locator('#bt-crownL').fill('24')
    page.locator('#bt-crownW').fill('18')
    expect(page.locator('#bt-screenDisplay')).to_have_text('20.00" × 14.00"')
    page.locator('#screen-bt1').get_by_role('button',name=re.compile('Next')).click()
    page.locator('#bt-flueH').fill('3')
    page.locator('#screen-bt2').get_by_role('button',name=re.compile('Next')).click()
    page.get_by_role('button',name=re.compile('Find my cap')).click()
    expect(page.locator('#bt-successTxt')).to_contain_text('Catalog candidate')
    expect(page.locator('#bt-skuBlock .skuValue2')).to_have_text('BT1319')
    expect(page.locator('#bt-warnTxt')).to_contain_text('does not establish mounting-hole setback')
    expect(page.locator('#bt-resultGrid')).to_contain_text('Crown measured')
    expect(page.locator('#bt-resultGrid')).to_contain_text('24" × 18"')
    expect(page.locator('#bt-resultGrid')).to_contain_text('Max screen-to-screen')
    expect(page.locator('#bt-resultGrid')).to_contain_text('20.00" × 14.00"')

    page.get_by_role('button',name='Add to Job Summary').click()
    page.get_by_role('link',name='View summary').click()
    expect(page.locator('#item-count')).to_have_text('2 results')
    expect(page.locator('#job-results')).to_contain_text('HY-GUARD EXCLUSION Pest Blok')
    assert page.evaluate('''() => { const d=HGXJob.get(); d.items[0].tool='Pest Blok · Agricultural'; HGXJob.set(d); return HGXJob.text(HGXJob.get()).includes('HY-GUARD EXCLUSION Pest Blok'); }''')
    expect(page.locator('#job-results')).to_contain_text('PBSABF30B | 2 packs')
    expect(page.locator('#job-results')).to_contain_text('BT1319')
    expect(page.locator('#job-results')).to_contain_text('20.00" × 14.00"')
    page.screenshot(path='/tmp/hgx-summary-mobile.png',full_page=True)
    page.locator('#job-title-input').fill('Test work order')
    page.locator('#job-photo').set_input_files({'name':'test.png','mimeType':'image/png','buffer': __import__('base64').b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO7+HWsAAAAASUVORK5CYII=')})
    expect(page.locator('#job-photos img')).to_have_count(1)
    page.get_by_role('button',name='Copy order summary').click()
    expect(page.locator('#job-status')).to_contain_text('Paste into an order')
    copied=page.evaluate('window.copiedHandoff')
    for val in ['ORDER HANDOFF','Job reference: Test work order',
                'Top (ridge/peak): 91 ft | PBSATF30B | 2 packs','Bottom (eave/drip edge): 91 ft | PBSABF30B | 2 packs',
                'Crown measured (outside edges): 24 × 18 in','Catalog candidate, fit not verified',
                'Catalog SKU: BT1319 | 1 cap','Verify before ordering:','Photos: 1 in Job Summary']:
        assert val in copied, (val,copied)
    # Shut off the browser network, then navigate fresh to both calculators.
    ctx.set_offline(True)
    assert page.evaluate('navigator.serviceWorker.controller !== null')
    page.goto(base+'index.html')
    expect(page.locator('#job-title-input')).to_have_value('Test work order')
    expect(page.locator('#job-photos img')).to_have_count(1)
    # Export without network access or a browser print dialog.
    page.locator('#print-job').click()
    expect(page.locator('#job-pdf-actions')).to_be_visible()
    expect(page.locator('#job-status')).to_have_text('PDF ready.')
    page.locator('#share-job-pdf').click()
    expect(page.locator('html')).to_have_attribute('data-test-shared-pdf','HY-GUARD-Job-Summary.pdf')
    with page.expect_download() as pdf_event:
        page.locator('#download-job-pdf').click()
    output=Path('/tmp/hgx-job-summary-test.pdf')
    pdf_event.value.save_as(output)
    assert output.read_bytes().startswith(b'%PDF-')
    from subprocess import check_output
    pdf_text=check_output(['pdftotext',str(output),'-'],text=True)
    for val in ['Test work order','HY-GUARD EXCLUSION Pest Blok','PBSABF30B','BT1319','Job photo','Verify before ordering:','Catalog candidate, fit not verified']:
        assert val in pdf_text, (val,pdf_text)
    assert len(check_output(['pdfimages','-list',str(output)],text=True).splitlines()) >= 4
    page.locator('#job-title-input').fill('New reference')
    expect(page.locator('#job-pdf-actions')).to_be_hidden()
    page.locator('.hg-tools a[href="tools/pest-blok/"]').click()
    expect(page.locator('#pb-panelGrid')).to_be_visible()
    page.get_by_role('link',name='All tools').click()
    page.locator('.hg-tools a[href="tools/chimney-caps/"]').click()
    expect(page.locator('#btn-bt')).to_be_visible()
    assert errors==[],errors
    # Desktop shell must also remain within the viewport.
    desktop=browser.new_page(viewport={'width':1280,'height':900})
    desktop.goto(base)
    expect(desktop.get_by_role('heading',name='Get the fit right.')).to_be_visible()
    assert desktop.evaluate('document.documentElement.scrollWidth <= innerWidth')
    desktop.screenshot(path='/tmp/hgx-home-desktop.png',full_page=True)
    browser.close()
print('PASS: mobile navigation; HY-GUARD EXCLUSION Pest Blok both-edge quantities; Big Top decimal/fraction + candidate; shared job + photo; offline reopen of both tools; desktop shell; no uncaught JS errors.')
server.shutdown()
