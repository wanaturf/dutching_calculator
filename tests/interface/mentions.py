# Mentions légales et confidentialité. Usage : python tests/interface/mentions.py site <dossier_captures>
# Vérifie : entrée des Réglages (téléphone), lien du pied de page (PC), fenêtre lisible en 8 langues, Échap, rien ne déborde.
import sys, os, threading, http.server, functools, json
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
def setlang(pg, lang):
    pg.evaluate(f"""(()=>{{const c=s=>document.querySelector(s).click();c('#regBtn');c('#regList [data-reg=FR]');c('#langBtn');c('#regList [data-lang={lang}]');c('#sheetClose')}})()"""); pg.wait_for_timeout(60)
OVER = """(sel)=>{const W=document.documentElement.clientWidth;return [...document.querySelectorAll(sel+', '+sel+' *')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().right>W+0.5||e.scrollWidth>e.clientWidth+1)).map(e=>e.id||e.className).slice(0,4)}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    pg = page(b, 360, 740, 'dark', 1)
    for lg in ['fr','en','de','it','es','sv','nb','zh']:
        setlang(pg, lg)
        pg.click('.gear'); pg.wait_for_timeout(120); pg.click('#lgBtn'); pg.wait_for_timeout(100)
        n = pg.evaluate("document.querySelectorAll('#lgBody h3').length")
        if n < 10: fails.append(('sections', lg, n))
        o = pg.evaluate(OVER, '#lgSheet')
        if o: fails.append(('déborde', lg, o))
        if pg.evaluate("!document.getElementById('sheet').hidden"): fails.append(('réglages dessous', lg))
        pg.keyboard.press('Escape'); pg.wait_for_timeout(100)
        if pg.evaluate("document.getElementById('lgSheet').hidden && !document.getElementById('sheet').hidden") is not True: fails.append(('échap', lg))
        pg.click('#sheetClose'); pg.wait_for_timeout(100)
    pg.close()
    for w, h, sc in ((360, 740, 'dark'), (390, 844, 'light')):
        pg = page(b, w, h, sc)
        pg.click('.gear'); pg.wait_for_timeout(200); pg.evaluate("document.getElementById('sheet').scrollTop = 9999"); pg.wait_for_timeout(100)
        pg.screenshot(path=f'{out}/tel-{w}-{sc}-reglages.png')
        pg.click('#lgBtn'); pg.wait_for_timeout(200); pg.screenshot(path=f'{out}/tel-{w}-{sc}-fenetre.png')
        pg.evaluate("document.getElementById('lgSheet').scrollTop = 9999"); pg.wait_for_timeout(100); pg.screenshot(path=f'{out}/tel-{w}-{sc}-fenetre-bas.png')
        pg.close()
    for w, h, sc in ((1024, 768, 'light'), (1440, 900, 'dark')):
        pg = page(b, w, h, sc)
        if pg.evaluate("!document.getElementById('lgLine').offsetParent"): fails.append(('lien pc absent', w))
        pg.evaluate("window.scrollTo(0, document.body.scrollHeight)"); pg.wait_for_timeout(200)
        pg.screenshot(path=f'{out}/pc-{w}-{sc}-bas.png')
        pg.click('#lgLine'); pg.wait_for_timeout(200); pg.screenshot(path=f'{out}/pc-{w}-{sc}-fenetre.png')
        if pg.evaluate(OVER, '#lgSheet'): fails.append(('déborde pc', w))
        pg.close()
    pg = page(b, 390, 844, 'light'); setlang(pg, 'en'); pg.click('.gear'); pg.wait_for_timeout(150); pg.click('#lgBtn'); pg.wait_for_timeout(200)
    pg.screenshot(path=f'{out}/tel-390-en.png'); pg.close()
    b.close()
print(json.dumps({'echecs': len(fails) + len(errs), 'fails': fails, 'errs': errs[:5]}, ensure_ascii=False))
