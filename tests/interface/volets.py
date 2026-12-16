# 1.73 : ordre des volets (celui de la région en premier, ou « Volet en premier » dans les Réglages), réouverture sur le dernier volet.
# Usage : python tests/interface/volets.py site [dossier_captures]
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'
shots = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, info=''):
    print(('OK  ' if ok else 'ÉCHEC ') + name, '' if ok else info)
    if not ok: fails.append(name)
INIT = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
ORDER = "() => [...document.querySelectorAll('#tabbar [data-vol]')].sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left).map(b => b.dataset.vol)"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(locale='fr-FR', w=390, h=844, scheme='dark'):
        ctx = b.new_context(locale=locale, viewport={'width': w, 'height': h}, color_scheme=scheme)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.add_init_script(INIT)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg._errs = errs
        return pg
    def reload(pg):
        pg.reload(); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    def settings(pg, w):
        pg.click('.gear' if w < 1024 else '#prefBtn'); pg.wait_for_timeout(250)
    def close(pg):
        pg.click('#sheetClose'); pg.wait_for_timeout(250)
    vol = lambda pg: pg.evaluate("document.documentElement.dataset.vol")
    # 1. France : Paris sportifs en premier, téléphone et PC
    for w in (360, 390, 1024, 1440):
        pg = page(w=w, h=844 if w < 1024 else 900)
        check(f'France : Sport en premier ({w})', pg.evaluate(ORDER) == ['sport', 'turf'] and vol(pg) == 'sport', pg.evaluate(ORDER))
        pg.close()
    # 2. Royaume-Uni : Paris sportifs en premier aussi (1.76), mais s'ouvre sur Paris hippiques (volet de la région)
    pg = page(locale='en-GB')
    check('Royaume-Uni : Sport en premier aussi (1.76), ouvre sur Turf', pg.evaluate(ORDER) == ['sport', 'turf'] and vol(pg) == 'turf', pg.evaluate(ORDER))
    pg.close()
    # 3. rouvre sur le dernier volet utilisé
    pg = page()
    pg.click('#tabbar [data-vol=turf]'); pg.wait_for_timeout(150); reload(pg)
    check('rouvre sur le dernier volet (Turf)', vol(pg) == 'turf', vol(pg))
    check('ordre inchangé après changement de volet', pg.evaluate(ORDER) == ['sport', 'turf'], pg.evaluate(ORDER))
    # 4. « Volet en premier » dans les Réglages : Sport coché par défaut (région France)
    settings(pg, 390)
    pr = lambda: pg.evaluate("[...document.querySelectorAll('#sheet [data-set=vfirst]')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.val)")
    check('Réglages : Sport coché par défaut (France)', pr() == ['sport'], pr())
    if shots: pg.screenshot(path=f'{shots}/reglages-390-sombre.png')
    pg.click('#sheet [data-set=vfirst][data-val=turf]'); pg.wait_for_timeout(150)
    check('Turf choisi : coché', pr() == ['turf'], pr())
    close(pg)
    check('Turf en premier tout de suite', pg.evaluate(ORDER) == ['turf', 'sport'], pg.evaluate(ORDER))
    if shots: pg.screenshot(path=f'{shots}/turf-en-premier-390-sombre.png')
    reload(pg)
    check('Turf en premier, gardé après rechargement (volet ouvert inchangé)', pg.evaluate(ORDER) == ['turf', 'sport'] and vol(pg) == 'turf', [pg.evaluate(ORDER), vol(pg)])
    st = pg.evaluate("() => { const m = document.querySelector('#voiceTab .mc').getBoundingClientRect(); return Math.abs(m.left + m.width / 2 - innerWidth / 2) <= 1; }")
    check('micro toujours au milieu en bas', st)
    settings(pg, 390); pg.click('#sheet [data-set=vfirst][data-val=sport]'); pg.wait_for_timeout(100); close(pg)
    check('retour à Sport en premier', pg.evaluate(ORDER) == ['sport', 'turf'], pg.evaluate(ORDER))
    check('sans erreur (téléphone)', not pg._errs, pg._errs)
    pg.close()
    # 5. PC : ordre des onglets de l'en-tête
    for w in (1024, 1440):
        pg = page(w=w, h=900, scheme='light')
        settings(pg, w); pg.click('#sheet [data-set=vfirst][data-val=turf]'); pg.wait_for_timeout(150)
        if shots: pg.screenshot(path=f'{shots}/pc-{w}-reglages-clair.png')
        close(pg)
        check(f'PC {w} : Turf en premier dans l\'en-tête', pg.evaluate(ORDER) == ['turf', 'sport'], pg.evaluate(ORDER))
        if shots: pg.screenshot(path=f'{shots}/pc-{w}-turf-en-premier-clair.png')
        check(f'sans erreur (PC {w})', not pg._errs, pg._errs)
        pg.close()
    # 8. Réglages : tiennent sans défiler à 360 × 740, rien ne déborde, dans les 8 langues
    for lang in ('fr', 'en', 'de', 'it', 'es', 'sv', 'nb', 'zh'):
        for w in (360, 390):
            pg = page(w=w, h=740, scheme='light' if w == 390 else 'dark')
            pg.evaluate(f"() => {{ const s = JSON.parse(localStorage.getItem('wanaturf.v1')); s.lang = '{lang}'; localStorage.setItem('wanaturf.v1', JSON.stringify(s)); }}")
            reload(pg); settings(pg, w)
            r = pg.evaluate("""() => { const sh = document.getElementById('sheet'), row = document.querySelector('.sh-vols');
              const over = [...row.querySelectorAll('button, span, b, small')].filter(e => e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().right > row.getBoundingClientRect().right + 0.5).map(e => e.textContent.trim());
              return { scroll: sh.scrollHeight - sh.clientHeight, over, h: Math.round(row.getBoundingClientRect().height) }; }""")
            check(f'Réglages {lang} {w} : sans défiler ni débordement', r['scroll'] <= 0 and not r['over'], r)
            if shots and w == 360 and lang in ('de', 'es', 'zh'): pg.screenshot(path=f'{shots}/reglages-{lang}-360.png')
            pg.close()
    b.close()
print('TOUT VA BIEN' if not fails else f'{len(fails)} ÉCHEC(S) : ' + ', '.join(fails))
print(json.dumps({'echecs': len(fails)}))
