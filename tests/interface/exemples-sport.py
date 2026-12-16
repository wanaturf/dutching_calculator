# Exemple grisé du nom de l'issue (Paris sportifs) différent sur chaque ligne, selon la langue et la Région : 1.75.
# Usage : python tests/interface/exemples-sport.py site [dossier-captures]
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'
out = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, info=''):
    print(('OK  ' if ok else 'ÉCHEC ') + name, '' if ok else info)
    if not ok: fails.append(name)
EXP = {  # locale -> 4 premiers exemples attendus
    'fr-FR': ['Nom (ex. PSG)', 'Nom (ex. Nul)', 'Nom (ex. Lyon)', 'Nom (ex. 0-0)'],
    'fr-BE': ['Nom (ex. Anderlecht)', 'Nom (ex. Nul)', 'Nom (ex. Bruges)', 'Nom (ex. 0-0)'],
    'fr-CH': ['Nom (ex. Servette)', 'Nom (ex. Nul)', 'Nom (ex. Bâle)', 'Nom (ex. 0-0)'],
    'en-GB': ['Name (e.g. Arsenal)', 'Name (e.g. Draw)', 'Name (e.g. Chelsea)', 'Name (e.g. 0-0)'],
    'en-US': ['Name (e.g. Lakers)', 'Name (e.g. Celtics)', 'Name (e.g. Chiefs)', 'Name (e.g. Eagles)'],
    'de-DE': ['Name (z. B. Bayern)', 'Name (z. B. Remis)', 'Name (z. B. Dortmund)', 'Name (z. B. 0:0)'],
    'it-IT': ['Nome (es. Inter)', 'Nome (es. Pareggio)', 'Nome (es. Milan)', 'Nome (es. 0-0)'],
    'es-ES': ['Nombre (p. ej. Madrid)', 'Nombre (p. ej. Empate)', 'Nombre (p. ej. Barça)', 'Nombre (p. ej. 0-0)'],
    'sv-SE': ['Namn (t.ex. AIK)', 'Namn (t.ex. Oavgjort)', 'Namn (t.ex. Djurgården)', 'Namn (t.ex. 0-0)'],
    'nb': ['Navn (f.eks. RBK)', 'Navn (f.eks. Uavgjort)', 'Navn (f.eks. Bodø/Glimt)', 'Navn (f.eks. 0-0)'],
    'en-CA': ['Name (e.g. Maple Leafs)', 'Name (e.g. Canadiens)', 'Name (e.g. Oilers)', 'Name (e.g. Canucks)'],
    'fr-CA': ['Nom (ex. Canadiens)', 'Nom (ex. Maple Leafs)', 'Nom (ex. Oilers)', 'Nom (ex. Canucks)'],
    'en-AU': ['Name (e.g. Collingwood)', 'Name (e.g. Carlton)', 'Name (e.g. Storm)', 'Name (e.g. Broncos)'],
    'da-DK': ['Name (e.g. FCK)', 'Name (e.g. Draw)', 'Name (e.g. Brøndby)', 'Name (e.g. 0-0)'],
    'ja-JP': ['Name (e.g. Real Madrid)', 'Name (e.g. Draw)', 'Name (e.g. Barcelona)', 'Name (e.g. 0-0)'],
    'zh-HK': ['名稱（例如：傑志）', '名稱（例如：和局）', '名稱（例如：東方）', '名稱（例如：0-0）'],
}
PH = "() => [...document.querySelectorAll('input.nm')].filter(e => e.offsetParent || getComputedStyle(e).display !== 'none').map(e => e.placeholder)"
# texte grisé qui dépasse le champ : largeur du texte mesurée avec la police du champ
OVER = """() => { const c = document.createElement('canvas').getContext('2d'); return [...document.querySelectorAll('input.nm')].filter(e => e.getClientRects().length)
  .map(e => { const s = getComputedStyle(e); c.font = s.fontWeight + ' ' + s.fontSize + ' ' + s.fontFamily;
  const w = e.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight); return [e.placeholder, Math.round(c.measureText(e.placeholder).width), Math.round(w)]; })
  .filter(x => x[1] > x[2]); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(locale, w, scheme='dark'):
        ctx = b.new_context(locale=locale, viewport={'width': w, 'height': 844 if w < 1024 else 900}, color_scheme=scheme, device_scale_factor=2 if out else 1)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');")
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.evaluate("document.querySelector('#tabbar button[data-vol=sport]').click()"); pg.wait_for_timeout(150)
        pg._errs = errs
        return pg
    for loc, e in EXP.items():
        for w in (360, 390, 1024, 1440):
            pg = page(loc, w)
            for _ in range(6): pg.evaluate("document.getElementById('add').click()")
            pg.wait_for_timeout(150)
            ph = pg.evaluate(PH)
            check(f'{loc} {w} : exemples', ph[:4] == e and len(set(ph[:8])) >= 6 and len(ph) == 9 and ph[8] == ph[0], ph)
            over = pg.evaluate(OVER)
            check(f'{loc} {w} : texte grisé tient dans le champ', not over, over)
            check(f'{loc} {w} : pas d\'erreur', not pg._errs, pg._errs)
            pg.context.close()
    # changer de langue dans les Réglages met à jour les exemples
    pg = page('fr-FR', 390)
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#langBtn'); pg.click('#regList [data-lang=it]'); pg.click('#sheetClose'); pg.wait_for_timeout(150)
    ph = pg.evaluate(PH); check('langue changée → exemples italiens', ph[:2] == ['Nome (es. Inter)', 'Nome (es. Pareggio)'], ph)
    pg.context.close()
    if out:
        for loc, w, sc in (('fr-FR', 360, 'dark'), ('fr-FR', 390, 'light'), ('en-GB', 360, 'light'), ('de-DE', 390, 'dark'), ('fr-FR', 1024, 'light'), ('fr-FR', 1440, 'dark')):
            pg = page(loc, w, sc)
            pg.evaluate("document.getElementById('add').click()"); pg.wait_for_timeout(200)
            pg.screenshot(path=os.path.join(out, f'{w}-{sc}-{loc}.png')); pg.context.close()
    b.close()
print('RÉSUMÉ :', 'tout est bon' if not fails else f'{len(fails)} échec(s)')
sys.exit(1 if fails else 0)
