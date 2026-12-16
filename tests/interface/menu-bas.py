# Barre des volets cachée au défilement (téléphone seulement).
# Usage : python tests/interface/menu-bas.py site <dossier_sortie>
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def chk(c, msg):
    print(('ok   ' if c else 'ÉCHEC ') + msg)
    if not c: bad.append(msg)
JS = """() => { const r = e => document.getElementById(e).getBoundingClientRect();
  return { hide: document.body.classList.contains('navhide'), tb: r('ticket').bottom, nt: r('tabbar').top, nb: r('tabbar').bottom, vh: innerHeight, y: scrollY }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for (w, h, mob, label) in ((360, 740, True, 'tel'), (390, 844, True, 'tel'), (820, 1180, True, 'tablette'), (1440, 900, False, 'pc')):
        for mode in ('dark', 'light'):
            ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, device_scale_factor=2 if w < 1024 else 1)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');localStorage.setItem('wanaturf.v1', JSON.stringify({v:3,vol:'turf',lang:'fr',cur:'eur',theme:'%s'}))" % mode)
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            if mode == 'light':
                if w < 1024:
                    pg.click('.gear'); pg.wait_for_timeout(200)
                    pg.locator('#sheet button[data-set=theme][data-val=light]').click(); pg.click('#sheetClose'); pg.wait_for_timeout(300)
                else:
                    pg.click('#prefBtn'); pg.wait_for_timeout(200); pg.locator('#sheet button[data-set=theme][data-val=light]').click(); pg.click('#sheetClose'); pg.wait_for_timeout(200)
            for _ in range(5): pg.click('#add'); pg.wait_for_timeout(80)
            for i, o in enumerate(pg.query_selector_all('.rows .sel .odds')): o.fill(str(8 + 2 * i)); o.dispatch_event('input')
            pg.evaluate("document.activeElement&&document.activeElement.blur();scrollTo(0,0)"); pg.wait_for_timeout(400)
            tag = f'{w}-{mode}'
            s0 = pg.evaluate(JS); chk(not s0['hide'], f'{tag} : barre visible en haut')
            pg.screenshot(path=f'{out}/{tag}-1-haut.png')
            for _ in range(10): pg.evaluate('scrollBy(0, 30)'); pg.wait_for_timeout(30)
            pg.wait_for_timeout(400); s1 = pg.evaluate(JS)
            if label == 'tel':
                chk(s1['hide'], f'{tag} : barre cachée en descendant (y={s1["y"]})')
                chk(abs(s1['tb'] - s1['vh']) < 1, f'{tag} : ticket tout en bas ({s1["tb"]:.0f}/{s1["vh"]})')
                chk(s1['nt'] >= s1['vh'] - 1, f'{tag} : barre hors écran')
                pg.screenshot(path=f'{out}/{tag}-2-descendu.png')
                pg.evaluate('scrollBy(0, -5)'); pg.wait_for_timeout(50)
                chk(pg.evaluate(JS)['hide'], f'{tag} : reste cachée pour 5 px vers le haut')
                # doigt posé : on remonte, elle reste cachée tant que le doigt n'est pas levé
                pg.evaluate("document.dispatchEvent(new TouchEvent('touchstart', {touches: [new Touch({identifier: 1, target: document.body, clientX: 100, clientY: 300})]}))")
                for _ in range(4): pg.evaluate('scrollBy(0, -6)'); pg.wait_for_timeout(30)
                pg.wait_for_timeout(500)
                chk(pg.evaluate(JS)['hide'], f'{tag} : remonte doigt posé, reste cachée')
                pg.evaluate("document.dispatchEvent(new TouchEvent('touchend', {touches: []}))")
                pg.wait_for_timeout(100)
                chk(pg.evaluate(JS)['hide'], f'{tag} : doigt levé, encore cachée 100 ms après')
                pg.wait_for_timeout(400); s2 = pg.evaluate(JS)
                chk(not s2['hide'] and abs(s2['nb'] - s2['vh']) < 1 and abs(s2['tb'] - s2['nt']) < 1, f'{tag} : revient une fois le défilement terminé')
                pg.screenshot(path=f'{out}/{tag}-3-remonte.png')
                # clavier ouvert : la barre disparaît (déjà le cas avant), le ticket reste collé en bas
                for _ in range(10): pg.evaluate('scrollBy(0, 30)'); pg.wait_for_timeout(30)
                pg.wait_for_timeout(300)
                pg.locator('.rows .sel .odds').nth(4).focus(); pg.wait_for_timeout(500); s3 = pg.evaluate(JS)
                chk(abs(s3['tb'] - s3['vh']) < 1, f'{tag} : clavier ouvert, ticket en bas ({s3["tb"]:.0f}/{s3["vh"]})')
                pg.screenshot(path=f'{out}/{tag}-4-clavier.png')
                pg.evaluate('document.activeElement.blur()'); pg.wait_for_timeout(500); s4 = pg.evaluate(JS)
                chk(abs(s4['tb'] - (s4['vh'] if s4['hide'] else s4['nt'])) < 1, f'{tag} : après le clavier, ticket bien placé (cachée={s4["hide"]})')
                pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(400)
                chk(not pg.evaluate(JS)['hide'], f'{tag} : barre revenue en haut de page')
            else:
                chk(not s1['hide'], f'{tag} ({label}) : rien ne change en descendant')
                pg.screenshot(path=f'{out}/{tag}-2-descendu.png')
            chk(not errs, f'{tag} : aucune erreur {errs}')
            ctx.close()
print('TOUT VA BIEN' if not bad else f'{len(bad)} ÉCHEC(S)')
