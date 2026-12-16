# Inciter à installer l'appli (1.57) : fenêtre après le 1er calcul, guide iPhone, entrée Réglages, rappels, PC et appli installée exclus.
# Usage : python tests/interface/installer.py site <dossier_captures>
import os, sys, threading, http.server, functools, json, time
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
UA = {'ig-ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0 (iPhone14,5; iOS 18_0; fr_FR; fr; scale=3.00; 1170x2532)',
      'fb-android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/450.0.0.0;]',
      'chrome-ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.0.0 Mobile/15E148 Safari/604.1',
      'firefox-ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/133.0 Mobile/15E148 Safari/605.1.15',
      'opera-ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 OPiOS/5.0 Mobile/15E148 Safari/604.1',
      'samsung': 'Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/27.0 Chrome/125.0.0.0 Mobile Safari/537.36',
      'firefox': 'Mozilla/5.0 (Android 14; Mobile; rv:133.0) Gecko/133.0 Firefox/133.0',
      'android': 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
      'ios': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'}
FAKE_BIP = """addEventListener('load',()=>setTimeout(()=>{const e=new Event('beforeinstallprompt');e.prompt=()=>{window.__prompted=(window.__prompted||0)+1};
  e.userChoice=Promise.resolve({outcome:window.__accept?'accepted':'dismissed'});dispatchEvent(e)},50));"""
res, fails = {}, []
def check(name, cond):
    res[name] = bool(cond)
    if not cond: fails.append(name)
def page(b, kind, w=390, mode='dark', mem=None, extra='', lang=None):
    h = 844 if w < 1024 else 900
    pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 1024 else 1, color_scheme=mode,
                    is_mobile=w < 1024, has_touch=w < 1024, user_agent=UA[kind] if kind else None)
    pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)))
    init = "localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');"
    if mem is not None: init += f"localStorage.setItem('wanaturf.install',{json.dumps(mem)});"
    else: init += "localStorage.removeItem('wanaturf.install');"
    pg.add_init_script(init + (FAKE_BIP if kind == 'android' else '') + extra)
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    if lang:
        pg.click('.gear' if w < 1024 else '#prefBtn'); pg.click('[data-acc=loc]'); pg.click('#langBtn'); pg.wait_for_timeout(200)
        pg.click(f'#regList [data-lang={lang}]'); pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('regSheet').hidden||document.getElementById('regClose').click()"); pg.click('#sheetClose'); pg.wait_for_timeout(200)
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(200)
    return pg
def fill(pg, n=3):
    for i, o in enumerate(pg.query_selector_all('.rows .sel .odds')[:n]):
        o.fill(['3.5', '4.2', '6.8'][i]); o.dispatch_event('input')
    pg.evaluate("document.activeElement&&document.activeElement.blur();scrollTo(0,0)")
vis = lambda pg, sel: pg.evaluate(f"(()=>{{const e=document.querySelector('{sel}');return !!e&&!e.hidden&&e.getBoundingClientRect().height>0}})()")
mem = lambda pg: pg.evaluate("localStorage.getItem('wanaturf.install')")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    # Android : rien avant le calcul, fenêtre après ; « Installer » appelle la fenêtre du navigateur ; refus compté
    pg = page(b, 'android'); pg.wait_for_timeout(4500)
    check('android: rien avant le 1er calcul', not vis(pg, '#instDlg'))
    fill(pg); pg.wait_for_timeout(4500)
    check('android: fenêtre après le 1er calcul', vis(pg, '#instDlg'))
    check('android: texte Play Store', 'Play Store' in pg.inner_text('#idSub'))
    pg.click('#idGo'); pg.wait_for_timeout(300)
    check('android: prompt() appelé', pg.evaluate('window.__prompted') == 1)
    check('android: fenêtre fermée', not vis(pg, '#instDlg') and not vis(pg, '#scrim'))
    check('android: refus compté (n=1)', json.loads(mem(pg))['n'] == 1)
    check('android: entrée Réglages présente', pg.evaluate("!document.getElementById('instBtn').hidden"))
    check('android: aucune erreur', not pg.errs); pg.close()
    # Android : « Plus tard » → n=1 ; refus récent → pas de fenêtre ; 3 refus → jamais
    pg = page(b, 'android'); fill(pg); pg.wait_for_timeout(4500); pg.click('#idLater'); pg.wait_for_timeout(200)
    check('plus tard: n=1', json.loads(mem(pg))['n'] == 1 and not vis(pg, '#scrim')); pg.close()
    now = int(time.time() * 1000)
    for label, m, want in (('refus il y a 1 jour', {'n': 1, 't': now - 864e5}, False), ('refus il y a 4 jours', {'n': 1, 't': now - 4 * 864e5}, True),
                           ('2 refus il y a 4 jours', {'n': 2, 't': now - 4 * 864e5}, False), ('2 refus il y a 8 jours', {'n': 2, 't': now - 8 * 864e5}, True),
                           ('3 refus il y a 30 jours', {'n': 3, 't': now - 30 * 864e5}, False), ('ancienne valeur (date seule) il y a 1 jour', str(int(now - 864e5)), False)):
        pg = page(b, 'android', mem=m if isinstance(m, str) else json.dumps(m)); fill(pg); pg.wait_for_timeout(4500)
        check('rappel: ' + label, vis(pg, '#instDlg') == want); pg.close()
    # Android : installation acceptée → entrée Réglages masquée
    pg = page(b, 'android', extra='window.__accept=1;'); fill(pg); pg.wait_for_timeout(4500); pg.click('#idGo'); pg.wait_for_timeout(300)
    check('android accepté: entrée Réglages masquée', pg.evaluate("document.getElementById('instBtn').hidden")); pg.close()
    # Android sans fenêtre du navigateur (ex. déjà refusée par Chrome) : pas de fenêtre auto, l'entrée Réglages ouvre le guide Android
    pg = page(b, None, extra="Object.defineProperty(navigator,'userAgent',{get:()=>'" + UA['android'] + "'});")
    fill(pg); pg.wait_for_timeout(4500)
    check('android sans prompt: pas de fenêtre auto', not vis(pg, '#instDlg'))
    pg.click('.gear'); pg.wait_for_timeout(300); pg.click('#instBtn'); pg.wait_for_timeout(300)
    check('android sans prompt: guide menu ⋮', vis(pg, '#instGuide') and 'menu' in pg.inner_text('#igSteps'))
    pg.click('#igOk'); pg.wait_for_timeout(200)
    check('guide depuis Réglages: retour aux Réglages', vis(pg, '#sheet') and not vis(pg, '#instGuide')); pg.close()
    # iPhone : fenêtre puis guide ; « J'ai compris » ferme tout ; refus non compté quand on ouvre le guide
    pg = page(b, 'ios'); fill(pg); pg.wait_for_timeout(4500)
    check('iphone: fenêtre après le 1er calcul', vis(pg, '#instDlg') and 'App Store' in pg.inner_text('#idSub'))
    pg.click('#idGo'); pg.wait_for_timeout(300)
    check('iphone: guide ouvert', vis(pg, '#instGuide') and not vis(pg, '#instDlg') and 'iPhone' in pg.inner_text('#igTitle'))
    check('iphone: guide « Sur l’écran d’accueil »', 'Sur l’écran d’accueil' in pg.inner_text('#igSteps'))
    pg.click('#igOk'); pg.wait_for_timeout(200)
    check('iphone: tout fermé', not vis(pg, '#instGuide') and not vis(pg, '#scrim'))
    check('iphone: aucune erreur', not pg.errs); pg.close()
    # iPhone déjà installé (navigator.standalone) : ni fenêtre ni entrée
    pg = page(b, 'ios', extra="Object.defineProperty(navigator,'standalone',{get:()=>true});"); fill(pg); pg.wait_for_timeout(4500)
    check('installée: pas de fenêtre', not vis(pg, '#instDlg'))
    check('installée: pas d’entrée Réglages', pg.evaluate("document.getElementById('instBtn').hidden")); pg.close()
    # PC : ni fenêtre ni entrée
    pg = page(b, None, w=1440); fill(pg); pg.wait_for_timeout(4500)
    check('PC: pas de fenêtre', not vis(pg, '#instDlg'))
    check('PC: pas d’entrée Réglages', pg.evaluate("document.getElementById('instBtn').hidden"))
    check('PC: aucune erreur', not pg.errs); pg.close()
    # 1.59 : navigateurs intégrés et inconnus : fenêtre « Ouvre Equilibet dans Safari / Chrome » + Copier le lien
    for kind, b_, app in (('ig-ios', 'Safari', 'Instagram'), ('fb-android', 'Chrome', 'Facebook')):
        pg = page(b, kind); fill(pg); pg.wait_for_timeout(4500)
        check(f'{kind}: fenêtre « ouvrir dans »', vis(pg, '#instDlg') and pg.inner_text('#idTitle') == f'Ouvre Equilibet dans {b_}' and app in pg.inner_text('#idSub'))
        check(f'{kind}: étapes et Copier le lien', vis(pg, '#idSteps') and vis(pg, '#idCopy') and not vis(pg, '#idList') and pg.inner_text('#idGo') == f'Ouvrir dans {b_}')
        pg.click('#idLater'); pg.wait_for_timeout(200)
        pg.click('.gear'); pg.wait_for_timeout(300)
        check(f'{kind}: Réglages « Ouvre Equilibet dans »', f'Ouvre Equilibet dans {b_}' in pg.inner_text('#instBtn'))
        pg.click('#instBtn'); pg.wait_for_timeout(300)
        check(f'{kind}: depuis Réglages, même fenêtre', vis(pg, '#instDlg') and not vis(pg, '#sheet'))
        pg.click('#idClose'); pg.wait_for_timeout(200)
        check(f'{kind}: retour aux Réglages, refus non compté', vis(pg, '#sheet') and json.loads(mem(pg))['n'] == 1)
        check(f'{kind}: aucune erreur', not pg.errs); pg.close()
    pg = page(b, 'opera-ios'); fill(pg); pg.wait_for_timeout(4500)
    check('navigateur inconnu: copier le lien', vis(pg, '#instDlg') and 'Ce navigateur' in pg.inner_text('#idSub') and 'Copie le lien' in pg.inner_text('#idSteps')); pg.close()
    # Guide adapté au navigateur
    for kind, want, auto in (('chrome-ios', 'barre d’adresse', True), ('firefox-ios', 'puis Partager', True), ('samsung', 'Ajouter la page à', False), ('firefox', 'Ajouter à l’écran d’accueil', True)):
        pg = page(b, kind); fill(pg); pg.wait_for_timeout(4500)
        check(f'{kind}: fenêtre automatique = {auto}', vis(pg, '#instDlg') == auto)
        if auto: pg.click('#idGo')
        else: pg.click('.gear'); pg.wait_for_timeout(300); pg.click('#instBtn')
        pg.wait_for_timeout(300)
        check(f'{kind}: guide « {want} »', vis(pg, '#instGuide') and want in pg.inner_text('#igSteps'))
        check(f'{kind}: aucune erreur', not pg.errs); pg.close()
    # Anglais
    if os.environ.get('SEUL_ANGLAIS'): pass
    pg = page(b, 'ios', lang='en'); fill(pg); pg.wait_for_timeout(4500)
    check('anglais: titre', pg.inner_text('#idTitle') == 'Install Equilibet'); pg.click('#idGo'); pg.wait_for_timeout(300)
    check('anglais: guide', 'Add to Home Screen' in pg.inner_text('#igSteps')); pg.close()
    # Captures 360 / 390, clair et sombre : fenêtre Android, fenêtre iPhone, guide iPhone, Réglages ; débordements
    if out:
        os.makedirs(out, exist_ok=True)
        for w in (360, 390):
            for mode in ('dark', 'light'):
                for kind in ('android', 'ios', 'ig-ios'):
                    pg = page(b, kind, w=w, mode=mode); fill(pg); pg.wait_for_timeout(4500)
                    pg.screenshot(path=f'{out}/{w}-{mode}-{kind}-fenetre.png')
                    ov = pg.evaluate("[...document.querySelectorAll('#instDlg *')].filter(e=>e.getBoundingClientRect().right>innerWidth+.5).length")
                    check(f'{w} {mode} {kind}: fenêtre sans débordement', ov == 0)
                    if kind in ('ios', 'ig-ios'):
                        if kind == 'ig-ios': pg.click('#idLater'); pg.wait_for_timeout(200); pg.click('.gear'); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('instBtn').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200); pg.screenshot(path=f'{out}/{w}-{mode}-{kind}-reglages.png'); pg.close(); continue
                        pg.click('#idGo'); pg.wait_for_timeout(300); pg.screenshot(path=f'{out}/{w}-{mode}-ios-guide.png')
                        ov = pg.evaluate("[...document.querySelectorAll('#instGuide *')].filter(e=>e.getBoundingClientRect().right>innerWidth+.5).length")
                        check(f'{w} {mode}: guide sans débordement', ov == 0); pg.click('#igOk'); pg.wait_for_timeout(200)
                    else:
                        pg.click('#idLater'); pg.wait_for_timeout(200)
                    pg.click('.gear'); pg.wait_for_timeout(300); pg.evaluate("document.getElementById('instBtn').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
                    pg.screenshot(path=f'{out}/{w}-{mode}-{kind}-reglages.png'); pg.close()
    b.close()
print(json.dumps({'echecs': len(fails), 'liste': fails}, ensure_ascii=False))
