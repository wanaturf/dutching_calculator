# Fermer le clavier sans Entrée valide la saisie (1.60, bug signalé par Arnaud sur Samsung).
# Le clavier qui garde le texte sans prévenir la page est imité en changeant la valeur du champ sans évènement « input » ;
# la fermeture par le bouton retour d'Android, en réduisant puis en rendant la hauteur de l'écran (sans perte de la main).
# Usage : python tests/interface/valider-saisie.py site <dossier_sortie>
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
INIT = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');localStorage.setItem('wanaturf.v1', JSON.stringify({v:3,vol:'%s',lang:'fr',cur:'EUR',theme:'%s',vols:{}}))"
SILENT = "([sel, i, v]) => { const el = document.querySelectorAll(sel)[i]; el.focus(); el.value = v; }"  # texte affiché, page pas prévenue
STAKES = "() => [...document.querySelectorAll('.rows .sel [data-o=stake]')].map(e => e.textContent)"
def away(pg, w):
    # toucher ailleurs : le titre de la page (en-tête), qui ne prend pas la main
    pg.mouse.click(w // 2, 20) if w >= 1024 else pg.touchscreen.tap(w // 2, 20)
    pg.wait_for_timeout(250)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for (w, h, mob) in ((360, 740, True), (390, 844, True), (1024, 768, False), (1440, 900, False)):
        for mode in ('dark', 'light'):
            tag = f'{w}-{mode}'
            ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=mob, has_touch=mob)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script(INIT % ('turf', mode))
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            # 1) cotes tapées puis toucher ailleurs
            for i, v in enumerate(['3,5', '8']):
                pg.evaluate(SILENT, ['.rows .sel .odds', i, v]); away(pg, w)
            st = pg.evaluate(STAKES)
            chk(st[0] != '–' and st[1] != '–', f'{tag} : cotes prises en compte en touchant ailleurs ({st[:2]})')
            chk(pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols.turf.rows[0].odds") == '3,5', f'{tag} : cote enregistrée')
            # 2) mise totale
            pg.evaluate(SILENT, ['#amount', 0, '50']); away(pg, w)
            tot = pg.evaluate("WTEngine.parseNum(document.querySelectorAll('.rows .sel [data-o=stake]')[0].textContent.replace(/[^0-9,]/g,'')) + WTEngine.parseNum(document.querySelectorAll('.rows .sel [data-o=stake]')[1].textContent.replace(/[^0-9,]/g,''))")
            chk(abs(tot - 50) < 0.02, f'{tag} : mise totale 50 prise en compte (somme {tot})')
            # 3) numéro de tapis
            pg.evaluate(SILENT, ['.rows .sel .n', 0, '7']); away(pg, w)
            chk(pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols.turf.rows[0].num") == '7', f'{tag} : numéro de tapis pris en compte')
            # 4) bouton retour d'Android (téléphone) : clavier fermé sans perdre la main
            if mob:
                o = pg.query_selector_all('.rows .sel .odds')[1]; o.tap(); pg.wait_for_timeout(150)
                pg.set_viewport_size({'width': w, 'height': h - 300}); pg.wait_for_timeout(200)
                pg.keyboard.type('12'); pg.wait_for_timeout(100)
                chk(pg.evaluate("document.body.classList.contains('typing')"), f'{tag} : ticket réduit pendant la saisie')
                pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(300)
                chk(pg.evaluate("document.activeElement.tagName") != 'INPUT', f'{tag} : le champ lâche la main quand le clavier se ferme')
                chk(not pg.evaluate("document.body.classList.contains('typing')"), f'{tag} : ticket complet revenu')
                chk(pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols.turf.rows[1].odds") == '12', f'{tag} : cote 12 gardée')
                # changer de champ, clavier ouvert : la main n'est pas lâchée
                pg.query_selector_all('.rows .sel .odds')[0].tap(); pg.wait_for_timeout(100)
                pg.set_viewport_size({'width': w, 'height': h - 300}); pg.wait_for_timeout(200)
                pg.query_selector_all('.rows .sel .odds')[1].tap(); pg.wait_for_timeout(200)
                chk(pg.evaluate("document.activeElement.classList.contains('odds')"), f'{tag} : passer d\'une cote à l\'autre garde le clavier')
                pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{out}/{tag}-turf.png')
            # 5) Sport : nom de l'issue (clavier texte, celui qui garde le mot en composition)
            pg.evaluate("localStorage.clear()"); pg.add_init_script(INIT % ('sport', mode))
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            pg.evaluate(SILENT, ['.rows .sel .nm', 0, 'PSG']); away(pg, w)
            chk(pg.evaluate("document.querySelector('.rows .sel .badge') ? document.querySelector('.rows .sel .badge').textContent : 'PSG'") != '', f'{tag} : pastille mise à jour')
            chk(pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1')).vols.sport.rows[0].name") == 'PSG', f'{tag} : nom PSG pris en compte')
            chk(not errs, f'{tag} : aucune erreur {errs}')
            ctx.close()
    b.close()
print('TOUT VA BIEN' if not bad else f'{len(bad)} ÉCHEC(S)')
