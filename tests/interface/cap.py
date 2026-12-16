# Captures 360/390/1024/1440 px, clair et sombre, Turf et Sport ; vérifie hauteurs de cartes, débordements, erreurs.
# Usage : python tests/interface/cap.py site <dossier_sortie> [prefixe]
# Captures de l'appli : python3 cap.py <dossier_site> <sortie> [prefixe]
import os
import sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]; pre = sys.argv[3] if len(sys.argv) > 3 else ''
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for w in (360, 390, 1024, 1440):
        for mode in ('dark', 'light'):
            h = 844 if w < 1024 else 900
            pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=1, color_scheme=mode)  # thème Système (1.17) : suit le mode demandé
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');")
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            if mode == 'light':
                if w < 1024:
                    pg.click('.gear'); pg.wait_for_timeout(200)
                    pg.locator('#sheet button[data-set=theme][data-val=light]').click(); pg.click('#sheetClose'); pg.wait_for_timeout(300)
                else:
                    pg.click('#prefBtn'); pg.wait_for_timeout(200); pg.locator('#sheet button[data-set=theme][data-val=light]').click(); pg.click('#sheetClose'); pg.wait_for_timeout(200)
            for vol in ('turf', 'sport'):
                pg.click(f'#tabbar button[data-vol={vol}]'); pg.wait_for_timeout(200)
                # remplit quelques cotes
                odds = pg.query_selector_all('.rows .sel .odds')
                vals = ['3.5', '4.2', '6.8']
                for i, o in enumerate(odds[:3]):
                    o.fill(vals[i]); o.dispatch_event('input')
                if vol == 'sport':
                    nms = pg.query_selector_all('.rows .sel .nm')
                    for i, n in enumerate(nms[:3]):
                        n.fill(['PSG', 'Nul', 'OM'][i]); n.dispatch_event('input')
                pg.evaluate("document.activeElement&&document.activeElement.blur();scrollTo(0,0)"); pg.wait_for_timeout(300)
                hs = pg.evaluate("[...document.querySelectorAll('.rows .sel')].map(e=>Math.round(e.getBoundingClientRect().height))")
                ov = pg.evaluate("""[...document.querySelectorAll('.rows .sel *')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible'||e.getBoundingClientRect().right>innerWidth+0.5).map(e=>e.className).slice(0,5)""")
                res[f'{w}-{mode}-{vol}'] = {'h': hs, 'ov': ov, 'err': errs[:], 'theme': pg.evaluate('document.documentElement.dataset.mode')}
                pg.screenshot(path=f'{out}/{pre}{w}-{mode}-{vol}.png')
            pg.close()
    b.close()
print(json.dumps(res, ensure_ascii=False))
