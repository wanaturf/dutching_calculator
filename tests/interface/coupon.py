# Coupon du téléphone : gain visé depuis le ticket, barre visible pendant la saisie du montant, commission dans le ticket, retour sur PC.
# Usage : python tests/interface/coupon.py site <dossier_sortie>  -> toutes les valeurs à True, erreurs vides
import os
import sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    pg = b.new_page(locale='fr-FR', viewport={'width': 390, 'height': 844}, device_scale_factor=2); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.evaluate("localStorage.clear();localStorage.setItem('wanaturf.install',String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"); pg.reload(); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150)  # 1.9 : en France, l'appli s'ouvre sur Sport
    for i, o in enumerate(['3.5', '4.2']): pg.locator('.rows .sel .odds').nth(i).fill(o)
    # gain visé depuis le ticket
    pg.click('#tMode button[data-mode=target]'); pg.click('#amount'); pg.keyboard.type('50'); pg.wait_for_timeout(150)
    tab_hidden = pg.evaluate("getComputedStyle(document.getElementById('tabbar')).display!=='none'")
    pg.screenshot(path=f'{out}/c-saisie-montant.png')
    pg.keyboard.press('Enter'); pg.wait_for_timeout(200)
    tab_back = pg.evaluate("getComputedStyle(document.getElementById('tabbar')).display!=='none'")
    pg.screenshot(path=f'{out}/c-gain-vise.png')
    stats = pg.evaluate("[...document.querySelectorAll('#tStats .v')].map(e=>e.textContent)")
    # réglages : commission
    pg.click('.gear'); pg.wait_for_timeout(300); pg.screenshot(path=f'{out}/c-reglages.png')
    pg.click('#sheetClose'); pg.wait_for_timeout(200); pg.click('#ticket #commOn'); pg.wait_for_timeout(100)
    comm = pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols.turf.commOn")
    pg.wait_for_timeout(100)
    # passage en PC : les éléments reviennent dans la carte de gauche
    pg.set_viewport_size({'width': 1280, 'height': 800}); pg.wait_for_timeout(300)
    home = pg.evaluate("[document.getElementById('modeSeg').closest('.set')!==null, document.getElementById('amount').closest('.set')!==null, document.getElementById('rate').closest('.set')!==null]")
    pg.screenshot(path=f'{out}/c-pc-1280.png')
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(300)
    back = pg.evaluate("[!!document.getElementById('modeSeg').closest('#tMode'), !!document.getElementById('rate').closest('#tComm')]")
    print({'barre visible pendant la saisie': tab_hidden, 'barre revenue': tab_back, 'stats gain visé': stats, 'commission coupée': comm is False, 'PC: dans la carte': home, 'retour téléphone': back, 'erreurs': errs})
    b.close()
