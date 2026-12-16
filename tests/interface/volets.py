# 1.73 : volets affichés (les deux, Sport seul, Turf seul), ordre (volet de la région en premier, « Inverser »), réouverture sur le dernier volet.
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
    # 2. Royaume-Uni : Paris hippiques en premier
    pg = page(locale='en-GB')
    check('Royaume-Uni : Turf en premier', pg.evaluate(ORDER) == ['turf', 'sport'] and vol(pg) == 'turf', pg.evaluate(ORDER))
    pg.close()
    # 3. rouvre sur le dernier volet utilisé
    pg = page()
    pg.click('#tabbar [data-vol=turf]'); pg.wait_for_timeout(150); reload(pg)
    check('rouvre sur le dernier volet (Turf)', vol(pg) == 'turf', vol(pg))
    check('ordre inchangé après changement de volet', pg.evaluate(ORDER) == ['sport', 'turf'], pg.evaluate(ORDER))
    # 4. Inverser
    settings(pg, 390)
    hint = pg.text_content('#vsHint')
    check('ligne grise « Paris sportifs en premier · Inverser »', 'Paris sportifs en premier' in hint and 'Inverser' in hint, hint)
    if shots: pg.screenshot(path=f'{shots}/reglages-390-sombre.png')
    pg.click('#vsSwap'); pg.wait_for_timeout(150)
    check('après Inverser : « Paris hippiques en premier »', 'Paris hippiques en premier' in pg.text_content('#vsHint'), pg.text_content('#vsHint'))
    close(pg); reload(pg)
    check('Inverser : Turf en premier, gardé après rechargement', pg.evaluate(ORDER) == ['turf', 'sport'], pg.evaluate(ORDER))
    settings(pg, 390); pg.click('#vsSwap'); pg.wait_for_timeout(100); close(pg)
    check('Inverser deux fois : retour à Sport en premier', pg.evaluate(ORDER) == ['sport', 'turf'], pg.evaluate(ORDER))
    # 5. Sport seulement : barre cachée, micro dans la barre Sélections, Turf impossible
    settings(pg, 390); pg.click('#sheet [data-set=vshow][data-val=sport]'); pg.wait_for_timeout(150)
    check('Sport seul : passe sur Sport', vol(pg) == 'sport', vol(pg))
    check('ligne grise « Paris hippiques masqués »', 'Paris hippiques masqués' in pg.text_content('#vsHint'), pg.text_content('#vsHint'))
    if shots: pg.screenshot(path=f'{shots}/reglages-sport-seul-390.png')
    close(pg); pg.wait_for_timeout(200)
    st = pg.evaluate("() => ({ bar: getComputedStyle(document.getElementById('tabbar')).display, mic: getComputedStyle(document.getElementById('voiceBtn')).display, nh: getComputedStyle(document.documentElement).getPropertyValue('--nh').trim(), tb: Math.round(innerHeight - document.getElementById('ticket').getBoundingClientRect().bottom) })")
    st.update(pg.evaluate("() => ({ tabs: [...document.querySelectorAll('#tabbar [data-vol]')].filter(b => b.offsetWidth).length, tab: (r => Math.round(r.left + r.width / 2))(document.querySelector('#voiceTab .mc').getBoundingClientRect()), w: innerWidth })"))
    check('Sport seul : barre du bas réduite au micro, centré', st['bar'] != 'none' and st['tabs'] == 0 and st['mic'] == 'none' and abs(st['tab'] - st['w'] / 2) <= 1, st)
    if shots: pg.screenshot(path=f'{shots}/sport-seul-390-sombre.png')
    reload(pg)
    check('Sport seul : gardé après rechargement', vol(pg) == 'sport' and pg.evaluate("document.documentElement.hasAttribute('data-one')"), vol(pg))
    pg.click('#voiceTab'); pg.wait_for_timeout(200)
    check('Sport seul : le micro ouvre la dictée', pg.evaluate("!document.getElementById('voiceSheet').hidden"))
    pg.click('#vcCancel'); pg.wait_for_timeout(200)
    # 6. Turf seulement : bascule sur Turf, la liste Sport est gardée
    pg.fill('.rows .sel .odds >> nth=0', '2,5'); pg.dispatch_event('.rows .sel .odds >> nth=0', 'input'); pg.evaluate("document.activeElement.blur()")
    settings(pg, 390); pg.click('#sheet [data-set=vshow][data-val=turf]'); pg.wait_for_timeout(150); close(pg)
    check('Turf seul : passe sur Turf', vol(pg) == 'turf', vol(pg))
    settings(pg, 390); pg.click('#sheet [data-set=vshow][data-val=both]'); pg.wait_for_timeout(150); close(pg)
    pg.click('#tabbar [data-vol=sport]'); pg.wait_for_timeout(150)
    check('Les deux : onglets revenus, liste Sport gardée', pg.evaluate("[...document.querySelectorAll('#tabbar [data-vol]')].every(b => b.offsetWidth)") and pg.input_value('.rows .sel .odds >> nth=0') == '2,5', pg.input_value('.rows .sel .odds >> nth=0'))
    check('sans erreur (téléphone)', not pg._errs, pg._errs)
    pg.close()
    # 7. PC : un seul volet, plus d'onglets dans l'en-tête
    for w in (1024, 1440):
        pg = page(w=w, h=900, scheme='light')
        settings(pg, w); pg.click('#sheet [data-set=vshow][data-val=turf]'); pg.wait_for_timeout(150)
        if shots: pg.screenshot(path=f'{shots}/pc-{w}-reglages-clair.png')
        close(pg)
        check(f'PC {w} : Turf seul, onglets cachés', vol(pg) == 'turf' and pg.evaluate("getComputedStyle(document.getElementById('tabbar')).display") == 'none')
        if shots: pg.screenshot(path=f'{shots}/pc-{w}-turf-seul-clair.png')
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
