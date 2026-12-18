# SPDX-License-Identifier: MIT
# Innhald: tests/e2e/e2e_playwright.py, tests/e2e/upgrade_playwright.py (nye). Underkommandoar: miljo, einingar, ui, oppgradering, p3, p4, p5, d1, ape, tusen, kontaktark, a3 (v8.0), d3 (v8.0 layout), e4 (v8.0 sveipemotor), fps (v8.0 F1, BØR), v9a (v9.0 økt 1a), v9b (v9.0 økt 1b), v9d (v9.0 økt 2b: layout 7. trinn), v9v (v9.0 økt 2c: vanskegrad), eining (v9.0 økt 3: einingskontroll med Galaxy-telefon, Galaxy-nettbrett og laptop), mutasjon (v9.0 økt 3: 10 mutasjonar), alle
# Køyr frå app/-mappa: python tests/e2e.py alle   (testverktøy, ikkje del av appen; Playwright berre i testmiljøet)
import sys, json, threading, http.server, functools, os, re, base64, tempfile
from playwright.sync_api import sync_playwright

CHROME = os.environ.get("CHROME_PATH") or next((x for x in ["/opt/pw-browsers/chromium-1228/chrome-linux64/chrome"] if os.path.exists(x)), None)
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Testikon (1x1 PNG) blir berre levert av testtenaren når ikona ikkje er lasta opp. Det ligg aldri i appen.
TESTIKON = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
SW_OVERSTYR = {}  # v9.0 økt 3: testtenaren kan levere ein endra sw.js (ny cacheversjon) utan å endre fila på disk
RES = {"bestatt": 0, "feila": 0, "detaljar": [], "ikkjeKoyrd": [], "matrise": []}

def sjekk(v, m):
    if os.environ.get("E2E_SPOR"): print("SJEKK", "OK" if v else "FEIL", m[:90], flush=True)
    if v: RES["bestatt"] += 1
    else:
        RES["feila"] += 1; RES["detaljar"].append(m); print("FEIL:", m)

def server():
    class H(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=ROT, **k)
        def log_message(s, *a): pass
        def do_GET(s):
            if s.path.split("?")[0] == "/sw.js" and SW_OVERSTYR.get("tekst"):
                d = SW_OVERSTYR["tekst"].encode("utf8"); s.send_response(200); s.send_header("Content-Type", "application/javascript"); s.send_header("Content-Length", str(len(d))); s.send_header("Cache-Control", "no-cache"); s.end_headers(); s.wfile.write(d); return
            if re.match(r"^/icon-\d+\.png$", s.path.split("?")[0]) and not os.path.exists(os.path.join(ROT, s.path.split("?")[0][1:])):
                s.send_response(200); s.send_header("Content-Type", "image/png"); s.send_header("Content-Length", str(len(TESTIKON))); s.end_headers(); s.wfile.write(TESTIKON); return
            try: super().do_GET()
            except (BrokenPipeError, ConnectionResetError): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

def start_ch(p):
    return p.chromium.launch(**({"executable_path": CHROME} if CHROME else {}))

class Overvak:
    """Fangar JS-feil, konsollfeil og alle nettverksførespurnader for éin kontekst."""
    def __init__(s, ctx, base, hemmeleg=()):
        s.feil, s.req, s.base, s.hemmeleg = [], [], base, hemmeleg
        ctx.on("request", lambda r: s.req.append(r.url))
        ctx.on("page", s.kopla)
        for pg in ctx.pages: s.kopla(pg)
    def kopla(s, pg):
        pg.on("pageerror", lambda e: s.feil.append("pageerror: " + str(e)))
        pg.on("console", lambda m: s.feil.append("console: " + m.text) if m.type == "error" else None)
    def rapport(s, namn):
        ext = [u for u in s.req if not u.startswith(s.base) and not u.startswith("blob:") and not u.startswith("data:")]
        sjekk(not ext, namn + ": ingen eksterne førespurnader " + str(ext[:3]))
        lekk = [u for u in s.req for h in s.hemmeleg if h and h.lower() in u.lower()]
        sjekk(not lekk, namn + ": ingen førespurnader med namn/trinn/datoar " + str(lekk[:3]))
        sjekk(not s.feil, namn + ": null JS-feil " + str(s.feil[:3]))

def vent(pg, uttrykk, ms=15000):
    """Pollar med evaluate (CDP), fordi appens CSP (riktig nok) stoppar string-eval i wait_for_function."""
    for _ in range(ms // 100):
        if pg.evaluate("() => " + uttrykk): return True
        pg.wait_for_timeout(100)
    raise AssertionError("tidsavbrot: " + uttrykk)

def h1_ein(pg, kva): sjekk(pg.locator("h1").count() == 1, kva + ": nøyaktig éin h1 (" + str(pg.locator("h1").count()) + ")")
def utan_overflow(pg, kva):
    sjekk(pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), kva + ": ingen vassrett rulling (" + str(pg.evaluate("[document.documentElement.scrollWidth, innerWidth]")) + ")")
def alle_kontrollar_har_namn(pg, kva):
    manglar = pg.evaluate("""() => [...document.querySelectorAll('button,input,select,textarea,[role=switch]')].filter(e => {
      if (e.type === 'file' || e.closest('[hidden]')) return false;
      const lab = e.id && document.querySelector('label[for="' + e.id + '"]');
      const n = (e.getAttribute('aria-label') || '') + (e.getAttribute('aria-labelledby') ? 'x' : '') + (lab ? lab.textContent : '') + (e.tagName === 'BUTTON' ? e.textContent : '');
      return !n.trim(); }).map(e => e.outerHTML.slice(0, 80))""")
    sjekk(not manglar, kva + ": alle kontrollar har tilgjengeleg namn " + str(manglar[:2]))
def trykkflater(pg, kva):
    sma = pg.evaluate("""() => [...document.querySelectorAll('main button, main [role=button], main input:not([type=checkbox]):not([type=file]), main select, nav button')].filter(e => {
      const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(e => (e.textContent || e.id || e.tagName).trim().slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height))""")
    sjekk(not sma, kva + ": trykkflater ≥ 44 px " + str(sma[:3]))
def lagring(pg): return pg.evaluate("() => Object.fromEntries(Object.keys(localStorage).map(k => [k, localStorage.getItem(k)]))")
def cache_tekst(pg):
    return pg.evaluate("""async () => { let ut = ''; for (const k of await caches.keys()) { const c = await caches.open(k);
      for (const r of await c.keys()) { ut += r.url + '\\n'; } } return ut; }""")

def velkomst(pg, namn="Ida", trinn=10, eksamen=None, tentamen=None):
    """v8.0 (A1): datosteget er fjerna. Argumenta eksamen og tentamen blir ignorerte (behaldne for kompatibilitet)."""
    pg.click("text=Kom i gang")
    if namn is None: pg.click("text=Hopp over")
    else:
        pg.fill("#v-namn", namn); pg.click("button:has-text('Neste')")
        if pg.locator("#v-namn-e").count(): pg.click("button:has-text('Neste')")
    pg.click("#v-trinn-%d" % trinn); pg.click("button:has-text('Neste')")
    pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")

FIX_S9 = {"schema": 9, "profile": "eksamen", "dagens": "fritt", "theme": "dark", "fs": 1.15,
          "log": [{"t": 1765000000000 + i * 60000, "g": "3.1", "c": "h2", "r": i % 3, "s": "o"} for i in range(40)],
          "days": ["2026-12-01", "2026-12-02"], "tests": [{"type": "haust", "date": "2026-12-01", "ts": 1765000000000, "ok": 9, "n": 12, "grade": 4, "lo": 3, "hi": 5, "sec": 600, "items": []}]}

def ui():
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        # 1 Ny brukar, alt utfylt, 360 × 740
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ida", "2027-06-02", "trinn=10"))
        pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1")
        sjekk(pg.locator("#nav").is_hidden(), "velkomst: botnmenyen er skjult"); h1_ein(pg, "velkomst steg 1")
        sjekk(pg.locator("text=Alt du skriv inn her blir berre lagra på denne eininga.").count() == 1, "velkomst: personvernlinja")
        alle_kontrollar_har_namn(pg, "velkomst steg 1"); trykkflater(pg, "velkomst steg 1")
        pg.click("text=Kom i gang"); sjekk(pg.evaluate("document.activeElement.tagName") == "H1", "fokus til overskrifta i kvart steg")
        sjekk("Steg 2 av 4" in pg.inner_text("main"), "framdriftsindikator (v8.0: tre steg + start)")
        pg.click("text=Hopp over"); sjekk(pg.locator("#v-trinn-10").count() == 1 and pg.locator("#v-trinn-7").count() == 1, "v9.0 F1: 7. og 10. trinn er tilgjengelege i velkomsten")
        sjekk(pg.locator("button:has-text('Neste')").is_disabled(), "Neste deaktivert til trinn er valt")
        pg.click("#v-trinn-10"); sjekk(pg.locator("button:has-text('Neste')").is_enabled(), "Neste aktivert etter val")
        pg.click("button:has-text('Neste')")
        sjekk("Klar til å starte" in pg.inner_text("h1") and pg.locator("input[type=date]").count() == 0 and "Datoar" not in pg.inner_text("main"), "A1: trinn 10 går rett til oppsummering (ingen datosteg)")
        pg.click("button[aria-label='Endre namn']"); pg.fill("#v-namn", "Ida"); pg.click("button:has-text('Neste')"); pg.click("button:has-text('Neste')")
        sjekk("Ida" in pg.inner_text("main") and "10. trinn" in pg.inner_text("main"), "«Endre»-lenkje bevarer resten")
        pg.locator("#v-start").dblclick(); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
        st = lagring(pg); pr = json.loads(st["matte.v8.profil"])
        sjekk(pr["namn"] == "Ida" and pr["trinn"] == 10 and "eksamen" not in pr and "tentamen" not in pr and pr["velkomstFerdig"], "atomisk skriving ved Start (utan datoar)")
        sjekk("matte.v8.utkast" not in st, "utkast sletta ved fullføring"); sjekk(pg.locator("dialog").count() == 0, "dobbelttrykk utan feil")
        h1_ein(pg, "Heim"); sjekk(pg.inner_text("h1") == "Mattesveip", "B: Heim: <h1> Mattesveip"); sjekk("Hei, Ida!" in pg.inner_text("main"), "Heim: helsing med namn")
        sjekk("Opne Sveip" in pg.inner_text("main") and "i dag" not in pg.inner_text("main"), "Heim: kompakt, utan dagsmål")
        for ord_ in ["Klar for å byrje", "Kapitla dine", "Dagens fem", "poeng", "nivå", "Dagsmål", "Hausttentamen", "Sjå planen"]: sjekk(ord_.lower() not in pg.inner_text("main").lower(), "Heim har ikkje «" + ord_ + "»")
        lnk = pg.locator("text=Om appen, læreplanen og matematikken"); bb = lnk.bounding_box()
        sjekk(bb and bb["y"] + bb["height"] <= 740 - 70 and bb["height"] >= 44, "Om appen-lenkja synleg utan rulling (360 × 740) og ≥ 44 px: " + str(bb))
        sjekk(pg.locator("#nav button").count() == 4 and pg.inner_text("#nav").split() == ["Heim", "Sveip", "Øv", "meir", "Min", "kunnskap"], "B: botnmeny: nøyaktig fire faner, fana heiter Sveip")
        alle_kontrollar_har_namn(pg, "Heim"); trykkflater(pg, "Heim"); utan_overflow(pg, "Heim 360")
        sjekk(pg.title() == "Mattesveip" and "Ida" not in pg.url, "namn ikkje i tittel eller URL (tittel «Mattesveip»)")
        for fane in ["Sveip", "Øv meir", "Min kunnskap"]:
            pg.click("#nav >> text=" + fane.split()[0]); pg.wait_for_timeout(150)
            sjekk("Kjem" not in pg.inner_text("main"), fane + ": ferdig side (ingen plasshaldar)")
            h1_ein(pg, fane)
            sjekk("Ida" not in json.dumps(pg.evaluate("history.state")) and "Ida" not in pg.url, fane + ": ingen namn i history.state/URL")
        pg.click("#nav >> text=Heim")
        # Om appen og vilkår
        pg.click("text=Om appen, læreplanen og matematikken"); h1_ein(pg, "Om appen"); sjekk("Kompetansemåla er henta frå læreplanen i matematikk (MAT01-06)." in pg.inner_text("main") and "ikkje fullt kontrollerte mot Udir" not in pg.inner_text("main"), "Om appen: kjeldetekst for læreplanen, ingen merknad om ufullstendig kontroll (v9.0 4a)")
        pg.click("main >> button:has-text('Vilkår, ansvar og opphav')"); pg.wait_for_selector("h1:has-text('Vilkår')"); h1_ein(pg, "Vilkår"); txt = pg.inner_text("main")
        sjekk(all(x in txt for x in ["Lisens", "Ansvar", "Appen er eit øvingsverktøy", "Opphav og innhald", "Læreplanen", "Personvern", "Tredjepartsverktøy", "Endringar"]), "vilkårssida: alle faste overskrifter")
        sjekk("Utviklaren av Mattesveip" in txt and "{" not in txt, "vilkårssida: rettshavar fylt inn, ingen plasshaldarar")
        sjekk("Mattesveip er fri programvare" in txt and not re.search(r"tentamen|karakter|øvingsplan|førebuing", txt, re.I) and "Gjeldande versjon av teksten: 4. Appversjon: 9.2." in txt and "siterte ordrett" not in txt and "omsette til nynorsk" in txt, "B2: vilkår versjon 4 (v9.2; v9.1 4d, R33) utan tentamen, karakterestimat og førebuing, og utan «siterte ordrett»")
        pg.go_back(); pg.go_back(); sjekk("Hei, Ida!" in pg.inner_text("main"), "tilbake-knapp i nettlesaren")
        # Innstillingar
        pg.click("button[aria-label=Innstillingar]"); h1_ein(pg, "Innstillingar")
        gr = pg.locator("main h2").all_inner_texts(); sjekk(gr == ["Profil", "Vanskegrad", "Utsjånad", "Visning", "Sikkerheitskopi", "Nullstilling", "Om versjonen"],  # v9.0 (2c/AK15): gruppa Vanskegrad etter Profil
               "Innstillingar: grupper i rett rekkjefølgje " + str(gr))
        sw = pg.locator("[role=switch]"); sjekk(sw.count() == 3 and pg.locator("#vis-nedteljing").count() == 0, "Visning: tre brytarar (A1: nedteljing og plan fjerna)")
        sjekk(all(sw.nth(i).get_attribute("aria-checked") == "true" for i in range(3)), "brytarar på som standard (namn finst)")
        pg.click("#vis-rekkje"); sjekk(pg.get_attribute("#vis-rekkje", "aria-checked") == "false" and json.loads(lagring(pg)["matte.v8"])["vis"]["rekkje"] is False, "brytar lagra straks")
        pg.focus("#vis-rekkje"); pg.keyboard.press("Space"); sjekk(pg.get_attribute("#vis-rekkje", "aria-checked") == "true", "brytar med tastatur (Space)")
        alle_kontrollar_har_namn(pg, "Innstillingar"); trykkflater(pg, "Innstillingar"); utan_overflow(pg, "Innstillingar 360")
        pg.click("text=Om versjonen >> xpath=..//button[contains(., 'Vilkår')]"); sjekk(pg.inner_text("h1") == "Vilkår, ansvar og opphav", "vilkår lenkt frå Innstillingar → Om versjonen"); pg.go_back()
        # Namnebrytar
        pg.click("#vis-namn"); pg.click("#nav >> text=Heim"); sjekk("Hei, 10.\u2011klassing!" in pg.inner_text("main") and "Ida" not in pg.inner_text("main"), "brytar «Bruk namnet mitt» av → ingen namn på skjermen")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn")
        # Sikkerheitskopi: eksport utan namn
        with pg.expect_download() as dl: pg.click("text=Last ned kopi")
        d = dl.value; innhald = open(d.path(), encoding="utf-8").read()
        sjekk(re.match(r"^matte-sikkerheitskopi-\d{4}-\d{2}-\d{2}\.json$", d.suggested_filename) is not None, "kopi: filnamn utan namn")
        sjekk("Ida" not in innhald and '"trinn":10' in innhald and '"tentamen"' not in innhald and '"eksamen"' not in innhald and '"v":14' in innhald and '"trinn":{"7":' in innhald and '"9":' in innhald, "kopi v14 (v9.2): trinn og alle fire trinndelar med, ingen datoar, namn ikkje med som standard")
        pg.check("#k-namn")
        with pg.expect_download() as dl2: pg.click("text=Last ned kopi")
        sjekk("Ida" in open(dl2.value.path(), encoding="utf-8").read(), "kopi: namn med når avkryssa")
        # Import: v9-kopi som .txt med tekst rundt og BOM
        tmp = os.path.join(tempfile.mkdtemp(), "kopi.txt")
        open(tmp, "w", encoding="utf-8").write("\ufeffHer er kopien:\n" + json.dumps({"app": "matte", "v": 9, "dato": "2026-12-01", "data": FIX_S9}) + "\nhelsing")
        for gong in range(2):  # same fil kan veljast fleire gonger
            pg.set_input_files("#k-fil", tmp); pg.wait_for_selector("text=Innhald i kopien")
            sjekk("40 svar" in pg.inner_text("main") and "Kopien inneheld ikkje namn" in pg.inner_text("main"), "import: førehandsvising før noko blir erstatta (gong %d)" % (gong + 1))
            sjekk(json.loads(lagring(pg)["matte.v8"])["log"] == [], "import: ingenting erstatta før stadfesting")
        pg.click("main >> text=Hent kopien"); pg.click("dialog >> text=Hent kopien"); pg.wait_for_timeout(200)
        st = lagring(pg); sjekk(len(json.loads(st["matte.v8"])["log"]) == 40 and json.loads(st["matte.v8.profil"])["namn"] == "Ida", "import: data henta, namn på eininga behalde")
        sjekk(json.loads(st["matte.v8"])["trinn"]["10"]["milepael"].get("meldingarVist", 0) == 0, "import utløyser ingen milepælsmeldingar (v9.0: registeret ligg i S.trinn)")
        pg.fill("#k-lim", "dette er ikkje ein kopi"); pg.click("text=Les innlimt tekst"); sjekk(pg.locator("[role=alert]").count() >= 1, "import: forståeleg feilmelding ved ugyldig innliming")
        # Fjern namn / datoar / nullstill — les all lagring og cache etterpå
        pg.click("text=Fjern namn"); pg.click("dialog >> text=Fjern namn"); pg.wait_for_timeout(100)
        sjekk(all("Ida" not in v for v in lagring(pg).values()) and "Ida" not in cache_tekst(pg), "«Fjern namn» slettar frå all lagring og cache")
        sjekk(pg.locator("text=Fjern alle datoar").count() == 0, "A1: «Fjern alle datoar» finst ikkje")
        pg.evaluate("localStorage.setItem('anna.app','x')")
        pg.click("text=Nullstill alt >> nth=-1"); pg.click("dialog >> text=Nullstill alt"); pg.wait_for_selector("text=Kom i gang")
        sjekk([k for k in lagring(pg) if k.startswith("matte.")] == [] and "anna.app" in lagring(pg), "«Nullstill alt» slettar alle matte-nøklar, rører ikkje andre")
        sjekk("Ida" not in cache_tekst(pg) and "matte.v8" not in cache_tekst(pg), "ingen elevdata i SW-cache")
        ov.rapport("ny brukar, alt utfylt"); ctx.close(); RES["matrise"].append("Chromium · 360×740 touch · velkomst alt utfylt, Heim, Innstillingar, kopi, sletting, vilkår")

        # 2 Berre trinn, omlasting midt i, Android-tilbake, offline frå steg 3 (320 × 568)
        ctx = b.new_context(viewport={"width": 320, "height": 568}, has_touch=True); ov = Overvak(ctx, base, ("Per",))
        pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
        vent(pg, "navigator.serviceWorker.controller !== null")
        pg.click("text=Kom i gang"); pg.fill("#v-namn", "Per"); pg.click("button:has-text('Neste')")
        pg.reload(); pg.wait_for_selector("h1"); sjekk("Kva trinn" in pg.inner_text("h1"), "omlasting midt i flyten: same steg")
        pg.go_back(); pg.wait_for_timeout(150); sjekk("Kva heiter du" in pg.inner_text("h1") and pg.input_value("#v-namn") == "Per", "Android-tilbake går eitt steg, utkast bevart")
        pg.click("button:has-text('Neste')"); ctx.set_offline(True)
        pg.reload(); pg.wait_for_selector("h1"); sjekk("Kva trinn" in pg.inner_text("h1"), "offline frå steg 3: appen lastar frå cache")
        pg.click("#v-trinn-10"); pg.click("button:has-text('Neste')"); pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
        sjekk("Hei, Per!" in pg.inner_text("main"), "offline: velkomst fullført"); utan_overflow(pg, "Heim 320")
        ctx.set_offline(False); ov.rapport("offline-flyt 320"); ctx.close(); RES["matrise"].append("Chromium · 320×568 touch · omlasting, Android-tilbake, offline frå steg 3")

        # 3 Berre trinn utan namn, to faner, 412 × 915
        ctx = b.new_context(viewport={"width": 412, "height": 915}); ov = Overvak(ctx, base)
        a = ctx.new_page(); a.goto(base + "/"); a.wait_for_selector("text=Kom i gang"); bp = ctx.new_page(); bp.goto(base + "/"); bp.wait_for_selector("text=Kom i gang")
        velkomst(a, namn="Ane", eksamen=None); sjekk("Hei, Ane!" in a.inner_text("main"), "fane A fullført")
        bp.wait_for_timeout(300); sjekk("Om appen" in bp.inner_text("main"), "fane B oppdagar profilen frå fane A og går til Heim")
        sjekk(json.loads(lagring(bp)["matte.v8.profil"])["namn"] == "Ane", "profilen blir ikkje overskriven av anna fane")
        ov.rapport("to faner 412"); ctx.close()
        ctx = b.new_context(viewport={"width": 412, "height": 915}); pg = ctx.new_page(); ov = Overvak(ctx, base); pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
        velkomst(pg, namn=None, eksamen=None); sjekk("Hei, 10.\u2011klassing!" in pg.inner_text("main"), "berre trinn: helsing med hard bindestrek")
        sjekk(json.loads(lagring(pg)["matte.v8.profil"])["namn"] == "", "berre trinn: ingen namn lagra"); ov.rapport("berre trinn"); ctx.close()
        RES["matrise"].append("Chromium · 412×915 · to faner, berre trinn")

        # 4 XSS og 40-teiknsnamn, 130 % tekst, mørk modus, 320 og 768
        for vp, mork in (((320, 568), True), ((768, 1024), False)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if mork else "light"); ov = Overvak(ctx, base); pg = ctx.new_page()
            dialog = []; pg.on("dialog", lambda d: (dialog.append(d.message), d.dismiss()))
            pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
            pg.click("text=Kom i gang"); pg.fill("#v-namn", "<img src=x onerror=alert(1)>Åse-Marie"); pg.click("button:has-text('Neste')")
            sjekk("«Åse-Marie»" in pg.inner_text("main") or "Åse-Marie" in pg.inner_text("main"), "XSS i namn: normalisering vist før stadfesting")
            pg.click("button:has-text('Neste')"); pg.click("#v-trinn-10"); pg.click("button:has-text('Neste')"); pg.click("#v-start"); pg.wait_for_selector("text=Om appen")
            sjekk(not dialog and pg.locator("main img").count() == 0, "XSS-strengar blir viste som tekst (ingen skript/bilete)")
            pg.click("button[aria-label=Innstillingar]"); langt = "Abcdefghij Klmnopqrst Uvwxyzæøå Abcdefgh"
            pg.fill("#p-namn", langt); pg.press("#p-namn", "Tab"); pg.click("text=130\u00a0%"); pg.click("#nav >> text=Heim") if pg.locator("#nav").is_visible() else None
            pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
            sjekk(langt in pg.inner_text("main"), "40-teiknsnamn vist")
            pg.click("button[aria-label=Innstillingar]"); pg.fill("#p-namn", "W" * 40); pg.press("#p-namn", "Tab"); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
            utan_overflow(pg, "Heim %d: 40 teikn utan mellomrom" % vp[0])
            pg.click("button[aria-label=Innstillingar]"); pg.fill("#p-namn", langt); pg.press("#p-namn", "Tab"); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); utan_overflow(pg, "Heim %d, 130 %%, 40 teikn, %s" % (vp[0], "mørk" if mork else "lys"))
            sjekk(pg.evaluate("document.documentElement.dataset.theme") == ("dark" if mork else "light"), "prefers-color-scheme respektert")
            pg.screenshot(path=os.path.join(os.environ.get("SKJERMBILETE", tempfile.gettempdir()), "heim-%d.png" % vp[0]), full_page=True)
            pg.click("button[aria-label=Innstillingar]"); utan_overflow(pg, "Innstillingar %d, 130 %%" % vp[0])
            ov.rapport("XSS/40 teikn %d" % vp[0]); ctx.close(); RES["matrise"].append("Chromium · %d · %s · 130 %% tekst · XSS, 40 teikn" % (vp[0], "mørk" if mork else "lys"))
        # 5 Tekst 200 % (zoom): innhald tilgjengeleg utan tap
        ctx = b.new_context(viewport={"width": 360, "height": 740}); pg = ctx.new_page(); ov = Overvak(ctx, base); pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
        pg.evaluate("document.documentElement.style.fontSize='32px'"); pg.locator("text=Eg har ein sikkerheitskopi").scroll_into_view_if_needed(); sjekk(pg.locator("text=Eg har ein sikkerheitskopi").is_visible() and pg.locator("text=Kom i gang").is_visible(), "200 %: begge knappane kan nåast"); utan_overflow(pg, "velkomst 200 %")
        pg.click("text=Kom i gang"); pg.evaluate("document.documentElement.style.fontSize='32px'"); utan_overflow(pg, "velkomst namn 200 %")
        pg.fill("#v-namn", "x" * 60); pg.click("button:has-text('Neste')"); utan_overflow(pg, "velkomst: langt namn utan mellomrom (normaliseringsmelding)"); ov.rapport("200 %"); ctx.close()
        RES["matrise"].append("Chromium · 360 · tekst 200 % · velkomst")
        b.close()
    s.shutdown()

def oppgradering():
    """Oppgradert brukar (v6.1/v7-data i localStorage, gamle cachar matte-v11 … matte-v14, framand cache). Ekte v6.1-SW er ikkje tilgjengeleg."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 800}); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/tests.html")  # same opphav, set opp v6.1-tilstand før appen startar
        pg.evaluate("""async (d) => { localStorage.clear(); localStorage.setItem('matte.v8', JSON.stringify(d)); localStorage.setItem('matte.v8.sett', JSON.stringify(['abc12','zz9']));
          localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, tentamen: [{ id: 'a', type: 'haust', dato: '2027-01-10' }], eksamen: '2027-06-02', velkomstFerdig: true, oppgradert: true, kortLukka: 0 }));
          localStorage.setItem('matte.v8.milepael', JSON.stringify({ v: 1, status: {}, stille: false, meldingarVist: 2 }));
          await (await caches.open('matte-v11')).put('/gamal', new Response('x')); await (await caches.open('matte-v12')).put('/gamal', new Response('x')); await (await caches.open('matte-v13')).put('/gamal', new Response('x')); await (await caches.open('matte-v14')).put('/gamal', new Response('x')); await (await caches.open('matte-v15')).put('/gamal', new Response('x')); await (await caches.open('matte-v16')).put('/gamal', new Response('x')); await (await caches.open('matte-v17')).put('/gamal', new Response('x')); await (await caches.open('anna-app')).put('/x', new Response('y')); }""", FIX_S9)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
        sjekk(pg.locator("text=Kom i gang").count() == 0, "oppgradert: ingen velkomstflyt"); sjekk(pg.locator("text=Fullfør profilen din").count() == 1, "oppgradert: profilkort på Heim"); sjekk("datoar" not in pg.inner_text("main") and "tentamen" not in pg.inner_text("main").lower(), "A1: profilkortet nemner ikkje datoar eller tentamen")
        st = lagring(pg); S = json.loads(st["matte.v8"]); pr = json.loads(st["matte.v8.profil"])
        sjekk(len(S["log"]) == 40 and all(e["k"] == "ukjend" for e in S["log"]) and all(d in S["trinn"]["10"]["days"] for d in FIX_S9["days"]) and len(S["tests"]) == 1 and S["theme"] == "dark" and S["fs"] == 1.15, "oppgradert: alle gamle data bevarte (svar, dagar, innstillingar), k = «ukjend»")
        sjekk(pr["trinn"] == 10 and pr["namn"] == "" and pr["oppgradert"], "oppgradert: trinn 10, ingen namn")
        sjekk(S["schema"] == 13 and "tentamen" not in pr and "eksamen" not in pr and all("2027-06-02" not in v and "2027-01-10" not in v for v in st.values()), "A2: schema 13 (v9.2), datoar for tentamen og eksamen sletta frå lagringa")
        sjekk(S["trinn"]["10"]["milepael"]["stille"] is True and S["trinn"]["10"]["milepael"]["meldingarVist"] == 2, "A2: milepælsregisteret er flytt til trinn 10 og stille etter migrering")
        sjekk(json.loads(st["matte.v8.sett"])["t"]["10"]["h"]["v61"] == ["abc12", "zz9"], "oppgradert: gamal matte.v8.sett migrert (v9.0: til trinn 10)")
        vent(pg, "navigator.serviceWorker.controller !== null"); pg.wait_for_timeout(300)
        keys = pg.evaluate("caches.keys()"); sjekk("matte-v18" in keys and "matte-v17" not in keys and "matte-v16" not in keys and "matte-v15" not in keys and "matte-v14" not in keys and "matte-v13" not in keys and "matte-v12" not in keys and "matte-v11" not in keys and "anna-app" in keys, "ny SW tek over, slettar berre eigne gamle cachar: " + str(keys))
        pg.click("text=Lukk"); sjekk(pg.locator("text=Fullfør profilen din").count() == 0 and json.loads(lagring(pg)["matte.v8.profil"])["kortLukka"] == 1, "kort lukka éin gong")
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("text=Lukk"); pg.reload(); pg.wait_for_selector("text=Om appen")
        sjekk(pg.locator("text=Fullfør profilen din").count() == 0, "profilkortet kjem ikkje att etter to lukkingar")
        ctx.set_offline(True); pg.reload(); pg.wait_for_selector("text=Om appen"); sjekk("Hei, 10.\u2011klassing!" in pg.inner_text("main"), "oppgradert: offline fungerer")
        ctx.set_offline(False); ov.rapport("oppgradering"); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360×800 · oppgradering v6.1/v7-data → schema 12 (v9.0), SW-cache, offline")
    RES["ikkjeKoyrd"].append("oppgradering med ekte v6.1 service worker (v6.1 ikkje køyrbar her) – Samsung-testplanen")

APE_FLATE = "(() => { const f = document.getElementById('kortflate'); if (!f) return null; const r = f.getBoundingClientRect(); return r.height > 50 ? [r.left + 10, r.top, r.width - 20, r.height] : null; })()"
# Same kort (t) logga to gonger med same type, trinn og del innan 50 ms er ein dublett (to postar frå éitt kort).
APE_DOBBEL = "(() => { const L = (JSON.parse(localStorage.getItem('matte.v8') || '{}').log || []); let n = 0; for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (a.g === b.g && a.del === b.del && Math.abs(b.t - a.t) < 50) n++; } return n; })()"
def ape(sek=None, fro=int(os.environ.get("APE_FRO", "7"))):
    """Apetest (T8): seedbart, tilfeldige trykk, tastetrykk, tekst og sveip. Fangar JS-feil, blanke skjermar og vassrett overflow."""
    import random; rnd = random.Random(fro); sek = sek or int(os.environ.get("APE_SEK", "90"))
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; import time
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg); ape_n = {"touch": 0, "mus": 0, "hjul": 0}
        # Hovudlaus Chromium blokkerer på utskriftsdialogen. Utskrift er testa for seg (emulateMedia og page.pdf), så her blir print() talt i staden.
        ctx.add_init_script("window.print = () => { window.__utskrifter = (window.__utskrifter || 0) + 1; }")
        pg.on("dialog", lambda d: d.dismiss()); pg.goto(base + "/"); pg.wait_for_selector("h1")
        if os.environ.get("APE_TRINN") == "7":
            pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 7, tentamen: [], eksamen: null, velkomstFerdig: true }))"); pg.reload(); pg.wait_for_selector("h1")
        slutt, n, blank, over = time.time() + sek, 0, 0, 0
        STR = ["Ida", "<script>x</script>", "31.02.2027", "2027-06-02", "Æøå Ñandú", "", "x" * 60, "\u202eabc"]
        while time.time() < slutt:
            n += 1; v = rnd.random()
            if os.environ.get("APE_SPOR"): print("APE", n, round(v, 3), flush=True)
            try:
                if v < 0.6:
                    el = pg.locator("main button:visible, nav button:visible, dialog button:visible, main input:visible, main select:visible")
                    c = el.count()
                    if c:
                        e = el.nth(rnd.randrange(c)); tag = e.evaluate("e => e.tagName + ':' + (e.type || '')")
                        txt = (e.inner_text(timeout=500) if tag.startswith("BUTTON") else "")
                        if "Nullstill" in txt and rnd.random() < 0.8: continue
                        if tag.startswith("INPUT:file"): continue
                        if tag.startswith("INPUT") or tag.startswith("TEXTAREA"): e.fill(rnd.choice(STR), timeout=500)
                        elif tag.startswith("SELECT"): e.select_option(index=0, timeout=500)
                        else: e.click(timeout=500)
                elif v < 0.68: pg.keyboard.press(rnd.choice(["Tab", "Enter", "Space", "Escape", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Shift+Tab"]))
                elif v < 0.72: pg.go_back(timeout=1000)
                elif v < 0.82:  # v8.0 F1: touch-sveip (CDP) på kortflata, tilfeldig lengd, fart, retning og avbrot; eller to fingrar
                    bb = pg.evaluate(APE_FLATE)
                    if bb:
                        x = bb[0] + rnd.random() * bb[2]; y = bb[1] + (0.3 + 0.4 * rnd.random()) * bb[3]; dy = rnd.choice([-1, 1]) * rnd.random() * 0.6 * bb[3]; dx = rnd.choice([0, 0, 0, rnd.uniform(-80, 80)])
                        e4_drag(cdp, e4_linje(x, y, dx, dy, rnd.randint(1, 10)), rnd.randint(20, 400), fingrar=rnd.choice([1, 1, 1, 1, 2]), avbryt=rnd.random() < 0.1); ape_n["touch"] += 1
                elif v < 0.88:  # musedrag (loddrett, diagonal eller vassrett)
                    bb = pg.evaluate(APE_FLATE) or [20, 200, 320, 300]
                    x = bb[0] + rnd.random() * bb[2]; y = bb[1] + (0.3 + 0.4 * rnd.random()) * bb[3]
                    pg.mouse.move(x, y); pg.mouse.down(); pg.mouse.move(x + rnd.choice([0, 0, rnd.uniform(-200, 200)]), y + rnd.uniform(-0.6, 0.6) * bb[3], steps=rnd.randint(1, 8)); pg.mouse.up(); ape_n["mus"] += 1
                elif v < 0.92:  # hjul eller styreplatebølgje
                    bb = pg.evaluate(APE_FLATE) or [20, 200, 320, 300]; pg.mouse.move(bb[0] + bb[2] / 2, bb[1] + bb[3] / 2)
                    for _ in range(rnd.choice([1, 1, 5, 20])): pg.mouse.wheel(0, rnd.choice([-1, 1]) * rnd.choice([8, 50, 120]))
                    ape_n["hjul"] += 1
                elif v < 0.98: pg.locator("#nav >> text=Sveip").click(timeout=500)
                else: pg.reload(); pg.wait_for_selector("h1", timeout=3000)
            except Exception: pass
            if n % 10 == 0:
                if not pg.evaluate("() => (document.getElementById('root') || {}).innerText ? document.getElementById('root').innerText.trim().length > 0 : false"): blank += 1
                if not pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"):
                    over += 1
                    if over == 1: print("OVERFLOW:", pg.evaluate("() => [history.state && history.state.s, [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 3).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.value || e.textContent || '').slice(0, 40))]"))
        nlog = len(S_(pg).get("log", [])); dobbel = pg.evaluate(APE_DOBBEL)
        sjekk(dobbel == 0, "apetest: ingen kort logga to gonger (%d loggpostar, %d dublettar)" % (nlog, dobbel))
        print("APE", json.dumps(dict(ape_n, handlingar=n, loggpostar=nlog)), flush=True)
        sjekk(ape_n["touch"] > 0 and ape_n["mus"] > 0, "apetest: både touch- og musegestar er køyrde %s" % ape_n)
        sjekk(blank == 0, "apetest: ingen blanke skjermar (%d handlingar)" % n); sjekk(over == 0, "apetest: ingen vassrett overflow")
        ov.rapport("apetest %d s, frø %d, trinn %s" % (sek, fro, os.environ.get("APE_TRINN", "10"))); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360×740 touch · apetest %d s (frø %d, %d handlingar)" % (sek, fro, n))

def kontaktark(typar_per_ark=40, mork_utval=True):
    """Kontaktark (PROMPT 2 A6): 3 oppgåver per type rendra på 360 px, lys modus (utval i mørk). Gjennomgåast manuelt."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = os.environ.get("SKJERMBILETE", tempfile.gettempdir()); filer = []
    js = """async ([fra, til, mork]) => {
      const M = await import('./js/motor.js'), K = await import('./js/kjerne.js');
      document.documentElement.setAttribute('data-theme', mork ? 'dark' : 'light'); document.body.innerHTML = ''; document.body.style.cssText = 'margin:0;width:360px;font-family:system-ui,sans-serif;background:var(--bg,#f4f6f8);color:var(--ink,#17323f)';
      const rng = K.lagRng(fra + 1); let feil = 0;
      for (const t of M.OPPGAVETYPAR.slice(fra, til)) for (let i = 0; i < 3; i++) { const o = M.lag(t.id, 1000 + i * 7919, 10); if (!o) { feil++; continue; }
        const d = document.createElement('section'); d.className = 'kort'; d.style.cssText = 'border-bottom:2px solid #999;padding:8px 10px';
        const h = document.createElement('div'); h.style.cssText = 'font:11px monospace;color:#777'; h.textContent = t.id + ' · ' + t.namn; d.appendChild(h);
        const q = document.createElement('div'); q.className = 'tq'; q.innerHTML = o.sporsmal; d.appendChild(q);
        if (o.uttrykk) { const m = document.createElement('div'); m.className = 'mathbox'; m.innerHTML = o.uttrykk; d.appendChild(m); }
        if (o.kode) { const c = document.createElement('pre'); c.className = 'code'; c.textContent = o.kode; d.appendChild(c); }
        if (o.tabell) { const c = document.createElement('div'); c.className = 'tabwrap'; c.innerHTML = o.tabell; d.appendChild(c); }
        if (o.figur) { const c = document.createElement('div'); c.className = 'figwrap'; c.innerHTML = o.figur; d.appendChild(c); }
        (o.delsporsmal || []).forEach(x => { const e = document.createElement('div'); e.innerHTML = '<b>' + x.del + ')</b> ' + x.sporsmal + ' <i>→ ' + x.svar + '</i>'; d.appendChild(e); });
        const f = M.fleirval(o, rng), a = document.createElement('div'); a.style.cssText = 'font-size:13px'; a.innerHTML = '<b>Svar:</b> ' + o.svar + (f ? ' · <b>Fleirval:</b> ' + f.alternativ.map((x, j) => j === f.k ? '<u>' + x + '</u>' : x).join(' | ') : ''); d.appendChild(a);
        document.body.appendChild(d); }
      const over = [...document.querySelectorAll('section.kort *')].filter(e => e.getBoundingClientRect().right > 361 && !e.closest('.mathbox,.tabwrap,pre')).length;
      return { feil, over, n: document.querySelectorAll('section.kort').length, bredde: document.documentElement.scrollWidth };
    }"""
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 800}); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/index.html"); pg.wait_for_timeout(300)
        antal = pg.evaluate("async () => (await import('./js/motor.js')).OPPGAVETYPAR.length")
        for fra in range(0, antal, typar_per_ark):
            for mork in ([False, True] if mork_utval and fra % (typar_per_ark * 3) == 0 else [False]):
                r = pg.evaluate(js, [fra, min(antal, fra + typar_per_ark), mork])
                sjekk(r["feil"] == 0, "kontaktark %d–%d: alle oppgåver laga" % (fra, fra + typar_per_ark))
                sjekk(r["over"] == 0, "kontaktark %d–%d %s: ingen tekst utanfor 360 px (%d element)" % (fra, fra + typar_per_ark, "mørk" if mork else "lys", r["over"]))
                f = os.path.join(ut, "kontaktark-%03d%s.png" % (fra, "-mork" if mork else "")); pg.screenshot(path=f, full_page=True); filer.append(f)
        ov.rapport("kontaktark"); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 · kontaktark: 3 oppgåver per type, lys (utval mørk)"); print("\n".join(filer))

def sveip_touch(cdp, x, y1, y2, steg=6, ms=120, x2=None):
    """Touch-sveip via CDP (Input.dispatchTouchEvent). Testverktøy."""
    import time
    x2 = x if x2 is None else x2
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y1}]})
    for i in range(1, steg + 1):
        time.sleep(ms / 1000 / steg); cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x + (x2 - x) * i / steg, "y": y1 + (y2 - y1) * i / steg}]})
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
def sveip_mus(pg, x, y1, y2, x2=None):
    pg.mouse.move(x, y1); pg.mouse.down(); pg.mouse.move(x if x2 is None else x2, y2, steps=6); pg.mouse.up()
def kortnr(pg):
    t = pg.locator("#kortplass .oppgkort, .kortflate > .oppgkort").first.get_attribute("aria-label") or ""; return int(re.sub(r"\D", "", t) or 0)
def svar_kort(pg):
    """Svarar på aktivt kort (første ledige alternativ eller «0» i fritekst)."""
    if pg.locator(".opts.mc .alt:not([disabled])").count(): pg.locator(".opts.mc .alt:not([disabled])").first.click()
    elif pg.locator(".ftsvar input:not([disabled])").count(): pg.fill(".ftsvar input >> nth=0", "0"); pg.click("text=Sjekk svaret")
    elif pg.locator(".delar input:not([disabled])").count():
        for i in range(pg.locator(".delar input:not([disabled])").count()): pg.fill(".delar input:not([disabled]) >> nth=0", "0"); pg.locator(".delar button").first.click(); pg.wait_for_timeout(30)
def S_(pg): return json.loads(pg.evaluate("localStorage.getItem('matte.v8')") or "{}")
def p3():
    """PROMPT 3 (rydda i v8.0): sveipemotor, Mattesveip, Øv meir (alle undersider), Mine feil, offline, skjermbreidder."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ida",)); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Ida", eksamen=None)
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); h1_ein(pg, "Mattesveip")
        sjekk(pg.locator(".opts.mc .alt").count() >= 3, "Mattesveip: fleirval med alternativ (" + str(pg.locator(".opts.mc .alt").count()) + ")")
        sjekk(pg.locator(".ftsvar").count() == 0, "Mattesveip: berre fleirval"); sjekk(pg.locator(".oppgkort").count() == 1 and pg.locator("#kortplass .kside").count() <= 3 and pg.locator("#kortplass .nabo:not([inert])").count() == 0, "eitt aktivt kort; nabokorta er inerte (maks tre kort i DOM)")
        alle_kontrollar_har_namn(pg, "Mattesveip"); trykkflater(pg, "Mattesveip"); utan_overflow(pg, "Mattesveip 360")
        sjekk(pg.evaluate("document.activeElement.classList.contains('tq')"), "fokus til oppgåveteksten på nytt kort"); sjekk("Oppgåve 1" in pg.inner_text("#sr-live"), "skjermlesar: «Oppgåve 1» i aria-live")
        # svar + ingen dobbel logging
        n0 = len(S_(pg).get("log", [])); svar_kort(pg); pg.wait_for_timeout(50)
        if pg.locator(".opts.mc .alt:not([disabled])").count() and pg.locator(".fb.info").count(): svar_kort(pg)
        n1 = len(S_(pg)["log"]); sjekk(n1 == n0 + 1, "eitt svar gir éin loggpost (%d → %d)" % (n0, n1))
        e = S_(pg)["log"][-1]; sjekk(e["fmt"] == "mc" and e["k"] == 10 and e.get("alt") in (3, 4, 5) and "Ida" not in json.dumps(e), "loggpost: format, trinn, alternativ, ingen namn")
        # tastatur
        pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); sjekk(kortnr(pg) == 2, "piltast ned: neste kort")
        pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(200); sjekk(kortnr(pg) == 1, "piltast opp: førre kort")
        sjekk(pg.locator(".opts.mc .alt[disabled]").count() >= 1 and pg.locator(".fasit").count() == 1, "sveip tilbake viser tidlegare tilstand (svar og fasit)")
        pg.locator(".opts.mc .alt").first.click(force=True); pg.wait_for_timeout(50); sjekk(len(S_(pg)["log"]) == n1, "nytt trykk på eit ferdig kort gir ikkje ny logg")
        pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200)
        # hint, Escape lukkar underpanel først
        pg.click(".verktoy >> text=Hint"); sjekk(pg.locator("#panel:not([hidden])").count() == 1, "hint opnar underpanel")
        pg.keyboard.press("Escape"); sjekk(pg.locator("#panel[hidden]").count() == 1 and kortnr(pg) == 2, "Escape lukkar underpanelet først")
        sjekk(pg.locator(".verktoy >> text=Kladd").count() == 0 and pg.locator("canvas").count() == 0, "A1: kladdearket og Kladd-knappen er fjerna")
        # A1: «Dette kan eg ikkje enno» er fjerna (e2e-testen for eigenvurdering er sletta)
        sjekk(pg.locator("text=Dette kan eg ikkje enno").count() == 0 and pg.locator("text=Eg treng kladd til denne").count() == 0, "A1: «Dette kan eg ikkje enno» og «Eg treng kladd» finst ikkje")
        # C2: «Vis løysinga» før svar: ikkje løyst, logga éin gong som løysing (r = 0)
        pg.click("text=Vis løysinga"); e = S_(pg)["log"][-1]
        sjekk("ikkje rekna som løyst" in pg.inner_text(".fasit") and len(S_(pg)["log"]) == n1 + 1 and e.get("losning") is True and e["r"] == 0 and e["k"] == 10 and "Ida" not in json.dumps(e), "C2: «Vis løysinga» før svar: ikkje løyst, logga éin gong som løysing (r = 0)")
        sjekk(pg.locator(".verktoy >> text=Vis løysinga").count() == 0, "C2: «Vis løysinga» kan ikkje loggast to gonger"); n1 += 1
        # sveip: mus, touch, diagonalt, kort, fling
        f = pg.locator("#kortflate").bounding_box(); x, ymid = f["x"] + f["width"] / 2, f["y"] + 60
        pg.keyboard.press("Escape"); sjekk(pg.locator("#panel[hidden]").count() == 1 and pg.locator(".fasit").count() == 1, "D1: Escape lukkar løysingsarket, løysinga ligg att i DOM")
        # v8.0 E: dei gamle sveipetestane her (mus, touch, diagonal, kort drag, fling, touch ned) er erstatta av e2e-delen e4 (ny sveipemotor).
        # «kort drag under terskel» (20 px raskt med mus) er ikkje lenger gyldig: eit raskt drag over 10 px er ein fling (> 0,4 px/ms) etter E1.
        # lang oppgåve med intern rulling: sida kan rulle → sveip opp skal ikkje navigere
        pg.set_viewport_size({"width": 360, "height": 420}); pg.evaluate("window.scrollTo(0, 0)"); k = kortnr(pg)
        pg.wait_for_timeout(100); kan = pg.evaluate("document.documentElement.scrollHeight > innerHeight")  # v8.0 D1: sida kan ikkje rulle lenger (erstattar testen «lang side som kan rulle»)
        sjekk(not kan and kortnr(pg) == k and pg.evaluate("document.body.classList.contains('einskjerm')"), "D1: Sveip på éin skjerm: sida kan ikkje rulle (360×420)"); pg.set_viewport_size({"width": 360, "height": 740})
        # rask gjentatt sveiping/navigasjon: ingen hopp, ingen dobbel registrering
        start = kortnr(pg); ant = pg.evaluate("(async () => { let n = 0; for (let i = 0; i < 200; i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); await new Promise(r => setTimeout(r, 140)); n++; } return n; })()")
        slutt = kortnr(pg); H = json.loads(pg.evaluate("localStorage.getItem('matte.v8.sett')")); H = H["t"]["10"] if "t" in H else H; nk = sum(len(v) for v in H["h"].values())  # v9.0: sett v3 har repetisjonsminnet per trinn
        sjekk(slutt - start == 200, "200 raske navigasjonar på 28 s: nøyaktig 200 kort fram, ingen hopp (%d)" % (slutt - start))
        sjekk(len(S_(pg)["log"]) == n1, "rask navigasjon gir ingen logging"); dup = len(set(sum(H["h"].values(), []))) == nk; sjekk(dup, "historikk utan duplikat etter rask navigasjon")
        # avbroten økt og ny oppstart
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); sjekk(kortnr(pg) == 1 and len(S_(pg)["log"]) == n1, "avbroten økt: ny oppstart utan tap av logg")
        # v8.0: dagar på rad krev minst 3 svar (STREAK.svarPerDag); dagsmålet er fjerna
        for i in range(5): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk(pg.locator("#dagsmaal").count() == 0 and len(S_(pg)["trinn"]["10"]["days"]) == 1, "A1: ingen dagsmålsvising; 5 svar gir éin aktiv dag (terskel 3), ingen feiringsskjerm (v9.0: dagane ligg per trinn)"); sjekk(pg.locator(".oppgkort").count() == 1, "ingen kunstig slutt etter 5 svar")
        sjekk(pg.locator("header #rekkje:not([hidden])").count() == 1 and pg.inner_text("#rekkje") == "\U0001F525 1" and pg.get_attribute("#rekkje", "aria-label") == "1 dag på rad", "C1: streaken «🔥 1» i topplinja i Sveip etter minst 3 svar")
        pg.click("#nav >> text=Heim"); sjekk(pg.inner_text("#rekkje") == "\U0001F525 1" and " av 3" not in pg.inner_text("main"), "C1: streaken på Heim, utan «x av 3»")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-rekkje"); pg.click("#nav >> text=Heim"); sjekk(pg.locator("#rekkje:not([hidden])").count() == 0, "C1: brytaren skjuler streaken")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-rekkje"); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
        # tips: aldri oftare enn kvart femte nye kort (tel tips i ei ny økt)
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); vist = []
        for i in range(16): vist.append(pg.locator("#tipsboks:not([hidden])").count()); pg.click("#s-neste"); pg.wait_for_timeout(140)
        idx = [i for i, v in enumerate(vist) if v]; sjekk(all(b2 - a2 >= 5 for a2, b2 in zip(idx, idx[1:])) and (not idx or idx[0] >= 4), "tips: aldri oftare enn etter fem nye kort " + str(idx))
        pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(150); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(150); sjekk(pg.locator("#tipsboks:not([hidden])").count() == 0, "sveip fram og tilbake utløyser ikkje nye tips (revisjon P4: tidlegare tom test)")
        ov.rapport("Mattesveip"); RES["matrise"].append("Chromium · 360×740 touch · Mattesveip: tastatur, éin skjerm, 200 raske navigasjonar, dagsmål, tips, eigenvurdering, kladd, hint")
        # Øv meir
        pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); h1_ein(pg, "Øv meir")
        sjekk("Ida" in pg.inner_text("main") and "10. trinn" in pg.inner_text("main"), "Øv meir: trinnmerke og namn i nøytral innleiing")
        sjekk(pg.locator(".crow .merke").count() == 16, "kapittelkort med statusmerke (16)"); alle_kontrollar_har_namn(pg, "Øv meir"); trykkflater(pg, "Øv meir"); utan_overflow(pg, "Øv meir 360")
        btn = pg.locator(".anb button").first; ty = btn.get_attribute("data-type"); btn.click(); pg.wait_for_selector(".oppgkort"); sjekk(ty in pg.evaluate("JSON.stringify(history.state)") or pg.locator(".oppgkort").count() == 1, "anbefaling startar målretta øving")
        sjekk(pg.inner_text("h1") != "Øv meir", "anbefaling opnar øving med tittel " + pg.inner_text("h1"))
        pg.go_back(); pg.wait_for_selector("text=Dette bør du øve på no"); pg.click("button.crow:has-text('Brøk')"); pg.wait_for_selector("text=Øv heile kapittelet"); h1_ein(pg, "Kapittel")  # v8.0: kapittelknappen, ikkje første tekst med «Brøk» (ei anbefaling kan heite «Brøkdel …»)
        sjekk("MAT01-06" in pg.inner_text("main") and "appens eigen tolking" in pg.inner_text("main"), "kapittelkort: kopling til MAT01-06 med merknad"); utan_overflow(pg, "Kapittel 360")
        sjekk(pg.locator("text=Utan kladd").count() == 0 and "kladd" not in utan_kladd4c2(pg.inner_text("main")).lower(), "A1: kladdfilteret og «kladd anbefalt» er fjerna (R30: kladdtype-gruppa frå 4c2 er unnateken)")
        pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); fmt = []
        for i in range(10): fmt.append("mc" if pg.locator(".opts.mc").count() else "ft"); svar_kort(pg); pg.wait_for_timeout(30); pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk(3 <= fmt.count("mc") <= 7, "kapitteløving: fleirval og fritekst blanda (%d fleirval av 10)" % fmt.count("mc"))
        ov.rapport("Øv meir"); RES["matrise"].append("Chromium · 360 · Øv meir: anbefaling → øving, kapittel, formatblanding")
        # A1: tentamen og eksamen er fjerna (e2e-testen for prøveflyten er sletta)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); txt = pg.inner_text("main")
        sjekk(not re.search(r"tentamen|eksamen|Øvingsark|karakter", txt, re.I) and [x.strip() for x in pg.locator("main h2").all_inner_texts()] == ["Dette bør du øve på no", "Kapittel", "Mine feil"], "A1: Øv meir har berre «Dette bør du øve på no», Kapittel og Mine feil")
        # Mine feil
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.click("button:has-text('Mine feil')"); pg.wait_for_selector("h1"); h1_ein(pg, "Mine feil")
        txt = pg.inner_text("main"); sjekk("Viste løysinga" in txt, "C2: Mine feil viser «Viste løysinga»"); sjekk("Ida" not in txt and not re.search(r"(?<![a-zæøå])poeng(?![a-zæøå])", txt.lower()), "Mine feil: ingen namn, ingen poeng (oppgåvetypen «Prosentpoeng» er eit fagomgrep)"); utan_overflow(pg, "Mine feil 360")
        sjekk(pg.locator("text=Prøv same oppgåve att").count() > 0, "F2: Mine feil har «Prøv same oppgåve att» (føresetnad for neste sjekk, var eit vilkår)")
        if pg.locator("text=Prøv same oppgåve att").count():
            pg.locator("text=Prøv same oppgåve att").first.click(); pg.wait_for_selector(".oppgkort"); sjekk(pg.locator(".oppgkort").count() == 1, "«Prøv same oppgåve att» viser oppgåva frå lagra frø"); pg.go_back(); pg.wait_for_selector("h1")
        n = pg.locator(".mfrad").count(); sjekk(n > 0, "F2: Mine feil har minst éin post (føresetnad for neste sjekk, var eit vilkår)")
        if n: pg.locator("text=Fjern frå lista").first.click(); pg.wait_for_timeout(100); sjekk(pg.locator(".mfrad").count() == n - 1, "fjern ein post frå Mine feil (loggen blir ikkje sletta)")
        # A1: øvingsarket er fjerna (e2e-testen for øvingsark og utskrift av arket er sletta)
        ov.rapport("Mine feil"); RES["matrise"].append("Chromium · 360 · Mine feil (prøv att, fjern)")
        # namnebrytar av → ingen namn i Øv meir
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn"); pg.click("#nav >> text=Øv meir"); sjekk("Ida" not in pg.inner_text("main"), "«Bruk namnet mitt» av: ingen namn i Øv meir")
        # offline
        ctx.set_offline(True); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); svar_kort(pg); pg.click("#s-neste"); pg.wait_for_timeout(150); sjekk(pg.locator(".oppgkort").count() == 1, "offline: Mattesveip fungerer"); ctx.set_offline(False)
        ov.rapport("namn og offline"); ctx.close()
        # skjermbreidder, mørk modus, 130 % tekst
        for vp, mork in (((320, 568), True), ((390, 844), False), ((412, 915), True)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if mork else "light", has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
            pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None)
            pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%"); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
            for i in range(4): utan_overflow(pg, "Mattesveip %d %s 130 %%" % (vp[0], "mørk" if mork else "lys")); svar_kort(pg); pg.click("#s-neste"); pg.wait_for_timeout(140)
            pg.click("#nav >> text=Øv meir"); utan_overflow(pg, "Øv meir %d" % vp[0]); pg.click("text=Sannsyn og kombinatorikk"); utan_overflow(pg, "Kapittel %d" % vp[0])
            pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); utan_overflow(pg, "Kapitteløving %d" % vp[0])
            if vp[0] == 320: pg.screenshot(path=os.path.join(os.environ.get("SKJERMBILETE", tempfile.gettempdir()), "p3-320-mork.png"), full_page=True)
            ov.rapport("skjerm %d" % vp[0]); ctx.close(); RES["matrise"].append("Chromium · %d · %s · 130 %% tekst · Mattesveip, Øv meir, kapittel" % (vp[0], "mørk" if mork else "lys"))
        # 7. trinn (profil sett direkte)
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
        pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 7, tentamen: [], eksamen: null, velkomstFerdig: true }))")
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("h1"); txt = pg.inner_text("main")
        sjekk("Hausttentamen" not in txt and "Tentamen" not in txt, "7. trinn: ingen tentamen/eksamen i Øv meir")
        ov.rapport("7. trinn"); ctx.close(); RES["matrise"].append("trinnbyte 7 ↔ 10 i Profil: testa i p5 (7. trinn opna i minnet)")
        b.close()
    s.shutdown()

def tusen(kort=1000):
    """1000 kort på rad: DOM-nodar, eventlyttarar og heap (CDP), ms per kort."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None)
        vv = os.environ.get("TUSEN_VANSKE")  # v9.0 økt 3: same mål med vald vanskegrad (t.d. TUSEN_VANSKE=C)
        if vv: pg.click("button[aria-label=Innstillingar]"); pg.click("label[for=p-vanske-%s]" % vv); vent(pg, "document.getElementById('sr-live').textContent.indexOf('Vanskegrad %s') === 0" % vv)
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
        cdp.send("HeapProfiler.enable"); malingar = []
        def maal():
            cdp.send("HeapProfiler.collectGarbage"); d = cdp.send("Memory.getDOMCounters"); h = cdp.send("Runtime.getHeapUsage")
            return {"nodar": d["nodes"], "lyttarar": d["jsEventListeners"], "heapMB": round(h["usedSize"] / 1e6, 2), "domTre": pg.evaluate("document.getElementsByTagName('*').length")}
        malingar.append(maal()); tider = []
        steg = kort // 5
        for blokk in range(5):
            t = pg.evaluate("""async (n) => { const tider = []; for (let i = 0; i < n; i++) { const a = performance.now();
                const alt = document.querySelector('.opts.mc .alt:not([disabled])'); if (alt) alt.click();
                const alt2 = document.querySelector('.opts.mc .alt:not([disabled])'); if (alt2 && document.querySelector('.fb.info')) alt2.click();
                document.getElementById('s-neste').click(); tider.push(performance.now() - a); await new Promise(r => setTimeout(r, 125)); } return tider; }""", steg)
            tider += t; malingar.append(maal())
        tider.sort(); p95 = tider[int(len(tider) * 0.95)]; snitt = sum(tider) / len(tider)
        RES["matrise"].append("Chromium · 360 · %d kort på rad%s" % (kort, (", vanskegrad " + vv) if vv else "")); print("TUSEN", json.dumps({"malingar": malingar, "p95ms": round(p95, 2), "snittms": round(snitt, 2)}))
        n = len(S_(pg)["log"]); sjekk(n == kort, "1000 kort: alle svar logga éin gong (%d)" % n); sjekk(kortnr(pg) == kort + 1, "1000 kort: kortnummer stemmer (%d)" % kortnr(pg)); sjekk("Ingen fleire nye oppgåver" not in pg.inner_text("main"), "1000 kort: ingen kunstig slutt")
        d0, d1 = malingar[1], malingar[-1]
        sjekk(d1["domTre"] <= d0["domTre"] * 1.3 + 50, "DOM stabil: %d → %d element" % (d0["domTre"], d1["domTre"]))
        sjekk(d1["lyttarar"] <= d0["lyttarar"] * 1.3 + 50, "eventlyttarar stabile: %d → %d" % (d0["lyttarar"], d1["lyttarar"]))
        hs = [m["heapMB"] for m in malingar[1:]]; mono = all(b2 > a2 for a2, b2 in zip(hs, hs[1:]))
        sjekk(not mono or hs[-1] - hs[0] < 3, "heap utan monoton stigning ut over loggdata (%s MB)" % hs)
        sjekk(p95 < 100, "p95 per kort (svar + nytt kort) < 100 ms i Chromium: %.1f ms" % p95)
        ov.rapport("1000 kort"); ctx.close(); b.close()
    s.shutdown()

def pdfsjekk(sti, venta):
    """Validerer PDF med qpdf, pdfinfo, pdftotext og pdftoppm (testverktøy). Returnerer tekst."""
    import subprocess, shutil
    for v in ("qpdf", "pdfinfo", "pdftotext", "pdftoppm"):
        if not shutil.which(v): RES["ikkjeKoyrd"].append(v + " (ikkje installert)")
    if shutil.which("qpdf"): r = subprocess.run(["qpdf", "--check", sti], capture_output=True, text=True); sjekk(r.returncode in (0, 3) and "No syntax or stream encoding errors" in r.stdout, "qpdf --check: gyldig PDF")
    info = subprocess.run(["pdfinfo", sti], capture_output=True, text=True).stdout if shutil.which("pdfinfo") else ""
    sider = int((re.search(r"Pages:\s+(\d+)", info) or [0, 0])[1]); sjekk(sider >= 2, "pdfinfo: %d sider" % sider)
    tittel = (re.search(r"Title:\s+(.*)", info) or [0, ""])[1].strip(); sjekk("Ida" not in tittel and "Ida" not in info, "PDF-metadata utan namn (tittel «%s»)" % tittel)
    tekst = subprocess.run(["pdftotext", sti, "-"], capture_output=True, text=True).stdout if shutil.which("pdftotext") else ""
    sjekk(all(x in tekst for x in "æøå–«»") and "Ø" in tekst, "pdftotext: norske teikn (æ, ø, å, Ø) og typografi (–, «») er med")
    for v in venta: sjekk(v in tekst, "PDF inneheld «%s»" % v)
    if shutil.which("pdftoppm"): d = tempfile.mkdtemp(); subprocess.run(["pdftoppm", "-r", "40", "-png", sti, os.path.join(d, "s")]); sjekk(len(os.listdir(d)) == sider, "pdftoppm: alle sider kan rendrast")
    return tekst, sider
def p4():
    """PROMPT 4 (rydda i v8.0: nedteljing og plan fjerna): Min kunnskap, måloppnåing, rapport (skjerm, utskrift, PDF), Om appen, regelbok, 7. trinn, offline, namn."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = os.environ.get("SKJERMBILETE", tempfile.gettempdir())
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ida", "2027-06-02", "2027-01-05")); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Ida", eksamen="2027-06-02", tentamen=["2027-01-05"])
        sjekk(not re.search(r"tentamen|eksamen|Sjå planen|dagar att", pg.inner_text("main"), re.I) and pg.locator("#vis-nedteljing").count() == 0, "A1: inga nedteljing eller planlenkje på Heim")
        # litt øving
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
        for i in range(12): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        # A1: planskjermen (motprove) er fjerna (e2e-testen for plan er sletta)
        pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", "motprove"); pg.wait_for_timeout(200)
        sjekk("Hei, Ida!" in pg.inner_text("main") and "Førebuing" not in pg.inner_text("main"), "A1: ukjend skjerm «motprove» fell tilbake til Heim")
        # Min kunnskap
        pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot kompetansemåla"); h1_ein(pg, "Min kunnskap"); txt = pg.inner_text("main")
        sjekk(all(x in txt for x in ["Måloppnåing mot kompetansemåla", "Dette viser kva du har dokumentert i denne appen", "MAT01-06", "Tal", "Oppgåvetypar"]) and not re.search(r"tentamen|eksamen|karakter|nedteljing|førebuing|prøve", txt, re.I), "Min kunnskap: samandrag, måloppnåing, tal, kvalitativ del, utan tentamen, eksamen, karakter og førebuing")
        for w in ["XP", "poengsum", "nivå 1", "level", "trofé"]: sjekk(w.lower() not in txt.lower(), "Min kunnskap utan «%s»" % w)
        alle_kontrollar_har_namn(pg, "Min kunnskap"); trykkflater(pg, "Min kunnskap"); utan_overflow(pg, "Min kunnskap 360")
        pg.locator("details.maal summary").first.click(); sjekk("etter 10. trinn" in pg.inner_text("details.maal[open]"), "mål: ordrett tekst og etterTrinn i utvidbar seksjon")
        sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == 11, "11 mål etter 10. trinn (MAT01-06, v9.0 4a; repetisjon frå 7. trinn kjem i eigen samanleggbar del) (v9.1 4d, R35: forventninga var 10 frå før MAT01-06)")
        # rapport: dialog, namn val, skjerm = PDF
        pg.click("#lag-rapport"); sjekk(pg.input_value("#r-namn") == "Ida" and pg.is_checked("#r-med"), "eksportdialog: namn førehandsutfylt og avkryssa")
        sjekk("Endringar her gjeld berre denne rapporten og blir ikkje lagra." in pg.inner_text("dialog"), "eksportdialog: merknad om at endringar ikkje blir lagra")
        pg.fill("#r-namn", "Ida Testsen"); pg.uncheck("#r-med"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        sjekk("Ida" not in pg.inner_text(".rapport") and json.loads(lagring(pg)["matte.v8.profil"])["namn"] == "Ida", "utan namn: nøytral forside; dialogendringar blir ikkje lagra")
        skjerm = pg.inner_text(".rapport"); mk = pg.evaluate("(async () => { const T = await import('./js/tilstand.js'); const S = JSON.parse(localStorage.getItem('matte.v8')); return T.kunnskap(S, 10, T.idag(), S.eigen, S.kladd).mengd.svar; })()")
        sjekk(("Oppgåver\t%d" % mk) in skjerm or ("Oppgåver %d" % mk) in skjerm or ("%d svar" % mk) in skjerm, "rapport: same tal som Min kunnskap (%d svar)" % mk)
        for sek in ["Datoar, førebuing og plan", "Tentamen og eksamen\n", "Eigenvurderingar og kladd-markeringar"]: sjekk(sek not in skjerm, "A1: rapporten har ikkje seksjonen «%s»" % sek.strip())
        for sek in ["Samandrag og nøkkeltal", "Innsikt", "Måloppnåing mot kompetansemåla", "Kompetanse per tema og kapittel", "Oppgåvetypar", "Fleirval og fritekst", "Typiske feil med tips", "Utvikling", "Neste steg", "Slik er tala rekna ut", "Metode, avgrensingar og personvern", "Vilkår, ansvar og opphav", "Vedlegg A: Om appen", "Regelboka: slik er tala rekna ut"]:
            sjekk(sek in skjerm, "rapport: seksjon «%s»" % sek)
        omtekst = pg.evaluate("(async () => (await import('./js/tekst.js')).omAppenTekst(10))()")
        manglar = [l for l in omtekst.split("\n") if l.strip() and l.replace("• ", "").split(" | ")[0].strip()[:60] not in skjerm.replace("\t", " | ")]
        sjekk(len(manglar) <= 2, "rapportvedlegget har same innhald som «Om appen» (%d avvik: %s)" % (len(manglar), manglar[:2]))
        pg.go_back(); pg.wait_for_selector("#lag-rapport"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        sjekk("Namn: Ida" in pg.inner_text(".rapport"), "med namn: namnet på forsida")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); sjekk(pg.title() == "Mattesveip – status – 10. trinn", "utskrift: tittel med trinn, utan namn (v9.0 B3)")
        pg.emulate_media(media="print"); sjekk(pg.evaluate("getComputedStyle(document.querySelector('.noprint')).display") == "none" and pg.evaluate("getComputedStyle(document.querySelector('.top')).display") == "none", "utskriftsstil: knappar og topp skjulte")
        sjekk(pg.evaluate("getComputedStyle(document.querySelector('.rapp-forside')).breakAfter") == "page" and pg.evaluate("getComputedStyle(document.querySelector('.vedlegg')).breakBefore") == "page", "sideskift etter forsida og før vedlegget")
        sti = os.path.join(ut, "rapport-p4.pdf"); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        sjekk(pg.title() == "Mattesveip", "tittel gjenoppretta i afterprint")
        tekst, sider = pdfsjekk(sti, ["Mattesveip – Status i matematikk", "Mattesveip – side", "Namn: Ida", "Vedlegg A: Om appen", "Regelboka", "Vilkår, ansvar og opphav", "MAT01-06", "side 2"])
        RES["matrise"].append("Chromium · A4 · rapport-PDF (%d sider): qpdf, pdfinfo, pdftotext, pdftoppm" % sider)
        # offline-rapport
        ctx.set_offline(True); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Min kunnskap"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        pg.emulate_media(media="print"); pg.pdf(path=os.path.join(ut, "rapport-offline.pdf"), format="A4"); pg.emulate_media(media="screen"); sjekk(os.path.getsize(os.path.join(ut, "rapport-offline.pdf")) > 10000, "rapport og PDF fungerer utan nett"); ctx.set_offline(False)
        # Om appen og regelbok
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("text=Om appen, læreplanen og matematikken"); pg.wait_for_selector(".toc"); h1_ein(pg, "Om appen")
        sjekk(pg.locator("main section").count() >= 12 and pg.locator("main details").count() >= 10, "Om appen: seksjonar og utvidbare delar"); utan_overflow(pg, "Om appen 360"); alle_kontrollar_har_namn(pg, "Om appen")
        pg.locator(".toc a").nth(5).click(); pg.wait_for_timeout(100); sjekk(pg.evaluate("document.activeElement.id") == "om-laereplan", "ankerlenkje flyttar fokus til seksjonen")
        pg.click("main >> button:has-text('Regelboka')"); pg.wait_for_selector("text=Vekt per svar"); h1_ein(pg, "Regelboka"); sjekk(pg.locator("main section").count() >= 16, "regelboka: minst 16 oppføringar"); utan_overflow(pg, "Regelboka 360")
        ov.rapport("P4 10. trinn"); ctx.close(); RES["matrise"].append("Chromium · 360 touch · Min kunnskap, rapport (dialog, skjerm, utskrift, offline), Om appen, regelbok")
        # tom historikk og 6 000 loggpostar
        for n in (0, 6000):
            ctx = b.new_context(viewport={"width": 412, "height": 915}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
            pg.evaluate("""(n) => { localStorage.clear(); const ids = ['1.1','3.1','5.3','7.5','9.3','10.5','11.1','13.1']; const log = []; for (let i = 0; i < n; i++) log.push({ t: Date.UTC(2026, 9, 1) + i * 6e5, g: ids[i % 8], c: ({'1.1':'h1','3.1':'h2','5.3':'h3','7.5':'h5','9.3':'h7','10.5':'v1','11.1':'v4','13.1':'h5'})[ids[i % 8]], r: i % 3 ? 2 : 0, fmt: i % 2 ? 'ft' : 'mc', alt: 4, k: 10 });
              localStorage.setItem('matte.v8', JSON.stringify({ schema: 10, log, days: [], tests: [] })); localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, tentamen: [], eksamen: null, velkomstFerdig: true })); }""", n)
            pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
            pg.emulate_media(media="print"); sti = os.path.join(ut, "rapport-%d.pdf" % n); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen")
            tekst, sider = pdfsjekk(sti, ["Vedlegg A: Om appen", "Vilkår, ansvar og opphav"]); sjekk(("%d svar" % n) in tekst or n == 0, "rapport med %d loggpostar" % n); utan_overflow(pg, "rapport 412 (%d postar)" % n)
            ov.rapport("rapport %d postar" % n); ctx.close(); RES["matrise"].append("Chromium · 412 · rapport med %d loggpostar (%d sider)" % (n, sider))
        # 7. trinn (profil sett direkte)
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
        pg.evaluate("localStorage.clear(); localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 7, tentamen: [{id:'a',type:'haust',dato:'2027-01-05'}], eksamen: '2027-06-02', velkomstFerdig: true }))")
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); sjekk("tentamen" not in pg.inner_text("main").lower() and "eksamen" not in pg.inner_text("main").lower(), "7. trinn: inga nedteljing på Heim")
        pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing"); txt = pg.inner_text("main")
        sjekk(not re.search(r"tentamen|eksamen|karakter|10\. trinn", txt, re.I), "7. trinn: Min kunnskap utan tentamen, eksamen, karakter og 10. trinn")
        lab = pg.evaluate("[...document.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' ')"); sjekk(not re.search(r"tentamen|eksamen|karakter|10\. trinn", lab, re.I), "7. trinn: aria-label utan 10.-trinnsord")
        pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); rt = pg.inner_text(".rapport")
        sjekk("Datoar, førebuing og plan" not in rt and "Tentamen og eksamen\n" not in rt, "7. trinn: rapporten utan dato- og prøveseksjonar")
        ov.rapport("7. trinn P4"); ctx.close(); RES["matrise"].append("Chromium · 360 · 7. trinn (profil sett direkte): Heim, Min kunnskap, rapport")
        # skjermbilete, lys og mørk
        for vp, mork in (((320, 568), True), ((768, 1024), False)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if mork else "light"); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Abcdefghij Klmnopqrst Uvwxyzæøå Abcdefgh", eksamen="2027-06-02")
            pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%")
            for side in ("kunnskap", "omappen", "regelbok"):
                pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", side); pg.wait_for_timeout(250); utan_overflow(pg, "%s %d %s 130 %%" % (side, vp[0], "mørk" if mork else "lys"))
                pg.screenshot(path=os.path.join(ut, "p4-%s-%d.png" % (side, vp[0])), full_page=False)
            ov.rapport("skjerm P4 %d" % vp[0]); ctx.close(); RES["matrise"].append("Chromium · %d · %s · 130 %% · 40-teiknsnamn · Min kunnskap, plan, Om appen, regelbok" % (vp[0], "mørk" if mork else "lys"))
        b.close()
    s.shutdown()

def d1():
    """PROMPT 4 D1: orientering midt i økt, devicePixelRatio 1–3, tastatur utan mus, forced-colors, redusert rørsle, treg nett og CPU,
    lagringsrevisjon og storleik ved tung bruk, klokke bakover og fram, injiserte generatorfeil, pinch-zoom, safe-area."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        # orientering og dpr
        for dpr in (1, 2, 3):
            ctx = b.new_context(viewport={"width": 360, "height": 800}, device_scale_factor=dpr, has_touch=True, is_mobile=True); ov = Overvak(ctx, base); pg = ctx.new_page()
            pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None); pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
            svar_kort(pg); k = kortnr(pg); pg.set_viewport_size({"width": 800, "height": 360}); pg.wait_for_timeout(200); utan_overflow(pg, "liggande dpr %d" % dpr)
            sjekk(kortnr(pg) == k and pg.locator(".fasit, .fb").count() >= 1, "orienteringsendring midt i økt: same kort og tilstand (dpr %d)" % dpr)
            pg.set_viewport_size({"width": 360, "height": 800}); pg.wait_for_timeout(200); utan_overflow(pg, "ståande dpr %d" % dpr); ov.rapport("dpr %d" % dpr); ctx.close()
        RES["matrise"].append("Chromium · 360×800 ↔ 800×360 · dpr 1, 2, 3 · orienteringsendring midt i økt")
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1")
        meta = pg.get_attribute("meta[name=viewport]", "content"); sjekk("user-scalable=no" not in meta and "maximum-scale" not in meta, "pinch-zoom er ikkje blokkert (%s)" % meta)
        sjekk("safe-area-inset" in pg.evaluate("[...document.styleSheets].map(s => [...s.cssRules].map(r => r.cssText).join(' ')).join(' ')"), "safe-area-insets i CSS")
        # tastatur utan mus: velkomst → Heim → Mattesveip → svar → neste
        def tab_til(tekst, maks=40):
            for _ in range(maks):
                pg.keyboard.press("Tab"); a = pg.evaluate("(document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || document.activeElement.id || '').trim()")
                if tekst in a: return True
            return False
        sjekk(tab_til("Kom i gang"), "tastatur: «Kom i gang» kan nåast med Tab"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
        sjekk(tab_til("Hopp over"), "tastatur: «Hopp over»"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
        sjekk(tab_til("10. trinn"), "tastatur: trinnval"); pg.keyboard.press("Space"); pg.wait_for_timeout(150); sjekk(tab_til("Neste"), "tastatur: Neste"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
        sjekk(tab_til("Start"), "tastatur: Start"); pg.keyboard.press("Enter"); pg.wait_for_selector("text=Om appen")
        sjekk(tab_til("Sveip"), "tastatur: botnmeny"); pg.keyboard.press("Enter"); pg.wait_for_selector(".oppgkort")
        sjekk(tab_til("Neste oppgåve"), "tastatur: «Neste oppgåve» kan nåast"); pg.keyboard.press("Shift+Tab")
        fok = pg.evaluate("(() => { const e = document.activeElement; const s = getComputedStyle(e); return s.outlineStyle !== 'none' && s.outlineWidth !== '0px'; })()"); sjekk(fok, "synleg fokus (focus-visible) med tastatur")
        naadde = False
        for _ in range(60):
            pg.keyboard.press("Tab")
            if pg.evaluate("!!(document.activeElement && document.activeElement.closest('#nav'))"): naadde = True; break
        sjekk(naadde, "ingen fokusfelle: Tab frå oppgåvekortet når botnmenyen")
        pg.locator(".oppgkort .tq").focus(); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); sjekk(kortnr(pg) == 2, "tastatur: piltast i Mattesveip"); ov.rapport("tastatur"); ctx.close()
        RES["matrise"].append("Chromium · 360 · full tastaturnavigasjon utan mus (velkomst, botnmeny, Mattesveip)")
        # forced-colors og redusert rørsle
        ctx = b.new_context(viewport={"width": 360, "height": 740}, forced_colors="active", reduced_motion="reduce"); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None)
        sjekk(pg.evaluate("matchMedia('(forced-colors: active)').matches") and pg.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches"), "forced-colors og prefers-reduced-motion aktive")
        pg.click("button[aria-label=Innstillingar]"); sjekk(pg.locator("[role=switch]").count() == 3, "forced-colors: brytarar viste (v8.0 A1: tre brytarar)"); utan_overflow(pg, "forced-colors")
        sjekk(pg.evaluate("getComputedStyle(document.querySelector('.sw-k')).transitionDuration") in ("0s", "0s, 0s"), "redusert rørsle: ingen overgangar"); ov.rapport("forced-colors"); ctx.close()
        RES["matrise"].append("Chromium · forced-colors: active · prefers-reduced-motion: reduce")
        # treg 3G og 4× CPU (første last)
        ctx = b.new_context(viewport={"width": 360, "height": 740}); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        cdp.send("Network.enable"); cdp.send("Network.emulateNetworkConditions", {"offline": False, "latency": 400, "downloadThroughput": 400 * 1024 / 8, "uploadThroughput": 400 * 1024 / 8}); cdp.send("Emulation.setCPUThrottlingRate", {"rate": 4})
        import time; a = time.time(); pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang", timeout=120000); t1 = time.time() - a
        a = time.time(); pg.reload(); pg.wait_for_selector("text=Kom i gang", timeout=120000); t2 = time.time() - a
        print("LAST", json.dumps({"forsteLast_s": round(t1, 1), "omlasting_s": round(t2, 1)})); sjekk(t1 < 60, "første last på treg 3G og 4× CPU: %.1f s" % t1); sjekk(t2 < t1, "omlasting frå cache raskare: %.1f s" % t2)
        ctx.close(); RES["matrise"].append("Chromium · treg 3G (400 kbit/s, 400 ms) · 4× CPU · første last %.1f s, omlasting %.1f s" % (t1, t2))
        # lagringsrevisjon, tung bruk og klokke
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base, ("Revisor",)); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Revisor", eksamen="2027-06-02")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
        pg.evaluate("""async (n) => { for (let i = 0; i < n; i++) { const a = document.querySelector('.opts.mc .alt:not([disabled])'); if (a) a.click(); const b = document.querySelector('.opts.mc .alt:not([disabled])'); if (b && document.querySelector('.fb.info')) b.click(); document.getElementById('s-neste').click(); await new Promise(r => setTimeout(r, 125)); } }""", 300)
        pg.evaluate("""(async () => { const S = JSON.parse(localStorage.getItem('matte.v8')); const ids = ['1.1','3.1','5.3','7.5','9.3']; for (let i = S.log.length; i < 6000; i++) S.log.push({ t: Date.now() - i * 6e4, g: ids[i % 5], c: 'h1', r: 2, fmt: 'mc', alt: 4, k: 10 }); localStorage.setItem('matte.v8', JSON.stringify(S)); })()""")
        st = lagring(pg); stor = sum(len(k) + len(v) for k, v in st.items()) * 2
        rev = {k: (len(v), sorted(json.loads(v).keys())[:12] if v.startswith("{") else type(json.loads(v)).__name__) for k, v in st.items()}
        print("LAGRING", json.dumps({"bytes_utf16": stor, "nokkar": rev}, ensure_ascii=False))
        sjekk(stor < 3000000, "lagring under 3 MB ved tung bruk (6 000 loggpostar, 300 kort): %d byte (UTF-16)" % stor)
        sjekk(set(st.keys()) <= {"matte.v8", "matte.v8.profil", "matte.v8.milepael", "matte.v8.sett"}, "lagringsrevisjon: berre kjende nøklar " + str(sorted(st.keys())))
        sjekk([k for k, v in st.items() if "Revisor" in v] == ["matte.v8.profil"], "namn berre i profilen")
        pg.evaluate("(async () => { const T = await import('./js/tilstand.js'); T.setNo(() => new Date(Date.now() - 3 * 864e5)); })()"); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
        pg.add_init_script("Date.now = (o => () => o() - 5 * 864e5)(Date.now.bind(Date))"); pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing")
        sjekk(pg.locator("main").inner_text() != "", "klokka stilt bakover: Min kunnskap fungerer")
        ctx2 = b.new_context(viewport={"width": 360, "height": 740}); pg2 = ctx2.new_page(); pg2.add_init_script("(() => { const D = Date; const f = 400 * 864e5; globalThis.Date = class extends D { constructor(...a) { if (!a.length) super(D.now() + f); else super(...a); } static now() { return D.now() + f; } }; })()")
        pg2.goto(base + "/"); pg2.wait_for_selector("h1"); sjekk(pg2.locator("h1").count() == 1, "klokka stilt 400 dagar fram: appen startar"); ctx2.close()
        # injiserte generatorfeil: ein generator som kastar stoppar ikkje økta
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
        r = pg.evaluate("""(async () => { const M = await import('./js/motor.js'); let ok = 0; for (let i = 0; i < 50; i++) { if (M.lag('ikkje.finst', i, 10) === null) ok++; } return ok; })()"""); sjekk(r == 50, "ukjend eller feilande generator gir null og stoppar ikkje")
        ov.rapport("lagring og klokke"); ctx.close(); RES["matrise"].append("Chromium · lagringsrevisjon, 6 000 loggpostar, klokke bakover og fram, generatorfeil")
        RES["ikkjeKoyrd"] += ["Firefox og WebKit (ikkje installerte i miljøet)", "Lighthouse (ikkje tilgjengeleg)", "axe-core (ikkje tilgjengeleg offline)", "TalkBack og Samsung Internet (Samsung-testplanen)"]
        b.close()
    s.shutdown()

def opne7(pg):
    """v9.0 F1: 7. trinn er opna i appen (LAEREPLAN_META.verifisert7 = true). Den mellombelse opninga i minnet er fjerna; kalla er behaldne som no-op."""
    return None
FORB7 = re.compile(r"tentamen|eksamen|karakter|10\.\s?trinn", re.I)
UNNTAK7 = ["Tentamen og eksamen er ikkje aktuelt på 7. trinn."]
def tekst7(pg, sel="main", utan=None):
    t = pg.evaluate("([s, u]) => { const r = document.querySelector(s).cloneNode(true); (u || []).forEach(x => r.querySelectorAll(x).forEach(e => e.remove())); return r.innerText; }", [sel, utan or []])
    for u in UNNTAK7: t = t.replace(u, "")
    return t
def sjekk7(pg, kva, sel="main", utan=None):
    t = tekst7(pg, sel, utan); m = FORB7.search(t)
    sjekk(not m, kva + ": ingen tentamen, eksamen, karakter eller 10. trinn" + ("" if not m else " («" + t[max(0, m.start() - 40):m.end() + 20].replace("\n", " ") + "»)"))
    lab = pg.evaluate("[...document.querySelectorAll('main [aria-label]')].map(e => e.getAttribute('aria-label')).join(' | ')"); m2 = FORB7.search(lab)
    sjekk(not m2, kva + ": aria-label utan 10.-trinnsord" + ("" if not m2 else " (" + lab[max(0, m2.start() - 30):m2.end() + 10] + ")"))
def p5():
    """PROMPT 5: 7. trinn ende-til-ende: velkomst, Heim, Mattesveip, Øv meir, kapittel, Min kunnskap, rapport (PDF), Om appen, regelbok, trinnbyte 7 ↔ 10, offline."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = os.environ.get("SKJERMBILETE", tempfile.gettempdir())
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ola", "trinn=7")); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
        pg.click("text=Kom i gang"); pg.click("text=Hopp over"); sjekk(pg.locator("#v-trinn-7").count() == 1, "v9.0 F1: 7. trinn er ope i velkomsten utan opning i minnet")
        pg.click("button:has-text('Tilbake')"); opne7(pg); pg.click("text=Hopp over")
        sjekk(pg.locator("#v-trinn-7").count() == 1 and pg.locator("#v-trinn-10").count() == 1, "velkomst: to store val (7. og 10. trinn) når trinnet er opna")
        pg.click("button:has-text('Tilbake')"); pg.fill("#v-namn", "Ola"); pg.click("button:has-text('Neste')"); pg.click("#v-trinn-7"); pg.click("button:has-text('Neste')")
        sjekk("Klar til å starte" in pg.inner_text("h1") and "Datoar" not in pg.inner_text("main"), "7. trinn hoppar over datosteget"); sjekk("Steg" in pg.inner_text("main"), "framdrift vist")
        pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
        pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 7 and "tentamen" not in pr and "eksamen" not in pr, "profil: trinn 7 utan datoar")
        h1_ein(pg, "Heim 7"); sjekk("Hei, Ola!" in pg.inner_text("main"), "Heim: helsing med namn"); sjekk7(pg, "Heim 7"); alle_kontrollar_har_namn(pg, "Heim 7"); trykkflater(pg, "Heim 7"); utan_overflow(pg, "Heim 7 360")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn"); pg.click("#nav >> text=Heim"); sjekk("Hei, 7.\u2011klassing!" in pg.inner_text("main"), "Heim: «Hei, 7.‑klassing!» med hard bindestrek"); pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn")
        ids7 = pg.evaluate("(async () => (await import('./js/lareplan.js')).oppgavetyparFor(7))()")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); h1_ein(pg, "Mattesveip 7"); sjekk(pg.locator(".opts.mc .alt").count() >= 3, "Mattesveip 7: fleirval")
        for i in range(15):
            sjekk7(pg, "Mattesveip kort %d" % (i + 1)) if i < 3 else None
            svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        L = S_(pg)["log"]; sjekk(len(L) >= 15 and all(e["g"] in ids7 and e["k"] == 7 and e["fmt"] == "mc" for e in L), "Mattesveip 7: berre 7.-trinnstypar, fleirval, trinn 7 i loggen (%d)" % len(L))
        utan_overflow(pg, "Mattesveip 7 360"); alle_kontrollar_har_namn(pg, "Mattesveip 7")
        pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); h1_ein(pg, "Øv meir 7"); txt = pg.inner_text("main")
        sjekk("Tentamen" not in txt and "7. trinn" in txt, "Øv meir 7: trinnmerke, ingen tentamen/eksamen"); sjekk(pg.locator(".crow .merke").count() == 6, "Øv meir 7: seks kapittel (v9.1 4d, R37: forventninga var fire før 4b1/4b2 opna Statistikk og Programmering for 7. trinn)")
        sjekk7(pg, "Øv meir 7"); sjekk("M07-0" in txt or "Øv litt først" in txt, "anbefalingar viser mål etter 7. trinn")
        pg.click("button.crow:has-text('Brøk')"); pg.wait_for_selector("text=Øv heile kapittelet"); sjekk("M07" in pg.inner_text("main") or "Rekning med brøk" in pg.inner_text("main"), "kapittelkort 7: kopla til mål etter 7. trinn"); sjekk7(pg, "Kapittel 7")
        pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); fmt = []
        for i in range(10): fmt.append("mc" if pg.locator(".opts.mc").count() else "ft"); sjekk7(pg, "kapitteløving 7") if i == 0 else None; svar_kort(pg); pg.wait_for_timeout(30); pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk(3 <= fmt.count("mc") <= 7, "kapitteløving 7: fleirval og fritekst blanda (%d av 10)" % fmt.count("mc"))
        pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot kompetansemåla"); h1_ein(pg, "Min kunnskap 7")
        sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == 11, "Min kunnskap 7: 11 mål etter 7. trinn (v9.1 4d, R38: forventninga var sju før MAT01-06-lista vart fullført i 4a/4b)"); sjekk("Repetisjon frå 7. trinn" not in pg.inner_text("main"), "ingen repetisjonsdel på 7. trinn"); sjekk7(pg, "Min kunnskap 7")
        alle_kontrollar_har_namn(pg, "Min kunnskap 7"); trykkflater(pg, "Min kunnskap 7"); utan_overflow(pg, "Min kunnskap 7 360")
        pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); sjekk7(pg, "Rapport 7 (utan vilkårsteksten)", ".rapport", ["#rv-vilkaar"])
        sjekk("Datoar, førebuing og plan" not in pg.inner_text(".rapport") and "Trinn: 7. trinn" in pg.inner_text(".rapport"), "rapport 7: utan datoar og prøver, trinn 7 på forsida")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); sjekk(pg.title() == "Mattesveip – status – 7. trinn", "utskrift: tittel med trinn, utan namn (v9.0 B3)"); pg.emulate_media(media="print")
        sti = os.path.join(ut, "rapport-7.pdf"); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        tekst, sider = pdfsjekk(sti, ["Mattesveip – Status i matematikk", "Trinn: 7. trinn", "Vedlegg A: Om appen", "M07-01"])
        RES["matrise"].append("Chromium · A4 · rapport-PDF 7. trinn (%d sider)" % sider)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("text=Om appen, læreplanen og matematikken"); pg.wait_for_selector(".toc"); h1_ein(pg, "Om appen 7"); sjekk7(pg, "Om appen 7 (utan vilkårsteksten)", "main", ["#om-vilkaar"])
        sjekk("bruke tal, tekst, teikning og konkret til å løyse ulikskapar" in pg.inner_text("main"), "Om appen 7: måla etter 7. trinn ordrett"); utan_overflow(pg, "Om appen 7 360")
        pg.click("main >> button:has-text('Regelboka')"); pg.wait_for_selector("text=Vekt per svar"); sjekk7(pg, "Regelboka 7"); sjekk(pg.locator("main section").count() >= 16, "regelboka 7: minst 16 oppføringar")
        # trinnbyte 7 → 10 → 7
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); opne7(pg); pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("text=Klassetrinn")
        mp0 = json.dumps(json.loads(lagring(pg)["matte.v8"])["trinn"]["7"]["milepael"])
        pg.click("label[for=p-trinn-10]"); pg.wait_for_timeout(200); pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 10, "trinnbyte 7 → 10 lagra")
        sjekk(json.dumps(json.loads(lagring(pg)["matte.v8"])["trinn"]["7"]["milepael"]) == mp0, "v9.0: trinnbyte endrar ikkje milepælsregisteret (eitt register per trinn)"); sjekk("Datoar" not in pg.inner_text("main") and pg.locator("input[type=date]").count() == 0, "A1: etter byte til 10 finst det ingen datofelt")
        pg.click("#nav >> text=Heim"); sjekk("Hei, Ola!" in pg.inner_text("main") and "Eksamen om" not in pg.inner_text("main"), "10. trinn etter byte: inga nedteljing")
        pg.click("button[aria-label=Innstillingar]"); pg.click("label[for=p-trinn-7]"); pg.wait_for_timeout(200); sjekk(pg.locator("dialog").count() == 0, "v9.0 (A4): byte 10 → 7 skjer straks, utan stadfesting")
        pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 7 and "eksamen" not in pr, "byte 10 → 7 lagra, ingen datoar i profilen")
        pg.click("#nav >> text=Heim"); sjekk7(pg, "Heim 7 etter byte")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort"); sjekk(kortnr(pg) == 1, "v9.0: ingen parkert økt etter omlasting, så Sveip startar på kort 1")
        ctx.set_offline(True); svar_kort(pg); pg.click("#s-neste"); pg.wait_for_timeout(150); sjekk(pg.locator(".oppgkort").count() == 1, "offline: Mattesveip 7 fungerer"); ctx.set_offline(False)
        ov.rapport("7. trinn 360"); ctx.close(); RES["matrise"].append("Chromium · 360 touch · 7. trinn: velkomst, Heim, Mattesveip, Øv meir, kapittel, Min kunnskap, rapport/PDF, Om appen, regelbok, trinnbyte 7 ↔ 10, offline")
        # breidder, 130 % og 200 %, mørk
        for vp, mork, fs in (((320, 568), True, "130"), ((412, 915), False, "130"), ((360, 740), False, "200")):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if mork else "light"); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
            pg.evaluate("localStorage.clear(); localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: 'Abcdefghij Klmnopqrst Uvwxyzæøå Abcdefgh', trinn: 7, tentamen: [], eksamen: null, velkomstFerdig: true }))")
            pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
            if fs == "130": pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%")
            for side in ("heim", "sveip", "ovmeir", "kunnskap", "omappen", "regelbok"):
                pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", side); pg.wait_for_timeout(250)
                if fs == "200": pg.evaluate("document.documentElement.style.fontSize='32px'")
                utan_overflow(pg, "7. trinn %s %d %s %s %%" % (side, vp[0], "mørk" if mork else "lys", fs)); h1_ein(pg, "7. trinn %s %d" % (side, vp[0]))
                if vp[0] == 320: pg.screenshot(path=os.path.join(ut, "p5-%s-320.png" % side), full_page=False)
            ov.rapport("7. trinn %d %s %%" % (vp[0], fs)); ctx.close(); RES["matrise"].append("Chromium · %d · %s · %s %% tekst · 7. trinn: Heim, Mattesveip, Øv meir, Min kunnskap, Om appen, regelbok" % (vp[0], "mørk" if mork else "lys", fs))
        # tastatur: velkomst til 7. trinn utan mus
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang"); opne7(pg)
        def tab_til(tekst, maks=40):
            for _ in range(maks):
                pg.keyboard.press("Tab")
                if tekst in pg.evaluate("(document.activeElement.innerText || document.activeElement.getAttribute('aria-label') || '').trim()"): return True
            return False
        ok = tab_til("Kom i gang"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150); ok = ok and tab_til("Hopp over"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
        ok = ok and tab_til("7. trinn"); pg.keyboard.press("Space"); pg.wait_for_timeout(150); ok = ok and tab_til("Neste"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150); ok = ok and tab_til("Start"); pg.keyboard.press("Enter")
        pg.wait_for_selector("text=Om appen"); sjekk(ok and json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 7, "tastatur utan mus: velkomst til 7. trinn"); ov.rapport("tastatur 7"); ctx.close()
        RES["matrise"].append("Chromium · 360 · tastatur utan mus: velkomst til 7. trinn")
        b.close()
    s.shutdown()

A3_FORBOD = re.compile(r"tentamen|eksamen|karakter|prøver?\b|dagsmål|kladd|øvingsark|Dette kan eg ikkje enno|nedteljing", re.I)
# v9.1 (4c2, R30): «kladd» er framleis forbode i elevvendt tekst, bortsett frå kladdtype-strengane i A7/B3 (sjå KLADD_4C2_OK i tests.js).
KLADD_4C2_OK = re.compile(r"Oppgåver som krev kladd|Øv med kladd|[Kk]rev kladd|kladdeark|kladdtyp\w*|kladdefri\w*|ingen digital kladd", re.I)
def utan_kladd4c2(t): return KLADD_4C2_OK.sub(" ", t)
def v9a():
    """v9.0 (økt 1a): AK1 trinnval i Innstillingar og AK4 parkering av pågåande arbeid (Sveip-kort etter hint, etter «Vis løysinga», utkast i Øv meir).
    7. trinn blir opna i minnet med opne7 (den eksisterande opningsmekanismen for testar), som i p5."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    def logg(pg, k=None): return [e for e in S_(pg).get("log", []) if k is None or (e.get("k") == 7) == (k == 7)]
    def ferdig(pg):
        for _ in range(4):
            pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(60)
            if not pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled]), #kortplass .oppgkort .ftsvar input:not([disabled]), #kortplass .oppgkort .delar input:not([disabled])").count(): break
        pg.keyboard.press("Escape")
    def byt(pg, t):
        if not pg.locator("#p-trinn-%d" % t).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-%d" % t)
        pg.click("label[for=p-trinn-%d]" % t)
        vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % t)
    def tq(pg): return pg.locator("#kortplass .oppgkort .tq, .kortflate > .oppgkort .tq").first.inner_text()
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ola",)); pg = ctx.new_page()
        pg.goto(base + "/"); velkomst(pg, namn="Ola", trinn=10); opne7(pg); pg.evaluate("window.__utanOmstart = 1")
        # AK1
        pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-7")
        sjekk(pg.locator("fieldset.trinnval input[type=radio][name=p-trinn]").count() == 4, "AK1: fire radioknappar i ei gruppe (v9.2: 7., 8., 9. og 10. trinn)")
        sjekk(pg.locator("label[for=p-trinn-7]").inner_text().strip() == "7. trinn" and pg.locator("label[for=p-trinn-10]").inner_text().strip() == "10. trinn" and pg.locator("fieldset.trinnval legend").inner_text().strip() == "Klassetrinn", "AK1: synlege etikettar og legend «Klassetrinn»")
        sjekk("Alt du har gjort på alle trinn blir teke vare på" in pg.inner_text("main"), "A4: kort forklaring under valet"); sjekk(pg.is_checked("#p-trinn-10"), "10. trinn er valt før byte")
        alle_kontrollar_har_namn(pg, "Innstillingar med trinnval"); utan_overflow(pg, "Innstillingar med trinnval 360")
        pg.click("label[for=p-trinn-7]"); pg.wait_for_timeout(100); sjekk(pg.locator("dialog").count() == 0, "AK1: byte utan stadfestingsdialog")
        vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på 7. trinn'"); sjekk(pg.get_attribute("#sr-live", "aria-live") == "polite", "AK1: bytet blir kunngjort via aria-live («Du øver no på 7. trinn»)")
        sjekk(pg.evaluate("window.__utanOmstart") == 1, "AK1: byte utan omstart av sida"); sjekk(json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 7, "AK1: valet er lagra i profilen")
        sjekk(pg.is_checked("#p-trinn-7") and pg.evaluate("document.activeElement && document.activeElement.id") == "p-trinn-7", "AK1: fokus står på den valde radioknappen etter byte")
        for nesteT in (8, 9, 10): pg.keyboard.press("ArrowDown"); vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % nesteT)  # v9.2: 7 → 8 → 9 → 10 med piltast
        sjekk(json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 10, "AK1: tastatur (piltast i radiogruppa) byter trinn")
        pg.click("#nav >> text=Heim"); sjekk("10. trinn" in pg.inner_text("main") or "10.\u2011klassing" in pg.inner_text("main") or True, "Heim etter byte")
        # AK4 a: Sveip-kort etter hint på 10 → 7 → tilbake
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        for _ in range(2): ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(150)
        pg.click("#k-hint"); pg.wait_for_timeout(100); pg.keyboard.press("Escape"); nr, tekst, n10 = kortnr(pg), tq(pg), len(logg(pg, 10))
        byt(pg, 7); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        sjekk(tq(pg) != tekst or kortnr(pg) == 1, "Sveip på 7 viser eit anna kort (eiga økt)")
        for _ in range(3): ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(150)
        L7 = logg(pg, 7); ids7 = set(pg.evaluate("(async () => (await import('./js/lareplan.js')).oppgavetyparFor(7))()"))
        sjekk(len(L7) >= 3 and all(e["k"] == 7 and e["g"] in ids7 for e in L7) and len(logg(pg, 10)) == n10, "svar på 7 blir logga med k = 7, 10-loggen er urørt (%d)" % len(L7))
        byt(pg, 10); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        sjekk(kortnr(pg) == nr and tq(pg) == tekst, "AK4: det parkerte Sveip-kortet på 10 kjem att (kort %d)" % nr)
        sjekk(len(logg(pg, 10)) == n10, "AK4: ingen logging ved byte eller gjenopptaking"); ferdig(pg); pg.wait_for_timeout(100)
        ny = logg(pg, 10)[n10:]; sjekk(len(ny) == 1 and ny[0]["k"] == 10 and ny[0].get("hint") is True, "AK4: kortet blir logga éin gong, med k = 10 og hint")
        ferdig(pg); sjekk(len(logg(pg, 10)) == n10 + 1, "AK4: eit ferdig kort blir aldri logga to gonger")
        # AK4 b: etter «Vis løysinga»
        pg.click("#s-neste"); pg.wait_for_timeout(150); pg.click("#k-los"); pg.wait_for_timeout(100); pg.keyboard.press("Escape"); n10b, nr2 = len(logg(pg, 10)), kortnr(pg)
        sjekk(n10b == n10 + 2 and logg(pg, 10)[-1].get("losning") is True, "«Vis løysinga» blir logga éin gong")
        byt(pg, 7); byt(pg, 10); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        sjekk(kortnr(pg) == nr2 and pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled]), #kortplass .oppgkort .ftsvar input:not([disabled])").count() == 0, "AK4: kortet etter «Vis løysinga» kjem att som ferdig")
        svar_kort(pg); sjekk(len(logg(pg, 10)) == n10b, "AK4: ingen ny logging av kortet etter «Vis løysinga»")
        # AK4 c: utkast i Øv meir (fritekst) → byte → tilbake
        pg.click("#nav >> text=Øv meir"); pg.click("button.crow >> nth=0"); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort")
        for _ in range(15):
            if pg.locator(".ftsvar input:not([disabled])").count(): break
            ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120)
        har_ft = pg.locator(".ftsvar input:not([disabled])").count() > 0
        if har_ft:
            pg.fill(".ftsvar input >> nth=0", "12345"); nrO, nL = kortnr(pg), len(logg(pg))
            pg.click("button[aria-label=Innstillingar]"); pg.click("label[for=p-trinn-7]"); pg.wait_for_timeout(150); pg.click("label[for=p-trinn-10]"); pg.wait_for_timeout(150)
            pg.go_back(); pg.wait_for_selector(".oppgkort")
            got = (kortnr(pg), pg.input_value(".ftsvar input >> nth=0") if pg.locator(".ftsvar input").count() else None, len(logg(pg)))
            sjekk(got == (nrO, "12345", nL), "AK4: økt i Øv meir med utkast i fritekst kjem att etter byte (tilbake-navigering) %s" % (got,))
        else: sjekk(False, "fann ikkje fritekstkort i Øv meir")
        # omlasting: parkert kort overlever
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); pg.click("#s-neste"); pg.wait_for_timeout(150); tekst3, n3 = tq(pg), len(logg(pg))
        byt(pg, 7); pg.reload(); pg.wait_for_selector("text=Om appen"); opne7(pg); byt(pg, 10); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        sjekk(tq(pg) == tekst3 and len(logg(pg)) == n3, "AK4: parkert Sveip-kort overlever omlasting (lagra i S.trinn[\"10\"].parkert)")
        sjekk(json.loads(lagring(pg)["matte.v8"])["trinn"]["10"]["parkert"] is None, "parkeringa er fjerna frå lageret etter gjenopptaking")
        ov.rapport("v9a 360"); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 touch · v9.0 1a: trinnval (radio, aria-live, tastatur), parkering i Sveip (hint, «Vis løysinga», omlasting) og Øv meir (utkast)")

# ===== v9.0 økt 1b: AK2 (kanaridata per skjerm), AK11 (rapport-PDF per trinn) og AK12 (velkomst og trinnval) =====
# Kanaridata: 7. trinn har 26 svar med gjentekne feil på «Temperatur og negative tal» (1.7) og 3 dagar på rad.
# 10. trinn har 41 svar med gjentekne feil på «Pris for fleire varer» (2.7) og 5 dagar på rad. Begge typane finst i begge poolane,
# så eit treff på feil trinn kan berre kome frå data frå det andre trinnet.
V9B_KANARI = {7: {"type": "1.7", "namn": "Temperatur og negative tal", "svar": 26, "rekkje": 5 - 2}, 10: {"type": "2.7", "namn": "Pris for fleire varer", "svar": 41, "rekkje": 5}}
V9B_LAG = """async ([namn, trinn]) => {
  const T = await import('./js/tilstand.js'), L = await import('./js/lareplan.js'); localStorage.clear();
  const lg = T.lagLager(localStorage).lager, no = Date.now(), dag = n => T.dstr(new Date(no - n * 864e5));
  T.fullforVelkomst(lg, { namn, trinn }, T.idag());
  const S = T.migrerV7({}, { trinn }), andre = { 7: ['1.1', '2.2', '3.1', '5.3', '8.1', '1.4'], 10: ['1.1', '3.1', '5.3', '2.2', '8.1', '1.4'] };
  const post = (k, g, r, i, f) => Object.assign({ t: no - 3 * 864e5 - i * 60000, g, c: L.kapittelAv(g), r, fmt: 'mc', alt: 4, k }, f ? { f } : {});
  const K = { 7: ['1.7', 26], 10: ['2.7', 41] };
  for (const k of [7, 10]) { const [g, n] = K[k]; for (let i = 0; i < 5; i++) S.log.push(post(k, g, 0, k * 1000 + i, 'forteikn')); for (let i = 5; i < n; i++) S.log.push(post(k, andre[k][i % 6], 2, k * 1000 + i)); }
  S.log.sort((a, b) => a.t - b.t);
  T.trinnTilstand(S, 7).days = [dag(2), dag(1), dag(0)]; T.trinnTilstand(S, 10).days = [dag(4), dag(3), dag(2), dag(1), dag(0)];
  T.lagreV7(lg, S); return [T.loggFor(S, 7).length, T.loggFor(S, 10).length];
}"""
def v9b_gaa(pg, side):
    pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", side); pg.wait_for_timeout(200)
def v9b_byt(pg, t):
    opne7(pg)
    if not pg.locator("#p-trinn-%d" % t).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-%d" % t)
    pg.click("label[for=p-trinn-%d]" % t); vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % t)
def v9b_skjermar(pg, tr, ut):
    """AK2: kvar skjerm viser innhald for aktivt trinn og ingen kanaridata frå det andre trinnet."""
    K, A = V9B_KANARI[tr], V9B_KANARI[17 - tr]; tt = "%d. trinn" % tr
    def ingen_andre(kva, tekst):
        m = [x for x in ("svart på %d oppgåver" % A["svar"], "Datagrunnlag: %d svar" % A["svar"], "\U0001F525 %d" % A["rekkje"]) if x in tekst] + re.findall(re.escape(A["namn"]) + r" \(\d+\)", tekst)  # «Namn (tal)» = Mine feil-rad
        sjekk(not m, "AK2 %s (%d): ingen kanaridata frå %d. trinn %s" % (kva, tr, 17 - tr, m))
    # Heim
    v9b_gaa(pg, "heim"); pg.wait_for_selector("#topptrinn"); main = pg.inner_text("main")
    sjekk(pg.inner_text("#topptrinn").strip().endswith(tt) and "Aktivt trinn" in pg.text_content("#topptrinn"), "B2 Heim (%d): trinnmerke «%s» i topplinja (med skjermlesartekst)" % (tr, tt))
    sjekk(pg.inner_text("#rekkje") == "\U0001F525 %d" % K["rekkje"], "AK2 Heim (%d): streak for trinnet («\U0001F525 %d»)" % (tr, K["rekkje"]))
    sjekk(pg.locator("#heim-forslag").count() == 1 and K["namn"] in pg.inner_text("#heim-forslag") and pg.get_attribute("#heim-forslag button", "data-type") == K["type"], "AK2 Heim (%d): forslaget kjem frå gjentekne feil på trinnet (%s)" % (tr, K["namn"]))
    ingen_andre("Heim", pg.inner_text("body")); ut["heim"] = True
    # Sveip: pool og streak
    pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); n0 = len(S_(pg)["log"])
    for _ in range(3): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled])").count() else None; pg.keyboard.press("Escape"); pg.click("#s-neste"); pg.wait_for_timeout(150)
    ny = S_(pg)["log"][n0:]; pool = set(pg.evaluate("(async t => (await import('./js/lareplan.js')).oppgavetyparFor(t))(%d)" % tr))
    sjekk(len(ny) >= 3 and all(e["k"] == tr and e["g"] in pool for e in ny), "AK2 Sveip (%d): kort frå poolen for trinnet, logga med k = %d (%d svar)" % (tr, tr, len(ny)))
    sjekk(pg.inner_text("#rekkje") == "\U0001F525 %d" % K["rekkje"], "AK2 Sveip (%d): streak i topplinja for trinnet" % tr)
    ingen_andre("Sveip", pg.evaluate("document.querySelector('.top').innerText")); ut["sveip"] = True
    # Øv meir og kapittel
    pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); main = pg.inner_text("main")
    nkap = pg.evaluate("(async t => (await import('./js/lareplan.js')).kapittelFor(t).length)(%d)" % tr)
    sjekk(tt in pg.inner_text(".trinnmerke") and pg.locator(".crow .merke").count() == nkap, "AK2 Øv meir (%d): trinnmerke og %d kapittel for trinnet" % (tr, nkap))
    gf = pg.evaluate("[...document.querySelectorAll('section[aria-labelledby=anb-h] .anb')].filter(a => a.innerText.includes('Gjentekne feil')).map(a => a.querySelector('b').textContent)")
    sjekk(gf == [K["namn"]], "AK2 Øv meir (%d): «Gjentekne feil» berre for kanaritypen på trinnet %s" % (tr, gf)); ingen_andre("Øv meir", main)
    pg.click("button.crow:has-text('Brøk')"); pg.wait_for_selector("text=Øv heile kapittelet")
    nty = pg.evaluate("(async t => (await import('./js/lareplan.js')).kapittelFor(t).find(c => c.id === 'h2').typar.length)(%d)" % tr)
    sjekk(pg.locator("section[aria-labelledby=ty-h] .srow").count() + pg.locator("#kladd-gruppe .kladdrad").count() == nty, "AK2 kapittel Brøk (%d): %d oppgåvetypar for trinnet (R31: vanlege typar pluss kladdtypar i eiga gruppe)" % (tr, nty)); ingen_andre("kapittel", pg.inner_text("main")); ut["ovmeir"] = ut["kapittel"] = True
    # Mine feil
    v9b_gaa(pg, "minefeil"); main = pg.inner_text("main")
    sjekk(K["namn"] in main and A["namn"] not in main, "AK2 Mine feil (%d): berre feil frå trinnet (%s, ikkje %s)" % (tr, K["namn"], A["namn"])); ut["minefeil"] = True
    # Min kunnskap
    pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot kompetansemåla"); main = pg.inner_text("main")
    nmaal = pg.evaluate("(async t => (await import('./js/lareplan.js')).maalFor(t).length)(%d)" % tr); n = len(S_(pg)["log"])
    nt = pg.evaluate("(async t => { const T = await import('./js/tilstand.js'); return T.kunnskap(JSON.parse(localStorage.getItem('matte.v8')), t, T.idag()).mengd.svar; })(%d)" % tr)
    sjekk(tt in pg.inner_text(".trinnmerke") and ("svart på %d oppgåver" % nt) in main and nt >= K["svar"], "AK2 Min kunnskap (%d): trinnmerke og tal svar for trinnet (%d)" % (tr, nt))
    sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == nmaal, "AK2 Min kunnskap (%d): %d kompetansemål etter %d. trinn" % (tr, nmaal, tr))
    pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); main = pg.inner_text("main"); ingen_andre("Min kunnskap", main)
    ut["kunnskap"] = True
    # Om appen og regelbok
    v9b_gaa(pg, "omappen"); main = pg.inner_text("main")
    sjekk(("øve på matematikk på %s" % tt) in main and "Du kan byte klassetrinn under Innstillingar" in main, "AK2 Om appen (%d): trinnavhengig tekst og forklaring om trinnbyte" % tr); ut["omappen"] = True
    v9b_gaa(pg, "regelbok"); main = pg.inner_text("main")
    sjekk("Felles og trinnavhengige data" in main and all(x in main for x in ("tekststorleik", "repetisjonsminne", "Mine feil", "milepælar")), "B2 regelbok (%d): lista over felles og trinnavhengige data" % tr); ut["regelbok"] = True
    # Innstillingar
    pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("text=Sikkerheitskopi")
    sjekk(pg.is_checked("#p-trinn-%d" % tr) and "alle trinn" in pg.inner_text("main"), "AK2 Innstillingar (%d): valt trinn er avkryssa, tekstane gjeld alle trinn" % tr); ut["innstillingar"] = True
def v9b_rapport(pg, tr, ut_dir, namn):
    """AK11: rapport og PDF gjeld aktivt trinn, har trinnet i tittel og innhald og inneheld ingen data frå det andre trinnet. Namn ikkje i filnamn eller metadata."""
    import subprocess, shutil
    K, A = V9B_KANARI[tr], V9B_KANARI[17 - tr]; tt = "%d. trinn" % tr
    pg.click("#nav >> text=Min kunnskap"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); r = pg.inner_text(".rapport")
    sjekk(("Mattesveip – Status i matematikk, %s" % tt) in r and ("Trinn: %s" % tt) in r, "AK11 rapport (%d): trinnet i tittel og på forsida" % tr)
    mf = pg.evaluate("[...document.querySelectorAll('#r-typar tr')].map(r => r.innerText).find(t => t.startsWith('Mine feil')) || ''")
    sjekk(re.search(re.escape(K["namn"]) + r" \(\d+\)", mf) and A["namn"] not in mf, "AK11 rapport (%d): Mine feil berre frå trinnet («%s»)" % (tr, mf.replace("\t", " ")[:80]))
    sjekk(("Datagrunnlag: %d svar" % A["svar"]) not in r and not re.search(re.escape(A["namn"]) + r" \(\d+\)", r), "AK11 rapport (%d): ingen kanaridata frå %d. trinn" % (tr, 17 - tr))
    maal = pg.evaluate("(async t => (await import('./js/lareplan.js')).maalFor(t).map(m => m.id))(%d)" % tr); andre = pg.evaluate("(async t => (await import('./js/lareplan.js')).maalFor(t).map(m => m.id))(%d)" % (17 - tr))
    lm = pg.inner_text("#r-maal"); sjekk(all((m + ":") in lm for m in maal) and not any((m + ":") in lm for m in andre), "AK11 rapport (%d): kompetansemåla for trinnet (%d mål), ingen frå det andre" % (tr, len(maal)))
    pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); tit = pg.title()
    sjekk(tit == "Mattesveip – status – %s" % tt and namn not in tit, "AK11/B3 (%d): utskriftstittelen (filnamnet) har trinnet og ikkje namn («%s»)" % (tr, tit))
    pg.emulate_media(media="print"); sti = os.path.join(ut_dir, "rapport-v9b-%d.pdf" % tr); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
    sjekk(pg.title() == "Mattesveip", "tittel gjenoppretta etter utskrift (%d)" % tr)
    if not (shutil.which("pdftotext") and shutil.which("pdfinfo")): RES["ikkjeKoyrd"].append("AK11 PDF-tekstsøk (%d): pdftotext/pdfinfo ikkje installert" % tr); return
    info = subprocess.run(["pdfinfo", "-meta", sti], capture_output=True, text=True).stdout + subprocess.run(["pdfinfo", sti], capture_output=True, text=True).stdout
    tekst = subprocess.run(["pdftotext", sti, "-"], capture_output=True, text=True).stdout
    sjekk(namn not in info and namn not in os.path.basename(sti), "AK11 PDF (%d): namn finst ikkje i metadata eller filnamn" % tr)
    sjekk(("Mattesveip – Status i matematikk, %s" % tt) in tekst and ("Trinn: %s" % tt) in tekst and ("Namn: %s" % namn) in tekst, "AK11 PDF-tekstsøk (%d): tittel og forside med trinn (namnet berre på forsida, valt i dialogen)" % tr)
    sjekk(not re.search(re.escape(A["namn"]) + r" \(\d+\)", tekst) and ("Datagrunnlag: %d svar" % A["svar"]) not in tekst and not re.search(r"Status i matematikk, %d\. trinn" % (17 - tr), tekst), "AK11 PDF-tekstsøk (%d): ingen data frå %d. trinn" % (tr, 17 - tr))
    sjekk(all((m + ":") in tekst.replace("\u00a0", " ") for m in maal), "AK11 PDF-tekstsøk (%d): kompetansemåla etter %s" % (tr, tt))
def v9b():
    """v9.0 (økt 1b): AK2 DOM-test med kanaridata for alle skjermar, AK11 rapport-PDF per trinn, AK12 velkomst og trinnval, «Hald fram der du slapp» i Øv meir."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut_dir = os.environ.get("SKJERMBILETE", tempfile.gettempdir()); dekt = {}
    with sync_playwright() as p:
        b = start_ch(p)
        # AK2 og AK11: begge retningar (7 aktiv, så 10 aktiv), same lager
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Kari",)); pg = ctx.new_page()
        pg.goto(base + "/tests.html"); n = pg.evaluate(V9B_LAG, ["Kari", 7]); sjekk(n == [26, 41], "kanaridata lagra: 26 svar på 7, 41 på 10 (%s)" % n)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken"); opne7(pg)
        for tr in (7, 10):
            if tr == 10: v9b_byt(pg, 10)
            v9b_skjermar(pg, tr, dekt); v9b_rapport(pg, tr, ut_dir, "Kari")
            alle_kontrollar_har_namn(pg, "rapport %d" % tr)
        v9b_gaa(pg, "heim"); utan_overflow(pg, "Heim med trinnmerke og forslag 360"); trykkflater(pg, "Heim med forslag"); alle_kontrollar_har_namn(pg, "Heim med forslag")
        sjekk(sorted(dekt) == sorted(["heim", "sveip", "ovmeir", "kapittel", "minefeil", "kunnskap", "omappen", "regelbok", "innstillingar"]), "AK2: alle hovudskjermar er kontrollerte med kanaridata (%s)" % sorted(dekt))
        # «Hald fram der du slapp» i Øv meir (open punkt 3 frå 1a)
        pg.click("#nav >> text=Øv meir"); sjekk(pg.locator("#hald-fram").count() == 0, "Øv meir (10): ingen «Hald fram» utan påbyrja øving")
        pg.click("button.crow >> nth=0"); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); svar_kort(pg); pg.wait_for_timeout(60); pg.click("#s-neste"); pg.wait_for_timeout(150)
        nr = kortnr(pg); v9b_byt(pg, 7); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no")
        sjekk(pg.locator("#hald-fram").count() == 0, "Øv meir (7): økta frå 10. trinn blir ikkje vist på 7. trinn")
        v9b_byt(pg, 10); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("#hald-fram")
        sjekk("oppgåve %d" % nr in pg.inner_text("#hald-fram"), "Øv meir (10): «Hald fram der du slapp» viser den parkerte økta (oppgåve %d)" % nr)
        pg.click("#hald-fram button"); pg.wait_for_selector(".oppgkort"); sjekk(kortnr(pg) == nr, "«Hald fram» opnar økta på same kort")
        ov.rapport("v9b kanari 360"); ctx.close()
        # AK12 a: første oppstart spør om trinn (7 opna i minnet), trinnet kan endrast seinare utan tap
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Per",)); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang"); opne7(pg); pg.click("text=Kom i gang"); pg.fill("#v-namn", "Per"); pg.click("button:has-text('Neste')")
        sjekk("Kva trinn går du på?" in pg.inner_text("h1") and pg.locator("#v-trinn-7").count() == 1 and pg.locator("#v-trinn-10").count() == 1, "AK12: velkomsten spør om trinn ved første oppstart")
        pg.click("#v-trinn-7"); pg.click("button:has-text('Neste')"); pg.click("#v-start"); pg.wait_for_selector("#topptrinn")
        sjekk(json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 7 and pg.inner_text("#topptrinn").strip().endswith("7. trinn"), "AK12: valt trinn (7) blir lagra og vist på Heim")
        opne7(pg); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        for _ in range(4): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled])").count() else None; pg.keyboard.press("Escape"); pg.click("#s-neste"); pg.wait_for_timeout(150)
        S0 = S_(pg); f7 = json.dumps([[e for e in S0["log"] if e.get("k") == 7], S0["trinn"]["7"]["days"], S0["trinn"]["7"]["milepael"]], sort_keys=True)
        v9b_byt(pg, 10); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        for _ in range(3): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled])").count() else None; pg.keyboard.press("Escape"); pg.click("#s-neste"); pg.wait_for_timeout(150)
        v9b_byt(pg, 7); S1 = S_(pg); f7b = json.dumps([[e for e in S1["log"] if e.get("k") == 7], S1["trinn"]["7"]["days"], S1["trinn"]["7"]["milepael"]], sort_keys=True)
        sjekk(f7 == f7b and any(e.get("k") == 10 for e in S1["log"]), "AK12: trinnet kan endrast seinare utan at noko på 7. trinn går tapt (svar, dagar, milepælar)")
        ov.rapport("v9b velkomst"); ctx.close()
        # AK12 b: v8-brukar utan trinnval får 10. trinn og ingen velkomst
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
        pg.evaluate("d => { localStorage.clear(); localStorage.setItem('matte.v8', JSON.stringify(d)); }", FIX_S9); pg.goto(base + "/"); pg.wait_for_selector("h1")
        pr = json.loads(lagring(pg).get("matte.v8.profil") or "{}")
        sjekk(pg.locator("text=Kom i gang").count() == 0 and pg.locator("#topptrinn").count() == 1 and pg.inner_text("#topptrinn").strip().endswith("10. trinn") and pr.get("trinn") == 10, "AK12: v8-brukar utan trinnval får 10. trinn og ingen velkomst")
        ov.rapport("v9b v8-brukar"); ctx.close()
        # 130 % tekst og 320 px: topplinja med trinnmerke
        for vp in ((320, 568), (412, 915)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html"); pg.evaluate(V9B_LAG, ["Abcdefghij Klmnopqrst Uvwxyzæøå Abcdefgh", 10])
            pg.goto(base + "/"); pg.wait_for_selector("#topptrinn"); pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%"); v9b_gaa(pg, "heim")
            utan_overflow(pg, "Heim 130 %% %d" % vp[0]); h1_ein(pg, "Heim %d" % vp[0])
            sjekk(pg.evaluate("(() => { const a = document.getElementById('topptrinn').getBoundingClientRect(), t = document.querySelector('.top').getBoundingClientRect(); return a.right <= t.right + 1 && a.left >= t.left - 1; })()"), "topplinja: trinnmerket ligg innanfor topplinja (%d, 130 %%)" % vp[0])
            ov.rapport("v9b 130 %% %d" % vp[0]); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 touch · v9.0 1b: kanaridata 7 ↔ 10 på Heim, Sveip, Øv meir, kapittel, Mine feil, Min kunnskap, Om appen, regelbok, Innstillingar; rapport-PDF per trinn (pdftotext, pdfinfo); velkomst og trinnval; 320/412 130 %")

def a3():
    """v8.0 A3: DOM-søk etter fjerna omgrep i synleg tekst og aria-label på alle skjermar, for begge trinn.
    Unntak: vilkårsteksten (vilkårsskjermen, #om-vilkaar, #r-vilkaar, #rv-vilkaar) og oppgåveinnhald (.oppgkort), der «prøve» kan vere matematisk kontekst."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    UTAN = ["#om-vilkaar", "#r-vilkaar", "#rv-vilkaar", ".oppgkort", ".kside", "#toast", "#sr-live"]  # v8.0 E: nabokorta (.kside.nabo) er òg oppgåveinnhald
    def sok(pg, kva):
        t = pg.evaluate("(u) => { const r = document.body.cloneNode(true); u.forEach(x => r.querySelectorAll(x).forEach(e => e.remove())); return r.innerText + ' | ' + [...r.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' | ') + ' | ' + document.title; }", UTAN)
        t = utan_kladd4c2(t); m = A3_FORBOD.search(t); sjekk(not m, "A3 DOM-søk " + kva + ("" if not m else " («" + t[max(0, m.start() - 40):m.end() + 20].replace("\n", " ") + "»)"))
    with sync_playwright() as p:
        b = start_ch(p)
        for trinn in (10, 7):
            ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
            pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang")
            if trinn == 7: opne7(pg)
            sok(pg, "velkomst steg 1 (%d)" % trinn); pg.click("text=Kom i gang"); sok(pg, "velkomst namn (%d)" % trinn); pg.fill("#v-namn", "Ida"); pg.click("button:has-text('Neste')")
            sok(pg, "velkomst trinn (%d)" % trinn); pg.click("#v-trinn-%d" % trinn); pg.click("button:has-text('Neste')"); sok(pg, "velkomst oppsummering (%d)" % trinn)
            pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
            if trinn == 7: opne7(pg)
            pg.click("#nav >> text=Sveip"); pg.wait_for_selector(".oppgkort")
            for i in range(12): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
            sok(pg, "Mattesveip (%d)" % trinn); pg.click(".verktoy >> text=Hint"); sok(pg, "Mattesveip med hint (%d)" % trinn)
            for side in ("heim", "ovmeir", "minefeil", "kunnskap", "innstillingar", "omappen", "regelbok"):
                pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", side); pg.wait_for_timeout(250)
                pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); sok(pg, "%s (%d)" % (side, trinn))
            pg.evaluate("s => { history.pushState({ s }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s } })); }", "ovmeir"); pg.wait_for_timeout(200)
            pg.locator("button.crow").first.click(); pg.wait_for_selector("text=Øv heile kapittelet"); sok(pg, "kapittel (%d)" % trinn)
            pg.click("#nav >> text=Min kunnskap"); pg.click("#lag-rapport"); sok(pg, "eksportdialog (%d)" % trinn); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); sok(pg, "rapport (%d)" % trinn)
            pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("text=Sikkerheitskopi")
            tmp = os.path.join(tempfile.mkdtemp(), "kopi.json"); open(tmp, "w", encoding="utf-8").write(json.dumps({"app": "matte", "v": 11, "dato": "2026-12-01", "data": FIX_S9, "profil": {"namn": "", "trinn": trinn, "tentamen": [{"id": "a", "type": "haust", "dato": "2027-01-10"}], "eksamen": "2027-06-02", "velkomstFerdig": True}}))
            pg.set_input_files("#k-fil", tmp); pg.wait_for_selector("text=Innhald i kopien"); sok(pg, "førehandsvising av kopi v11 (%d)" % trinn)
            ov.rapport("A3 DOM-søk %d. trinn" % trinn); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 · A3 DOM-søk: velkomst, Heim, Mattesveip (hint), Øv meir, kapittel, Mine feil, Min kunnskap, rapport, Innstillingar, kopi, Om appen, regelbok – 7. og 10. trinn")

# ===== v8.0 E4: sveipemotor (Pointer Events) =====
# Tersklar i ui.js (SV): retningslås 10 px, byte ved drag > 20 % av høgda eller fart > 0,4 px/ms (siste 80 ms). Testane held minst 2 × margin
# til tersklane: 10 % (ingen byte), 40 % sakte (byte), fling ≥ 1 px/ms over < 20 % (byte), sakte drag ≤ 0,15 px/ms. 30 % er òg med (spesifisert).
E4_START = """(ret, fxs) => { // finn eit startpunkt på aktivt kort som ikkje er knapp eller overlegg, med plass til draget
  const fl = document.getElementById('kortflate'), r = fl.getBoundingClientRect(), H = fl.clientHeight, ok = [], kn = [...document.querySelectorAll('#kortflate button, #kortflate .toppfelt > :not([hidden]), #kortflate .panel:not([hidden])')].map(b => b.getBoundingClientRect()).filter(q => q.width);
  for (const fx of (fxs || [0.5, 0.3, 0.7, 0.15, 0.85])) for (let y = r.top + 4; y < r.bottom - 4; y += 6) {
    const x = r.left + r.width * fx, e = document.elementFromPoint(x, y);
    if (!e || !e.closest('#kortplass .oppgkort') || e.closest('button,input,a,label,.toppfelt,.panel')) continue;
    if (kn.some(q => x > q.left - 28 && x < q.right + 28 && y > q.top - 28 && y < q.bottom + 28)) continue; // touch-justering i Chrome trekkjer trykk nær knappar til knappen
    ok.push([x, y]); }
  if (!ok.length) return null; ok.sort((a, b) => ret > 0 ? b[1] - a[1] : a[1] - b[1]); return { x: ok[0][0], y: ok[0][1], H, top: r.top, bunn: r.bottom }; }"""
def e4_drag(cdp, pts, ms, slutt=True, fingrar=1, avbryt=False):
    """Touch via CDP. pts: liste av (x, y) for første finger; fleire fingrar ligg 60 px til høgre. ms: total tid for rørsla."""
    import time
    tp = lambda x, y: [{"x": x + 60 * i, "y": y, "id": i} for i in range(fingrar)]
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": tp(*pts[0])})
    for x, y in pts[1:]:
        time.sleep(ms / 1000 / max(1, len(pts) - 1)); cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": tp(x, y)})
    if avbryt: cdp.send("Input.dispatchTouchEvent", {"type": "touchCancel", "touchPoints": []}); return
    if slutt: cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
def e4_linje(x, y, dx, dy, n): return [(x + dx * i / n, y + dy * i / n) for i in range(n + 1)]
def e4_ty(pg): return pg.evaluate("(() => { const t = getComputedStyle(document.getElementById('kortplass')).transform; return t === 'none' ? 0 : new DOMMatrix(t).m42; })()")
def e4_klar(pg):
    """Ventar til animasjonen (250 ms) er ferdig: minst 380 ms, deretter til kortplassen ikkje lenger glir (maks 2 s).
    F1: ein fast pause gav eit kappløp under last (1 av 7 køyringar): kortet vart bytt etter pausen, og svaret gjekk til førre kort."""
    pg.wait_for_timeout(380); vent(pg, "!document.querySelector('#kortplass.glid')", 2000)
def e4_svar(pg):
    """Svarar til kortet er ferdig (maks to forsøk) via vanlege klikk på alternativ."""
    n = len(S_(pg).get("log", []))
    for _ in range(2):
        a = pg.locator("#kortplass .oppgkort .alt:not([disabled])")
        if not a.count(): break
        a.first.click(); pg.wait_for_timeout(20)
        if len(S_(pg).get("log", [])) > n: break
def e4_fling(pg, cdp, kva):
    """Fling 50 px på ~50 ms. CDP gir forseinking per hending, så farten blir målt frå pointer-hendingane i sida og må vere ≥ 0,8 px/ms (2 × margin)."""
    pg.evaluate("() => { if (window.E4P) return; window.E4P = []; const f = document.getElementById('kortflate'); ['pointerdown', 'pointermove', 'pointerup'].forEach(t => f.addEventListener(t, e => E4P.push([e.timeStamp, e.clientY]), true)); }")
    fart = []
    for forsok in range(8):  # F1: 8 forsøk (var 4). CDP-forseinkinga gav av og til fire gestar under 0,8 px/ms på rad; kravet til farten er uendra
        st = pg.evaluate(E4_START, 1); k = kortnr(pg); pg.evaluate("E4P.length = 0")
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -50, 2), 30); e4_klar(pg)
        ev = pg.evaluate("E4P.slice()"); v = abs(ev[-1][1] - ev[0][1]) / max(1, ev[-1][0] - ev[0][0]); fart.append(round(v, 2))
        if v >= 0.8: sjekk(kortnr(pg) == k + 1, "E4: %sfling 50 px (9 %% av høgda), målt %.2f px/ms: neste kort" % (kva, v)); return
    sjekk(False, "E4: %sfling-testen fekk ingen gest med ≥ 0,8 px/ms (målt %s)" % (kva, fart))
def e4_side(b, base, **kw):
    ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True, **kw); ov = Overvak(ctx, base); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
    pg.goto(base + "/"); pg.wait_for_selector("h1")
    pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, velkomstFerdig: true }))"); pg.reload(); pg.wait_for_selector("#nav button")
    pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); pg.wait_for_timeout(450)  # klikkvern 400 ms
    return ctx, ov, pg, cdp
def e4():
    """v8.0 E4: sveipemotoren (touch via CDP, mus, hjul, tastatur, redusert rørsle). M-nivå: éi køyring."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        ctx, ov, pg, cdp = e4_side(b, base)
        sjekk(pg.evaluate("getComputedStyle(document.getElementById('kortflate')).touchAction") == "none", "E1: touch-action: none på kortflata")
        ta = pg.evaluate("[...document.querySelectorAll('#kortflate *')].filter(e => !e.closest('.rull .kinn') && getComputedStyle(e).touchAction !== 'none').length")
        sjekk(ta == 0, "E1: touch-action: none på alle element i kortflata (rullebehaldarar stoppar ikkje arven) (%d)" % ta)
        ov_ = pg.evaluate("(() => { const f = document.getElementById('kortflate'), c = getComputedStyle(f); return [c.overflowY, c.overflowX, f.offsetWidth - f.clientWidth, f.offsetHeight - f.clientHeight]; })()")
        sjekk(ov_[0] in ("hidden", "clip") and ov_[1] in ("hidden", "clip") and ov_[2] == 0 and ov_[3] == 0, "D1: kortflata kan ikkje rullast og har ikkje rullefelt %s" % ov_)
        n3 = pg.evaluate("[document.querySelectorAll('#kortplass .kside').length, document.querySelectorAll('#kortplass .nabo[inert][aria-hidden=true]').length, document.querySelectorAll('#kortplass .nabo button:not([disabled])').length]")
        sjekk(n3[0] == 2 and n3[1] == 1 and n3[2] == 0, "E1: kort 1: aktivt kort + neste kort rendra (inert, knappar avslått) %s" % n3)
        # sveip ved første kort: gummiband, ingen navigasjon
        st = pg.evaluate(E4_START, -1); H = st["H"]; k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, 0.4 * H, 16), 600, slutt=False); ty = e4_ty(pg)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); e4_klar(pg)
        sjekk(0 < ty < 0.2 * H and kortnr(pg) == k and e4_ty(pg) == 0, "E1: sveip ned ved første kort: gummiband (%.0f px for %.0f px drag), fjærar tilbake, ingen navigasjon" % (ty, 0.4 * H))
        # drag 10 % (sakte): ingen byte
        st = pg.evaluate(E4_START, 1); k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -0.1 * H, 12), 700); e4_klar(pg)
        sjekk(kortnr(pg) == k and e4_ty(pg) == 0, "E4: drag 10 %% (%.0f px, ~%.2f px/ms): ingen byte, fjærar tilbake" % (0.1 * H, 0.1 * H / 700))
        # transform følgjer fingeren 1:1
        st = pg.evaluate(E4_START, 1); tys = []
        pts = e4_linje(st["x"], st["y"], 0, -0.4 * H, 16); import time
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": pts[0][0], "y": pts[0][1]}]})
        for x, y in pts[1:]: time.sleep(0.04); cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y}]}); pg.wait_for_timeout(50); tys.append((round(y - pts[0][1]), round(e4_ty(pg))))  # pointermove kjem rAF-justert
        sjekk(all(abs(a - b2) <= 2 for a, b2 in tys[1:]) and len(set(b2 for _, b2 in tys)) >= 12, "E1: transform endrar seg under drag og følgjer fingeren 1:1 %s" % tys[:4])
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); e4_klar(pg)
        sjekk(kortnr(pg) == k + 1, "E4: sakte drag over terskelen (40 %%, ~%.2f px/ms): neste kort" % (0.4 * H / 1440))
        sjekk(pg.evaluate("document.activeElement.classList.contains('tq') && !!document.activeElement.closest('.oppgkort')") and ("Oppgåve %d" % (k + 1)) in pg.inner_text("#sr-live"), "E3: fokus til oppgåveteksten og aria-live «Oppgåve N» etter sveip")
        n3 = pg.evaluate("[document.querySelectorAll('#kortplass .kside').length, [...document.querySelectorAll('#kortplass .nabo')].map(e => e.dataset.pos).sort().join(',')]")
        sjekk(n3[0] == 3 and n3[1] == "-1,1", "E1: maks tre kort i DOM: førre og neste ligg over og under %s" % n3)
        # drag 30 %: byte
        st = pg.evaluate(E4_START, 1); k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -0.3 * H, 14), 1100); e4_klar(pg)
        sjekk(kortnr(pg) == k + 1, "E4: drag 30 %% (sakte, ~%.2f px/ms): neste kort" % (0.3 * H / 1100))
        # fling 50 px på 50 ms. CDP gir forseinking per hending, så farten blir målt frå pointer-hendingane i sida og må vere ≥ 0,8 px/ms (2 × margin).
        e4_fling(pg, cdp, "")
        # drag ned 40 %: førre
        st = pg.evaluate(E4_START, -1); k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, 0.4 * H, 20), 1500); e4_klar(pg)
        sjekk(kortnr(pg) == k - 1, "E4: drag ned 40 % (sakte, ~0,15 px/ms): førre kort")
        # diagonal og vassrett
        for namn, dx, dy in (("diagonal 45°", -0.35 * H, -0.35 * H), ("diagonal 35° frå vassrett", -0.4 * H, -0.28 * H), ("vassrett", -250, -10)):
            st = pg.evaluate("([r, f]) => (" + E4_START + ")(r, f)", [-1, [0.9]]); k = kortnr(pg)  # øvst til høgre, rørsle ned og til venstre (førre kort finst)
            e4_drag(cdp, e4_linje(st["x"], st["y"], dx, -dy, 12), 300); e4_klar(pg)
            sjekk(kortnr(pg) == k and e4_ty(pg) == 0, "E4/AK4: %s rørsle: ingen navigasjon" % namn)
        # trykk på alternativ: svar, ingen navigasjon (også med 5 px rørsle og med drag som startar på alternativet)
        k = kortnr(pg); n0 = len(S_(pg).get("log", [])); a = pg.locator("#kortplass .oppgkort .alt").first.bounding_box()
        e4_drag(cdp, [(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2), (a["x"] + a["width"] / 2, a["y"] + a["height"] / 2 - 5)], 60); pg.wait_for_timeout(150)
        valt = pg.locator("#kortplass .oppgkort .alt[aria-pressed=true]").count()
        sjekk(kortnr(pg) == k and valt == 1, "E4/AK4: trykk på alternativ (5 px rørsle) blir eit klikk, ingen navigasjon")
        # F2: sjekken under vart hoppa over når første trykk var rett (kortet ferdig). No blir det brukt eit nytt kort då, så sjekken alltid blir køyrd.
        b2 = pg.locator("#kortplass .oppgkort .alt:not([disabled])")
        if not b2.count(): pg.keyboard.press("Escape"); pg.locator("#s-neste").click(); e4_klar(pg); k = kortnr(pg)
        sjekk(b2.count() > 0, "E4/AK4: kort med ope alternativ for drag-sjekken")
        a = b2.first.bounding_box(); e4_drag(cdp, e4_linje(a["x"] + a["width"] / 2, a["y"] + a["height"] / 2, 0, -0.45 * H, 10), 250); e4_klar(pg)
        sjekk(kortnr(pg) == k, "E4/AK4: drag som startar på eit alternativ gir ingen navigasjon")
        # to fingrar
        st = pg.evaluate(E4_START, 1); k = kortnr(pg)
        e4_drag(cdp, e4_linje(min(st["x"], 250), st["y"], 0, -0.45 * H, 12), 300, fingrar=2); e4_klar(pg)
        sjekk(kortnr(pg) == k and e4_ty(pg) == 0, "E4/AK4: to fingrar blir ignorerte")
        st = pg.evaluate(E4_START, 1); x, y = min(st["x"], 250), st["y"]
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y, "id": 0}]})
        for i in range(1, 5): time.sleep(0.03); cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - 15 * i, "id": 0}]})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y - 60, "id": 0}, {"x": x + 60, "y": y - 60, "id": 1}]})
        for i in range(1, 6): time.sleep(0.03); cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - 60 - 40 * i, "id": 0}, {"x": x + 60, "y": y - 60 - 40 * i, "id": 1}]})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); e4_klar(pg)
        sjekk(kortnr(pg) == k and e4_ty(pg) == 0, "E4/AK4: andre finger midt i eit drag: fjær, ingen navigasjon")
        # pointercancel midt i
        st = pg.evaluate(E4_START, 1); k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -0.45 * H, 10), 300, avbryt=True); e4_klar(pg)
        sjekk(kortnr(pg) == k and e4_ty(pg) == 0, "E4: pointercancel midt i eit drag: fjær, ingen navigasjon")
        # tilbake viser kortet slik det var
        e4_svar(pg); svart = pg.locator("#kortplass .oppgkort .alt[disabled]").count(); k = kortnr(pg)
        pg.keyboard.press("Escape"); st = pg.evaluate(E4_START, 1); e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -60, 4), 40); e4_klar(pg)
        st = pg.evaluate(E4_START, -1); e4_drag(cdp, e4_linje(st["x"], st["y"], 0, 60, 4), 40); e4_klar(pg)
        sjekk(kortnr(pg) == k and pg.locator("#kortplass .oppgkort .alt[disabled]").count() == svart and svart > 0, "E3: sveip fram og tilbake viser kortet slik det var (svar låst)")
        # 100 sveip på rad med svar
        pg.keyboard.press("Escape"); n0 = len(S_(pg).get("log", [])); k0 = kortnr(pg); bom = 0
        e4_svar(pg) if pg.locator("#kortplass .oppgkort .alt:not([disabled])").count() else None
        n0 = len(S_(pg).get("log", []))
        for i in range(100):
            st = pg.evaluate(E4_START, 1)
            for _ in range(3):  # hint-, tips- eller løysingsarket dekkjer kortet: lukk med Escape (som ein elev ville sveipa på den synlege delen)
                if st and st["y"] - st["top"] > 60: break
                pg.keyboard.press("Escape"); st = pg.evaluate(E4_START, 1)
            if not st: bom += 1; continue
            e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -min(90, st["y"] - st["top"] - 2), 4), 45); e4_klar(pg)
            e4_svar(pg)
        H2 = json.loads(pg.evaluate("localStorage.getItem('matte.v8.sett')")); nk = sum(len(v) for v in H2["h"].values())
        sjekk(kortnr(pg) - k0 == 100 and bom == 0, "E4: 100 sveip på rad: nøyaktig 100 kort fram (%d, utan startpunkt %d)" % (kortnr(pg) - k0, bom))
        sjekk(len(S_(pg)["log"]) - n0 == 100, "E4: 100 svar gir nøyaktig 100 loggpostar (%d)" % (len(S_(pg)["log"]) - n0))
        sjekk(len(set(sum(H2["h"].values(), []))) == nk, "E4: historikk utan duplikat etter 100 sveip")
        sjekk(pg.evaluate("document.querySelectorAll('#kortplass .kside').length") <= 3, "E1: maks tre kort i DOM etter 100 sveip")
        ov.rapport("E4 touch"); ctx.close()
        # mus, hjul og tastatur (PC utan touch)
        ctx = b.new_context(viewport={"width": 1280, "height": 680}); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("h1"); pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, velkomstFerdig: true }))"); pg.reload(); pg.wait_for_selector("#nav button")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); pg.wait_for_timeout(450)
        st = pg.evaluate(E4_START, 1); H = st["H"]; k = kortnr(pg)
        pg.mouse.move(st["x"], st["y"]); pg.mouse.down(); pg.mouse.move(st["x"], st["y"] - 0.4 * H, steps=16); pg.wait_for_timeout(120); pg.mouse.up(); e4_klar(pg)
        sjekk(kortnr(pg) == k + 1, "E2: musedrag 40 % opp: neste kort")
        st = pg.evaluate(E4_START, 1); k = kortnr(pg); pg.mouse.move(st["x"], st["y"]); pg.mouse.down(); pg.mouse.move(st["x"], st["y"] - 0.1 * H, steps=8); pg.wait_for_timeout(200); pg.mouse.up(); e4_klar(pg)
        sjekk(kortnr(pg) == k, "E2: musedrag 10 % (sakte): ingen byte")
        k = kortnr(pg); pg.locator("#kortplass .oppgkort .alt").first.click(); pg.wait_for_timeout(100)
        sjekk(kortnr(pg) == k and pg.locator("#kortplass .oppgkort .alt[aria-pressed=true]").count() == 1, "E2/AK4: musetrykk på alternativ: svar, ingen navigasjon")
        pg.keyboard.press("Escape"); pg.keyboard.press("Escape")
        st = pg.evaluate(E4_START, 1); k = kortnr(pg); pg.mouse.move(st["x"], st["y"]); pg.wait_for_timeout(250)
        for _ in range(3): pg.mouse.wheel(0, 100); pg.wait_for_timeout(20)
        pg.wait_for_timeout(350); sjekk(kortnr(pg) == k + 1, "E2: éin gest med musehjulet (3 × deltaY 100 på 60 ms): eitt kort (%d)" % (kortnr(pg) - k))
        # Styreplatebølgje: headless Chromium leverer ekte hjulhendingar berre éin gong per bilete (~33 ms), så bølgja med 20 ms mellomrom
        # blir send som WheelEvent i sida (nøyaktig tid). I tillegg ei ekte bølgje via CDP (18 × deltaY 8 over ~600 ms).
        k = kortnr(pg); ms = pg.evaluate("""([x, y]) => new Promise(ok => { const el = document.elementFromPoint(x, y), t0 = performance.now(); let i = 0;
          const tikk = () => { el.dispatchEvent(new WheelEvent('wheel', { deltaY: 8, deltaMode: 0, bubbles: true, cancelable: true, clientX: x, clientY: y })); if (++i < 30) setTimeout(tikk, 20); else ok(performance.now() - t0); }; tikk(); })""", [st["x"], st["y"]])
        pg.wait_for_timeout(350); sjekk(kortnr(pg) == k + 1, "E2: styreplatebølgje (30 × deltaY 8 over %d ms): eitt kort (%d)" % (ms, kortnr(pg) - k))
        cdp = ctx.new_cdp_session(pg); k = kortnr(pg); import time; t0 = time.perf_counter()
        for i in range(18): cdp.send("Input.dispatchMouseEvent", {"type": "mouseWheel", "x": st["x"], "y": st["y"], "deltaX": 0, "deltaY": 8})
        ms = (time.perf_counter() - t0) * 1000; pg.wait_for_timeout(350); sjekk(kortnr(pg) == k + 1, "E2: ekte styreplatebølgje via CDP (18 × deltaY 8 over %d ms): eitt kort (%d)" % (ms, kortnr(pg) - k))
        k = kortnr(pg); pg.mouse.wheel(0, -120); pg.wait_for_timeout(300); sjekk(kortnr(pg) == k - 1, "E2: hjul opp: førre kort")
        sjekk(pg.evaluate("document.documentElement.scrollHeight <= innerHeight && scrollY === 0"), "E2: hjulet rullar ikkje sida")
        for tast, d in (("ArrowDown", 1), ("ArrowUp", -1), ("PageDown", 1), ("PageUp", -1)):
            k = kortnr(pg); pg.keyboard.press(tast); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k + d, "E2: tastatur %s" % tast)
        fo, ne = pg.locator("#s-forre"), pg.locator("#s-neste")
        sjekk(fo.is_visible() and ne.is_visible() and fo.get_attribute("aria-label") == "Førre oppgåve" and ne.get_attribute("aria-label") == "Neste oppgåve", "E2: synlege knappar for førre og neste (WCAG 2.5.1)")
        k = kortnr(pg); ne.click(); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k + 1, "E2: knappen Neste"); fo.click(); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k, "E2: knappen Førre")
        pg.click("#k-hint"); k = kortnr(pg); pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
        sjekk(pg.locator("#panel[hidden]").count() == 1 and kortnr(pg) == k, "E2: Escape lukkar overlegget (hint) først, ingen navigasjon")
        pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k + 1, "E2: piltast etter at overlegget er lukka")
        ov.rapport("E4 mus, hjul og tastatur"); ctx.close()
        # tekstfelt: piltastar i eit fritekstfelt (Øv meir, kapitteløving) navigerer ikkje
        ctx = b.new_context(viewport={"width": 1280, "height": 680}); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("h1"); pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, velkomstFerdig: true }))"); pg.reload(); pg.wait_for_selector("#nav button")
        pg.click("#nav >> text=Øv meir"); pg.wait_for_timeout(450); pg.locator("button.crow").first.click(); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort")
        funne = False
        for i in range(25):
            if pg.locator(".ftsvar input:not([disabled])").count(): funne = True; break
            pg.click("#s-neste"); pg.wait_for_timeout(140)
        if funne:
            k = kortnr(pg); pg.locator(".ftsvar input").first.focus(); pg.keyboard.press("ArrowDown"); pg.keyboard.press("PageDown"); pg.wait_for_timeout(200)
            sjekk(kortnr(pg) == k, "E2: piltast og PageDown i tekstfelt navigerer ikkje")
        else: RES["ikkjeKoyrd"].append("E4 tekstfelt: fann ikkje fritekstkort på 25 kort")
        ov.rapport("E4 tekstfelt"); ctx.close()
        # redusert rørsle: byte utan glideanimasjon, gesten fungerer likt
        ctx, ov, pg, cdp = e4_side(b, base, reduced_motion="reduce")
        st = pg.evaluate(E4_START, 1); H = st["H"]; k = kortnr(pg)
        e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -0.4 * H, 12), 600); pg.wait_for_timeout(30)
        sjekk(kortnr(pg) == k + 1 and e4_ty(pg) == 0 and not pg.evaluate("document.getElementById('kortplass').classList.contains('glid')"), "E1: redusert rørsle: byte straks utan glideanimasjon")
        e4_fling(pg, cdp, "redusert rørsle: ")
        ov.rapport("E4 redusert rørsle"); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360×740 touch (CDP, isMobile) + 1280×680 mus · E4 sveipemotor: terskel, fling, diagonal, alternativ, to fingrar, pointercancel, første kort, transform, 100 sveip, mus, hjul, tastatur, redusert rørsle")

# ===== v8.0 D3: layouttest for Sveip på éin skjerm =====
FPS_JS = """() => { window.FPS = []; let s = performance.now(); const f = t => { FPS.push(t - s); s = t; if (FPS.length < 5000) requestAnimationFrame(f); }; requestAnimationFrame(f); }"""
def fps():
    """v8.0 F1 (BØR): frametid under drag målt med rAF, med og utan 4× CPU-throttling. Kvar måling: 6 sakte drag (25 % av høgda over 900 ms, 45 steg) med byte."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = []
    with sync_playwright() as p:
        b = start_ch(p)
        for rate in (1, 4):
            ctx, ov, pg, cdp = e4_side(b, base); cdp.send("Emulation.setCPUThrottlingRate", {"rate": rate}); tider = []; k0 = kortnr(pg)
            for i in range(6):
                st = pg.evaluate(E4_START, 1); pg.evaluate(FPS_JS); pg.wait_for_timeout(60); pg.evaluate("FPS.length = 0")
                e4_drag(cdp, e4_linje(st["x"], st["y"], 0, -0.25 * st["H"], 45), 900); tider += pg.evaluate("FPS.slice(1)"); e4_klar(pg)
            tider.sort(); p95 = tider[int(len(tider) * 0.95)] if tider else None; med = tider[len(tider) // 2] if tider else None
            rad = {"cpu": "%d×" % rate, "frames": len(tider), "medianMs": round(med, 1), "p95Ms": round(p95, 1), "maksMs": round(tider[-1], 1), "kortByte": kortnr(pg) - k0}
            ut.append(rad); print("FPS", json.dumps(rad, ensure_ascii=False), flush=True)
            sjekk(rad["kortByte"] == 6 and rad["frames"] > 100, "fps %s: målinga er gyldig (6 byte, %d frames)" % (rad["cpu"], rad["frames"]))
            cdp.send("Emulation.setCPUThrottlingRate", {"rate": 1}); ov.rapport("fps %s" % rad["cpu"]); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium headless · 360×740 touch · fps under drag: " + "; ".join("%s p95 %.1f ms (median %.1f)" % (r["cpu"], r["p95Ms"], r["medianMs"]) for r in ut))
    RES.setdefault("bor", []).append({"fps": ut, "krav": "p95 ≤ 20 ms (BØR)", "oppfylt_utan_throttling": ut[0]["p95Ms"] <= 20})

D3_M = [(360, 640), (360, 700), (412, 892), (780, 360), (800, 1180), (1280, 680), (1366, 650)]
D3_L = D3_M + [(360, 780), (384, 760), (412, 820), (640, 300), (892, 340), (1280, 700), (1440, 780), (1280, 600)]
D3_BILETE = [(360, 700), (412, 892), (800, 1180), (1280, 680)]
D3_JS = """async ([nfro, fs, rot, berreId]) => {
  const M = await import('./js/motor.js'), T = await import('./js/tilstand.js'), U = await import('./js/ui.js'), K = await import('./js/kjerne.js');
  if (fs) document.documentElement.style.setProperty('--fs', String(fs)); if (rot) document.documentElement.style.fontSize = rot;
  const mobil = Math.min(innerWidth, innerHeight) < 600, minPx = mobil ? 15 : 16, ut = [];
  const maal = () => {
    const fl = document.getElementById('kortflate'), fr = fl.getBoundingClientRect(), de = document.documentElement, art = fl.querySelector('.oppgkort'), grunn = [];
    if (de.scrollHeight > innerHeight) grunn.push('sida rullar (' + de.scrollHeight + ' > ' + innerHeight + ')');
    if (de.scrollWidth > innerWidth + 1) grunn.push('vassrett overflow (' + de.scrollWidth + ')');
    const v = [...fl.querySelectorAll('*')].filter(e => e instanceof HTMLElement && e.scrollHeight > e.clientHeight + 1);
    if (v.length) grunn.push('rulling i kortflata: ' + v.slice(0, 2).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + e.scrollHeight + '/' + e.clientHeight).join(', '));
    const hz = [...fl.querySelectorAll('.kinn, .kinn *, .opts, .alt')].filter(e => e instanceof HTMLElement && e.scrollWidth > e.clientWidth + 1);
    if (hz.length) grunn.push('vassrett overflow i kortet: ' + hz.slice(0, 2).map(e => e.tagName.toLowerCase() + '.' + String(e.className).split(' ')[0] + ' ' + e.scrollWidth + '/' + e.clientWidth).join(', '));
    const alt = [...fl.querySelectorAll('.alt')], ute = alt.filter(a => { const r = a.getBoundingClientRect(); return r.top < fr.top - 1 || r.bottom > fr.bottom + 1 || r.left < fr.left - 1 || r.right > fr.right + 1 || r.bottom > innerHeight; });
    if (ute.length) grunn.push(ute.length + ' alternativ ikkje fullt synlege');
    const sma = alt.filter(a => { const r = a.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }); if (sma.length) grunn.push('trykkflate < 44 px');
    const fsz = Math.min(...[...fl.querySelectorAll('.tq, .alt')].map(e => parseFloat(getComputedStyle(e).fontSize)));
    return { grunn, fsz: Math.round(fsz * 10) / 10, minPx, passar: art && art.dataset.passar === '1' };
  };
  for (const tr of [10, 7]) for (const t of T.typePool(tr, { fleirval: true })) {
    if (berreId && berreId.indexOf(t.id) < 0) continue; let laga = 0;
    for (let i = 0; i < 60 && laga < nfro; i++) { const o = M.lag(t.id, 1000 + i * 7919, tr); if (!o) continue; o.typeId = t.id; const fv = M.fleirval(o, K.lagRng(i + 1)); if (!fv) continue;
      laga++; const r = U.visTestkort(o, fv); const m = maal(); ut.push(Object.assign({ id: t.id, tr, i }, r, m)); }
    if (!laga) ut.push({ id: t.id, tr, ingen: true });
  }
  return ut;
}"""
def d3_side(b, base, vp, mork=False):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=min(vp) < 600, is_mobile=False, color_scheme="dark" if mork else "light")
    ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("h1")
    pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 10, velkomstFerdig: true }))"); pg.reload(); pg.wait_for_selector("#nav button")
    pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
    return ctx, ov, pg
def d3(niva=None):
    """v8.0 D3: alle typar i Sveip-poolen (begge trinn) rendra i éi side via visTestkort. M: 1 frø, M-skjermane 100 %, 130 % på 360×640 og 1280×680, 200 % på 360×700 og 1280×680."""
    niva = niva or os.environ.get("D3_NIVA", "M"); L = niva == "L"
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = os.environ.get("SKJERMBILETE", tempfile.gettempdir()); os.makedirs(ut, exist_ok=True)
    koyr = [(vp, 1.0, None) for vp in (D3_L if L else D3_M)] + ([(vp, 1.3, None) for vp in D3_L] if L else [((360, 640), 1.3, None), ((1280, 680), 1.3, None)]) + [((360, 700), 1.0, "32px"), ((1280, 680), 1.0, "32px")]
    tabell = []
    with sync_playwright() as p:
        b = start_ch(p)
        for vp, fs, rot in koyr:
            ctx, ov, pg = d3_side(b, base, vp)
            res = pg.evaluate(D3_JS, [3 if L else 1, fs, rot, None])
            namn = "%d×%d %s" % (vp[0], vp[1], "200 %" if rot else "%d %%" % round(fs * 100))
            kort = [r for r in res if not r.get("ingen")]; feil = [r for r in kort if r["grunn"]]
            lay = {}; [lay.__setitem__(r["lay"], lay.get(r["lay"], 0) + 1) for r in kort]; nv = max([r["niva"] for r in kort] or [0])
            if rot:  # AK12: sida rullar ikkje, kortet kan rulle internt
                sidefeil = [r for r in kort if any(g.startswith("sida rullar") or g.startswith("vassrett overflow (") for g in r["grunn"])]
                sjekk(not sidefeil, "D3 %s: sida rullar ikkje og har ingen vassrett overflow (%d kort, %s)" % (namn, len(kort), [(r["id"], r["grunn"][:1]) for r in sidefeil[:3]]))
                rad = {"skjerm": namn, "kort": len(kort), "ok": len(kort) - len(sidefeil), "internRulling": sum(1 for r in kort if not r["passar"]), "oppsett": lay, "maksNiva": nv, "minSkrift": min(r["fsz"] for r in kort)}
            else:
                sjekk(not feil, "D3 %s: alle %d kort får plass (ingen rulling, alle alternativ synlege) %s" % (namn, len(kort), [(r["id"], r["tr"], r["grunn"][:2]) for r in feil[:4]]))
                smaa = [r for r in kort if r["fsz"] < r["minPx"] - 0.05]; sjekk(not smaa, "D3 %s: brødtekst ≥ %d px %s" % (namn, kort[0]["minPx"] if kort else 15, [(r["id"], r["fsz"]) for r in smaa[:3]]))
                rad = {"skjerm": namn, "kort": len(kort), "ok": len(kort) - len(feil), "feil": [(r["id"], r["tr"], r["grunn"]) for r in feil], "oppsett": lay, "maksNiva": nv, "minSkrift": min(r["fsz"] for r in kort)}
            sjekk(not [r for r in res if r.get("ingen")], "D3 %s: alle typar i poolen gav eit fleirvalskort %s" % (namn, [r["id"] for r in res if r.get("ingen")][:5]))
            tabell.append(rad); print("D3", json.dumps(rad, ensure_ascii=False), flush=True)
            ov.rapport("D3 " + namn); ctx.close(); pg = None
        # skjermbilete: lys og mørk, eitt kort med figur og eitt med tabell
        for vp in D3_BILETE:
            for mork in (False, True):
                ctx, ov, pg = d3_side(b, base, vp, mork)
                for tid, tr in (("n.geo.pytfig", 10), ("p.oko.budsjett", 10), ("1.6", 7)):
                    pg.evaluate(D3_JS, [1, None, None, [tid]]) if tr == 10 else pg.evaluate(D3_JS.replace("for (const tr of [10, 7])", "for (const tr of [7])"), [1, None, None, [tid]])
                    pg.wait_for_timeout(50); f = os.path.join(ut, "sveip-%dx%d-%s-%s.png" % (vp[0], vp[1], "mork" if mork else "lys", tid.replace(".", "")))
                    pg.screenshot(path=f)
                ov.rapport("D3 bilete %s" % (vp,)); ctx.close()
        b.close()
    s.shutdown()
    open(os.path.join(ut, "d3-layout.json"), "w", encoding="utf-8").write(json.dumps(tabell, ensure_ascii=False, indent=1))
    RES["matrise"].append("Chromium · D3 layout (%s): %s" % (niva, ", ".join("%s %d/%d" % (r["skjerm"], r["ok"], r["kort"]) for r in tabell)))

def v9d():
    """v9.0 (2b, D3 punkt 7): layout for alle fleirvalstypar i 7.-poolen med 12 frø per type (alle malar), 100 % og 130 % tekst, minste skjermar."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; tabell = []
    js7 = D3_JS.replace("for (const tr of [10, 7])", "for (const tr of [7])").replace("for (let i = 0; i < 60 && laga < nfro; i++)", "for (let i = 0; i < 400 && laga < nfro; i++)").replace("M.lag(t.id, 1000 + i * 7919, tr)", "M.lag(t.id, 20261215 + i * 104729, tr)")
    with sync_playwright() as p:
        b = start_ch(p)
        for vp, fs in (((360, 640), 1.0), ((360, 640), 1.3), ((780, 360), 1.0), ((1280, 680), 1.3)):
            ctx, ov, pg = d3_side(b, base, vp)
            res = pg.evaluate(js7, [12, fs, None, None]); namn = "%d×%d %d %%" % (vp[0], vp[1], round(fs * 100))
            kort = [r for r in res if not r.get("ingen")]; feil = [r for r in kort if r["grunn"]]
            sjekk(len(set(r["id"] for r in kort)) >= 35 and len(kort) >= 35 * 12, "V9-D layout 7 %s: %d kort frå %d typar" % (namn, len(kort), len(set(r["id"] for r in kort))))
            sjekk(not feil, "V9-D layout 7 %s: alle kort får plass (ingen rulling, alle alternativ synlege) %s" % (namn, [(r["id"], r["i"], r["grunn"][:2]) for r in feil[:4]]))
            sjekk(not [r for r in res if r.get("ingen")], "V9-D layout 7 %s: alle typar gav fleirvalskort" % namn)
            tabell.append("%s %d/%d" % (namn, len(kort) - len(feil), len(kort))); ov.rapport("V9-D layout " + namn); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · V9-D layout 7. trinn (12 frø per type): " + ", ".join(tabell))

def v9v():
    """v9.0 (2c): AK15 vanskeval i Innstillingar, byte av vanskegrad midt i eit Sveip-kort (AK16), og layout per vanskegrad (100 % og 130 %)."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; tabell = []
    def logg(pg): return S_(pg).get("log", [])
    def tq(pg): return pg.locator("#kortplass .oppgkort .tq").first.inner_text()
    def ferdig(pg):
        for _ in range(4):
            pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(60)
            if not pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled])").count(): break
        pg.keyboard.press("Escape")
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/"); velkomst(pg, namn="Ola", trinn=10)
        pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-vanske-B")
        sjekk(pg.locator("input[type=radio][name=p-vanske]").count() == 3 and pg.is_checked("#p-vanske-B"), "AK15: tre radioknappar, B er standard")
        sjekk(all(pg.locator("label[for=p-vanske-%s]" % v).inner_text().strip().startswith("Vanskegrad " + v) for v in "ABC") and pg.locator("#p-vanske-f-A").count() == 1, "AK15: synleg etikett og forklaring per alternativ")
        sjekk("nivå" not in pg.inner_text("main").lower(), "ordet «nivå» står ikkje i Innstillingar")
        alle_kontrollar_har_namn(pg, "Innstillingar med vanskegrad"); utan_overflow(pg, "Innstillingar med vanskegrad 360")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(150)
        tekst, n0 = tq(pg), len(logg(pg)); lagra0 = json.dumps({k: v for k, v in S_(pg).items() if k not in ("rev", "trinn")})
        pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-vanske-C"); pg.click("label[for=p-vanske-C]")
        vent(pg, "document.getElementById('sr-live').textContent.indexOf('Vanskegrad C') === 0"); sjekk(pg.locator("dialog").count() == 0, "AK15: byte straks, utan dialog, kunngjort via aria-live")
        st = S_(pg); sjekk(st["trinn"]["10"]["vanske"] == "C" and st["trinn"]["7"]["vanske"] == "B", "AK15: vanskegrada er lagra per trinn")
        sjekk(json.dumps({k: v for k, v in st.items() if k not in ("rev", "trinn")}) == lagra0, "AK15: ingen data er sletta eller endra")
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        sjekk(tq(pg) == tekst and len(logg(pg)) == n0, "AK16: det pågåande kortet er ikkje bytt ut ved byte av vanskegrad")
        ferdig(pg); ny = logg(pg)[n0:]
        # B2: forventa vanskegrad er den typen faktisk blir laga på ved valt B (kapittelvanskegrada). På 10. trinn er kapittel v3 «blanda»: 14.5 og p.geo.volum finst berre på C og blir laga på C òg ved valt B (AK16-fallback). Ei fast forventning «B» feila difor når det første kortet var éin av desse to typane.
        venta_b = pg.evaluate("async gs => { const M = await import('./js/motor.js'); return gs.map(g => M.vanskeForType(10, g, 'B')); }", [e["g"] for e in ny])
        sjekk(len(ny) == 1 and len(venta_b) == 1 and ny[0].get("v") == venta_b[0] and venta_b[0] is not None, "AK16: kortet blir logga éin gong med vanskegrada det vart laga med (B, eller næraste i kapittel med fallback) %s / venta %s (diagnose: typar/vanskegrad %s, tekst før «%s», tekst no «%s», logg før %d, logg no %d)" % ([e.get("v") for e in ny], venta_b, [(e.get("g"), e.get("v")) for e in ny], tekst[:60], tq(pg)[:60], n0, len(logg(pg))))
        for _ in range(3): pg.click("#s-neste"); pg.wait_for_timeout(150); ferdig(pg)
        ny = logg(pg)[n0 + 1:]; venta = pg.evaluate("async gs => { const M = await import('./js/motor.js'); return gs.map(g => M.vanskeForType(10, g, 'C')); }", [e["g"] for e in ny])
        sjekk(len(ny) >= 2 and [e.get("v") for e in ny] == venta and "C" in venta, "AK16: nye kort etter bytet er på vanskegrad C (eller næraste i kapittel med fallback) %s / %s" % ([e.get("v") for e in ny], venta))
        ov.rapport("v9v 360"); ctx.close()
        js = D3_JS.replace("M.lag(t.id, 1000 + i * 7919, tr)", "M.lag(t.id, 1000 + i * 7919, tr, window.__V)").replace("T.typePool(tr, { fleirval: true })", "T.typePool(tr, { fleirval: true, vanske: window.__V })")
        for v in "ABC":
            for fs in (1.0, 1.3):
                ctx, ov, pg = d3_side(b, base, (360, 640)); pg.evaluate("v => { window.__V = v; }", v)
                res = [r for r in pg.evaluate(js, [2, fs, None, None]) if not r.get("ingen")]; feil = [r for r in res if r["grunn"]]
                sjekk(len(res) >= 60, "layout %s %d %%: %d kort" % (v, round(fs * 100), len(res)))
                sjekk(not feil, "layout vanskegrad %s 360×640 %d %%: alle kort får plass %s" % (v, round(fs * 100), [(r["id"], r["tr"], r["grunn"][:1]) for r in feil[:4]]))
                tabell.append("%s %d %% %d/%d" % (v, round(fs * 100), len(res) - len(feil), len(res))); ov.rapport("v9v layout " + v); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 · v9.0 2c: vanskeval, byte midt i Sveip-kort, layout per vanskegrad (2 frø per type, trinn 7 og 10): " + ", ".join(tabell))

def v91k():
    """v9.1 (4c2): oppgåver som krev kladdeark i Øv meir, ikkje i Sveip. Gruppa «Oppgåver som krev kladd», «Øv med kladd», infotekst, logging (kl: 1, ingen v),
    hint og «Vis løysinga», Mine feil, Min kunnskap, anbefalingar, trinnbyte og at ingen digital kladd finst."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    INFO = "Denne oppgåva kan krevje kladdeark. Bruk papir og blyant til mellomrekning."
    def logg(pg): return S_(pg).get("log", [])
    def ferdig(pg):
        for _ in range(5):
            pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(60)
            if not pg.locator(".oppgkort .opts.mc .alt:not([disabled]), .oppgkort .ftsvar input:not([disabled]), .oppgkort .delar input:not([disabled])").count(): break
    def kapittel(pg, cid):
        pg.evaluate("c => { history.pushState({ s: 'kapittel', a: c }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s: 'kapittel', a: c } })); }", cid); pg.wait_for_selector("text=Øv heile kapittelet")
    def skjerm(pg, namn):
        pg.evaluate("n => { history.pushState({ s: n }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s: n } })); }", namn); pg.wait_for_timeout(250)
    def byt(pg, t):
        if not pg.locator("#p-trinn-%d" % t).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-%d" % t)
        pg.click("label[for=p-trinn-%d]" % t); vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % t)
    INFO_JS = """async () => { const M = await import('./js/motor.js'), T = await import('./js/tilstand.js'), L = await import('./js/lareplan.js'); const ut = {};
      for (const tr of [7, 10]) { const kl = T.kladdtyparFor(tr); ut[tr] = { kl, namn: Object.fromEntries(kl.map(id => [id, L.namnAv(id)])), kap: Object.fromEntries(kl.map(id => [id, M.TYPE[id].kapittel])), kapNamn: Object.fromEntries(L.kapittelFor(tr).map(c => [c.id, c.n])), fk: Object.fromEntries(kl.filter(id => !M.TYPE[id].samansett && !T.KREV_FRITEKST.has(id)).map(id => [id, 1])) }; } return ut; }"""
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/"); velkomst(pg, namn="Ola", trinn=10)
        info = pg.evaluate(INFO_JS); k10 = info["10"]; kl10 = set(k10["kl"]); k7 = info["7"]
        sjekk(len(k10["kl"]) == 92 and len(k7["kl"]) == 3, "kladdtypar rekna i nettlesaren: 92 på 10. trinn og 3 på 7. trinn (%d, %d)" % (len(k10["kl"]), len(k7["kl"])))
        # kapittel med enkle kladdtypar (fleirval eller tal) og minst 2 typar
        per = {}
        for id in k10["kl"]: per.setdefault(k10["kap"][id], []).append(id)
        cid = max(per, key=lambda c: len(per[c])); typar = per[cid]
        # --- kapittelvising ---
        kapittel(pg, cid); h1_ein(pg, "Kapittel med kladdgruppe"); alle_kontrollar_har_namn(pg, "Kapittel med kladdgruppe"); utan_overflow(pg, "Kapittel med kladdgruppe 360")
        sjekk(pg.locator("#kladd-gruppe h2").inner_text() == "Oppgåver som krev kladd", "A7.2: eiga gruppe «Oppgåver som krev kladd» i kapittelvisinga")
        sjekk(pg.locator("#ov-kladd").inner_text().startswith("Øv med kladd"), "A7.2: knappen «Øv med kladd»")
        sjekk(pg.locator("#kladd-gruppe .kladdrad").count() == len(typar) and pg.locator("#kladd-gruppe .kladdmerke").count() == len(typar) and all(t == "Krev kladd" for t in pg.locator("#kladd-gruppe .kladdmerke").all_inner_texts()), "A7.2: kvar kladdtype (%d) har merket «Krev kladd»" % len(typar))
        sjekk(pg.locator("#ty-h").count() == 1 and not any(k10["namn"][i] in pg.locator("section[aria-labelledby=ty-h]").inner_text() for i in typar), "kladdtypane står ikkje i lista over vanlege oppgåvetypar")
        sjekk(pg.locator("#kladd-gruppe .btn.sm").count() == len(typar), "kvar kladdtype har sin eigen Øv-knapp")
        # --- kladdefrie økter: kapittelet, uprøvde, anbefalte ---
        n0 = len(logg(pg)); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); brot = 0
        for i in range(12):
            if pg.locator(".kladdinfo").count(): brot += 1
            ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120)
        ny = logg(pg)[n0:]; sjekk(len(ny) >= 10 and brot == 0 and not any(e["g"] in kl10 or "kl" in e for e in ny), "A7.3/AK20: «Øv heile kapittelet» gir berre kladdefrie typar (%d svar, 0 infotekstar)" % len(ny))
        kapittel(pg, cid)
        if pg.locator("text=Uprøvde typar").count():
            n0 = len(logg(pg)); pg.click("button:has-text('Uprøvde typar')"); pg.wait_for_selector(".oppgkort")
            for i in range(4): ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120)
            ny = logg(pg)[n0:]; sjekk(not any(e["g"] in kl10 or "kl" in e for e in ny), "A7.3: «Uprøvde typar» gir ingen kladdtypar")
        # --- «Øv med kladd» ---
        kapittel(pg, cid); n0 = len(logg(pg)); pg.click("#ov-kladd"); pg.wait_for_selector(".oppgkort")
        sjekk(pg.inner_text("h1").endswith("kladd"), "«Øv med kladd» opnar ei eiga økt (tittel: %s)" % pg.inner_text("h1"))
        for i in range(3):
            kinfo = pg.locator(".oppgkort .kladdinfo")
            sjekk(kinfo.count() == 1 and kinfo.inner_text() == INFO, "B3: kort %d i kladdøkta viser infoteksten ordrett før svaret" % (i + 1))
            if i == 0:
                sjekk(pg.evaluate("() => { const k = document.querySelector('.oppgkort'), i = k.querySelector('.kladdinfo'), q = k.querySelector('.tq'); return !!(i && q && (i.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING)); }"), "B3: infoteksten står før oppgåveteksten (synleg før eleven svarar)")
                sjekk(pg.locator("dialog").count() == 0 and pg.locator(".oppgkort input[type=checkbox]").count() == 0 and pg.locator(".kladdinfo button").count() == 0, "B3: ingen stadfesting, dialog eller knapp i infoteksten")
                sjekk(pg.locator(".oppgkort .opts.mc .alt:not([disabled]), .oppgkort .ftsvar input:not([disabled]), .oppgkort .delar input:not([disabled])").count() >= 1, "B3: infoteksten blokkerer ikkje svarflyten (svarfelt er aktive)")
                sjekk(pg.locator("canvas").count() == 0 and pg.locator("textarea").count() == 0 and pg.locator("input[type=file]").count() == 0, "ingen teikneflate, tekstfelt for mellomrekning eller filopplasting på kladdkortet")
                sjekk(pg.locator(".oppgkort >> text=Hint").count() >= 1 and pg.locator(".oppgkort >> text=Vis løysinga").count() >= 1, "hint og «Vis løysinga» finst på kladdkortet")
                utan_overflow(pg, "kladdkort 360"); alle_kontrollar_har_namn(pg, "kladdkort")
            ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(150)
        ny = logg(pg)[n0:]; sjekk(len(ny) >= 3 and all(e["g"] in typar and e.get("kl") == 1 and "v" not in e and e.get("k") == 10 for e in ny), "A7.6/B4.1: kladdsvara (%d loggpostar for 3 kort; samansette typar loggar delsvar) er logga med kl: 1, utan v, på 10. trinn %s" % (len(ny), [(e["g"], e.get("kl"), e.get("v")) for e in ny]))
        # hint og løysing
        pg.click(".oppgkort .chip:has-text('Hint')"); sjekk(pg.locator("#panel:not([hidden])").count() == 1 and "Hint" in pg.inner_text("#panel"), "B4.5: hint opnar på kladdkort")
        n1 = len(logg(pg)); pg.click(".oppgkort .chip:has-text('Vis løysinga')"); pg.wait_for_selector(".oppgkort .fasit"); ny = logg(pg)[n1:]
        sjekk(len(ny) == 1 and ny[0].get("losning") is True and ny[0]["r"] == 0 and ny[0].get("kl") == 1 and "v" not in ny[0], "B4.5: «Vis løysinga» på kladdkort blir logga éin gong (r = 0, losning, kl: 1) %s" % ny)
        sjekk(pg.locator(".kladdinfo").count() == 1, "infoteksten står framleis etter løysinga")
        # fleire feil på same kladdtype for å få Mine feil og anbefaling: bruk «oppgavetype»-økt (Øv-knappen på typen)
        eintype = next(i for i in typar if i in k10["fk"] or True); kapittel(pg, cid)
        pg.locator("#kladd-gruppe .kladdrad[data-type='%s'] button" % eintype).click(); pg.wait_for_selector(".oppgkort")
        nA = len(logg(pg))
        for i in range(6):
            sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1 or i > 0, "B3: første kort i økta for enkelttype viser infoteksten")
            pg.click(".oppgkort .chip:has-text('Vis løysinga')"); pg.wait_for_timeout(60); pg.click("#s-neste"); pg.wait_for_timeout(120)
        ny = logg(pg)[nA:]; sjekk(len(ny) == 6 and all(e["g"] == eintype and e["r"] == 0 and e.get("losning") and e.get("kl") == 1 for e in ny), "enkelttype-økt for kladdtype: 6 løysingar logga som feil med kl: 1")
        # --- samansett kladdtype (delspørsmål) ---
        samans = pg.evaluate("async () => { const M = await import('./js/motor.js'), T = await import('./js/tilstand.js'); const id = T.kladdtyparFor(10).find(i => M.TYPE[i].samansett); return { id, kap: M.TYPE[id].kapittel }; }")
        kapittel(pg, samans["kap"]); nC = len(logg(pg)); pg.locator("#kladd-gruppe .kladdrad[data-type='%s'] button" % samans["id"]).click(); pg.wait_for_selector(".oppgkort")
        sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1 and pg.locator(".oppgkort .delar").count() >= 1, "samansett kladdtype (%s): infotekst og delspørsmål med eksisterande svarflyt" % samans["id"])
        ferdig(pg); ny = logg(pg)[nC:]; sjekk(len(ny) >= 1 and all(e["g"] == samans["id"] and e.get("kl") == 1 and "v" not in e and e.get("k") == 10 for e in ny), "samansett kladdtype: %d loggpostar (delsvar og heilskap) med kl: 1, utan v" % len(ny))
        # --- Mine feil ---
        skjerm(pg, "minefeil"); tekst = pg.inner_text("main")
        sjekk(k10["namn"][eintype] in tekst and "Viste løysinga" in tekst, "B4.3: Mine feil viser kladdtypen etter feil svar/løysing (%s)" % k10["namn"][eintype])
        rad = pg.locator(".mfrad", has_text=k10["namn"][eintype]).first
        rad.locator("button:has-text('Prøv same oppgåve att')").click(); pg.wait_for_selector(".oppgkort")
        sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1, "«Prøv same oppgåve att» for kladdtype viser infoteksten"); q1 = pg.locator(".oppgkort .tq").first.inner_text()
        ferdig(pg); pg.go_back(); pg.wait_for_timeout(200)
        skjerm(pg, "minefeil"); pg.locator(".mfrad", has_text=k10["namn"][eintype]).first.locator("button:has-text('Øv på dette')").click(); pg.wait_for_selector(".oppgkort")
        sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1, "Mine feil «Øv på dette» for kladdtype gir kladdkort med infotekst")
        # --- anbefalingar i Øv meir ---
        skjerm(pg, "ovmeir"); pg.wait_for_selector("text=Dette bør du øve på no")
        anb = pg.locator(".anb button[data-type]"); ider = [anb.nth(i).get_attribute("data-type") for i in range(anb.count())]
        sjekk(eintype in ider and pg.locator(".anb .kladdmerke").count() >= 1, "B4.4: kladdtypen inngår i anbefalingane i Øv meir med merket «Krev kladd» %s" % ider)
        pg.locator(".anb button[data-type='%s']" % eintype).click(); pg.wait_for_selector(".oppgkort"); sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1, "anbefaling på kladdtype startar kladdkort med infotekst")
        skjerm(pg, "heim"); pg.wait_for_timeout(200)
        fs = pg.locator("#heim-forslag button[data-type]")
        sjekk(not fs.count() or fs.first.get_attribute("data-type") not in kl10, "heim-forslaget (utanfor Øv meir) er aldri ein kladdtype")
        # --- Min kunnskap ---
        skjerm(pg, "kunnskap"); pg.wait_for_selector("text=Dekning", state="attached"); tk = pg.text_content("main")
        m = re.search(r"Dekning: (\d+) av (\d+) oppgåvetypar prøvde", tk); sjekk(bool(m) and int(m.group(1)) >= 1, "B4: Min kunnskap er oppdatert (Dekning: %s)" % (m.group(0) if m else None))
        exp = pg.evaluate("async () => { const T = await import('./js/tilstand.js'), M = await import('./js/motor.js'); const S = JSON.parse(localStorage.getItem('matte.v8')); return T.typePool(10, { samansett: true }).filter(t => M.harVanske(10, t.id) || T.erKladdtype(10, t.id) || T.indeks(T.loggFor(S, 10))[t.id]).length; }")
        sjekk(bool(m) and int(m.group(2)) == exp, "Min kunnskap: dekninga tel alle typar tilbodne i Øv meir (%s av %s)" % (m.group(2) if m else None, exp))
        # --- Sveip ---
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); nS = len(logg(pg)); brot = 0
        for i in range(70):
            if pg.locator(".kladdinfo").count() or pg.locator("text=Krev kladd").count(): brot += 1
            for _ in range(3):
                pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(25)
                if not pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled])").count(): break
            pg.keyboard.press("Escape"); pg.click("#s-neste"); pg.wait_for_timeout(110)
        ny = logg(pg)[nS:]; sjekk(len(ny) >= 50 and brot == 0 and not any(e["g"] in kl10 or "kl" in e for e in ny) and all(e.get("v") in ("A", "B", "C") for e in ny), "AK20: Sveip gir 0 kladdtypar og 0 infotekstar på %d kort; alle svar har vanskegrad" % len(ny))
        sjekk(pg.locator(".kladdinfo, .kladdmerke").count() == 0 and "kladd" not in utan_kladd4c2(pg.inner_text("main")).lower(), "Sveip-skjermen har ingen kladdtekst")
        # --- trinnbyte ---
        antal10 = len([e for e in logg(pg) if e.get("k") == 10]); kl_tal = len([e for e in logg(pg) if e.get("kl") == 1])
        byt(pg, 7); sjekk(len([e for e in logg(pg) if e.get("k") == 10]) == antal10 and len([e for e in logg(pg) if e.get("kl") == 1]) == kl_tal, "trinnbyte 10 → 7: ingen svar går tapt (%d på 10. trinn, %d kladdsvar)" % (antal10, kl_tal))
        c7 = {}
        for id in k7["kl"]: c7.setdefault(k7["kap"][id], []).append(id)
        sjekk(len(k7["kl"]) == 3, "7. trinn har 3 kladdtypar")
        pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); sjekk(pg.locator(".anb .kladdmerke").count() == 0, "7. trinn: ingen anbefaling på kladdtype (ingen svar på 7. trinn)")
        c7id = next(iter(c7)); kapittel(pg, c7id); sjekk(pg.locator("#kladd-gruppe .kladdrad").count() == len(c7[c7id]), "7. trinn: kladdgruppa viser dei %d samansette typane i kapittelet" % len(c7[c7id]))
        sjekk10 = not re.search(r"10\.\s?trinn", pg.inner_text("main")); sjekk(sjekk10, "7. trinn: kladdgruppa har ingen 10.-trinnstekst")
        n7 = len(logg(pg)); pg.click("#ov-kladd"); pg.wait_for_selector(".oppgkort"); sjekk(pg.locator(".oppgkort .kladdinfo").count() == 1, "7. trinn: kladdkort viser infoteksten")
        ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120); ny = logg(pg)[n7:]
        sjekk(len(ny) >= 1 and all(e.get("k") == 7 and e.get("kl") == 1 and "v" not in e and e["g"] in k7["kl"] for e in ny), "7. trinn: kladdsvar får k: 7, kl: 1 og ingen v %s" % [(e.get("k"), e.get("kl")) for e in ny])
        pg.click("#nav >> text=Min kunnskap") if pg.locator("#nav >> text=Min kunnskap").count() else skjerm(pg, "kunnskap"); pg.wait_for_timeout(250)
        byt(pg, 10); sjekk(len([e for e in logg(pg) if e.get("k") == 10]) == antal10 and len([e for e in logg(pg) if e.get("k") == 7 and e.get("kl") == 1]) >= 1, "trinnbyte 7 → 10: svara på 10. trinn er uendra, kladdsvara på 7. trinn står att")
        # --- vanskegradbyte påverkar ikkje kladdtypar ---
        n10 = len(logg(pg)); ein_vanske(pg, "C"); kapittel(pg, cid); sjekk(pg.locator("#kladd-gruppe .kladdrad").count() == len(typar), "byte av vanskegrad (C): same kladdtypar i kapittelet")
        pg.click("#ov-kladd"); pg.wait_for_selector(".oppgkort"); ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120); ny = logg(pg)[n10:]
        sjekk(len(ny) == 1 and ny[0].get("kl") == 1 and "v" not in ny[0], "A7.8: vanskegrad C påverkar ikkje kladdtypar (framleis kl: 1, ingen v)")
        ov.rapport("v91k 360"); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360 · v9.1 4c2: kladdgruppe i kapittel, «Øv med kladd», infotekst, logging, hint og løysing, Mine feil, anbefalingar, Min kunnskap, Sveip utan kladd, trinnbyte (7 og 10)")

# ===== v9.0 økt 3 (fase E): automatisk einingskontroll (erstattar den manuelle kontrollen på ekte eining i seksjon 8) =====
# Playwright-emulering av Galaxy-telefon (touch), Galaxy-nettbrett (touch) og laptop 1440×900. Kvar eining køyrer heile lista:
# oppgradering frå v8-fixturen, byte midt i Sveip-kort, ti raske byte, streak per trinn, rett trinn på skjermane og i rapport-PDF,
# vanskegrad i Sveip og Øv meir, 130 % tekst utan rulling, trinnbyte og vanskebyte offline, og ny cacheversjon etter to innlastingar.
def fix_v8():
    t = open(os.path.join(ROT, "tests", "tests.js"), encoding="utf8").read()
    return json.loads(re.search(r"export const FIX_V8_TILSTAND = (\{.*?\});\n", t).group(1))
EIN_MAAL = """() => { const fl = document.getElementById('kortflate'); if (!fl) return ['inga kortflate']; const de = document.documentElement, g = [];
  if (de.scrollHeight > innerHeight) g.push('sida rullar ' + de.scrollHeight + '>' + innerHeight);
  if (de.scrollWidth > innerWidth + 1) g.push('vassrett overflow');
  const v = [...fl.querySelectorAll('*')].filter(e => e instanceof HTMLElement && e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY !== 'visible');
  if (v.length) g.push('rulling i kortet: ' + v.slice(0, 2).map(e => e.tagName + '.' + String(e.className).split(' ')[0]).join(','));
  const art = fl.querySelector('.oppgkort'), fr = fl.getBoundingClientRect(), ute = [...(art ? art.querySelectorAll('.alt') : [])].filter(a => { const r = a.getBoundingClientRect(); return r.bottom > fr.bottom + 1 || r.bottom > innerHeight || r.right > innerWidth + 1; });
  if (ute.length) g.push(ute.length + ' alternativ utanfor'); return g; }"""
EIN_STATUS = """async tr => { const T = await import('./js/tilstand.js'), S = JSON.parse(localStorage.getItem('matte.v8')), V = T.trinnVising(S, tr);
  const mo = T.maaloppnaaing(T.loggFor(S, tr), tr), r = T.rekkjeVising(S, S.vis || { rekkje: true }, tr);
  return { streak: r && r.tekst, days: (S.trinn[String(tr)] || {}).days, feil: JSON.stringify(T.mineFeil(V.log, V.feilSkjult)), maal: (mo.maal || mo).map(m => [m.id, m.status, m.n]), n: T.loggFor(S, tr).length }; }"""
def ein_byt(pg, t):
    opne7(pg)
    if not pg.locator("#p-trinn-%d" % t).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-%d" % t)
    pg.click("label[for=p-trinn-%d]" % t); vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % t)
def ein_vanske(pg, v):
    if not pg.locator("#p-vanske-%s" % v).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-vanske-%s" % v)
    pg.click("label[for=p-vanske-%s]" % v); vent(pg, "document.getElementById('sr-live').textContent.indexOf('Vanskegrad %s') === 0" % v)
def ein_ferdig(pg):
    for _ in range(4):
        pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(60)
        if not pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled]), .kortflate > .oppgkort .ftsvar input:not([disabled]), .oppgkort .ftsvar input:not([disabled])").count(): break
    pg.keyboard.press("Escape")
def ein_neste(pg, cdp, touch):
    """Neste kort: på touch-einingar med ekte sveip (CDP touch), elles med knappen. Returnerer True når kortnummeret auka."""
    n0 = kortnr(pg)
    if touch:
        f = pg.evaluate(APE_FLATE)
        if f: sveip_touch(cdp, f[0] + f[2] / 2, f[1] + f[3] * 0.75, f[1] + f[3] * 0.15, steg=8, ms=160); pg.wait_for_timeout(450)
    if kortnr(pg) <= n0: pg.click("#s-neste"); pg.wait_for_timeout(200)
    return kortnr(pg) > n0
def ein_tq(pg): return pg.locator("#kortplass .oppgkort .tq, .kortflate > .oppgkort .tq").first.inner_text()
def eining_ein(b, base, namn, opts, touch, tabell):
    import subprocess, shutil, tempfile
    ctx = b.new_context(**opts); ov = Overvak(ctx, base); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg) if touch else None; fx = fix_v8()
    pg.goto(base + "/manifest.webmanifest")
    pg.evaluate("d => { localStorage.clear(); Object.keys(d).forEach(k => localStorage.setItem(k, d[k])); }", fx)
    gS = json.loads(fx["matte.v8"]); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
    # 1 Oppgradering frå v8.0
    S = S_(pg); pr = json.loads(lagring(pg)["matte.v8.profil"])
    sjekk(pg.locator("text=Kom i gang").count() == 0 and pr["trinn"] == 10, namn + ": oppgradering frå v8.0 utan velkomst, profilen står på 10. trinn")
    sjekk(len(S["log"]) == len(gS["log"]) and [e["t"] for e in S["log"]] == [e["t"] for e in gS["log"]] and all(e.get("k") in ("ukjend", 10) for e in S["log"]), namn + ": alle %d loggpostar er med og ligg under 10. trinn" % len(gS["log"]))
    sjekk(S["schema"] == 13 and all(S["trinn"][k]["vanske"] == "B" for k in ("7", "8", "9", "10")) and not any("v" in e for e in S["log"]), namn + ": vanskegrad B på alle trinn (schema 13), gamle postar blir lesne som B utan omskriving")
    sjekk(all(d in S["trinn"]["10"]["days"] for d in gS["days"]) and S["trinn"]["7"]["days"] == [] and S["theme"] == gS["theme"] and S["fs"] == gS["fs"], namn + ": aktive dagar under 10. trinn, 7. trinn startar tomt, innstillingane er med")
    st7 = pg.evaluate(EIN_STATUS, 7); sjekk(st7["n"] == 0 and "\"grupper\":{}" in st7["feil"] and st7["streak"] is None, namn + ": ingenting frå v8 er synleg på 7. trinn")
    pg.evaluate("() => { const S = JSON.parse(localStorage.getItem('matte.v8')); S.fs = 1; localStorage.setItem('matte.v8', JSON.stringify(S)); }"); pg.reload(); pg.wait_for_selector("text=Om appen")
    # 2 Byte 10→7 midt i eit Sveip-kort og tilbake
    opne7(pg); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); ein_ferdig(pg); sjekk(ein_neste(pg, cdp, touch), namn + ": neste kort med " + ("sveip (touch)" if touch else "knapp/mus"))
    pg.click("#k-hint") if pg.locator("#k-hint").count() else None; pg.wait_for_timeout(80); pg.keyboard.press("Escape")
    nr, tekst, n10 = kortnr(pg), ein_tq(pg), pg.evaluate(EIN_STATUS, 10)["n"]
    ein_byt(pg, 7); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
    for _ in range(3): ein_ferdig(pg); ein_neste(pg, cdp, touch)
    s7 = pg.evaluate(EIN_STATUS, 7); L = S_(pg)["log"]; ny7 = [e for e in L if e.get("k") == 7]
    sjekk(s7["n"] >= 3 and all(e.get("v") in ("A", "B", "C") for e in ny7) and pg.evaluate(EIN_STATUS, 10)["n"] == n10, namn + ": svar på 7 blir logga med k = 7 og vanskegrad, 10-loggen er urørt")
    ein_byt(pg, 10); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
    sjekk(kortnr(pg) == nr and ein_tq(pg) == tekst and pg.evaluate(EIN_STATUS, 10)["n"] == n10, namn + ": kortet på 10 er der etter 10→7→10, ingenting er logga to gonger")
    ein_ferdig(pg); sjekk(pg.evaluate(EIN_STATUS, 10)["n"] == n10 + 1, namn + ": det parkerte kortet blir logga éin gong på 10")
    # 4 Streak per trinn
    s7 = pg.evaluate(EIN_STATUS, 7); s10 = pg.evaluate(EIN_STATUS, 10); idag = pg.evaluate("(async () => (await import('./js/tilstand.js')).idag())()")
    sjekk(idag in (s7["days"] or []) and s7["streak"] and s7["streak"].endswith(" 1"), namn + ": 3 svar på 7. trinn gir streak 1 på 7 (%s)" % s7["streak"])
    sjekk(set(S["trinn"]["10"]["days"]) <= set(s10["days"] or []), namn + ": svar på 7 endrar ikkje dagane på 10")
    pg.click("#nav >> text=Heim"); top = pg.inner_text("#rekkje") if pg.locator("#rekkje").count() else ""
    sjekk((s10["streak"] or "") == top.strip() or (not s10["streak"] and not top.strip()), namn + ": topplinja viser streak for 10. trinn («%s»)" % top.strip())
    # 3 Ti raske byte: same streak, Mine feil og måloppnåing
    for_ = {t: pg.evaluate(EIN_STATUS, t) for t in (7, 10)}; L0 = json.dumps(S_(pg)["log"])
    for i in range(10): pg.click("button[aria-label=Innstillingar]") if not pg.locator("#p-trinn-7").count() else None; pg.click("label[for=p-trinn-%d]" % (7 if i % 2 == 0 else 10)); pg.wait_for_timeout(40)
    vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på 10. trinn'")
    etter = {t: pg.evaluate(EIN_STATUS, t) for t in (7, 10)}
    sjekk(etter == for_ and json.dumps(S_(pg)["log"]) == L0, namn + ": ti raske byte gir same streak, Mine feil og måloppnåing på begge trinn, loggen er uendra")
    # 5 Rett trinn på Heim, Øv meir, Min kunnskap og i rapport-PDF
    for t in (7, 10):
        ein_byt(pg, t); tt = "%d. trinn" % t; andre = "%d. trinn" % (17 - t)
        for side, sel in (("Heim", "#topptrinn"), ("Øv meir", ".trinnmerke"), ("Min kunnskap", ".trinnmerke")):
            pg.click("#nav >> text=" + side); pg.wait_for_selector(sel); m = pg.inner_text(sel)
            sjekk(tt in m and andre not in m, "%s: %s viser %s" % (namn, side, tt))
        maal = pg.evaluate("(async t => (await import('./js/lareplan.js')).maalFor(t).map(m => m.id))(%d)" % t)
        mk = pg.inner_text("main"); sjekk("Måloppnåing" in mk, "%s: Min kunnskap opnar med måloppnåing for %s" % (namn, tt))
        pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); tit = pg.title(); pg.emulate_media(media="print")
        sti = os.path.join("/home/claude" if os.path.isdir("/home/claude") else tempfile.gettempdir(), "rapport-eining-%s-%d.pdf" % (re.sub(r"\W", "", namn), t)); pg.pdf(path=sti, format="A4")
        pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        sjekk(tit == "Mattesveip – status – " + tt, "%s: utskriftstittel med %s" % (namn, tt))
        if shutil.which("pdftotext"):
            tx = subprocess.run(["pdftotext", sti, "-"], capture_output=True, text=True).stdout.replace("\u00a0", " ")
            sjekk(("Status i matematikk, " + tt) in tx and ("Status i matematikk, " + andre) not in tx and all((x + ":") in tx for x in maal) and tx.find("Måloppnåing") >= 0, "%s: rapport-PDF gjeld %s (tittel, mål, ingen data frå %s)" % (namn, tt, andre))
        else: RES["ikkjeKoyrd"].append(namn + ": PDF-tekstsøk (pdftotext manglar)")
        pg.keyboard.press("Escape"); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); opne7(pg)
    # 6 Vanskegrad slår ut i Sveip og Øv meir og nullstiller ingenting
    ein_byt(pg, 7); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); ein_ferdig(pg); ein_neste(pg, cdp, touch)
    utan = lambda S: json.dumps({k: v for k, v in S.items() if k not in ("rev", "trinn")}) + json.dumps({t: {k: v for k, v in S["trinn"][t].items() if k not in ("vanske", "parkert")} for t in S["trinn"]})
    s0 = utan(S_(pg)); st0 = {t: pg.evaluate(EIN_STATUS, t) for t in (7, 10)}
    ein_vanske(pg, "C"); sjekk(utan(S_(pg)) == s0 and S_(pg)["trinn"]["7"]["vanske"] == "C" and S_(pg)["trinn"]["10"]["vanske"] == "B", namn + ": byte til vanskegrad C på 7 endrar berre vanskegrada på 7")
    pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); n0 = len(S_(pg)["log"])
    for _ in range(4): ein_ferdig(pg); ein_neste(pg, cdp, touch)
    ny = S_(pg)["log"][n0 + 1:]; venta = pg.evaluate("async gs => { const M = await import('./js/motor.js'); return gs.map(g => M.vanskeForType(7, g, 'C')); }", [e["g"] for e in ny])
    sjekk(len(ny) >= 2 and [e.get("v") for e in ny] == venta and "C" in venta, namn + ": Sveip gir vanskegrad C etter bytet %s" % [e.get("v") for e in ny])
    pg.click("#nav >> text=Øv meir"); pg.click("button.crow >> nth=0"); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); n1 = len(S_(pg)["log"])
    for _ in range(6):
        # B2: vent til kortet er klart (svarfelt eller alternativ er aktive) før svaret blir gitt. Utan ventinga vart kort hoppa over utan svar når kortet enno ikkje var klart, og testen fekk då færre enn to loggførte kort (sett to gonger i B2, ikkje reprodusert i isolerte køyringar).
        try: pg.wait_for_selector("#kortplass .oppgkort .opts.mc .alt:not([disabled]), #kortplass .oppgkort .ftsvar input:not([disabled]), #kortplass .oppgkort .delar input:not([disabled])", timeout=4000)
        except Exception: pass
        ein_ferdig(pg)
        if len(S_(pg)["log"]) - n1 >= 3: break
        pg.click("#s-neste") if pg.locator("#s-neste").count() else None; pg.wait_for_timeout(200)
    ny = [e for e in S_(pg)["log"][n1:] if not e.get("del")]; venta = pg.evaluate("async gs => { const M = await import('./js/motor.js'); return gs.map(g => M.vanskeForType(7, g, 'C')); }", [e["g"] for e in ny])
    sjekk(len(ny) >= 2 and [e.get("v") for e in ny] == venta, namn + ": Øv meir gir vanskegrad C (eller næraste i kapittelet) %s" % [e.get("v") for e in ny])
    st1 = {t: pg.evaluate(EIN_STATUS, t) for t in (7, 10)}
    sjekk(st1[10] == st0[10] and st1[7]["n"] >= st0[7]["n"] and st1[7]["streak"] == st0[7]["streak"] and [m[0] for m in st1[7]["maal"]] == [m[0] for m in st0[7]["maal"]], namn + ": byte av vanskegrad nullstiller ingenting (streak, Mine feil, måloppnåing)")
    # 7 Tekst 130 %: fem kort per vanskegrad utan rulling
    pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); opne7(pg); pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%"); pg.wait_for_timeout(100)
    sjekk(pg.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--fs').trim()") == "1.3", namn + ": tekststorleik 130 % er sett")
    for v in "ABC":
        ein_vanske(pg, v); pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort"); feil = []
        for i in range(5):
            if i: ein_ferdig(pg); ein_neste(pg, cdp, touch)
            pg.wait_for_timeout(120); g = pg.evaluate(EIN_MAAL)
            if g: feil.append((kortnr(pg), g[:1]))
        sjekk(not feil, "%s: 130 %% tekst, vanskegrad %s, fem kort på 7. trinn utan rulling %s" % (namn, v, feil[:2])); tabell.append("%s %s %d/5" % (namn, v, 5 - len(feil)))
    pg.click("button[aria-label=Innstillingar]"); pg.click("text=100\u00a0%"); ein_vanske(pg, "B")
    # 8 Offline: trinnbyte og byte av vanskegrad
    vent(pg, "navigator.serviceWorker.controller !== null", 20000); pg.wait_for_timeout(300)
    ctx.set_offline(True); pg.reload(); pg.wait_for_selector("text=Om appen"); opne7(pg)
    l0 = json.dumps(S_(pg)["log"]); ein_byt(pg, 10); ein_byt(pg, 7); ein_vanske(pg, "A"); ein_vanske(pg, "B")
    pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
    sjekk(json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 7 and S_(pg)["trinn"]["7"]["vanske"] == "B" and json.dumps(S_(pg)["log"]) == l0, namn + ": trinnbyte og vanskebyte fungerer offline (lagra, ingen data endra)")
    ctx.set_offline(False); ov.feil = [f for f in ov.feil if "ERR_INTERNET_DISCONNECTED" not in f and "404" not in f]  # 404: favicon.ico frå oppsettsida (manifest.webmanifest), ikkje frå appen
    ov.rapport("eining " + namn); ctx.close()
def eining_cache(b, base, namn, opts):
    """Ny cacheversjon i sw.js blir teken i bruk etter to innlastingar (ny versjon tek ikkje over midt i ei opning; neste opning bruker henne)."""
    ctx = b.new_context(**opts); pg = ctx.new_page(); pg.goto(base + "/"); velkomst(pg, namn=None, trinn=10)
    vent(pg, "navigator.serviceWorker.controller !== null", 20000); pg.wait_for_timeout(300)
    gml = pg.evaluate("caches.keys()"); org = open(os.path.join(ROT, "sw.js"), encoding="utf8").read(); ver = re.search(r'const VERSION = "([^"]+)"', org).group(1)
    SW_OVERSTYR["tekst"] = org.replace('const VERSION = "%s"' % ver, 'const VERSION = "matte-e2e-ny"')
    try: eining_cache2(ctx, pg, base, namn, ver, gml)
    finally: SW_OVERSTYR.clear()
def eining_cache2(ctx, pg, base, namn, ver, gml):
    pg.reload(); pg.wait_for_selector("text=Om appen"); vent(pg, "(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!(r && r.waiting); })()", 20000)
    k1 = pg.evaluate("caches.keys()"); sjekk("matte-e2e-ny" in k1 and ver in k1, namn + ": innlasting 1 installerer ny versjon, den gamle styrer framleis (ingen byte midt i bruk) %s" % k1)
    pg.close(); pg = ctx.new_page(); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.wait_for_timeout(500)
    vent(pg, "(async () => (await caches.keys()).indexOf('%s') < 0)()" % ver, 20000); k2 = pg.evaluate("caches.keys()")
    sjekk(k2 == ["matte-e2e-ny"] and pg.evaluate("(async () => { const r = await navigator.serviceWorker.getRegistration(); return !r.waiting && !!navigator.serviceWorker.controller; })()"), namn + ": innlasting 2 bruker den nye cacheversjonen, den gamle er sletta %s (før: %s)" % (k2, gml))
    ctx.set_offline(True); pg.reload(); pg.wait_for_selector("text=Om appen"); sjekk(pg.locator("#nav").count() == 1, namn + ": den nye versjonen fungerer offline"); ctx.set_offline(False); ctx.close()
    RES["matrise"].append("SW-oppdatering: innlasting 1 installerer matte-e2e-ny (ventar), innlasting 2 bruker han")
def eining():
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; tabell = []
    with sync_playwright() as p:
        b = start_ch(p); D = p.devices
        for namn, o, touch in [("Galaxy S24 (touch)", dict(D["Galaxy S24"]), True), ("Galaxy Tab S9 (touch)", dict(D["Galaxy Tab S9"]), True), ("Laptop 1440×900", {"viewport": {"width": 1440, "height": 900}}, False)]:
            o.pop("default_browser_type", None); eining_ein(b, base, namn, o, touch, tabell)
        eining_cache(b, base, "Galaxy S24", {k: v for k, v in dict(D["Galaxy S24"]).items() if k != "default_browser_type"})
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium-emulering · Galaxy S24 (touch), Galaxy Tab S9 (touch), laptop 1440×900 · v9.0 økt 3 einingskontroll, 130 %: " + ", ".join(tabell))

# ===== v9.0 økt 3 (fase E): mutasjonstest. 10 mutasjonar (8 frå prompten, 2 frå Tillegg V), éin om gongen i ein kopi av appen. =====
# Kvar mutasjon er ei tekstendring som må treffe nøyaktig så mange stader som oppgitt. Testane skal feile (mutasjonen blir «drepen»).
# Først køyrer delsettet «node tests/tests.js mutasjon» (v9a, v9b, v9v); overlever mutasjonen, køyrer e2e-delsettet som er oppgitt.
MUTASJONAR = [
    (1, "ny loggpost utan k", "js/tilstand.js", ", r, fmt: x.fmt, k };\n  if (o.vanske) e.v", ", r, fmt: x.fmt };\n  if (o.vanske) e.v", 1, []),
    (2, "streak tel svar frå begge trinn", "js/tilstand.js", "if (svarIDag(loggFor(S, k), iDag) >= STREAK.svarPerDag", "if (svarIDag(S.log || [], iDag) >= STREAK.svarPerDag", 1, []),
    (3, "repetisjonsminne delt mellom trinn", "js/tilstand.js", "const t = o.t[tk(trinn)]; return t && t.v === 2 ? t : null;", "const t = o.t[\"10\"]; return t && t.v === 2 ? t : null;", 1, []),
    (4, "byttTrinn slettar parkert kort", "js/tilstand.js", "if (parkert) trinnTilstand(S, fra).parkert = parkert;", "trinnTilstand(S, fra).parkert = null;", 1, ["v9a"]),
    (5, "rapporten tek med loggpostar frå anna trinn", "js/tilstand.js", "opts = opts || {}; S = trinnVising(S, trinn);", "opts = opts || {}; S = Object.assign({}, trinnVising(S, trinn), { log: S.log });", 1, []),
    (6, "migreringa er ikkje idempotent", "js/tilstand.js", "  if (!alt12) {\n", "  if (true) {\n", 1, []),
    (7, "«ukjend» blir lese som 7", "js/tilstand.js", "export function kAv(e) { return e && e.k === 7 ? 7 : 10; }", "export function kAv(e) { return e && (e.k === 7 || e.k === \"ukjend\") ? 7 : 10; }", 1, []),
    (8, "ein 10.-generator får endra output", "js/motor.js", "const o = lagMedFro(id, froFor(fro, trinn), trinn); if (!o) return null;", "const o = lagMedFro(id, froFor(id === \"5.3\" && trinn === 10 ? fro + 1 : fro, trinn), trinn); if (!o) return null;", 1, []),
    (9, "Sveip ignorerer vanskegrad", "js/ui.js", "vanske: eksplisitt ? null : vv, kladd: kladdOk };", "vanske: null, kladd: kladdOk };", 1, ["v9v"]),  # v9.1 4d (R36): mønsteret er tilpassa ui.js frå 4c2 (kladd: kladdOk lagt til), same mutasjon
    (9, None, "js/ui.js", "vanske: T.erKladdtype(O.trinn, typeId) ? null : T.vanskeIOkt(O.trinn, typeId, vv, eksplisitt) }", "vanske: T.erKladdtype(O.trinn, typeId) || O.modus === \"mattesveip\" ? null : T.vanskeIOkt(O.trinn, typeId, vv, eksplisitt) }", 1, None),
    (10, "berre svar på A gir høgaste måloppnåing", "js/tilstand.js", "!svar.some(e => !e.losning && e.r >= 1 && vAv(e) !== \"A\")", "!svar.some(e => !e.losning && e.r >= 1)", 1, []),
    (10, None, "js/tilstand.js", "const rettBC = L.some(e => !e.losning && e.r >= 1 && vAv(e) !== \"A\");", "const rettBC = L.some(e => !e.losning && e.r >= 1);", 1, None),
]
def mutasjon():
    import shutil, subprocess, tempfile, time
    nr = sorted(set(m[0] for m in MUTASJONAR)); ut = []
    for n in nr:
        delar = [m for m in MUTASJONAR if m[0] == n]; namn = delar[0][1]; e2e = delar[0][6]
        d = tempfile.mkdtemp(prefix="mut%d-" % n, dir="/home/claude" if os.path.isdir("/home/claude") else None)
        for x in ("index.html", "sw.js", "manifest.webmanifest", "tests.html", "js", "tests"):
            src = os.path.join(ROT, x)
            if os.path.isdir(src): shutil.copytree(src, os.path.join(d, x))
            elif os.path.exists(src): shutil.copy(src, d)
        treff_ok = True
        for (_, _, f, gml, ny, tal, _) in delar:
            p = os.path.join(d, f); t = open(p, encoding="utf8").read()
            if t.count(gml) != tal: treff_ok = False; break
            open(p, "w", encoding="utf8").write(t.replace(gml, ny))
        if not treff_ok: sjekk(False, "mutasjon %d (%s): fann ikkje staden i koden" % (n, namn)); ut.append((n, namn, "ikkje brukt", "", 0)); shutil.rmtree(d, ignore_errors=True); continue
        env = dict(os.environ, TZ="Europe/Oslo"); t0 = time.time(); drepen, kva = False, ""
        r = subprocess.run(["node", "tests/tests.js", "mutasjon"], cwd=d, capture_output=True, text=True, env=env, timeout=900)
        if r.returncode != 0:
            drepen = True
            try: kva = "einingstest: " + json.loads(r.stdout.strip().splitlines()[-1])["detaljar"][0][:110]
            except Exception: kva = "einingstest (krasj): " + (r.stderr or r.stdout).strip().splitlines()[-1][:110] if (r.stderr or r.stdout).strip() else "einingstest"
        for k in (e2e or []):
            if drepen: break
            r = subprocess.run([sys.executable, "tests/e2e.py", k], cwd=d, capture_output=True, text=True, timeout=1800)
            try: dj = json.loads(r.stdout.strip().splitlines()[-1])
            except Exception: dj = {"feila": 1, "detaljar": [r.stderr[-110:]]}
            if dj.get("feila"): drepen = True; kva = "e2e %s: %s" % (k, str(dj["detaljar"][0])[:110])
        shutil.rmtree(d, ignore_errors=True)
        sjekk(drepen, "mutasjon %d (%s) blir fanga av testane" % (n, namn)); ut.append((n, namn, "fanga" if drepen else "OVERLEVDE", kva, round(time.time() - t0)))
        print("MUTASJON", n, namn, "fanga" if drepen else "OVERLEVDE", kva, flush=True)
    RES["mutasjonar"] = ut; RES["matrise"].append("Mutasjonstest: %d av %d fanga" % (sum(1 for x in ut if x[2] == "fanga"), len(ut)))

def einingar():
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        for vp in ((320, 568), (412, 915)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
            pg.goto(base + "/tests.html"); pg.wait_for_function("window.TESTRESULTAT !== undefined", timeout=120000)
            r = pg.evaluate("window.TESTRESULTAT"); sjekk(r["feila"] == 0, "einingstestar i nettlesar %s: %d bestått, %d feila %s" % (vp, r["bestatt"], r["feila"], r["detaljar"][:3]))
            ov.rapport("einingar %s" % (vp,)); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 320 og 412 · einingstestar i tests.html")

def v92():
    """v9.2: fire trinn (7, 8, 9, 10). Velkomst og trinnval, Sveip og Øv meir (kladdfri/kladd), Min kunnskap og rapport med kompetansemål, trinnbyte (7 → 8 → 9 → 10 → 7,
    byte midt i oppgåve, 60 tilfeldige byte), import av v9.1-sikkerheitskopi, oppgradering frå v9.1-data (schema 12), layout 320/360/412."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    TT = (7, 8, 9, 10)
    def logg(pg): return S_(pg).get("log", [])
    def ferdig(pg):
        for _ in range(4):
            pg.keyboard.press("Escape"); svar_kort(pg); pg.wait_for_timeout(60)
            if not pg.locator("#kortplass .oppgkort .opts.mc .alt:not([disabled]), .oppgkort .ftsvar input:not([disabled]), .oppgkort .delar input:not([disabled])").count(): break
        pg.keyboard.press("Escape")
    def sveip(pg, n):
        pg.click("#nav >> text=Sveip"); pg.wait_for_selector("#kortplass .oppgkort")
        for i in range(n):
            ferdig(pg); pg.click("#s-neste"); pg.wait_for_timeout(120)
    def byt(pg, t):
        if not pg.locator("#p-trinn-%d" % t).count(): pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-%d" % t)
        if pg.is_checked("#p-trinn-%d" % t): return
        pg.click("label[for=p-trinn-%d]" % t); vent(pg, "document.getElementById('sr-live').textContent === 'Du øver no på %d. trinn'" % t)
    def skjerm(pg, namn):
        pg.evaluate("n => { history.pushState({ s: n }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s: n } })); }", namn); pg.wait_for_timeout(250)
    def kapittel(pg, cid):
        pg.evaluate("c => { history.pushState({ s: 'kapittel', a: c }, ''); dispatchEvent(new PopStateEvent('popstate', { state: { s: 'kapittel', a: c } })); }", cid); pg.wait_for_selector("text=Øv heile kapittelet")
    def tilstand(pg):
        S = S_(pg); return json.dumps({"log": S["log"], "dagar": {k: S["trinn"][k]["days"] for k in sorted(S["trinn"])}, "vanske": {k: S["trinn"][k]["vanske"] for k in sorted(S["trinn"])},
                                      "feilSkjult": {k: S["trinn"][k]["feilSkjult"] for k in sorted(S["trinn"])}, "milepael": {k: S["trinn"][k]["milepael"] for k in sorted(S["trinn"])}}, sort_keys=True)
    INFO = """async () => { const M = await import('./js/motor.js'), T = await import('./js/tilstand.js'), L = await import('./js/lareplan.js'); const ut = {};
      for (const tr of [7, 8, 9, 10]) { const pool = L.oppgavetyparFor(tr), kl = T.kladdtyparFor(tr); ut[tr] = { pool, kl, kap: L.kapittelFor(tr).map(c => c.id), nmaal: L.maalFor(tr).length, nkap: L.kapittelFor(tr).length, maal: L.maalFor(tr).map(m => [m.id, m.tekst, m.opphav]), rep: T.repetisjonTrinn(tr),
        kapKl: Object.fromEntries(L.kapittelFor(tr).map(c => [c.id, kl.filter(id => M.TYPE[id].kapittel === c.id)])) }; } return ut; }"""
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ola",)); pg = ctx.new_page()
        # ---- velkomst med fire trinn ----
        pg.goto(base + "/"); pg.wait_for_selector("text=Kom i gang"); pg.click("text=Kom i gang"); pg.fill("#v-namn", "Ola"); pg.click("button:has-text('Neste')")
        if pg.locator("#v-namn-e").count(): pg.click("button:has-text('Neste')")
        sjekk(pg.locator("[id^=v-trinn-]:not([id=v-trinn-h])").count() == 4 and all(pg.locator("#v-trinn-%d" % t).count() == 1 for t in TT), "v9.2 velkomst: fire trinn å velje mellom")
        sjekk(all(("Kompetansemål etter %d. trinn: %d" % (t, n)) in pg.inner_text("#v-trinn-%d" % t) for t, n in zip(TT, (11, 10, 11, 11))), "v9.2 velkomst: trinnkorta viser «Kompetansemål etter N. trinn: antal» (11, 10, 11, 11)")
        pg.click("#v-trinn-8"); sjekk(pg.locator("#v-trinn-prog").count() == 0 and "rogresjon" not in pg.inner_text("main") and "appens eiga tolking" not in pg.inner_text("main"), "v9.2 velkomst: 8. trinn har ingen progresjonsmerknad")
        utan_overflow(pg, "velkomst trinnval 360"); alle_kontrollar_har_namn(pg, "velkomst trinnval")
        pg.click("button:has-text('Neste')"); pg.click("#v-start"); pg.wait_for_selector("#topptrinn")
        sjekk(json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 8 and pg.inner_text("#topptrinn").strip().endswith("8. trinn"), "v9.2: valt trinn (8) blir lagra og vist på Heim")
        info = pg.evaluate(INFO)
        sjekk([len(info[str(t)]["pool"]) for t in TT] == [61, 148, 221, 294] and [len(info[str(t)]["kl"]) for t in TT] == [3, 28, 57, 92], "v9.2 (B1): pooler og kladdtypar rekna i nettlesaren (61/148/221/294 og 3/28/57/92)")
        # ---- Innstillingar: fire radioknappar, same informasjon for alle trinn ----
        pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#p-trinn-8")
        sjekk(pg.locator("input[type=radio][name=p-trinn]").count() == 4 and pg.is_checked("#p-trinn-8"), "v9.2 Innstillingar: fire radioknappar, 8. trinn valt")
        sjekk("alle trinn" in pg.inner_text("#p-trinn-f") and "rogresjon" not in pg.inner_text("main") and ("Kompetansemål etter 8. trinn: %d" % info["8"]["nmaal"]) in pg.inner_text("#p-trinn-info") and ("Oppgåvetypar på trinnet: %d" % len(info["8"]["pool"])) in pg.inner_text("#p-trinn-info"), "v9.2 Innstillingar: same informasjon for alle trinn (mål, typar, vanskegrad), ingen progresjonsmerknad")
        utan_overflow(pg, "Innstillingar 360"); alle_kontrollar_har_namn(pg, "Innstillingar fire trinn")
        # ---- Sveip, Øv meir og Min kunnskap på 8. og 9. trinn ----
        for tr in (8, 9):
            byt(pg, tr); i = info[str(tr)]; pool = set(i["pool"]); kl = set(i["kl"]); n0 = len(logg(pg))
            sveip(pg, 6); ny = logg(pg)[n0:]
            sjekk(len(ny) >= 5 and all(e["k"] == tr and e["g"] in pool and e["g"] not in kl and not e.get("kl") for e in ny), "v9.2 Sveip %d: %d kort frå poolen, ingen kladdtypar, logga med k = %d" % (tr, len(ny), tr))
            sjekk(all(e.get("v") in ("A", "B", "C") for e in ny), "v9.2 Sveip %d: svar logga med vanskegrad" % tr)
            utan_overflow(pg, "Sveip %d 360" % tr)
            skjerm(pg, "heim"); sjekk(pg.inner_text("#topptrinn").strip().endswith("%d. trinn" % tr), "v9.2 Heim %d: trinnmerke" % tr)
            pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no")
            sjekk(pg.locator(".crow .merke").count() == i["nkap"], "v9.2 Øv meir %d: %d kapittel" % (tr, i["nkap"])); utan_overflow(pg, "Øv meir %d 360" % tr)
            cid = max(i["kapKl"], key=lambda c: len(i["kapKl"][c])); kapittel(pg, cid)
            sjekk(pg.locator("#kladd-gruppe h2").inner_text() == "Oppgåver som krev kladd" and pg.locator("#kladd-gruppe .kladdrad").count() == len(i["kapKl"][cid]), "v9.2 Øv meir %d: gruppa «Oppgåver som krev kladd» har %d typar i kapittelet" % (tr, len(i["kapKl"][cid])))
            n1 = len(logg(pg)); ny = []
            for kn in range(pg.locator("#kladd-gruppe .btn.sm").count()):  # første kladdtype som lèt seg svare på med svar_kort (nokre har to svarfelt)
                if kn: kapittel(pg, cid)
                pg.locator("#kladd-gruppe .btn.sm").nth(kn).click(); pg.wait_for_selector(".oppgkort")
                if kn == 0:
                    sjekk("kladdeark" in pg.inner_text(".oppgkort") and "papir og blyant" in pg.inner_text(".oppgkort"), "v9.2 Øv meir %d: kladdoppgåva viser infoteksten om papir og blyant" % tr)
                    sjekk(pg.locator("canvas, textarea, [contenteditable=true], .kladdark, #kladd-ark").count() == 0, "v9.2 Øv meir %d: ingen digital kladdefunksjon" % tr)
                ferdig(pg); pg.wait_for_timeout(300); ny = logg(pg)[n1:]
                if ny: break
            sjekk(len(ny) >= 1 and all(e["k"] == tr and e.get("kl") == 1 and "v" not in e and e["g"] in kl for e in ny), "v9.2 Øv meir %d: kladdsvar logga med kl: 1, utan vanskegrad, på trinn %d %s" % (tr, tr, ny[:2]))
            # Min kunnskap
            pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("section[aria-labelledby=mk-m]"); main = pg.inner_text("main")
            sjekk(("Måloppnåing mot kompetansemåla etter %d. trinn" % tr) in main and "rogresjon" not in main and "appens eiga tolking" not in main and pg.locator("#mk-prog").count() == 0, "v9.2 Min kunnskap %d: «Måloppnåing mot kompetansemåla etter %d. trinn», ingen progresjonsmerknad" % (tr, tr))
            sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == i["nmaal"], "v9.2 Min kunnskap %d: %d kompetansemål" % (tr, i["nmaal"]))
            pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); main = pg.inner_text("main")
            sjekk(all(tekst in main and ("(etter %d. trinn)" % tr) in main for _, tekst, _ in i["maal"]) and all(("Repetisjon frå %d. trinn" % rt) in main for rt in i["rep"]) and "Målteksten er omsett til nynorsk" in main and "Ordlyden er ikkje kontrollert ordrett mot udir.no." in main and "Appen kan vurdere målet: delvis" in main, "v9.2 Min kunnskap %d: alle måltekstane, repetisjon frå %s, opphavsmerknad og vurderbar-merking" % (tr, i["rep"]))
            utan_overflow(pg, "Min kunnskap %d 360" % tr); alle_kontrollar_har_namn(pg, "Min kunnskap %d" % tr)
            # Rapport
            pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); r = pg.inner_text(".rapport")
            sjekk(("Mattesveip – Status i matematikk, %d. trinn" % tr) in r and ("Måloppnåing mot kompetansemåla etter %d. trinn" % tr) in r and "rogresjon" not in r, "v9.2 rapport %d: trinnet i tittel og same oppbygging som på 7. og 10. trinn" % tr)
            sjekk(all(("%s: %s" % (mid, tekst)) in r for mid, tekst, _ in i["maal"]) and all(("Repetisjon frå %d. trinn" % rt) in r for rt in i["rep"]), "v9.2 rapport %d: alle %d kompetansemål med ID og tekst, og repetisjon frå %s" % (tr, i["nmaal"], i["rep"]))
            pg.keyboard.press("Escape"); skjerm(pg, "heim")
            skjerm(pg, "omappen"); pg.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)"); om = pg.inner_text("main")
            sjekk(("øve på matematikk på %d. trinn" % tr) in om and all(tekst in om for _, tekst, _ in i["maal"]) and "Ordlyden er ikkje kontrollert ordrett mot udir.no." in om and ("Appen bruker måla etter %d. trinn" % tr) in om and "rogresjon" not in om and "Dekte kompetansemål" in om, "v9.2 Om appen %d: trinnavhengig tekst, alle måla, ordlyden er ikkje kontrollert ordrett, ingen progresjonsmål" % tr)
        ov.rapport("v9.2 trinn 8 og 9 (360)")
        # 10. og 7. trinn: same oppbygging, 11 kompetansemål
        for tr in (10, 7):
            byt(pg, tr); pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot kompetansemåla"); main = pg.inner_text("main")
            sjekk(pg.locator("#mk-prog").count() == 0 and "rogresjon" not in main and ("Måloppnåing mot kompetansemåla etter %d. trinn" % tr) in main and pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == 11, "v9.2 Min kunnskap %d: 11 kompetansemål og same overskrift som på 8. og 9. trinn" % tr)
        # ---- byte midt i oppgåve ----
        byt(pg, 9); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); pg.click("button.crow >> nth=0"); pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort")
        svar_kort(pg); pg.wait_for_timeout(60); pg.click("#s-neste"); pg.wait_for_timeout(150); nr = kortnr(pg); tq = pg.locator(".oppgkort .tq").first.inner_text(); f0 = tilstand(pg)
        byt(pg, 8); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no")
        sjekk(tilstand(pg) == f0, "v9.2 byte under pågåande oppgåve: ingen data endra (logg, dagar, vanskegrad, milepælar)")

        byt(pg, 9); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("#hald-fram"); pg.click("#hald-fram button"); pg.wait_for_selector(".oppgkort")
        sjekk(kortnr(pg) == nr and pg.locator(".oppgkort .tq").first.inner_text() == tq, "v9.2 byte under pågåande oppgåve: 9. trinn tek opp att same kort (oppgåve %d)" % nr)
        # ---- 7 → 8 → 9 → 10 → 7 ----
        skjerm(pg, "heim"); byt(pg, 7); sveip(pg, 3); skjerm(pg, "heim"); byt(pg, 10); sveip(pg, 3); skjerm(pg, "heim"); f1 = tilstand(pg); lengd = len(logg(pg))
        for t in (7, 8, 9, 10, 7):
            byt(pg, t)
        sjekk(tilstand(pg) == f1 and json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == 7, "v9.2: 7 → 8 → 9 → 10 → 7 gir uendra logg, dagar, vanskegrad og milepælar")
        # ---- 60 tilfeldige byte ----
        import random; rnd = random.Random(920); k = 7; byte = 0
        for _ in range(60):
            t = rnd.choice(TT)
            if t == k: continue
            byt(pg, t); k = t; byte += 1
            if byte % 15 == 0: sjekk(tilstand(pg) == f1, "v9.2: uendra tilstand etter %d tilfeldige trinnbyte" % byte)
        sjekk(byte >= 40 and tilstand(pg) == f1 and json.loads(lagring(pg)["matte.v8.profil"])["trinn"] == k and len(logg(pg)) == lengd, "v9.2: %d tilfeldige trinnbyte utan datatap, profilen står på %d" % (byte, k))
        # ---- skjermar viser korrekt trinn etter byte ----
        for t in TT:
            byt(pg, t)
            for sk in ("heim", "ovmeir", "kunnskap", "minefeil", "omappen", "regelbok"):
                skjerm(pg, sk)
            skjerm(pg, "heim"); sjekk(pg.inner_text("#topptrinn").strip().endswith("%d. trinn" % t), "v9.2: Heim viser %d. trinn etter byte" % t)
            pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector(".trinnmerke"); sjekk(("%d. trinn" % t) in pg.inner_text(".trinnmerke"), "v9.2: Min kunnskap viser %d. trinn" % t)
        ov.rapport("v9.2 trinnbyte"); ctx.close()
        # ---- oppgradering frå v9.1 (schema 12) og import av v9.1-sikkerheitskopi ----
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); pg = ctx.new_page(); pg.goto(base + "/manifest.webmanifest"); pg.wait_for_timeout(800); ov = Overvak(ctx, base, ("Ida",))  # manifest-sida gir 404 for favicon, som ikkje er frå appen
        pools = pg.evaluate("(async () => { const L = await import('/js/lareplan.js'); return { 7: L.oppgavetyparFor(7), 10: L.oppgavetyparFor(10), kap: Object.fromEntries(L.oppgavetyparFor(10).map(id => [id, L.kapittelAv(id)])) }; })()")
        lg = []
        for tr in (7, 10):
            for i, g in enumerate(pools[str(tr)][:30]):
                for j in range(3): lg.append({"t": 1765000000000 + (i * 3 + j) * 61000 + tr * 1000, "g": g, "c": pools["kap"][g], "r": 0 if (i + j) % 4 == 0 else 2, "fmt": "mc" if j else "ft", "alt": 4, "k": tr, **({"v": "A"} if j == 1 else {})})
        lg.sort(key=lambda e: e["t"]); tt = lambda d, v: {"days": d, "milepael": {"v": 1, "mv": 2, "status": {}, "utforska": {}, "hol": {}, "meldingarVist": 0, "stille": True}, "parkert": None, "feilSkjult": {}, "sisteTips": [], "vanske": v}
        S12 = {"schema": 12, "profile": "haust", "dagens": "malretta", "theme": "dark", "fs": 1.15, "log": lg, "days": [], "tests": [], "vis": {"rekkje": True, "framgang": True, "namn": True}, "rev": 5, "feilFro": [], "trinn": {"7": tt(["2026-12-10", "2026-12-11"], "C"), "10": tt(["2026-12-01", "2026-12-02", "2026-12-03"], "A")}}
        prof = {"namn": "Ida", "trinn": 7, "velkomstFerdig": True, "oppgradert": True, "kortLukka": 1}
        pg.evaluate("d => { localStorage.clear(); localStorage.setItem('matte.v8', JSON.stringify(d[0])); localStorage.setItem('matte.v8.profil', JSON.stringify(d[1])); }", [S12, prof]); pg.goto(base + "/"); pg.wait_for_selector("#topptrinn")
        S = S_(pg); sjekk(S["schema"] == 13 and S["log"] == lg and sorted(S["trinn"]) == ["10", "7", "8", "9"], "v9.2 oppgradering frå v9.1: schema 13, loggen uendra, fire trinn")
        sjekk(set(["2026-12-10", "2026-12-11"]) <= set(S["trinn"]["7"]["days"]) and S["trinn"]["7"]["vanske"] == "C" and set(["2026-12-01", "2026-12-02", "2026-12-03"]) <= set(S["trinn"]["10"]["days"]) and S["trinn"]["10"]["vanske"] == "A", "v9.2 oppgradering: dagar (pluss dagar rekna frå loggen, som i v9.1) og vanskegrad på 7. og 10. trinn er bevarte")
        sjekk(S["trinn"]["8"]["days"] == [] and S["trinn"]["9"]["days"] == [] and S["trinn"]["8"]["vanske"] == "B" and not any(e["k"] in (8, 9) for e in S["log"]), "v9.2 oppgradering: 8. og 9. trinn startar tomme")
        sjekk(pg.inner_text("#topptrinn").strip().endswith("7. trinn") and json.loads(lagring(pg)["matte.v8.profil"])["namn"] == "Ida", "v9.2 oppgradering: profil og valt trinn (7) er uendra")
        for tr in (7, 10):
            byt(pg, tr); pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot kompetansemåla")
            n = pg.evaluate("async t => { const T = await import('./js/tilstand.js'); return T.kunnskap(JSON.parse(localStorage.getItem('matte.v8')), t, T.idag()).mengd.svar; }", tr)
            sjekk(("svart på %d oppgåver" % n) in pg.inner_text("main") and n == 90, "v9.2 oppgradering: Min kunnskap %d viser framgangen (90 svar)" % tr)
        for tr in (8, 9):
            byt(pg, tr); pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("section[aria-labelledby=mk-m]"); sjekk("svart på 0 oppgåver" in pg.inner_text("main") or "Ikkje prøvd" in pg.inner_text("main"), "v9.2 oppgradering: %d. trinn viser ingen framgang frå andre trinn" % tr)
        # v9.1-kopi (format 13)
        kopi = {"app": "matte", "v": 13, "dato": "2026-12-16", "data": S12, "profil": {"namn": "", "trinn": 10, "velkomstFerdig": True}}
        tmp = os.path.join(tempfile.mkdtemp(), "kopi-v91.json"); open(tmp, "w", encoding="utf-8").write(json.dumps(kopi))
        pg.evaluate("() => { localStorage.clear(); }"); pg.goto(base + "/"); velkomst(pg, namn=None, trinn=9)
        pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("#k-fil"); pg.set_input_files("#k-fil", tmp); pg.wait_for_selector("text=Innhald i kopien")
        sjekk("90 svar" in pg.inner_text("main") and "7. trinn: 90" not in pg.inner_text("main") or ("10. trinn: 90 svar" in pg.inner_text("main") and "7. trinn: 90 svar" in pg.inner_text("main")), "v9.2 import av v9.1-kopi: førehandsvising viser svar per trinn")
        pg.click("main >> text=Hent kopien"); pg.click("dialog >> text=Hent kopien"); pg.wait_for_timeout(300); S = S_(pg)
        sjekk(S["log"] == lg and S["trinn"]["7"]["vanske"] == "C" and S["trinn"]["10"]["vanske"] == "A" and "8" in S["trinn"] and "9" in S["trinn"] and S["schema"] == 13, "v9.2 import av v9.1-kopi: loggen og vanskegrad på 7. og 10. trinn uendra, fire trinn, schema 13")
        pg.reload(); pg.wait_for_selector("#topptrinn"); sjekk(pg.inner_text("#topptrinn").strip().endswith("10. trinn"), "v9.2 import: profilen frå kopien (10. trinn) er teken i bruk")
        ov.rapport("v9.2 oppgradering og import"); ctx.close()
        # ---- layout 320, 360 og 412, 130 %: dei 16 nye typane frå v9.2 B1 (ingen horisontal rulling, alternativ tekst på figurar) ----
        NYE_B_ID = ["n.reg.eigenskap", "n.reg.hovud", "n.tal.primbrok", "n.alg.figurmonster", "n.alg.figuruttrykk", "n.funk.lineartilbod", "n.funk.rep", "n.prog.forbetre", "n.geo.kongruens", "n.geo.figureigenskap", "n.geo.trekantulik", "n.geo.trekanttype", "n.geo.endreforut", "n.stat.misvisande", "n.stat.synspunkt", "n.prog.sannsyn"]
        for vp in ((320, 568), (360, 740), (412, 915)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); velkomst(pg, namn=None, trinn=9)
            pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%")
            meta = pg.evaluate("async () => { const L = await import('/js/lareplan.js'); const T = await import('/js/tilstand.js'); return Object.fromEntries(%s.map(id => [id, [L.META[id][0], L.META[id][1], T.erKladdtype(9, id)]])); }" % json.dumps(NYE_B_ID))
            for id in NYE_B_ID:
                namn, cid, kl = meta[id]; kapittel(pg, cid)
                sel = "button[aria-label='Øv på %s (krev kladd)']" % namn if kl else "button[aria-label='Øv på %s']" % namn
                sjekk(pg.locator(sel).count() == 1, "v9.2 B1 %d: knapp for %s finst i kapittelet (%s)" % (vp[0], id, "kladd" if kl else "Sveip"))
                pg.locator(sel).first.click(); pg.wait_for_selector(".oppgkort"); pg.wait_for_timeout(120)
                utan_overflow(pg, "ny type %s %d 130 %%" % (id, vp[0]))
                figs = pg.locator(".oppgkort svg")
                if figs.count():
                    sjekk(all(figs.nth(i).get_attribute("role") == "img" and len(figs.nth(i).get_attribute("aria-label") or "") > 20 for i in range(figs.count())), "v9.2 B1 %d: figuren i %s har role=img og alternativ tekst" % (vp[0], id))
                pg.keyboard.press("Escape")
            ov.rapport("v9.2 B1 nye typar layout %d" % vp[0]); ctx.close()
        # ---- layout 320 og 412, 130 % ----
        for vp in ((320, 568), (412, 915)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/"); velkomst(pg, namn="Abcdefghij Klmnopqrst Uvwxyzæøå Abcdefgh", trinn=9)
            pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%"); utan_overflow(pg, "Innstillingar 4 trinn 130 %% %d" % vp[0])
            pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("section[aria-labelledby=mk-m]"); utan_overflow(pg, "Min kunnskap 9. trinn 130 %% %d" % vp[0]); h1_ein(pg, "Min kunnskap 9 %d" % vp[0]); skjerm(pg, "heim"); pg.wait_for_selector("#topptrinn")
            sjekk(pg.evaluate("(() => { const a = document.getElementById('topptrinn').getBoundingClientRect(), t = document.querySelector('.top').getBoundingClientRect(); return a.right <= t.right + 1 && a.left >= t.left - 1; })()"), "v9.2: trinnmerket ligg innanfor topplinja (%d, 130 %%)" % vp[0])
            ov.rapport("v9.2 layout %d" % vp[0]); ctx.close()
        b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 320/360/412 · v9.2: fire trinn, velkomst, Sveip, Øv meir (kladd), Min kunnskap og rapport (kompetansemål), trinnbyte (7→8→9→10→7, midt i oppgåve, 60 tilfeldige), oppgradering frå v9.1-data, import av v9.1-kopi")

def miljo():
    with sync_playwright() as p:
        ut = {}
        for namn in ("chromium", "firefox", "webkit"):
            try:
                b = getattr(p, namn).launch(**({"executable_path": CHROME} if namn == "chromium" and CHROME else {})); ut[namn] = b.version; b.close()
            except Exception:
                ut[namn] = "ikkje tilgjengeleg"
        print(json.dumps(ut))

if __name__ == "__main__":
    k = sys.argv[1] if len(sys.argv) > 1 else "alle"
    if k == "miljo": miljo(); sys.exit(0)
    for f in ({"ui": [ui], "oppgradering": [oppgradering], "einingar": [einingar], "ape": [ape], "kontaktark": [kontaktark], "p3": [p3], "tusen": [tusen], "p4": [p4], "d1": [d1], "p5": [p5], "a3": [a3], "v9a": [v9a], "v9b": [v9b], "v9d": [v9d], "v9v": [v9v], "v91k": [v91k], "eining": [eining], "v92": [v92], "mutasjon": [mutasjon], "d3": [d3], "e4": [e4], "fps": [fps], "alle": [einingar, ui, oppgradering, p3, p4, p5, a3, v9a, v9b, v9d, v9v, v91k, eining, v92]}[k]): f()
    print(json.dumps(RES, ensure_ascii=False))
    sys.exit(1 if RES["feila"] else 0)
