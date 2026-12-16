# Mention « 18+ · Jeu responsable » (1.39). Usage : python tests/interface/jeu-responsable.py site <dossier_captures>
# Vérifie : ligne 18+ en bas (téléphone et PC), entrée des Réglages, fenêtre d'aide selon la Région, 8 langues, rien ne déborde.
import sys, os, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
errs, fails = [], []
def page(b, w, h, scheme, dsf=2):
    pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=dsf, color_scheme=scheme)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');")
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    return pg
def setreg(pg, reg, lang):
    # par l'interface : Réglages > Région, puis Langue ; les fonctions de l'appli ne sont pas globales
    pg.evaluate(f"""(()=>{{const c=s=>document.querySelector(s).click();c('#regBtn');c('#regList [data-reg={reg}]');c('#langBtn');c('#regList [data-lang={lang}]');c('#sheetClose')}})()"""); pg.wait_for_timeout(60)
OVER = """(sel)=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll(sel+', '+sel+' *')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>W+0.5||e.scrollWidth>e.clientWidth+1)).map(e=>e.id||e.className).slice(0,4)}"""
REGS = ['FR','BE','CH','GB','IE','US','CA','AU','HK','SE','NO','DK','DE','IT','ES','XX']
LANGS = ['fr','en','de','it','es','sv','nb','zh']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    # 1. téléphone : toutes les langues et régions, rien ne déborde (360 px)
    pg = page(b, 360, 740, 'dark', 1)
    for lg in LANGS:
        for rg in REGS:
            setreg(pg, rg, lg)
            o = pg.evaluate(OVER, '.foot')
            if o: fails.append(('ligne', lg, rg, o))
            pg.evaluate("document.getElementById('rgLine').click()")
            o = pg.evaluate(OVER, '#rgSheet')
            if o: fails.append(('fenetre', lg, rg, o))
            h = pg.evaluate("[document.getElementById('rgName').textContent, document.getElementById('rgCall').hidden?'':document.getElementById('rgCall').href, document.getElementById('rgAge3').textContent]")
            if not h[0]: fails.append(('nom vide', lg, rg))
            if pg.evaluate("document.getElementById('rgAge4').textContent") != h[2]: fails.append(('âge pastille', lg, rg))
            pg.evaluate("document.getElementById('rgClose').click()")
    # Échap et voile
    setreg(pg, 'FR', 'fr'); pg.click('#rgHead'); pg.wait_for_timeout(100); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    if pg.evaluate("!document.getElementById('rgSheet').hidden || !document.getElementById('scrim').hidden"): fails.append('echap')
    pg.click('.gear'); pg.wait_for_timeout(150); pg.click('#rgBtn'); pg.wait_for_timeout(100); pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
    if pg.evaluate("document.getElementById('rgSheet').hidden && !document.getElementById('sheet').hidden") is not True: fails.append('echap depuis Réglages')
    pg.close()
    # 2. captures
    for w, h, sc in ((360, 740, 'dark'), (390, 844, 'light'), (390, 844, 'dark'), (360, 740, 'light')):
        pg = page(b, w, h, sc)
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(250)
        pg.screenshot(path=f'{out}/tel-{w}-{sc}-bas.png')
        pg.click('#rgHead'); pg.wait_for_timeout(200); pg.screenshot(path=f'{out}/tel-{w}-{sc}-fenetre.png'); pg.keyboard.press('Escape')
        pg.click('.gear'); pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('sheet').scrollTop = 9999"); pg.wait_for_timeout(100)
        pg.screenshot(path=f'{out}/tel-{w}-{sc}-reglages.png'); pg.close()
    for reg, lg in (('GB', 'en'), ('US', 'en'), ('HK', 'zh'), ('DE', 'de')):
        pg = page(b, 360, 740, 'dark'); setreg(pg, reg, lg); pg.click('#rgHead'); pg.wait_for_timeout(200)
        pg.screenshot(path=f'{out}/tel-360-{reg}-{lg}.png'); pg.close()
    for w, h, sc in ((1024, 768, 'light'), (1440, 900, 'dark'), (1024, 768, 'dark'), (1440, 900, 'light')):
        pg = page(b, w, h, sc)
        o = pg.evaluate(OVER, '.foot')
        if o: fails.append(('pc', w, o))
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(200)
        pg.screenshot(path=f'{out}/pc-{w}-{sc}-bas.png')
        pg.click('#rgLine'); pg.wait_for_timeout(200); pg.screenshot(path=f'{out}/pc-{w}-{sc}-fenetre.png'); pg.close()
    b.close()
print({'erreurs': errs[:5], 'echecs': fails[:10], 'ok': not errs and not fails})
