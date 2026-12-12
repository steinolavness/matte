"""Ende-til-ende-test i Chromium utan grensesnitt.
Bruk: start ein server i app-mappa («python3 -m http.server 8901») og køyr «python3 e2e_playwright.py http://localhost:8901».
Krev: pip install playwright && playwright install chromium"""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8901'
RES = []
def ok(name, cond, info=''):
    RES.append((name, bool(cond), info)); print(('✓ ' if cond else '✗ ') + name + (' – ' + str(info) if info and not cond else ''))

async def svar(pg, rett=True):
    v = await pg.evaluate('window.__mxOkt() && window.__mxOkt().v')
    c, f = v['retting'], v['fasit']
    if c['t'] == 'choice':
        j = f if rett else (f + 1) % len(c['oh'])
        await pg.click(f'#ov .choice button[data-c="{j}"]'); return
    if c['t'] == 'list':
        els = await pg.query_selector_all('#ov [data-l]')
        for j, e in enumerate(els): await e.fill(str(f[j]) if rett else '9999')
    else:
        await pg.fill('#ovi', str(f) if rett else '9999')
    return c['t']

async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, accept_downloads=True)
    pg = await ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)))
    pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' else None)
    await pg.goto(BASE + '/'); await pg.evaluate('localStorage.clear()'); await pg.reload(); await pg.wait_for_timeout(600)
    ok('framsida lastar', 'Dagens fem' in await pg.inner_text('#root'))
    os.makedirs('skjermbilete', exist_ok=True); await pg.screenshot(path='skjermbilete/01_heim.png', full_page=True)
    # profilar og visingar
    for prof in ['haust', 'var', 'eksamen']:
        await pg.click(f'[data-act=profil][data-p={prof}]'); await pg.wait_for_timeout(100)
        n = await pg.evaluate('document.querySelectorAll(".crow").length')
        ok(f'profil {prof}: rett tal kapittel på framsida', n == (16 if prof == 'eksamen' else 8), n)
    await pg.click('.nav [data-v=chapters]'); await pg.wait_for_timeout(100)
    ids = await pg.evaluate('[...document.querySelectorAll(".item")].map(b=>b.dataset.c)')
    ok('kapittellista viser 16 kapittel i eksamensprofil', len(ids) == 16, len(ids))
    for c in ids:
        await pg.evaluate(f'MX.APP.go({{v:"chapter",c:"{c}"}})'); await pg.wait_for_timeout(40)
        t = await pg.inner_text('#root')
        ok(f'kapittel {c} visast', 'Siste 5 svar' in t and 'Alle oppgåvetypar' in t)
    await pg.screenshot(path='skjermbilete/02_kapittel.png', full_page=True)
    await pg.click('.nav [data-v=tests]'); await pg.wait_for_timeout(100)
    ok('test-sida', (await pg.inner_text('#root')).count('Start mini') == 3)
    await pg.click('[data-act=gaa][data-v=settings]'); await pg.wait_for_timeout(100)
    ok('innstillingar', 'Sikkerheitskopi' in await pg.inner_text('#root'))
    # tilbakeknapp
    await pg.go_back(); await pg.wait_for_timeout(150)
    ok('tilbake-knappen går til førre side', 'Test deg' in await pg.inner_text('#root'))
    # øving med rett og feil
    await pg.evaluate('MX.APP.go({v:"chapter",c:"h2"})'); await pg.wait_for_timeout(100)
    await pg.click('#root [data-act=ov][data-c=h2].btn'); await pg.wait_for_timeout(1200)
    ok('øving opnar overlegg', await pg.evaluate('!!document.getElementById("ov")'))
    pattern = [True, True, False, True, True, True]
    for i, r in enumerate(pattern):
        t = await svar(pg, r)
        if t and t != 'choice': await pg.click('[data-act=sjekk]')
        await pg.wait_for_timeout(40)
        if not r:
            fbtxt = await pg.inner_text('#fbk')
            ok('feil svar gir tilbakemelding', len(fbtxt) > 5, fbtxt)
            await pg.screenshot(path='skjermbilete/03_feil.png', full_page=True)
            if await pg.query_selector('[data-act=vis]'): await pg.click('[data-act=vis]')
            ok('etter feil: «Ei liknande oppgåve»', await pg.query_selector('[data-act=liknande]') is not None)
        else:
            fbt=await pg.inner_text('#fbk'); ok('rett svar gir ros', 'ett' in fbt or 'stemmer' in fbt, fbt + ' | ' + json.dumps(await pg.evaluate('window.__mxOkt().v.fasit')))
        await pg.click('[data-act=neste]'); await pg.wait_for_timeout(40)
    lw = await pg.inner_text('#ov .livewin')
    ok('vindauge med siste 5 oppdaterast', '4/5' in lw or '5/5' in lw, lw)
    # tastatur: Enter sjekkar, Escape lukkar
    v = await pg.evaluate('window.__mxOkt().v')
    if v['retting']['t'] not in ('choice', 'list'):
        await pg.fill('#ovi', str(v['fasit'])); await pg.press('#ovi', 'Enter'); await pg.wait_for_timeout(50)
        ok('Enter i svarfeltet sjekkar svaret', len(await pg.inner_text('#fbk')) > 3)
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    ok('Escape lukkar øvinga', not await pg.evaluate('!!document.getElementById("ov")'))
    ok('logg lagra', await pg.evaluate('JSON.parse(localStorage.getItem("matte.v8")).log.length') >= 7)
    # dagens fem
    await pg.click('.nav [data-v=home]'); await pg.wait_for_timeout(100)
    await pg.click('[data-act=dagens]'); await pg.wait_for_timeout(600)
    for i in range(5):
        t = await svar(pg, i != 2)
        if t and t != 'choice': await pg.click('[data-act=sjekk]')
        if i == 2:
            await pg.wait_for_timeout(30)
            if await pg.query_selector('[data-act=vis]'): await pg.click('[data-act=vis]')
        await pg.wait_for_timeout(30); await pg.click('[data-act=neste]'); await pg.wait_for_timeout(40)
    s = await pg.inner_text('#ov')
    ok('dagens fem: samandrag med rekkje', '1 dag på rad' in s, s[:80]); await pg.screenshot(path='skjermbilete/04_dagens.png', full_page=True)
    await pg.click('[data-act=lukk]'); await pg.wait_for_timeout(200)
    ok('framsida viser 🔥 1', '🔥 1' in await pg.inner_text('.fire'))
    # testar
    for typ, n in [('haust', 12), ('var', 12), ('eksamen', 16)]:
        await pg.evaluate('MX.APP.go({v:"tests"})'); await pg.wait_for_timeout(80)
        await pg.click(f'[data-act=test][data-t={typ}]'); await pg.wait_for_timeout(600)
        cnt = await pg.evaluate('document.querySelectorAll("#ov .tdots button").length')
        ok(f'{typ}: {n} oppgåver', cnt == n, cnt)
        callouts = []
        for i in range(cnt):
            if await pg.query_selector('#ov .callout'): callouts.append(i)
            await svar(pg, i % 4 != 0)
            nb = await pg.query_selector('[data-act=testneste]')
            if nb: await nb.click()
            else: await pg.click('[data-act=testlever]')
            await pg.wait_for_timeout(20)
        await pg.wait_for_timeout(150)
        if typ == 'eksamen': ok('eksamen: del 1 og del 2 blir varsla', callouts == [0, 8], callouts)
        rep = await pg.inner_text('#ov')
        ok(f'{typ}: rapport med karakter', 'Karakter' in rep and 'Forslag til øving' in rep and 'Gjennomgang' in rep)
        if typ == 'eksamen': await pg.screenshot(path='skjermbilete/05_rapport.png', full_page=True)
        await pg.click('[data-act=lukk]'); await pg.wait_for_timeout(150)
    ok('testresultat lagra', await pg.evaluate('JSON.parse(localStorage.getItem("matte.v8")).tests.length') == 3)
    # test: avbryt krev to trykk
    await pg.evaluate('MX.APP.go({v:"tests"})'); await pg.wait_for_timeout(80)
    await pg.click('[data-act=test][data-t=haust]'); await pg.wait_for_timeout(400)
    await pg.click('[data-act=testlukk]'); await pg.wait_for_timeout(50)
    ok('avbryt test: første trykk lukkar ikkje', await pg.evaluate('!!document.getElementById("ov")'))
    await pg.click('[data-act=testlukk]'); await pg.wait_for_timeout(150)
    ok('avbryt test: andre trykk lukkar', not await pg.evaluate('!!document.getElementById("ov")'))
    # innstillingar
    await pg.evaluate('MX.APP.go({v:"settings"})'); await pg.wait_for_timeout(80)
    await pg.click('[data-act=tema][data-t=dark]'); await pg.wait_for_timeout(80)
    ok('mørk modus', await pg.evaluate('document.documentElement.dataset.theme') == 'dark')
    await pg.screenshot(path='skjermbilete/06_mork_innst.png', full_page=True)
    await pg.evaluate('MX.APP.go({v:"home"})'); await pg.wait_for_timeout(80); await pg.screenshot(path='skjermbilete/07_mork_heim.png', full_page=True)
    await pg.evaluate('MX.APP.go({v:"settings"})'); await pg.wait_for_timeout(80)
    await pg.fill('#fs', '1.2'); await pg.dispatch_event('#fs', 'input'); await pg.wait_for_timeout(50)
    ok('tekststorleik', await pg.evaluate('getComputedStyle(document.documentElement).getPropertyValue("--fs").trim()') == '1.2')
    await pg.click('input[name=profile][value=var]'); await pg.wait_for_timeout(80)
    ok('profil via innstillingar', await pg.evaluate('JSON.parse(localStorage.getItem("matte.v8")).profile') == 'var')
    async with pg.expect_download() as dl: await pg.click('[data-act=eksport]')
    d = await dl.value; path = await d.path(); data = json.load(open(path))
    ok('eksport lagar fil med v 9', data['app'] == 'matte' and data['v'] == 9 and len(data['data']['log']) > 10)
    # import v8
    v8 = {"app": "matte", "v": 8, "dato": "2026-12-11", "data": {"profile": "haust", "dagens": "malretta", "theme": "light", "fs": 1, "log": [{"t": 1765000000000, "g": "1.1", "c": "h1", "r": 2, "s": "o"}], "days": ["2026-12-11"], "tests": []}}
    open('tmp_v8.json', 'w').write(json.dumps(v8))
    await pg.set_input_files('#imp', 'tmp_v8.json'); await pg.wait_for_timeout(200)
    ok('import v8: viser stadfesting', await pg.query_selector('[data-act=importok]') is not None)
    await pg.click('[data-act=importok]'); await pg.wait_for_timeout(150)
    ok('import v8: data henta inn', await pg.evaluate('JSON.parse(localStorage.getItem("matte.v8")).log.length') == 1)
    # nullstill
    await pg.evaluate('MX.APP.go({v:"settings"})'); await pg.wait_for_timeout(80)
    await pg.click('[data-act=nullstill]'); await pg.wait_for_timeout(30)
    ok('nullstill: første trykk ber om stadfesting', 'stadfeste' in await pg.inner_text('[data-act=nullstill]'))
    await pg.click('[data-act=nullstill]'); await pg.wait_for_timeout(150)
    ok('nullstill: alt sletta', await pg.evaluate('JSON.parse(localStorage.getItem("matte.v8")).log.length') == 0)
    # mobilbreidder
    for w in [360, 375, 412]:
        await pg.set_viewport_size({'width': w, 'height': 800})
        for view in ['home', 'chapters', 'tests', 'settings']:
            await pg.evaluate(f'MX.APP.go({{v:"{view}"}})'); await pg.wait_for_timeout(40)
            ov = await pg.evaluate('document.documentElement.scrollWidth - window.innerWidth')
            ok(f'{w}px {view}: ingen vassrett rulling', ov <= 0, ov)
        await pg.evaluate('MX.APP.go({v:"chapter",c:"v4"})'); await pg.wait_for_timeout(40)
        ok(f'{w}px kapittel: ingen vassrett rulling', await pg.evaluate('document.documentElement.scrollWidth - window.innerWidth') <= 0)
        await pg.click('#root [data-act=ov][data-c=v4].btn'); await pg.wait_for_timeout(300)
        ok(f'{w}px øving: ingen vassrett rulling', await pg.evaluate('document.getElementById("ov").scrollWidth - window.innerWidth') <= 0)
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
    await pg.set_viewport_size({'width': 390, 'height': 844})
    # tilgjengelegheit: knappar og felt har namn
    for view in ['home', 'chapters', 'tests', 'settings']:
        await pg.evaluate(f'MX.APP.go({{v:"{view}"}})'); await pg.wait_for_timeout(40)
        bad = await pg.evaluate('''[...document.querySelectorAll("button,input,a")].filter(e=>!(e.getAttribute("aria-label")||e.textContent.trim()||(e.labels&&e.labels.length)||e.type==="hidden"||e.closest("label"))).length''')
        ok(f'{view}: alle kontrollar har tilgjengeleg namn', bad == 0, bad)
    await pg.click('.nav [data-v=home]'); await pg.click('[data-act=dagens]'); await pg.wait_for_timeout(400)
    bad = await pg.evaluate('''[...document.querySelectorAll("#ov button,#ov input")].filter(e=>!(e.getAttribute("aria-label")||e.textContent.trim()||(e.labels&&e.labels.length))).length''')
    ok('øving: alle kontrollar har tilgjengeleg namn', bad == 0, bad)
    small = await pg.evaluate('''[...document.querySelectorAll("#ov button,#ov input")].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<44||r.width<44)}).map(e=>e.textContent.trim().slice(0,12)+":"+Math.round(e.getBoundingClientRect().width)+"x"+Math.round(e.getBoundingClientRect().height))''')
    ok('øving: trykkflater minst 44 px', len(small) == 0, small[:5])
    ok('overlegg er ein dialog med namn', await pg.evaluate('document.getElementById("ov").getAttribute("role")=="dialog" && !!document.getElementById("ovt")'))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(150)
    ok('null JavaScript-feil i konsollen', len(errs) == 0, errs[:5])
    await b.close()
  print('E2E:', sum(1 for r in RES if r[1]), '/', len(RES))
  json.dump(RES, open('e2e_res.json', 'w'))
asyncio.run(main())
