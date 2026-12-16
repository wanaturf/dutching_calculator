# Région, détection, monnaies et formats de cote (anglais 5/2, américain +150) : 1.9.
# Usage : python tests/interface/region.py site
import os, sys, threading, http.server, functools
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
ST = "() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol] || {}; return { reg: s.reg, lang: s.lang, cur: s.cur, theme: s.theme, turf: (s.vols.turf || {}).oddsFmt, sport: (s.vols.sport || {}).oddsFmt, html: document.documentElement.lang, mode: document.documentElement.dataset.mode }; }"
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(locale='fr-FR', w=390, scheme='dark', store=None):
        ctx = b.new_context(locale=locale, viewport={'width': w, 'height': 844}, color_scheme=scheme)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        init = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
        if store: init += "if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wanaturf.v1', %r);}" % store
        pg.add_init_script(init)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.evaluate("window.dispatchEvent(new Event('pagehide'))")
        pg._errs = errs
        return pg
    def state(pg):
        pg.evaluate("document.querySelector('#tabbar button[data-vol=sport]').click()"); pg.wait_for_timeout(100)
        pg.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg.wait_for_timeout(100)
        return pg.evaluate(ST)
    # 1. détection au premier lancement
    exp = {'fr-FR': ('FR', 'fr', 'EUR', 'tenth', 'hundredth'), 'en-GB': ('GB', 'en', 'GBP', 'frac', 'frac'), 'en-US': ('US', 'en', 'USD', 'frac', 'us'),
           'sv-SE': ('SE', 'sv', 'KR', 'hundredth', 'hundredth'), 'de-CH': ('CH', 'de', 'CHF', 'tenth', 'hundredth'), 'fr-CA': ('CA', 'fr', 'USD', 'hundredth', 'hundredth'),
           'zh-HK': ('HK', 'zh', 'HKD', 'tenth', 'hundredth'), 'nb': ('NO', 'nb', 'KR', 'hundredth', 'hundredth'), 'ja-JP': ('XX', 'en', 'EUR', 'hundredth', 'hundredth'), 'en-IE': ('IE', 'en', 'EUR', 'frac', 'frac')}
    for loc, e in exp.items():
        pg = page(loc, scheme='light'); s = state(pg)
        got = (s['reg'], s['lang'], s['cur'], s['turf'], s['sport'])
        check(f'détection {loc}', got == e and s['theme'] == 'system' and s['mode'] == 'light' and s['html'] == {'zh': 'zh-HK'}.get(e[1], e[1]), (got, s))
        pg.context.close()
    # 2. ancien enregistrement (1.8) sans région : rien ne change
    old = '{"v":3,"vol":"turf","lang":"en","cur":"GBP","theme":"light","vols":{"turf":{"oddsFmt":"hundredth","mode":"stake","total":"50","target":"","commOn":true,"rate":"5","rows":[{"odds":"3.45"},{"odds":"5"}]}}}'
    pg = page('sv-SE', store=old); s = state(pg)
    check('ancien enregistrement gardé', (s['reg'], s['lang'], s['cur'], s['theme'], s['turf'], s['sport']) == ('FR', 'en', 'GBP', 'light', 'hundredth', 'hundredth'), s)
    check('ancien enregistrement : cotes gardées', pg.eval_on_selector_all('.rows .odds', 'l => l.map(x => x.value)')[:2] == ['3.45', '5'])
    pg.context.close()
    # 3. cotes anglaises : saisie, calcul identique au décimal, − et +
    pg = page('fr-FR')
    check('France : ouverture sur Paris sportifs', pg.evaluate("document.documentElement.dataset.vol") == 'sport')
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150)
    stakes = lambda: pg.eval_on_selector_all('.rows .sel [data-o=stake]', 'l => l.map(x => x.textContent)')
    odds = pg.query_selector_all('.rows .odds')
    for o, v in zip(odds, ['3,5', '8', '3,75']): o.fill(v)
    ref = stakes()[:3]
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#sheet button[data-set=oddsFmt][data-val=frac]'); pg.click('#sheetClose'); pg.wait_for_timeout(100)
    vals = pg.eval_on_selector_all('.rows .odds', 'l => l.map(x => x.value)')
    check('conversion 3,5 / 8 / 3,75 → 5/2 / 7/1 / 11/4', vals[:3] == ['5/2', '7/1', '11/4'], vals)
    check('mêmes mises en fractions', stakes()[:3] == ref, (stakes(), ref))
    o = pg.query_selector_all('.rows .odds')[0]; o.fill(''); o.type('5,2')
    check('la virgule écrit « / »', o.input_value() == '5/2', o.input_value())
    check('mises inchangées après saisie 5,2', stakes()[:3] == ref)
    o.fill(''); o.type('5,')
    pg.wait_for_timeout(50)
    err = pg.eval_on_selector('.rows .sel', 'a => a.querySelector("[data-o=err]").textContent')
    check('cote incomplète « 5/ » signalée', '5/2' in err, err)
    o.fill('5/2')
    pl = pg.query_selector_all('.rows .sel')[0].query_selector_all('.ob[data-k=odds]')
    pl[1].click(); check('+ : 5/2 → 11/4', o.input_value() == '11/4', o.input_value())
    pl[0].click(); pl[0].click(); check('− − : 11/4 → 9/4', o.input_value() == '9/4', o.input_value())
    e4 = pg.query_selector_all('.rows .odds')[3]; pg.query_selector_all('.rows .sel')[3].query_selector_all('.ob[data-k=odds]')[1].click()
    check('+ sur cote vide → 1/1', e4.input_value() == '1/1', e4.input_value())
    e4.focus(); pg.keyboard.press('Shift+ArrowUp'); check('Maj+flèche : 10 pas (1/1 → 2/1)', e4.input_value() == '2/1', e4.input_value())
    e4.fill('evs'); check('« evs » accepté', pg.query_selector_all('.rows .sel')[3].eval_on_selector('[data-o=stake]', 'x => x.textContent') not in ('–', ''))
    e4.fill('999/1'); check('999/1 : + grisé', pg.query_selector_all('.rows .sel')[3].query_selector_all('.ob[data-k=odds]')[1].is_disabled())
    e4.fill('10/11'); check('5 caractères : texte réduit', 'long' in e4.get_attribute('class'))
    # 4. américain
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#sheet button[data-set=oddsFmt][data-val=us]'); pg.click('#sheetClose'); pg.wait_for_timeout(100)
    vals = pg.eval_on_selector_all('.rows .odds', 'l => l.map(x => x.value)')
    check('conversion → américain (9/4, 7/1, 11/4, 10/11)', vals == ['+225', '+700', '+275', '−110'], vals)
    o = pg.query_selector_all('.rows .odds')[0]; o.fill(''); o.type(',200'); check('la virgule écrit « − »', o.input_value() == '−200', o.input_value())
    o.type(','); check('deuxième virgule : retour au +', o.input_value() == '200', o.input_value())
    o.fill('+150'); ref2 = stakes()[0]
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#sheet button[data-set=oddsFmt][data-val=hundredth]'); pg.click('#sheetClose'); pg.wait_for_timeout(100)
    vals = pg.eval_on_selector_all('.rows .odds', 'l => l.map(x => x.value)')
    check('conversion → centièmes', vals == ['2,50', '8,00', '3,75', '1,91'], vals)
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#sheet button[data-set=oddsFmt][data-val=us]'); pg.click('#sheetClose'); pg.wait_for_timeout(100)
    o = pg.query_selector_all('.rows .odds')[0]; o.fill('50')
    err = pg.eval_on_selector('.rows .sel', 'a => a.querySelector("[data-o=err]").textContent')
    check('américain sous 100 refusé', '+150' in err, err)
    o.fill('+150'); check('+150 = 2,5 (même mise)', stakes()[0] == ref2, (stakes()[0], ref2))
    # 5. changer de région : langue, monnaie, cotes des deux volets
    pg.click('.gear'); pg.click('#regBtn'); pg.wait_for_timeout(100)
    n = pg.eval_on_selector_all('#regList button', 'l => l.length'); check('16 régions', n == 16, n)
    pg.click('#regList button[data-reg=GB]'); pg.wait_for_timeout(100)
    check('liste refermée, réglages ouverts', pg.is_hidden('#regSheet') and pg.is_visible('#sheet'))
    hint = pg.text_content('#regHint'); check('plus « détectée » après un choix', 'Detected' not in hint and 'sets the language' in hint.lower(), hint)
    pg.click('#sheetClose')
    s = state(pg); check('Royaume-Uni : en, £, 5/2 partout', (s['reg'], s['lang'], s['cur'], s['turf'], s['sport']) == ('GB', 'en', 'GBP', 'frac', 'frac'), s)
    vals = pg.eval_on_selector_all('.rows .odds', 'l => l.map(x => x.value)')
    check('cotes converties en fractions', vals[:4] == ['3/2', '7/1', '11/4', '10/11'], vals)
    st = stakes()[0]; check('mise en livres', st.startswith('£'), st)
    # 6. monnaies
    for cur, want in (('KR', ' kr'), ('CHF', 'CHF '), ('USD', '$')):
        pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click(f'#sheet button[data-set=cur][data-val={cur}]'); pg.click('#sheetClose'); pg.wait_for_timeout(50)
        st = stakes()[0]; check(f'monnaie {cur} : {st}', want.replace(' ', ' ') in st or want in st, st)
    pg.click('.gear'); pg.click('#sheet [data-acc=loc]'); pg.click('#langBtn'); pg.click('#regList [data-lang=fr]'); pg.click('#sheet button[data-set=cur][data-val=CHF]'); pg.click('#sheetClose')
    st = stakes()[0]; check(f'CHF en français : {st}', st.endswith(' CHF') and ',' in st, st)
    check('aucune erreur', not pg._errs, pg._errs)
    pg.context.close()
    # 7. PC : un seul bouton dans l'en-tête, même panneau
    pg = page('fr-FR', w=1440)
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150)
    sm = pg.text_content('#prefSum'); check('PC : résumé « France · € · 3,5 »', sm == 'France · € · 3,5', sm)
    pg.click('#prefBtn'); check('PC : panneau ouvert', pg.is_visible('#sheet')); pg.click('#sheet [data-acc=loc]')
    pg.click('#sheet button[data-set=oddsFmt][data-val=frac]'); sm = pg.text_content('#prefSum'); check('PC : résumé suit', sm == 'France · € · 5/2', sm)
    pg.keyboard.press('Escape'); check('PC : Échap ferme', pg.is_hidden('#sheet'))
    check('PC : aucune erreur', not pg._errs, pg._errs)
    b.close()
print('TOUT VA BIEN' if not fails else 'IL Y A DES ÉCHECS : ' + ', '.join(fails))
