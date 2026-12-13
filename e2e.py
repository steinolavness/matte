# SPDX-License-Identifier: MIT
# Innhald: tests/e2e/e2e_playwright.py, tests/e2e/upgrade_playwright.py (nye). Underkommandoar: miljo, einingar, ui, oppgradering, alle
# Køyr frå app/-mappa: python tests/e2e.py alle   (testverktøy, ikkje del av appen; Playwright berre i testmiljøet)
import sys, json, threading, http.server, functools, os, re, base64, tempfile
from playwright.sync_api import sync_playwright

CHROME = os.environ.get("CHROME_PATH") or next((x for x in ["/opt/pw-browsers/chromium-1228/chrome-linux64/chrome"] if os.path.exists(x)), None)
ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Testikon (1x1 PNG) blir berre levert av testtenaren når ikona ikkje er lasta opp. Det ligg aldri i appen.
TESTIKON = base64.b64decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==")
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

def velkomst(pg, namn="Ida", trinn=10, eksamen="2027-06-02", tentamen=None):
    pg.click("text=Kom i gang")
    if namn is None: pg.click("text=Hopp over")
    else:
        pg.fill("#v-namn", namn); pg.click("button:has-text('Neste')")
        if pg.locator("#v-namn-e").count(): pg.click("button:has-text('Neste')")
    pg.click("#v-trinn-%d" % trinn); pg.click("button:has-text('Neste')")
    if trinn == 10:
        if eksamen is None and not tentamen: pg.click("text=Eg veit ikkje enno")
        else:
            if eksamen: pg.fill("#v-eks", eksamen)
            for i, d in enumerate(tentamen or []): pg.locator("input[id^=v-td-]").nth(i).fill(d)
            pg.click("button:has-text('Neste')")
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
        sjekk("Steg 2 av 5" in pg.inner_text("main"), "framdriftsindikator")
        pg.click("text=Hopp over"); sjekk(pg.locator("#v-trinn-10").count() == 1 and pg.locator("#v-trinn-7").count() == 0, "7. trinn ikkje tilgjengeleg (hardt minimum)")
        sjekk(pg.locator("button:has-text('Neste')").is_disabled(), "Neste deaktivert til trinn er valt")
        pg.click("#v-trinn-10"); sjekk(pg.locator("button:has-text('Neste')").is_enabled(), "Neste aktivert etter val")
        pg.click("button:has-text('Neste')"); h1_ein(pg, "velkomst datoar"); alle_kontrollar_har_namn(pg, "velkomst datoar")
        pg.locator("input[id^=v-td-]").nth(0).fill("2027-01-10"); pg.fill("#v-eks", "2027-06-02"); pg.click("button:has-text('Neste')")
        sjekk("Klar til å starte" in pg.inner_text("h1"), "oppsummering")
        pg.click("button[aria-label='Endre namn']"); pg.fill("#v-namn", "Ida"); pg.click("button:has-text('Neste')"); pg.click("button:has-text('Neste')"); pg.click("button:has-text('Neste')")
        sjekk("Ida" in pg.inner_text("main") and "10.01.2027" in pg.inner_text("main"), "«Endre»-lenkje bevarer resten")
        pg.locator("#v-start").dblclick(); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
        st = lagring(pg); pr = json.loads(st["matte.v8.profil"])
        sjekk(pr["namn"] == "Ida" and pr["trinn"] == 10 and pr["eksamen"] == "2027-06-02" and len(pr["tentamen"]) == 1 and pr["velkomstFerdig"], "atomisk skriving ved Start")
        sjekk("matte.v8.utkast" not in st, "utkast sletta ved fullføring"); sjekk(pg.locator("dialog").count() == 0, "dobbelttrykk utan feil")
        h1_ein(pg, "Heim"); sjekk(pg.inner_text("h1") == "Matematikk som gir meining", "Heim: <h1>"); sjekk("Hei, Ida!" in pg.inner_text("main"), "Heim: helsing med namn")
        sjekk("0 av 5 i dag" in pg.inner_text("main"), "Heim: kompakt status")
        for ord_ in ["Klar for å byrje", "Kapitla dine", "Dagens fem", "poeng", "nivå"]: sjekk(ord_.lower() not in pg.inner_text("main").lower(), "Heim har ikkje «" + ord_ + "»")
        lnk = pg.locator("text=Om appen, læreplanen og matematikken"); bb = lnk.bounding_box()
        sjekk(bb and bb["y"] + bb["height"] <= 740 - 70 and bb["height"] >= 44, "Om appen-lenkja synleg utan rulling (360 × 740) og ≥ 44 px: " + str(bb))
        sjekk(pg.locator("#nav button").count() == 4 and pg.inner_text("#nav").split() == ["Heim", "Mattesveip", "Øv", "meir", "Min", "kunnskap"], "botnmeny: nøyaktig fire faner")
        alle_kontrollar_har_namn(pg, "Heim"); trykkflater(pg, "Heim"); utan_overflow(pg, "Heim 360")
        sjekk(pg.title() == "Matematikk som gir meining" and "Ida" not in pg.url, "namn ikkje i tittel eller URL")
        for fane in ["Mattesveip", "Øv meir", "Min kunnskap"]:
            pg.click("#nav >> text=" + fane.split()[0]); pg.wait_for_timeout(150)
            sjekk("Kjem" not in pg.inner_text("main"), fane + ": ferdig side (ingen plasshaldar)")
            h1_ein(pg, fane)
            sjekk("Ida" not in json.dumps(pg.evaluate("history.state")) and "Ida" not in pg.url, fane + ": ingen namn i history.state/URL")
        pg.click("#nav >> text=Heim")
        # Om appen og vilkår
        pg.click("text=Om appen, læreplanen og matematikken"); h1_ein(pg, "Om appen"); sjekk("ikkje fullt kontrollerte mot Udir" in pg.inner_text("main"), "Om appen: synleg merknad om læreplankontroll")
        pg.click("main >> button:has-text('Vilkår, ansvar og opphav')"); pg.wait_for_selector("h1:has-text('Vilkår')"); h1_ein(pg, "Vilkår"); txt = pg.inner_text("main")
        sjekk(all(x in txt for x in ["Lisens", "Ansvar", "Appen er eit øvingsverktøy", "Opphav og innhald", "Læreplanen", "Personvern", "Tredjepartsverktøy", "Endringar"]), "vilkårssida: alle faste overskrifter")
        sjekk("Utviklaren av Matematikk som gir meining" in txt and "{" not in txt, "vilkårssida: rettshavar fylt inn, ingen plasshaldarar")
        pg.go_back(); pg.go_back(); sjekk("Hei, Ida!" in pg.inner_text("main"), "tilbake-knapp i nettlesaren")
        # Innstillingar
        pg.click("button[aria-label=Innstillingar]"); h1_ein(pg, "Innstillingar")
        gr = pg.locator("main h2").all_inner_texts(); sjekk(gr == ["Profil", "Utsjånad", "Visning", "Sikkerheitskopi", "Nullstilling", "Om versjonen"], "Innstillingar: grupper i rett rekkjefølgje " + str(gr))
        sw = pg.locator("[role=switch]"); sjekk(sw.count() == 4, "Visning: fire brytarar")
        sjekk(all(sw.nth(i).get_attribute("aria-checked") == "true" for i in range(4)), "brytarar på som standard (namn og datoar finst)")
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
        sjekk("Ida" not in innhald and '"trinn":10' in innhald and "2027-06-02" in innhald, "kopi: trinn og datoar med, namn ikkje med som standard")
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
        sjekk(json.loads(st["matte.v8.milepael"]).get("meldingarVist", 0) == 0, "import utløyser ingen milepælsmeldingar")
        pg.fill("#k-lim", "dette er ikkje ein kopi"); pg.click("text=Les innlimt tekst"); sjekk(pg.locator("[role=alert]").count() >= 1, "import: forståeleg feilmelding ved ugyldig innliming")
        # Fjern namn / datoar / nullstill — les all lagring og cache etterpå
        pg.click("text=Fjern namn"); pg.click("dialog >> text=Fjern namn"); pg.wait_for_timeout(100)
        sjekk(all("Ida" not in v for v in lagring(pg).values()) and "Ida" not in cache_tekst(pg), "«Fjern namn» slettar frå all lagring og cache")
        pg.click("text=Fjern alle datoar"); pg.click("dialog >> text=Fjern datoar"); pg.wait_for_timeout(100)
        sjekk(all("2027-06-02" not in v and "2027-01-10" not in v for v in lagring(pg).values()), "«Fjern alle datoar» slettar frå all lagring")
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
        pg.click("#v-trinn-10"); pg.click("button:has-text('Neste')"); pg.click("text=Eg veit ikkje enno"); pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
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
            pg.click("button:has-text('Neste')"); pg.click("#v-trinn-10"); pg.click("button:has-text('Neste')"); pg.click("text=Eg veit ikkje enno"); pg.click("#v-start"); pg.wait_for_selector("text=Om appen")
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
    """Oppgradert brukar (v6.1-data i localStorage, gamal cache matte-v11, framand cache). Ekte v6.1-SW er ikkje tilgjengeleg."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 800}); ov = Overvak(ctx, base); pg = ctx.new_page()
        pg.goto(base + "/tests.html")  # same opphav, set opp v6.1-tilstand før appen startar
        pg.evaluate("""async (d) => { localStorage.clear(); localStorage.setItem('matte.v8', JSON.stringify(d)); localStorage.setItem('matte.v8.sett', JSON.stringify(['abc12','zz9']));
          await (await caches.open('matte-v11')).put('/gamal', new Response('x')); await (await caches.open('matte-v12')).put('/gamal', new Response('x')); await (await caches.open('matte-v13')).put('/gamal', new Response('x')); await (await caches.open('anna-app')).put('/x', new Response('y')); }""", FIX_S9)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen")
        sjekk(pg.locator("text=Kom i gang").count() == 0, "oppgradert: ingen velkomstflyt"); sjekk(pg.locator("text=Fullfør profilen din").count() == 1, "oppgradert: profilkort på Heim")
        st = lagring(pg); S = json.loads(st["matte.v8"]); pr = json.loads(st["matte.v8.profil"])
        sjekk(len(S["log"]) == 40 and all(e["k"] == "ukjend" for e in S["log"]) and S["days"] == FIX_S9["days"] and len(S["tests"]) == 1 and S["theme"] == "dark" and S["fs"] == 1.15, "oppgradert: alle gamle data bevarte, k = «ukjend»")
        sjekk(pr["trinn"] == 10 and pr["namn"] == "" and pr["oppgradert"], "oppgradert: trinn 10 utan spørsmål, ingen namn")
        sjekk(json.loads(st["matte.v8.milepael"])["meldingarVist"] == 0, "oppgradert: ingen milepælsmeldingar ved første oppstart")
        sjekk(json.loads(st["matte.v8.sett"])["h"]["v61"] == ["abc12", "zz9"], "oppgradert: gamal matte.v8.sett migrert")
        vent(pg, "navigator.serviceWorker.controller !== null"); pg.wait_for_timeout(300)
        keys = pg.evaluate("caches.keys()"); sjekk("matte-v14" in keys and "matte-v13" not in keys and "matte-v12" not in keys and "matte-v11" not in keys and "anna-app" in keys, "ny SW tek over, slettar berre eigne gamle cachar: " + str(keys))
        pg.click("text=Lukk"); sjekk(pg.locator("text=Fullfør profilen din").count() == 0 and json.loads(lagring(pg)["matte.v8.profil"])["kortLukka"] == 1, "kort lukka éin gong")
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("text=Lukk"); pg.reload(); pg.wait_for_selector("text=Om appen")
        sjekk(pg.locator("text=Fullfør profilen din").count() == 0, "profilkortet kjem ikkje att etter to lukkingar")
        ctx.set_offline(True); pg.reload(); pg.wait_for_selector("text=Om appen"); sjekk("Hei, 10.\u2011klassing!" in pg.inner_text("main"), "oppgradert: offline fungerer")
        ctx.set_offline(False); ov.rapport("oppgradering"); ctx.close(); b.close()
    s.shutdown(); RES["matrise"].append("Chromium · 360×800 · oppgradering v6.1-data → v7, SW-cache, offline")
    RES["ikkjeKoyrd"].append("oppgradering med ekte v6.1 service worker (v6.1 ikkje køyrbar her) – Samsung-testplanen")

def ape(sek=None, fro=int(os.environ.get("APE_FRO", "7"))):
    """Apetest (T8): seedbart, tilfeldige trykk, tastetrykk, tekst og sveip. Fangar JS-feil, blanke skjermar og vassrett overflow."""
    import random; rnd = random.Random(fro); sek = sek or int(os.environ.get("APE_SEK", "90"))
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; import time
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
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
                elif v < 0.75: pg.keyboard.press(rnd.choice(["Tab", "Enter", "Space", "Escape", "ArrowDown", "Shift+Tab"]))
                elif v < 0.85: pg.go_back(timeout=1000)
                elif v < 0.93: pg.mouse.move(300, 400); pg.mouse.down(); pg.mouse.move(40, 410, steps=4); pg.mouse.up()
                else: pg.reload(); pg.wait_for_selector("h1", timeout=3000)
            except Exception: pass
            if n % 10 == 0:
                if not pg.evaluate("() => (document.getElementById('root') || {}).innerText ? document.getElementById('root').innerText.trim().length > 0 : false"): blank += 1
                if not pg.evaluate("() => document.documentElement.scrollWidth <= innerWidth + 1"):
                    over += 1
                    if over == 1: print("OVERFLOW:", pg.evaluate("() => [history.state && history.state.s, [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 3).map(e => e.tagName + '.' + e.className + ' ' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.value || e.textContent || '').slice(0, 40))]"))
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
    t = pg.locator(".oppgkort").get_attribute("aria-label") or ""; return int(re.sub(r"\D", "", t) or 0)
def svar_kort(pg):
    """Svarar på aktivt kort (første ledige alternativ eller «0» i fritekst)."""
    if pg.locator(".opts.mc .alt:not([disabled])").count(): pg.locator(".opts.mc .alt:not([disabled])").first.click()
    elif pg.locator(".ftsvar input:not([disabled])").count(): pg.fill(".ftsvar input >> nth=0", "0"); pg.click("text=Sjekk svaret")
    elif pg.locator(".delar input:not([disabled])").count():
        for i in range(pg.locator(".delar input:not([disabled])").count()): pg.fill(".delar input:not([disabled]) >> nth=0", "0"); pg.locator(".delar button").first.click(); pg.wait_for_timeout(30)
def S_(pg): return json.loads(pg.evaluate("localStorage.getItem('matte.v8')") or "{}")
def p3():
    """PROMPT 3: sveipemotor, Mattesveip, Øv meir (alle undersider), prøver, Mine feil, øvingsark, utskrift, offline, skjermbreidder."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ida",)); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Ida", eksamen=None)
        pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); h1_ein(pg, "Mattesveip")
        sjekk(pg.locator(".opts.mc .alt").count() >= 3, "Mattesveip: fleirval med alternativ (" + str(pg.locator(".opts.mc .alt").count()) + ")")
        sjekk(pg.locator(".ftsvar").count() == 0, "Mattesveip: berre fleirval"); sjekk(pg.locator(".oppgkort").count() == 1, "berre aktivt kort er rendra")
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
        # hint, kladd, Escape lukkar underpanel først
        pg.click(".verktoy >> text=Hint"); sjekk(pg.locator("#panel:not([hidden])").count() == 1, "hint opnar underpanel")
        pg.keyboard.press("Escape"); sjekk(pg.locator("#panel[hidden]").count() == 1 and kortnr(pg) == 2, "Escape lukkar underpanelet først")
        pg.click(".verktoy >> text=Kladd"); c = pg.locator(".kladd canvas").bounding_box(); pg.mouse.move(c["x"] + 20, c["y"] + 20); pg.mouse.down(); pg.mouse.move(c["x"] + 120, c["y"] + 80, steps=5); pg.mouse.up()
        sjekk(pg.evaluate("(() => { const c = document.querySelector('.kladd canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return true; return false; })()"), "kladdeark: teikning med mus/penn"); pg.keyboard.press("Escape")
        # eigenvurdering og oppheving
        tid = pg.evaluate("document.querySelector('.oppgkort .small.mut').textContent"); pg.click("text=Dette kan eg ikkje enno"); S = S_(pg); ty = [k for k, v in (S.get("eigen") or {}).items() if v.get("aktiv")]
        sjekk(len(ty) == 1, "«Dette kan eg ikkje enno» registrerer eigenvurdert hol"); sjekk(len(S["log"]) == n1, "eigenvurdering er ikkje eit feil svar (ingen logg)")
        pg.click("text=Oppheve «Dette kan eg ikkje enno»"); sjekk(not (S_(pg)["eigen"][ty[0]]["aktiv"]), "eigenvurderinga kan opphevast")
        # fasit utan svar gir ikkje løyst
        pg.click("text=Vis løysinga"); sjekk("ikkje rekna som løyst" in pg.inner_text(".fasit") and len(S_(pg)["log"]) == n1, "fasit utan svar: ikkje løyst, ingen logg")
        # sveip: mus, touch, diagonalt, kort, fling
        f = pg.locator("#kortflate").bounding_box(); x, ymid = f["x"] + f["width"] / 2, f["y"] + 60
        k = kortnr(pg); pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); sveip_mus(pg, x, ymid + 100, ymid - 20); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k + 1, "mus-sveip opp: neste")
        k = kortnr(pg); pg.wait_for_timeout(150); sveip_mus(pg, x, ymid - 20, ymid + 100); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k - 1, "mus-sveip ned: førre")
        k = kortnr(pg); pg.wait_for_timeout(150); sveip_mus(pg, x - 100, ymid + 60, ymid + 10, x + 100); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k, "diagonalt sveip: ingen navigasjon")
        k = kortnr(pg); sveip_mus(pg, x, ymid + 40, ymid + 20); pg.wait_for_timeout(200); sjekk(kortnr(pg) == k, "kort drag under terskel: ingen navigasjon")
        pg.set_viewport_size({"width": 360, "height": 1600}); pg.wait_for_timeout(100); k = kortnr(pg); f = pg.locator(".oppgkort .tq").bounding_box(); sveip_touch(cdp, x, f["y"] + f["height"] - 4, f["y"] + f["height"] - 124, steg=4, ms=80); pg.wait_for_timeout(250) # høg skjerm: sida kan ikkje rulle; start på kortet (ikkje på ein knapp)
        sjekk(kortnr(pg) == k + 1, "touch-sveip opp: neste")
        k = kortnr(pg); pg.wait_for_timeout(150); f = pg.locator(".oppgkort .tq").bounding_box(); sveip_touch(cdp, x, f["y"] + f["height"] - 4, f["y"] + f["height"] - 60, steg=2, ms=40) # P5: 56 px (under sveipeterskelen 60 px) slik at farten tydeleg er over fling-grensa trass i CDP-forseinking; pg.set_viewport_size({"width": 360, "height": 740}); pg.wait_for_timeout(250)
        sjekk(kortnr(pg) == k + 1, "fling (kort og rask) gir neste")
        k = kortnr(pg); pg.wait_for_timeout(150); f = pg.locator(".oppgkort .tq").bounding_box(); pg.set_viewport_size({"width": 360, "height": 1600}); f = pg.locator(".oppgkort .tq").bounding_box(); sveip_touch(cdp, x, f["y"] + 2, f["y"] + 122, steg=4, ms=80); pg.wait_for_timeout(250); pg.set_viewport_size({"width": 360, "height": 740})
        sjekk(kortnr(pg) == k - 1, "touch-sveip ned: førre")
        # lang oppgåve med intern rulling: sida kan rulle → sveip opp skal ikkje navigere
        pg.set_viewport_size({"width": 360, "height": 420}); pg.evaluate("window.scrollTo(0, 0)"); k = kortnr(pg)
        kan = pg.evaluate("document.documentElement.scrollHeight > innerHeight + 40"); f = pg.locator("#kortflate").bounding_box(); sveip_mus(pg, x, f["y"] + 150, f["y"] + 40); pg.wait_for_timeout(200)
        sjekk(kan and kortnr(pg) == k, "lang side som kan rulle: sveip blir ikkje til navigasjon"); pg.set_viewport_size({"width": 360, "height": 740})
        # rask gjentatt sveiping/navigasjon: ingen hopp, ingen dobbel registrering
        start = kortnr(pg); ant = pg.evaluate("(async () => { let n = 0; for (let i = 0; i < 200; i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true })); await new Promise(r => setTimeout(r, 140)); n++; } return n; })()")
        slutt = kortnr(pg); H = json.loads(pg.evaluate("localStorage.getItem('matte.v8.sett')")); nk = sum(len(v) for v in H["h"].values())
        sjekk(slutt - start == 200, "200 raske navigasjonar på 28 s: nøyaktig 200 kort fram, ingen hopp (%d)" % (slutt - start))
        sjekk(len(S_(pg)["log"]) == n1, "rask navigasjon gir ingen logging"); dup = len(set(sum(H["h"].values(), []))) == nk; sjekk(dup, "historikk utan duplikat etter rask navigasjon")
        # avbroten økt og ny oppstart
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); sjekk(kortnr(pg) == 1 and len(S_(pg)["log"]) == n1, "avbroten økt: ny oppstart utan tap av logg")
        # dagsmål: 5 svar
        for i in range(5): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk("Dagsmålet er nådd" in pg.inner_text("#dagsmaal") and len(S_(pg)["days"]) == 1, "dagsmål 5: aktiv dag registrert, ingen feiringsskjerm"); sjekk(pg.locator(".oppgkort").count() == 1, "ingen kunstig slutt etter dagsmålet")
        # tips: aldri oftare enn kvart femte nye kort (tel tips i ei ny økt)
        pg.reload(); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); vist = []
        for i in range(16): vist.append(pg.locator("#tipsboks:not([hidden])").count()); pg.click("#s-neste"); pg.wait_for_timeout(140)
        idx = [i for i, v in enumerate(vist) if v]; sjekk(all(b2 - a2 >= 5 for a2, b2 in zip(idx, idx[1:])) and (not idx or idx[0] >= 4), "tips: aldri oftare enn etter fem nye kort " + str(idx))
        pg.keyboard.press("ArrowUp"); pg.wait_for_timeout(150); pg.keyboard.press("ArrowDown"); pg.wait_for_timeout(150); sjekk(pg.locator("#tipsboks:not([hidden])").count() == 0, "sveip fram og tilbake utløyser ikkje nye tips (revisjon P4: tidlegare tom test)")
        ov.rapport("Mattesveip"); RES["matrise"].append("Chromium · 360×740 touch · Mattesveip: mus/touch/diagonal/fling/tastatur, lang side, 200 raske navigasjonar, dagsmål, tips, eigenvurdering, kladd, hint")
        # Øv meir
        pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); h1_ein(pg, "Øv meir")
        sjekk("Ida" in pg.inner_text("main") and "10. trinn" in pg.inner_text("main"), "Øv meir: trinnmerke og namn i nøytral innleiing")
        sjekk(pg.locator(".crow .merke").count() == 16, "kapittelkort med statusmerke (16)"); alle_kontrollar_har_namn(pg, "Øv meir"); trykkflater(pg, "Øv meir"); utan_overflow(pg, "Øv meir 360")
        btn = pg.locator(".anb button").first; ty = btn.get_attribute("data-type"); btn.click(); pg.wait_for_selector(".oppgkort"); sjekk(ty in pg.evaluate("JSON.stringify(history.state)") or pg.locator(".oppgkort").count() == 1, "anbefaling startar målretta øving")
        sjekk(pg.inner_text("h1") != "Øv meir", "anbefaling opnar øving med tittel " + pg.inner_text("h1"))
        pg.go_back(); pg.wait_for_selector("text=Dette bør du øve på no"); pg.click("text=Brøk"); pg.wait_for_selector("text=Øv heile kapittelet"); h1_ein(pg, "Kapittel")
        sjekk("MAT01-06" in pg.inner_text("main") and "appens eigen tolking" in pg.inner_text("main"), "kapittelkort: kopling til MAT01-06 med merknad"); utan_overflow(pg, "Kapittel 360")
        n_alle = pg.locator(".srow").count(); pg.click("text=Utan kladd"); n_utan = pg.locator(".srow").count(); pg.click("text=Berre med kladd"); n_med = pg.locator(".srow").count()
        sjekk(n_utan + n_med == n_alle and n_utan > 0 and n_med > 0, "kladdfilter: Alle = Utan kladd + Berre med kladd (%d = %d + %d)" % (n_alle, n_utan, n_med)); pg.click("text=Alle")
        pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); fmt = []
        for i in range(10): fmt.append("mc" if pg.locator(".opts.mc").count() else "ft"); svar_kort(pg); pg.wait_for_timeout(30); pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk(3 <= fmt.count("mc") <= 7, "kapitteløving: fleirval og fritekst blanda (%d fleirval av 10)" % fmt.count("mc"))
        pg.click(".verktoy >> text=Eg treng kladd til denne"); sjekk(len(S_(pg).get("kladd", {})) == 1, "markering «treng kladd» (eiga eigenvurdering)")
        ov.rapport("Øv meir"); RES["matrise"].append("Chromium · 360 · Øv meir: anbefaling → øving, kapittel, kladdfilter, formatblanding, kladdmarkering")
        # Tentamen og eksamen (heile flyten)
        for art, namn in (("haust", "Hausttentamen"), ("var", "Vårtentamen"), ("eksamen", "Eksamen")):
            pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.click("button:has-text('" + namn + "')"); pg.wait_for_selector(".tdots")
            sjekk(pg.locator(".tdots button").count() == 16, namn + ": 16 oppgåver"); h1_ein(pg, namn); utan_overflow(pg, namn + " 360")
            if art == "eksamen": sjekk("Del 1" in pg.inner_text("main"), "eksamen: Del 1 utan hjelpemiddel vist")
            L0, T0 = len(S_(pg)["log"]), len(S_(pg)["tests"])
            for i in range(16):
                if pg.locator(".opts.mc .alt").count(): pg.locator(".opts.mc .alt").first.click()
                elif pg.locator("article input").count() and i % 3: pg.fill("article input >> nth=0", "1")
                if i < 15: pg.click("button:has-text('Neste')"); pg.wait_for_timeout(30)
            pg.click("#lever"); pg.click("dialog >> button:has-text('Lever')"); pg.wait_for_selector("text=Resultat")
            S = S_(pg); sjekk(len(S["log"]) == L0 + 16 and len(S["tests"]) == T0 + 1, namn + ": 16 loggpostar og eitt prøveresultat")
            txt = pg.inner_text("main"); sjekk("Anslag" in txt and "ikkje frå Utdanningsdirektoratet" in txt and "Ida" not in txt, namn + ": karakterestimat merkt som anslag, ingen namn i resultat")
            sjekk("Ikkje svart" in txt, namn + ": manglande svar er skilde ut")
            pg.go_back(); pg.go_forward(); pg.wait_for_timeout(200); S = S_(pg); sjekk(len(S["log"]) == L0 + 16 and len(S["tests"]) == T0 + 1, namn + ": ny vising/navigasjon registrerer ikkje svara på nytt")
            reg = json.loads(pg.evaluate("localStorage.getItem('matte.v8.milepael')") or "{}"); sjekk(pg.locator("#melding:not([hidden])").count() == 0, namn + ": ingen milepælsmeldingar under gjennomføring")
        ov.rapport("prøver"); RES["matrise"].append("Chromium · 360 · Hausttentamen, Vårtentamen, Eksamen: heile flyten, innlevering, rapport, ingen dobbel registrering")
        # Mine feil
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.click("text=Mine feil"); pg.wait_for_selector("h1"); h1_ein(pg, "Mine feil")
        txt = pg.inner_text("main"); sjekk("Ida" not in txt and not re.search(r"(?<![a-zæøå])poeng(?![a-zæøå])", txt.lower()), "Mine feil: ingen namn, ingen poeng (oppgåvetypen «Prosentpoeng» er eit fagomgrep)"); utan_overflow(pg, "Mine feil 360")
        if pg.locator("text=Prøv same oppgåve att").count():
            pg.locator("text=Prøv same oppgåve att").first.click(); pg.wait_for_selector(".oppgkort"); sjekk(pg.locator(".oppgkort").count() == 1, "«Prøv same oppgåve att» viser oppgåva frå lagra frø"); pg.go_back(); pg.wait_for_selector("h1")
        n = pg.locator(".mfrad").count()
        if n: pg.locator("text=Fjern frå lista").first.click(); pg.wait_for_timeout(100); sjekk(pg.locator(".mfrad").count() == n - 1, "fjern ein post frå Mine feil (loggen blir ikkje sletta)")
        # Øvingsark + utskrift
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.click("text=Øvingsark"); pg.click("#lag-ark"); pg.wait_for_selector(".ark")
        sjekk(pg.locator(".arkliste > li").count() == 20 and pg.locator(".arkfasit li").count() == 20, "øvingsark: 20 oppgåver og fasit"); sjekk("Ida" not in pg.inner_text(".ark"), "øvingsark: ingen namn utan val")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); sjekk(pg.title() == "Øvingsark – Matematikk som gir meining" and pg.evaluate("document.documentElement.dataset.theme") == "light", "utskrift: nøytral tittel og lys stil")
        pg.emulate_media(media="print"); sjekk(pg.evaluate("getComputedStyle(document.querySelector('.noprint')).display") == "none" and pg.evaluate("getComputedStyle(document.querySelector('.nav')).display") == "none", "utskriftsstil skjuler knappar og meny")
        sjekk(pg.evaluate("['page','always'].includes(getComputedStyle(document.querySelector('.arkfasit')).breakBefore)"), "fasiten startar på ny side")
        pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))"); sjekk(pg.title() == "Matematikk som gir meining", "tittel gjenoppretta etter utskrift")
        sjekk(json.loads(pg.evaluate("localStorage.getItem('matte.v8')"))["ark"]["frø"][0]["fro"] is not None, "øvingsark: frø lagra")
        ov.rapport("Mine feil og øvingsark"); RES["matrise"].append("Chromium · 360 · Mine feil (prøv att, fjern), Øvingsark med emulateMedia print")
        # namnebrytar av → ingen namn i Øv meir
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn"); pg.click("#nav >> text=Øv meir"); sjekk("Ida" not in pg.inner_text("main"), "«Bruk namnet mitt» av: ingen namn i Øv meir")
        # offline
        ctx.set_offline(True); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); svar_kort(pg); pg.click("#s-neste"); pg.wait_for_timeout(150); sjekk(pg.locator(".oppgkort").count() == 1, "offline: Mattesveip fungerer"); ctx.set_offline(False)
        ov.rapport("namn og offline"); ctx.close()
        # skjermbreidder, mørk modus, 130 % tekst
        for vp, mork in (((320, 568), True), ((390, 844), False), ((412, 915), True)):
            ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if mork else "light", has_touch=True); ov = Overvak(ctx, base); pg = ctx.new_page()
            pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None)
            pg.click("button[aria-label=Innstillingar]"); pg.click("text=130\u00a0%"); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort")
            for i in range(4): utan_overflow(pg, "Mattesveip %d %s 130 %%" % (vp[0], "mørk" if mork else "lys")); svar_kort(pg); pg.click("#s-neste"); pg.wait_for_timeout(140)
            pg.click("#nav >> text=Øv meir"); utan_overflow(pg, "Øv meir %d" % vp[0]); pg.click("text=Sannsyn og kombinatorikk"); utan_overflow(pg, "Kapittel %d" % vp[0])
            pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); utan_overflow(pg, "Kapitteløving %d" % vp[0])
            if vp[0] == 320: pg.screenshot(path=os.path.join(os.environ.get("SKJERMBILETE", tempfile.gettempdir()), "p3-320-mork.png"), full_page=True)
            ov.rapport("skjerm %d" % vp[0]); ctx.close(); RES["matrise"].append("Chromium · %d · %s · 130 %% tekst · Mattesveip, Øv meir, kapittel" % (vp[0], "mørk" if mork else "lys"))
        # 7. trinn (profil sett direkte, trinnet er ikkje opna i appen)
        ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); pg.goto(base + "/tests.html")
        pg.evaluate("localStorage.setItem('matte.v8.profil', JSON.stringify({ namn: '', trinn: 7, tentamen: [], eksamen: null, velkomstFerdig: true }))")
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("h1"); txt = pg.inner_text("main")
        sjekk("Tentamen og eksamen er ikkje aktuelt på 7. trinn." in txt and "Hausttentamen" not in txt, "7. trinn: ingen tentamen/eksamen i Øv meir")
        ov.rapport("7. trinn"); ctx.close(); RES["matrise"].append("trinnbyte 7 ↔ 10 i Profil: testa i p5 (7. trinn opna i minnet)")
        b.close()
    s.shutdown()

def tusen(kort=1000):
    """1000 kort på rad: DOM-nodar, eventlyttarar og heap (CDP), ms per kort."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port
    with sync_playwright() as p:
        b = start_ch(p); ctx = b.new_context(viewport={"width": 360, "height": 740}); ov = Overvak(ctx, base); pg = ctx.new_page(); cdp = ctx.new_cdp_session(pg)
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort")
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
        RES["matrise"].append("Chromium · 360 · %d kort på rad" % kort); print("TUSEN", json.dumps({"malingar": malingar, "p95ms": round(p95, 2), "snittms": round(snitt, 2)}))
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
    """PROMPT 4: nedteljing, plan, Min kunnskap, måloppnåing, rapport (skjerm, utskrift, PDF), Om appen, regelbok, 7. trinn, offline, namn."""
    s = server(); base = "http://127.0.0.1:%d" % s.server_port; ut = os.environ.get("SKJERMBILETE", tempfile.gettempdir())
    with sync_playwright() as p:
        b = start_ch(p)
        ctx = b.new_context(viewport={"width": 360, "height": 740}, has_touch=True); ov = Overvak(ctx, base, ("Ida", "2027-06-02", "2027-01-05")); pg = ctx.new_page()
        pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn="Ida", eksamen="2027-06-02", tentamen=["2027-01-05"])
        dagar = pg.evaluate("(async () => { const T = await import('./js/tilstand.js'); return T.dagDiff(T.idag(), '2027-01-05'); })()")
        sjekk(("Hausttentamen om %d dagar" % dagar) in pg.inner_text("main") or dagar < 0, "Heim: nedteljing til næraste dato")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-nedteljing"); pg.click("#nav >> text=Heim"); sjekk("Hausttentamen om" not in pg.inner_text("main"), "brytaren av: inga nedteljing på Heim")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-nedteljing"); pg.click("#nav >> text=Heim")
        # litt øving
        pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort")
        for i in range(12): svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        pg.click("#nav >> text=Heim"); pg.click("text=Sjå planen"); pg.wait_for_selector("text=Førebuing"); h1_ein(pg, "Plan"); txt = pg.inner_text("main")
        sjekk("kort per dag" in txt and "intern indikator" in txt and "Ida" in txt, "plan: kort per dag, førebuing med merknad, namn i nøytral planmelding")
        sjekk(not re.search(r"ligg etter|for seint|skynd|berre \d+ dagar att", txt, re.I), "plan utan frykt- og skuldspråk"); alle_kontrollar_har_namn(pg, "Plan"); trykkflater(pg, "Plan"); utan_overflow(pg, "Plan 360")
        pg.locator("main button:has-text('Øv')").first.click(); pg.wait_for_selector(".oppgkort"); sjekk(pg.locator(".oppgkort").count() == 1, "plan: knapp startar målretta øving"); pg.go_back(); pg.wait_for_selector("text=Lukk planen")
        pg.click("text=Lukk planen"); sjekk("Planen er lukka" in pg.inner_text("main"), "planen kan lukkast")
        # Min kunnskap
        pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot læreplanen"); h1_ein(pg, "Min kunnskap"); txt = pg.inner_text("main")
        sjekk(all(x in txt for x in ["Måloppnåing mot læreplanen", "Dette viser kva du har dokumentert i denne appen", "MAT01-06", "Tal", "Oppgåvetypar", "Hausttentamen om"]), "Min kunnskap: samandrag, datoar, måloppnåing, tal, kvalitativ del")
        for w in ["XP", "poengsum", "nivå 1", "level", "trofé"]: sjekk(w.lower() not in txt.lower(), "Min kunnskap utan «%s»" % w)
        alle_kontrollar_har_namn(pg, "Min kunnskap"); trykkflater(pg, "Min kunnskap"); utan_overflow(pg, "Min kunnskap 360")
        pg.locator("details.maal summary").first.click(); sjekk("etter 10. trinn" in pg.inner_text("details.maal[open]"), "mål: ordrett tekst og etterTrinn i utvidbar seksjon")
        sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == 10, "10 mål etter 10. trinn (repetisjon frå 7. trinn kjem i eigen samanleggbar del)")
        # rapport: dialog, namn val, skjerm = PDF
        pg.click("#lag-rapport"); sjekk(pg.input_value("#r-namn") == "Ida" and pg.is_checked("#r-med"), "eksportdialog: namn førehandsutfylt og avkryssa")
        sjekk("Endringar her gjeld berre denne rapporten og blir ikkje lagra." in pg.inner_text("dialog"), "eksportdialog: merknad om at endringar ikkje blir lagra")
        pg.fill("#r-namn", "Ida Testsen"); pg.uncheck("#r-med"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        sjekk("Ida" not in pg.inner_text(".rapport") and json.loads(lagring(pg)["matte.v8.profil"])["namn"] == "Ida", "utan namn: nøytral forside; dialogendringar blir ikkje lagra")
        skjerm = pg.inner_text(".rapport"); mk = pg.evaluate("(async () => { const T = await import('./js/tilstand.js'); const S = JSON.parse(localStorage.getItem('matte.v8')); return T.kunnskap(S, 10, T.idag(), S.eigen, S.kladd).mengd.svar; })()")
        sjekk(("Oppgåver\t%d" % mk) in skjerm or ("Oppgåver %d" % mk) in skjerm or ("%d svar" % mk) in skjerm, "rapport: same tal som Min kunnskap (%d svar)" % mk)
        for sek in ["Samandrag og nøkkeltal", "Datoar, førebuing og plan", "Innsikt", "Måloppnåing mot læreplanen", "Kompetanse per tema og kapittel", "Oppgåvetypar", "Fleirval og fritekst", "Typiske feil med tips", "Utvikling", "Tentamen og eksamen", "Eigenvurderingar og kladd-markeringar", "Neste steg", "Slik er tala rekna ut", "Metode, avgrensingar og personvern", "Vilkår, ansvar og opphav", "Vedlegg A: Om appen", "Regelboka: slik er tala rekna ut"]:
            sjekk(sek in skjerm, "rapport: seksjon «%s»" % sek)
        omtekst = pg.evaluate("(async () => (await import('./js/tekst.js')).omAppenTekst(10))()")
        manglar = [l for l in omtekst.split("\n") if l.strip() and l.replace("• ", "").split(" | ")[0].strip()[:60] not in skjerm.replace("\t", " | ")]
        sjekk(len(manglar) <= 2, "rapportvedlegget har same innhald som «Om appen» (%d avvik: %s)" % (len(manglar), manglar[:2]))
        pg.go_back(); pg.wait_for_selector("#lag-rapport"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        sjekk("Namn: Ida" in pg.inner_text(".rapport"), "med namn: namnet på forsida")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); sjekk(pg.title() == "Matematikk som gir meining – status", "utskrift: nøytral tittel utan namn")
        pg.emulate_media(media="print"); sjekk(pg.evaluate("getComputedStyle(document.querySelector('.noprint')).display") == "none" and pg.evaluate("getComputedStyle(document.querySelector('.top')).display") == "none", "utskriftsstil: knappar og topp skjulte")
        sjekk(pg.evaluate("getComputedStyle(document.querySelector('.rapp-forside')).breakAfter") == "page" and pg.evaluate("getComputedStyle(document.querySelector('.vedlegg')).breakBefore") == "page", "sideskift etter forsida og før vedlegget")
        sti = os.path.join(ut, "rapport-p4.pdf"); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        sjekk(pg.title() == "Matematikk som gir meining", "tittel gjenoppretta i afterprint")
        tekst, sider = pdfsjekk(sti, ["Matematikk som gir meining – Status i matematikk", "Namn: Ida", "Vedlegg A: Om appen", "Regelboka", "Vilkår, ansvar og opphav", "MAT01-06", "side 2"])
        RES["matrise"].append("Chromium · A4 · rapport-PDF (%d sider): qpdf, pdfinfo, pdftotext, pdftoppm" % sider)
        # offline-rapport
        ctx.set_offline(True); pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("#nav >> text=Min kunnskap"); pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport")
        pg.emulate_media(media="print"); pg.pdf(path=os.path.join(ut, "rapport-offline.pdf"), format="A4"); pg.emulate_media(media="screen"); sjekk(os.path.getsize(os.path.join(ut, "rapport-offline.pdf")) > 10000, "rapport og PDF fungerer utan nett"); ctx.set_offline(False)
        # Om appen og regelbok
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("text=Om appen, læreplanen og matematikken"); pg.wait_for_selector(".toc"); h1_ein(pg, "Om appen")
        sjekk(pg.locator("main section").count() >= 12 and pg.locator("main details").count() >= 10, "Om appen: seksjonar og utvidbare delar"); utan_overflow(pg, "Om appen 360"); alle_kontrollar_har_namn(pg, "Om appen")
        pg.locator(".toc a").nth(5).click(); pg.wait_for_timeout(100); sjekk(pg.evaluate("document.activeElement.id") == "om-laereplan", "ankerlenkje flyttar fokus til seksjonen")
        pg.click("main >> button:has-text('Regelboka')"); pg.wait_for_selector("text=Vekt per svar"); h1_ein(pg, "Regelboka"); sjekk(pg.locator("main section").count() >= 16, "regelboka: minst 16 oppføringar"); utan_overflow(pg, "Regelboka 360")
        ov.rapport("P4 10. trinn"); ctx.close(); RES["matrise"].append("Chromium · 360 touch · nedteljing, plan, Min kunnskap, rapport (dialog, skjerm, utskrift, offline), Om appen, regelbok")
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
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); sjekk("om " not in pg.inner_text("main").lower().split("i dag")[-1] or "tentamen" not in pg.inner_text("main").lower(), "7. trinn: inga nedteljing på Heim")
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
            for side in ("kunnskap", "motprove", "omappen", "regelbok"):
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
            pg.goto(base + "/"); pg.wait_for_selector("h1"); velkomst(pg, namn=None, eksamen=None); pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort")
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
        sjekk(tab_til("Eg veit ikkje enno"), "tastatur: datosteget"); pg.keyboard.press("Enter"); pg.wait_for_timeout(150); sjekk(tab_til("Start"), "tastatur: Start"); pg.keyboard.press("Enter"); pg.wait_for_selector("text=Om appen")
        sjekk(tab_til("Mattesveip"), "tastatur: botnmeny"); pg.keyboard.press("Enter"); pg.wait_for_selector(".oppgkort")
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
        pg.click("button[aria-label=Innstillingar]"); sjekk(pg.locator("[role=switch]").count() == 4, "forced-colors: brytarar viste"); utan_overflow(pg, "forced-colors")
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
        pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort")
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
    """7. trinn er stengt til målista er stadfesta (LAEREPLAN_META.verifisert7). Testen opnar det i minnet for denne sida."""
    pg.evaluate("(async () => { (await import('./js/lareplan.js')).LAEREPLAN_META.verifisert7 = true; })()")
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
        pg.click("text=Kom i gang"); pg.click("text=Hopp over"); sjekk(pg.locator("#v-trinn-7").count() == 0, "7. trinn er stengt når målista ikkje er stadfesta")
        pg.click("button:has-text('Tilbake')"); opne7(pg); pg.click("text=Hopp over")
        sjekk(pg.locator("#v-trinn-7").count() == 1 and pg.locator("#v-trinn-10").count() == 1, "velkomst: to store val (7. og 10. trinn) når trinnet er opna")
        pg.click("button:has-text('Tilbake')"); pg.fill("#v-namn", "Ola"); pg.click("button:has-text('Neste')"); pg.click("#v-trinn-7"); pg.click("button:has-text('Neste')")
        sjekk("Klar til å starte" in pg.inner_text("h1") and "Datoar" not in pg.inner_text("main"), "7. trinn hoppar over datosteget"); sjekk("Steg" in pg.inner_text("main"), "framdrift vist")
        pg.click("#v-start"); pg.wait_for_selector("text=Om appen, læreplanen og matematikken")
        pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 7 and pr["tentamen"] == [] and pr["eksamen"] is None, "profil: trinn 7 utan datoar")
        h1_ein(pg, "Heim 7"); sjekk("Hei, Ola!" in pg.inner_text("main"), "Heim: helsing med namn"); sjekk7(pg, "Heim 7"); alle_kontrollar_har_namn(pg, "Heim 7"); trykkflater(pg, "Heim 7"); utan_overflow(pg, "Heim 7 360")
        pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn"); pg.click("#nav >> text=Heim"); sjekk("Hei, 7.\u2011klassing!" in pg.inner_text("main"), "Heim: «Hei, 7.‑klassing!» med hard bindestrek"); pg.click("button[aria-label=Innstillingar]"); pg.click("#vis-namn")
        ids7 = pg.evaluate("(async () => (await import('./js/lareplan.js')).oppgavetyparFor(7))()")
        pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); h1_ein(pg, "Mattesveip 7"); sjekk(pg.locator(".opts.mc .alt").count() >= 3, "Mattesveip 7: fleirval")
        for i in range(15):
            sjekk7(pg, "Mattesveip kort %d" % (i + 1)) if i < 3 else None
            svar_kort(pg); pg.wait_for_timeout(30); svar_kort(pg) if pg.locator(".opts.mc .alt:not([disabled])").count() else None; pg.click("#s-neste"); pg.wait_for_timeout(140)
        L = S_(pg)["log"]; sjekk(len(L) >= 15 and all(e["g"] in ids7 and e["k"] == 7 and e["fmt"] == "mc" for e in L), "Mattesveip 7: berre 7.-trinnstypar, fleirval, trinn 7 i loggen (%d)" % len(L))
        utan_overflow(pg, "Mattesveip 7 360"); alle_kontrollar_har_namn(pg, "Mattesveip 7")
        pg.click("#nav >> text=Øv meir"); pg.wait_for_selector("text=Dette bør du øve på no"); h1_ein(pg, "Øv meir 7"); txt = pg.inner_text("main")
        sjekk("Tentamen og eksamen er ikkje aktuelt på 7. trinn." in txt and "7. trinn" in txt, "Øv meir 7: trinnmerke og merknad om tentamen/eksamen"); sjekk(pg.locator(".crow .merke").count() == 4, "Øv meir 7: fire kapittel")
        sjekk7(pg, "Øv meir 7"); sjekk("M07-0" in txt or "Øv litt først" in txt, "anbefalingar viser mål etter 7. trinn")
        pg.click("button.crow:has-text('Brøk')"); pg.wait_for_selector("text=Øv heile kapittelet"); sjekk("M07" in pg.inner_text("main") or "Rekning med brøk" in pg.inner_text("main"), "kapittelkort 7: kopla til mål etter 7. trinn"); sjekk7(pg, "Kapittel 7")
        pg.click("text=Øv heile kapittelet"); pg.wait_for_selector(".oppgkort"); fmt = []
        for i in range(10): fmt.append("mc" if pg.locator(".opts.mc").count() else "ft"); sjekk7(pg, "kapitteløving 7") if i == 0 else None; svar_kort(pg); pg.wait_for_timeout(30); pg.click("#s-neste"); pg.wait_for_timeout(140)
        sjekk(3 <= fmt.count("mc") <= 7, "kapitteløving 7: fleirval og fritekst blanda (%d av 10)" % fmt.count("mc"))
        pg.click("#nav >> text=Min kunnskap"); pg.wait_for_selector("text=Måloppnåing mot læreplanen"); h1_ein(pg, "Min kunnskap 7")
        sjekk(pg.locator("section[aria-labelledby=mk-m] > details.maal").count() == 7, "Min kunnskap 7: sju mål etter 7. trinn"); sjekk("Repetisjon frå 7. trinn" not in pg.inner_text("main"), "ingen repetisjonsdel på 7. trinn"); sjekk7(pg, "Min kunnskap 7")
        alle_kontrollar_har_namn(pg, "Min kunnskap 7"); trykkflater(pg, "Min kunnskap 7"); utan_overflow(pg, "Min kunnskap 7 360")
        pg.click("#lag-rapport"); pg.click("#r-lag"); pg.wait_for_selector(".rapport"); sjekk7(pg, "Rapport 7 (utan vilkårsteksten)", ".rapport", ["#rv-vilkaar"])
        sjekk("Datoar, førebuing og plan" not in pg.inner_text(".rapport") and "Trinn: 7. trinn" in pg.inner_text(".rapport"), "rapport 7: utan datoar og prøver, trinn 7 på forsida")
        pg.evaluate("window.dispatchEvent(new Event('beforeprint'))"); sjekk(pg.title() == "Matematikk som gir meining – status", "utskrift: nøytral tittel"); pg.emulate_media(media="print")
        sti = os.path.join(ut, "rapport-7.pdf"); pg.pdf(path=sti, format="A4"); pg.emulate_media(media="screen"); pg.evaluate("window.dispatchEvent(new Event('afterprint'))")
        tekst, sider = pdfsjekk(sti, ["Matematikk som gir meining – Status i matematikk", "Trinn: 7. trinn", "Vedlegg A: Om appen", "M07-01"])
        RES["matrise"].append("Chromium · A4 · rapport-PDF 7. trinn (%d sider)" % sider)
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); pg.click("text=Om appen, læreplanen og matematikken"); pg.wait_for_selector(".toc"); h1_ein(pg, "Om appen 7"); sjekk7(pg, "Om appen 7 (utan vilkårsteksten)", "main", ["#om-vilkaar"])
        sjekk("bruke tal, tekst, teikning og konkret til å løyse ulikskapar" in pg.inner_text("main"), "Om appen 7: måla etter 7. trinn ordrett"); utan_overflow(pg, "Om appen 7 360")
        pg.click("main >> button:has-text('Regelboka')"); pg.wait_for_selector("text=Vekt per svar"); sjekk7(pg, "Regelboka 7"); sjekk(pg.locator("main section").count() >= 16, "regelboka 7: minst 16 oppføringar")
        # trinnbyte 7 → 10 → 7
        pg.goto(base + "/"); pg.wait_for_selector("text=Om appen"); opne7(pg); pg.click("button[aria-label=Innstillingar]"); pg.wait_for_selector("text=Klassetrinn")
        pg.click("button.valg:has-text('10. trinn')"); pg.wait_for_timeout(200); pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 10, "trinnbyte 7 → 10 lagra")
        sjekk(json.loads(lagring(pg)["matte.v8.milepael"]).get("stille") is True, "trinnbyte gjer milepælsregisteret stille"); sjekk("Datoar" in pg.inner_text("main"), "etter byte til 10: datoar kan leggjast inn")
        pg.fill("#p-eks", "2027-06-02"); pg.click("text=Lagre eksamensdato"); pg.wait_for_timeout(150)
        pg.click("#nav >> text=Heim"); sjekk("Hei, Ola!" in pg.inner_text("main") and "Eksamen om" in pg.inner_text("main"), "10. trinn: nedteljing etter byte")
        pg.click("button[aria-label=Innstillingar]"); pg.click("button.valg:has-text('7. trinn')"); sjekk(pg.locator("dialog").count() == 1, "byte 10 → 7 krev stadfesting"); pg.click("dialog >> text=Byt trinn"); pg.wait_for_timeout(200)
        pr = json.loads(lagring(pg)["matte.v8.profil"]); sjekk(pr["trinn"] == 7 and pr["eksamen"] == "2027-06-02", "byte 10 → 7: datoane blir ståande lagra")
        pg.click("#nav >> text=Heim"); sjekk("Eksamen om" not in pg.inner_text("main"), "7. trinn: lagra datoar blir ikkje viste"); sjekk7(pg, "Heim 7 etter byte")
        pg.click("#nav >> text=Mattesveip"); pg.wait_for_selector(".oppgkort"); sjekk(kortnr(pg) == 1, "trinnbyte nullstiller økta")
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
    for f in ({"ui": [ui], "oppgradering": [oppgradering], "einingar": [einingar], "ape": [ape], "kontaktark": [kontaktark], "p3": [p3], "tusen": [tusen], "p4": [p4], "d1": [d1], "p5": [p5], "alle": [einingar, ui, oppgradering, p3, p4, p5]}[k]): f()
    print(json.dumps(RES, ensure_ascii=False))
    sys.exit(1 if RES["feila"] else 0)
