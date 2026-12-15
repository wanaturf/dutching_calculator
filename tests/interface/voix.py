# Essai « dicter la liste » : lecture des phrases (FR/EN, Turf/Sport, 3,5 / 3,45 / 5/2 / +150) et panneau.
# Usage : python tests/interface/voix.py site
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, info=''):
    print(('OK  ' if ok else 'ÉCHEC ') + name, '' if ok else info)
    if not ok: fails.append(name)
# (phrase, volet, format, lignes attendues [(étiquette, cote)], mise, gain visé)
CASES = [
  ('numéro 3 à 4,5, numéro 7 à 12, mise 100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None),
  ('numéro 3 à 4,5 numéro 7 à 5 contre 2 mise 100', 'turf', 'tenth', [('3', '4,5'), ('7', '3,5')], 100, None),
  ('n°3 à 4.5 et le 12 à 8 pour 50 €', 'turf', 'tenth', [('3', '4,5'), ('12', '8')], 50, None),
  ('numéro un à trois virgule cinq numéro deux à six mise vingt euros', 'turf', 'tenth', [('1', '3,5'), ('2', '6')], 20, None),
  ('3 à 4 7 à 5 gain visé 50', 'turf', 'tenth', [('3', '4'), ('7', '5')], None, 50),
  ('numéro 3 à 5 contre 2, numéro 7 à 9 contre 4, mise 20', 'turf', 'frac', [('3', '5/2'), ('7', '9/4')], 20, None),
  ('number 3 at 5 to 2, number 7 at evens, stake 20 pounds', 'turf', 'frac', [('3', '5/2'), ('7', '1/1')], 20, None),
  ('number 4 at 7, number 9 at 11/4, stake £10', 'turf', 'frac', [('4', '7/1'), ('9', '11/4')], 10, None),
  ('number three at five to two number eight at twelve to one stake fifty', 'turf', 'frac', [('3', '5/2'), ('8', '12/1')], 50, None),
  ('number 3 at plus 250 number 7 at minus 120 stake 50 dollars', 'turf', 'us', [('3', '+250'), ('7', '−120')], 50, None),
  ('number 2 at +150, number 5 at 900, stake 100', 'turf', 'us', [('2', '+150'), ('5', '+900')], 100, None),
  ('PSG 2,10, nul 3,40, Marseille 3,60, mise 50', 'sport', 'hundredth', [('PSG', '2,10'), ('Nul', '3,40'), ('Marseille', '3,60')], 50, None),
  ('PSG à 2,1 match nul à 3,4 OM à 3,6 mise 50', 'sport', 'hundredth', [('PSG', '2,10'), ('Nul', '3,40'), ('OM', '3,60')], 50, None),
  ('Arsenal 11 to 10, draw 12 to 5, Chelsea 13 to 5, stake 50', 'sport', 'frac', [('Arsenal', '11/10'), ('Draw', '12/5'), ('Chelsea', '13/5')], 50, None),
  ('Lakers plus 110 Celtics minus 130 stake 100', 'sport', 'us', [('Lakers', '+110'), ('Celtics', '−130')], 100, None),
  ('Real Madrid 1,85 Manchester City 4,2 target 30', 'sport', 'hundredth', [('Real Madrid', '1,85'), ('Manchester City', '4,20')], None, 30),
  ('2-1 à 8,5 1-1 à 6,5 3-1 à 12 mise 30', 'sport', 'hundredth', [('2-1', '8,50'), ('1-1', '6,50'), ('3-1', '12,00')], 30, None),
  ('numéro 5 à 3 contre 2', 'turf', 'hundredth', [('5', '2,50')], None, None),
  ('numéro 6 à 1,005', 'turf', 'tenth', [], None, None),
  ('Nummer 3 auf 4,5, Nummer 7 auf 12, Einsatz 100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'de'),
  ('numero 3 a 4,5 numero 7 a più 900 puntata 50', 'turf', 'us', [('3', '+350'), ('7', '+900')], 50, None, 'it'),
  ('Madrid 2,10 empate 3,40 Barça 3,60 apuesta 50', 'sport', 'hundredth', [('Madrid', '2,10'), ('Empate', '3,40'), ('Barça', '3,60')], 50, None, 'es'),
  ('nummer 3 på 4,5 nummer 7 på 12 insats 100 kronor', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'sv'),
  ('nummer 3 på 5/2 nummer 7 på 9/4 innsats 20', 'turf', 'frac', [('3', '5/2'), ('7', '9/4')], 20, None, 'nb'),
  ('3號 4.5，7號 12，投注100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'zh'),
  ('傑志 2.10，和局 3.40，東方 3.60，投注 50', 'sport', 'hundredth', [('傑志', '2,10'), ('和局', '3,40'), ('東方', '3,60')], 50, None, 'zh'),
  ('number 2 at 3.5 number 4 at 6 stake 1,000', 'turf', 'tenth', [('2', '3,5'), ('4', '6')], 1000, None),
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(locale='fr-FR', w=390, h=844, scheme='dark', store=None):
        ctx = b.new_context(locale=locale, viewport={'width': w, 'height': h}, color_scheme=scheme)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        init = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');"
        if store: init += "if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wanaturf.v1', %r);}" % store
        pg.add_init_script(init)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg._errs = errs
        return pg
    pg = page()
    for c in CASES:
        txt, vol, fmt, rows, tot, tgt = c[:6]
        lang = c[6] if len(c) > 6 else 'en' if any(w in txt for w in ('number', 'stake', 'draw', 'Lakers', 'target')) else 'fr'
        r = pg.evaluate("([t, v, f, l]) => { const o = window.__S || null; return window.__parseVoice(t, { vol: v, fmt: f, lang: l }); }", [txt, vol, fmt, lang])
        got = [(x['lab'], x['odds']) for x in r['rows']]
        ok = got == rows and r['total'] == tot and r['target'] == tgt
        check(f'« {txt} » ({vol}, {fmt})', ok, json.dumps(r, ensure_ascii=False))
    # panneau : sans reconnaissance vocale (Chromium sans micro) on tape la phrase, puis « Remplir la liste »
    shots = sys.argv[2] if len(sys.argv) > 2 else None
    for w, h, scheme in ((360, 740, 'dark'), (390, 844, 'light'), (1024, 768, 'dark'), (1440, 900, 'light')):
        pg = page(w=w, h=h, scheme=scheme)
        pg.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg.wait_for_timeout(100)
        if scheme == 'light': pg.evaluate("document.documentElement.dataset.mode='light'")
        pg.click('#voiceBtn'); pg.wait_for_timeout(200)
        pg.fill('#vcText', 'numéro 3 à 4,5, numéro 7 à 5 contre 2, numéro 11 à 9, mise 100 euros'); pg.wait_for_timeout(100)
        if shots: pg.screenshot(path=f'{shots}/panneau-{w}-{scheme}.png')
        chips = pg.eval_on_selector_all('#vcList li', 'l => l.map(x => x.textContent)')
        check(f'aperçu {w}', len(chips) == 4, chips)
        ov = pg.evaluate("() => { const s = document.getElementById('voiceSheet').getBoundingClientRect(); return s.left >= 0 && s.right <= innerWidth + 0.5 && s.top >= 0; }")
        check(f'panneau dans l’écran {w}', ov)
        pg.click('#vcGo'); pg.wait_for_timeout(250)
        st = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { rows: v.rows.map(r => [r.num, r.odds]), total: v.total, mode: v.mode }; }")
        check(f'liste remplie {w}', st['rows'][:3] == [['3', '4,5'], ['7', '3,5'], ['11', '9']] and st['total'] == '100' and st['mode'] == 'stake', st)
        if shots: pg.screenshot(path=f'{shots}/rempli-{w}-{scheme}.png')
        check(f'sans erreur {w}', not pg._errs, pg._errs)
print('TOUT VA BIEN' if not fails else f'{len(fails)} échec(s)')
