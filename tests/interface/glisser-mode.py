# Glisser la pastille Mise fixe / Gain visé (1.52) : petit glissement = rien, plus de la moitié = change, toucher toujours possible,
# glisser depuis l'autre choix ne fait rien. Téléphone (vertical) et PC (horizontal), captures en plein glissement.
# Usage : python tests/interface/glisser-mode.py site <dossier_sortie>  -> toutes les valeurs à True, erreurs vides
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
res, errs = {}, []
def mode(pg): return pg.evaluate("document.querySelector('#modeSeg button[aria-pressed=true]').dataset.mode")
def drag(pg, frm, frac, shot=None):
    """glisse depuis le centre du bouton frm vers l'autre bouton, sur frac du trajet"""
    a = pg.locator(f'#modeSeg button[data-mode={frm}]').bounding_box(); o = pg.locator('#modeSeg button[data-mode=%s]' % ('target' if frm == 'stake' else 'stake')).bounding_box()
    x0, y0 = a['x'] + a['width'] / 2, a['y'] + a['height'] / 2; x1, y1 = o['x'] + o['width'] / 2, o['y'] + o['height'] / 2
    pg.mouse.move(x0, y0); pg.mouse.down()
    for k in range(1, 11): pg.mouse.move(x0 + (x1 - x0) * frac * k / 10, y0 + (y1 - y0) * frac * k / 10)
    if shot: pg.wait_for_timeout(50); pg.locator('#modeSeg').screenshot(path=shot)
    pg.mouse.up(); pg.wait_for_timeout(300)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for w, h, sch in [(360, 740, 'dark'), (390, 844, 'light'), (1024, 768, 'light'), (1440, 900, 'dark')]:
        pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme=sch)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.evaluate("localStorage.clear();localStorage.setItem('wanaturf.install',String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"); pg.reload(); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.click('#tabbar button[data-vol=turf]') if w < 1024 else None; pg.wait_for_timeout(150)
        for i, o in enumerate(['3.5', '4.2', '6']): pg.locator('.rows .sel .odds').nth(i).fill(o)
        pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(150)
        k = f'{w}-{sch}'; sy = pg.evaluate('scrollY')
        drag(pg, 'stake', 0.3); res[k + ' petit glissement: reste Mise fixe'] = mode(pg) == 'stake'
        pg.evaluate("window.T=[];window.TR=true;(function f(){const r=document.querySelector('#modeSeg .knob').getBoundingClientRect();T.push(r.left+r.top);TR&&requestAnimationFrame(f)})()")
        drag(pg, 'stake', 0.75, f'{out}/{k}-pendant.png'); t = pg.evaluate('TR=false;T')
        res[k + ' pas de retour en arrière (1.53)'] = all(b >= a - 1 for a, b in zip(t, t[1:]))
        res[k + ' glissement: Gain visé'] = mode(pg) == 'target'
        res[k + ' pastille sous Gain visé'] = pg.evaluate("(()=>{const k=document.querySelector('#modeSeg .knob').getBoundingClientRect(),b=document.querySelector('#modeSeg button[data-mode=target]').getBoundingClientRect();return Math.abs(k.top-b.top)<1&&Math.abs(k.left-b.left)<1})()")
        drag(pg, 'stake', 0.9); res[k + ' glisser depuis l\'autre choix: rien'] = mode(pg) == 'target'
        pg.click('#modeSeg button[data-mode=stake]'); pg.wait_for_timeout(300); res[k + ' toucher marche'] = mode(pg) == 'stake'
        pg.click('#modeSeg button[data-mode=target]'); pg.wait_for_timeout(300)
        drag(pg, 'target', 0.8); res[k + ' retour Mise fixe en glissant'] = mode(pg) == 'stake'
        res[k + ' page pas défilée'] = pg.evaluate('scrollY') == sy
        drag(pg, 'stake', 1.0); pg.screenshot(path=f'{out}/{k}-gain-vise.png')
        pg.close()
    print(res, {'tout bon': all(res.values()), 'erreurs': errs})
    b.close()
