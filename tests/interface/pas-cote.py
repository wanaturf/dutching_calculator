# Le pas de − et + suit la précision saisie (1.70, demande d'Arnaud) : en dixièmes, une cote tapée au centième avance de 0,01.
# Usage : python tests/interface/pas-cote.py site <dossier_sortie>
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def chk(c, msg):
    print(('ok   ' if c else 'ÉCHEC ') + msg)
    if not c: bad.append(msg)
INIT = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');localStorage.setItem('wanaturf.v1', JSON.stringify({v:3,vol:'turf',lang:'fr',cur:'EUR',theme:'%s',vols:{}}))"
SET = "([i, v]) => { const el = document.querySelectorAll('.rows .sel .odds')[i]; el.focus(); el.value = v; el.dispatchEvent(new Event('input', {bubbles: true})); el.blur(); }"
VAL = "i => document.querySelectorAll('.rows .sel .odds')[i].value"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for (w, h, mob) in ((360, 740, True), (390, 844, True), (1024, 768, False), (1440, 900, False)):
        for mode in ('dark', 'light'):
            tag = f'{w}-{mode}'
            ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script(INIT % mode)
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            def press(i, k):
                btn = pg.query_selector_all('.rows .sel')[i].query_selector_all('.ob[data-k=odds]')[k]
                btn.tap() if mob else btn.click()
                pg.wait_for_timeout(120)
            def seq(i, start, k, n):
                pg.evaluate(SET, [i, start]); pg.wait_for_timeout(80)
                r = []
                for _ in range(n): press(i, k); r.append(pg.evaluate(VAL, i))
                return r
            r = seq(0, '5,01', 1, 2); chk(r == ['5,02', '5,03'], f'{tag} : 5,01 + + → {r}')
            r = seq(0, '5,08', 1, 3); chk(r == ['5,09', '5,10', '5,11'], f'{tag} : 5,08 + + + → {r} (garde le centième)')
            r = seq(0, '5,01', 0, 2); chk(r == ['5,00', '4,99'], f'{tag} : 5,01 − − → {r}')
            r = seq(0, '1,03', 0, 2); dis = pg.query_selector_all('.rows .sel')[0].query_selector_all('.ob[data-k=odds]')[0].is_disabled()
            chk(r == ['1,02', '1,01'] and dis, f'{tag} : minimum 1,01 au centième → {r}, − grisé : {dis}')
            r = seq(1, '5,1', 1, 2); chk(r == ['5,2', '5,3'], f'{tag} : 5,1 + + → {r} (dixième inchangé)')
            r = seq(1, '', 1, 1); chk(r == ['2'], f'{tag} : + sur une cote vide → {r}')
            if not mob:
                pg.evaluate(SET, [0, '3,45'])
                pg.query_selector_all('.rows .sel .odds')[0].focus(); pg.keyboard.press('ArrowUp'); pg.wait_for_timeout(80)
                v1 = pg.evaluate(VAL, 0); pg.keyboard.press('Shift+ArrowUp'); pg.wait_for_timeout(80)
                v2 = pg.evaluate(VAL, 0)
                chk([v1, v2] == ['3,46', '3,56'], f'{tag} : flèches au clavier 3,45 → {[v1, v2]}')
            pg.evaluate(SET, [0, '5,01']); press(0, 1)
            pg.screenshot(path=f'{out}/{tag}.png')
            chk(not errs, f'{tag} : aucune erreur JavaScript {errs[:1]}')
            ctx.close()
    b.close()
print('ÉCHECS :', len(bad))
sys.exit(1 if bad else 0)
