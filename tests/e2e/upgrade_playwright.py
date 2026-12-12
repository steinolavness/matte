"""Oppgraderingstest frå v5.1 til v6.0.
Bruk: 1) Legg dei gamle filene (v5.1) i mappa GAMMAL og start ein server der, t.d. «cd GAMMAL && python3 -m http.server 8911».
      Den gamle index.html må tillate service worker på localhost (sjå dokumentasjonen).
      2) python3 upgrade_playwright.py http://localhost:8911/ GAMMAL NY   (NY = mappa med v6.0-filene)
Krev: pip install playwright && playwright install chromium"""
import asyncio, json, shutil, os, glob
from playwright.async_api import async_playwright
import sys
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8911/'
GAMMAL=sys.argv[2] if len(sys.argv)>2 else 'upg'
NY=sys.argv[3] if len(sys.argv)>3 else '.'
def ok(n,c,i=''): print(('✓ ' if c else '✗ ')+n+(' – '+str(i) if i and not c else ''))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    ctx=await b.new_context(viewport={'width':390,'height':844})
    pg=await ctx.new_page(); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(U); await pg.wait_for_timeout(2500)
    ok('gammal versjon (v5.1) køyrer med service worker', await pg.evaluate('!!navigator.serviceWorker.controller || 1') and 'Hei' in await pg.inner_text('#root'))
    await pg.reload(); await pg.wait_for_timeout(1500)
    ok('gammal SW kontrollerer sida', await pg.evaluate('navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL'))
    print('  cache før:', await pg.evaluate('caches.keys()'))
    # ekte bruk i gammal app: éi øving med eitt feil og eitt rett svar
    await pg.click('[data-ovch]'); await pg.wait_for_timeout(300)
    if await pg.query_selector('#ovi'):
        await pg.fill('#ovi','9999'); await pg.click('[data-ov=check]'); await pg.fill('#ovi','9998'); await pg.click('[data-ov=check]')
    else:
        await pg.click('#ov .choice button'); await pg.wait_for_timeout(50)
        if await pg.query_selector('#ov .choice button:not(.wrong)'): await pg.click('#ov .choice button:not(.wrong)')
    await pg.wait_for_timeout(100); await pg.click('[data-ov=close]'); await pg.wait_for_timeout(200)
    # realistisk historikk (tre veker) i v8-format, saman med det som vart lagra no
    await pg.evaluate('''(()=>{const S=JSON.parse(localStorage.getItem("matte.v8"));const ids=["1.1","1.5","3.1","4.2","5.4","7.4","8.3","9.7","p.geo.pyt","11.2","p.sanns.trekk","p.prog.lokke","12.5","13.1","p.funk.eksp"];const ch={"1.1":"h1","1.5":"h1","3.1":"h2","4.2":"h2","5.4":"h3","7.4":"h5","8.3":"h6","9.7":"h7","p.geo.pyt":"v1","11.2":"v4","p.sanns.trekk":"v5","p.prog.lokke":"v8","12.5":"h3","13.1":"h5","p.funk.eksp":"v7"};const t0=Date.now()-21*864e5;for(let i=0;i<300;i++){const g=ids[i%ids.length];S.log.push({t:t0+i*6e6,g,c:ch[g],r:[2,2,0,1,2][i%5],s:["o","d","t"][i%3]});}
      S.days=[];for(let d=20;d>=1;d--){const x=new Date(Date.now()-d*864e5);S.days.push(x.getFullYear()+"-"+("0"+(x.getMonth()+1)).slice(-2)+"-"+("0"+x.getDate()).slice(-2));}
      S.tests.push({type:"haust",date:S.days[5],ts:t0+5*864e5,ok:7,n:12,grade:4,lo:3,hi:4,sec:1100,items:[]});S.tests.push({type:"eksamen",date:S.days[15],ts:t0+15*864e5,ok:12,n:16,grade:5,lo:4,hi:5,sec:2000,items:[]});S.profile="eksamen";S.theme="dark";localStorage.setItem("matte.v8",JSON.stringify(S));})()''')
    before=await pg.evaluate('localStorage.getItem("matte.v8")'); B=json.loads(before)
    print('  data før: logg', len(B['log']), 'dagar', len(B['days']), 'testar', len(B['tests']))
    # «publiser» v6.0: nye filer over dei gamle (gamle filer ligg att til dei blir sletta)
    for f in ['index.html','sw.js','manifest.webmanifest']: shutil.copy(os.path.join(NY,f),os.path.join(GAMMAL,f))
    shutil.copytree(os.path.join(NY,'js'),os.path.join(GAMMAL,'js'),dirs_exist_ok=True)
    await pg.reload(); await pg.wait_for_timeout(3500)
    print('  etter første last:', await pg.evaluate('navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL'), await pg.evaluate('caches.keys()'))
    await pg.reload(); await pg.wait_for_timeout(1500)
    keys=await pg.evaluate('caches.keys()')
    ok('ny service worker har teke over (berre cache matte-v10)', keys==['matte-v10'], keys)
    ok('ny versjon køyrer (modular lasta)', await pg.evaluate('!!(window.MX && MX.versjon==="6.0")'))
    A=json.loads(await pg.evaluate('localStorage.getItem("matte.v8")'))
    ok('all logg med vidare', len(A['log'])==len(B['log']) and all(a['g']==b['g'] and a['t']==b['t'] and a['r']==b['r'] for a,b in zip(A['log'],B['log'])), (len(A['log']),len(B['log'])))
    ok('dagar og testar med vidare', A['days']==B['days'] and len(A['tests'])==len(B['tests']))
    ok('innstillingar med vidare (profil, tema)', A['profile']=='eksamen' and A['theme']=='dark' and await pg.evaluate('document.documentElement.dataset.theme')=='dark')
    ok('schema migrert til 9', A.get('schema')==9)
    t=await pg.inner_text('#root')
    ok('framsida viser rekkje og historikk', '20 dagar' in t or '🔥 20' in t, t[:200])
    # utan nett
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_timeout(1500)
    ok('utan nett: appen lastar', 'Dagens fem' in await pg.inner_text('#root'))
    await pg.click('[data-act=dagens]'); await pg.wait_for_timeout(800)
    ok('utan nett: oppgåvekoden er lagra og dagens fem startar', await pg.evaluate('!!(window.__mxOkt && window.__mxOkt())'))
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200)
    await pg.evaluate('MX.APP.go({v:"tests"})'); await pg.wait_for_timeout(100); await pg.click('[data-act=test][data-t=eksamen]'); await pg.wait_for_timeout(600)
    ok('utan nett: mini-eksamen startar', await pg.evaluate('document.querySelectorAll("#ov .tdots button").length')==16)
    await ctx.set_offline(False)
    ok('ingen JavaScript-feil', len(errs)==0, errs[:3])
    await b.close()
asyncio.run(main())
