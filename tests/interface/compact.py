# Cartes du téléphone : pastille Remboursé, décote par le menu ⋮, mise à la main ; menu et bouton Remboursé sur PC.
# Usage : python tests/interface/compact.py site <dossier_sortie>  -> « TOUT VA BIEN »
import os
import sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = True
def check(n, c, info=''):
    global ok; ok &= bool(c); print(('OK  ' if c else 'ÉCHEC ') + n, '' if c else info)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for vol in ('turf', 'sport'):
        pg = b.new_page(locale='fr-FR', viewport={'width': 360, 'height': 763}, device_scale_factor=2); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.evaluate("localStorage.clear();localStorage.setItem('wanaturf.install',String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"); pg.reload(); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.click(f'#tabbar button[data-vol={vol}]'); pg.wait_for_timeout(150)  # 1.9 : en France, l'appli s'ouvre sur Sport
        while pg.locator('.rows .sel').count() < 3: pg.click('#add')
        for i, o in enumerate(['2.5', '3.6', '4.8']):
            pg.locator('.rows .sel .odds').nth(i).fill(o)
            if vol == 'sport': pg.locator('.rows .sel .nm').nth(i).fill(['PSG', 'Nul', 'Manchester City'][i])
        pg.evaluate("document.activeElement.blur()")
        card = lambda k: pg.locator('.rows .sel').nth(k)
        h = lambda k: round(card(k).bounding_box()['height'])
        H = 92 if vol == 'turf' else 122  # Turf : tapis de selle à côté du « − », sans ligne du haut
        stake = lambda k: card(k).locator('[data-o=stake]').inner_text()
        s0 = stake(1)
        card(1).locator('.rchip').click(); pg.wait_for_timeout(100)
        check(f'{vol} : Remboursé change la mise', stake(1) != s0 and card(1).locator('.rchip').get_attribute('aria-pressed') == 'true', (s0, stake(1)))
        check(f'{vol} : la carte garde {H} px', h(1) == H, h(1))
        # pastille « Décote » → panneau du bas (1.8.14)
        dc = lambda k: card(k).locator('.dchip')
        check(f'{vol} : pastille Décote visible et active', dc(0).is_visible() and dc(0).is_enabled() and dc(0).inner_text() == 'Décote', dc(0).inner_text())
        check(f'{vol} : Décote grisée sur un remboursé', dc(1).is_disabled())
        dc(0).click(); pg.wait_for_timeout(150)
        check(f'{vol} : panneau ouvert, « Aucune » choisie', pg.locator('#cutSheet').is_visible() and pg.locator('#csGrid [aria-pressed=true]').inner_text() == 'Aucune', pg.locator('#csTitle').inner_text())
        g0 = card(0).locator('[data-o=gross]').inner_text()
        pg.click('#csGrid button[data-v="2"]'); pg.wait_for_timeout(150)
        cut = pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols." + vol + ".rows[0].cut")
        check(f'{vol} : −20 % choisi, panneau fermé, pastille dorée', cut == '0.2' and pg.locator('#cutSheet').is_hidden() and dc(0).inner_text() == 'Décote −20\xa0%' and 'on' in dc(0).get_attribute('class'), (cut, dc(0).inner_text()))
        check(f'{vol} : la carte garde {H} px avec la décote', h(0) == H and card(0).locator('[data-o=gross]').inner_text() != g0, (h(0), g0))
        dc(0).click(); pg.wait_for_timeout(150)
        eff = pg.locator('#csV').inner_text()
        check(f'{vol} : le panneau montre le brut de la carte', eff == card(0).locator('[data-o=gross]').inner_text() and pg.locator('#csWo').is_visible(), eff)
        pg.evaluate("scrollTo(0,0)"); pg.screenshot(path=f'{out}/k2-{vol}.png')
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        check(f'{vol} : Échap ferme le panneau', pg.locator('#cutSheet').is_hidden() and pg.locator('#scrim').is_hidden())
        dc(0).click(); pg.wait_for_timeout(100); pg.click('#csGrid button[data-v="0"]'); pg.wait_for_timeout(150)
        cut = pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols." + vol + ".rows[0].cut")
        check(f'{vol} : « Aucune » retire la décote', cut == '' and dc(0).inner_text() == 'Décote' and h(0) == H, (cut, h(0)))
        card(0).locator('.kb').click(); pg.wait_for_timeout(100)
        check(f'{vol} : plus de « décote » dans le menu ⋮', pg.locator('#rowMenu [data-act=cut]').count() == 0)
        pg.keyboard.press('Escape')
        # mise à la main : pastille désactivée
        card(2).locator('.kb').click(); pg.click('#rowMenu [data-act=manual]'); pg.wait_for_timeout(150)
        check(f'{vol} : mise à la main → pastille désactivée', card(2).locator('.rchip').is_disabled())
        pg.keyboard.press('Escape'); pg.evaluate("document.activeElement.blur()")
        check(f'{vol} : aucune erreur', not errs, errs)
        # PC
        pg.set_viewport_size({'width': 1280, 'height': 800}); pg.wait_for_timeout(300)
        # 1.79 : sur PC aussi, Remboursé est la pastille de la ligne (plus de colonne Décote / Remboursé)
        card(1).locator('.rchip').click(); pg.wait_for_timeout(100)
        check(f'{vol} PC : pastille Remboursé', card(1).locator('.rchip').get_attribute('aria-pressed') == 'false' and not card(1).locator('.cut.wide').is_visible())
        card(0).locator('.kb').click(); pg.wait_for_timeout(100)
        f = pg.evaluate("document.activeElement.dataset.act")
        check(f'{vol} PC : menu sans « décote », focus sur le 1er choix visible', f == 'manual' and pg.locator('#rowMenu [data-act=cut]').count() == 0, f)
        pg.close()
    b.close()
print('TOUT VA BIEN' if ok else 'IL Y A DES ÉCHECS')
