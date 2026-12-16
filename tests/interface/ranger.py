# 1.34 : ranger les lignes (Trier, appui long sur téléphone, poignée sur PC), 3e temps de l'indice, libellés PC non doublés.
# Usage : python tests/interface/ranger.py site [dossier_captures]
import os, sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
site = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = []; bad = []
def check(name, cond, info=''):
    (ok if cond else bad).append(name + ('' if cond else f' → {info}'))
INIT = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
def page(b, w, h=780, touch=False, init=INIT):
    ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, device_scale_factor=1)
    pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.add_init_script(init)
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    return pg, errs
def fill(pg, vol, odds, names=None):
    pg.click(f'#tabbar button[data-vol={vol}]'); pg.wait_for_timeout(150)
    while len(pg.query_selector_all('.rows .sel')) < len(odds): pg.click('#add'); pg.wait_for_timeout(60)
    while len(pg.query_selector_all('.rows .sel')) > len(odds):
        pg.click('.rows .sel:last-child .kb'); pg.click('#rowMenu [data-act=remove]'); pg.wait_for_timeout(60)
    for i, o in enumerate(pg.query_selector_all('.rows .sel .odds')): o.fill(odds[i]); o.dispatch_event('input')
    if names:
        sel = '.nm' if vol == 'sport' else '.n'
        for i, n in enumerate(pg.query_selector_all('.rows .sel ' + sel)): n.fill(names[i]); n.dispatch_event('input')
    pg.evaluate("document.activeElement&&document.activeElement.blur();scrollTo(0,0)"); pg.wait_for_timeout(150)
ST = "(()=>{const o=JSON.parse(localStorage.getItem('wanaturf.v1'));return o.vols[o.vol].rows})()"
rows = lambda pg: pg.evaluate(ST + ".map(r=>[r.num||r.name, r.odds])")
STAKES = "Object.fromEntries([...document.querySelectorAll('.rows .sel')].map(e=>[e.querySelector('.odds').value,e.querySelector('[data-o=stake]').textContent]))"
def touch(pg, pts, typ):
    pg._cdp.send('Input.dispatchTouchEvent', {'type': typ, 'touchPoints': [{'x': x, 'y': y} for x, y in pts]})
def long_drag(pg, x, y0, y1, hold=600, steps=12):
    touch(pg, [(x, y0)], 'touchStart'); pg.wait_for_timeout(hold)
    for k in range(1, steps + 1): touch(pg, [(x, y0 + (y1 - y0) * k / steps)], 'touchMove'); pg.wait_for_timeout(16)
    pg.wait_for_timeout(250); touch(pg, [], 'touchEnd'); pg.wait_for_timeout(350)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    # --- téléphone 390 : Trier ---
    pg, errs = page(b, 390, touch=True); pg._cdp = pg.context.new_cdp_session(pg)
    fill(pg, 'turf', ['6.8', '3.5', '12', '4.2'])
    stakes0 = pg.evaluate(STAKES)
    pg.click('#sortBtn'); pg.wait_for_timeout(150)
    check('menu Trier ouvert (3 choix)', pg.evaluate("!document.getElementById('sortMenu').hidden && document.getElementById('sortMenu').querySelectorAll('[data-sort]').length===3"))
    pg.click('#sortMenu [data-sort=odds]'); pg.wait_for_timeout(200)
    check('tri par cote', rows(pg) == [['2', '3.5'], ['4', '4.2'], ['1', '6.8'], ['3', '12']], rows(pg))
    check('toast « Trié par cote »', pg.evaluate("document.getElementById('toastMsg').textContent") == 'Trié par cote', pg.evaluate("document.getElementById('toastMsg').textContent"))
    stakes1 = pg.evaluate(STAKES)
    check('mises inchangées après tri', stakes0 == stakes1, (stakes0, stakes1))
    pg.click('#toastUndo'); pg.wait_for_timeout(150)
    check('Annuler remet l\'ordre', [r[1] for r in rows(pg)] == ['6.8', '3.5', '12', '4.2'], rows(pg))
    pg.click('#sortBtn'); pg.click('#sortMenu [data-sort=stake]'); pg.wait_for_timeout(150)
    check('tri par mise', [r[1] for r in rows(pg)] == ['3.5', '4.2', '6.8', '12'], rows(pg))
    pg.click('#sortBtn'); pg.click('#sortMenu [data-sort=num]'); pg.wait_for_timeout(150)
    check('tri par numéro', [r[0] for r in rows(pg)] == ['1', '2', '3', '4'], rows(pg))
    # 1.72 : le tri choisi propose son contraire au prochain appui, puis revient au sens normal
    menu = lambda: pg.evaluate("[...document.querySelectorAll('#sortMenu [data-sort]')].map(e=>[e.dataset.sort,e.dataset.rev,e.querySelector('small').textContent])")
    pg.click('#sortBtn'); pg.wait_for_timeout(150)
    check('après tri par numéro, Numéro propose 3, 2, 1', menu() == [['odds', '0', 'favori d’abord'], ['num', '1', '…3, 2, 1'], ['stake', '0', 'plus grosse d’abord']], menu())
    pg.click('#sortMenu [data-sort=num]'); pg.wait_for_timeout(150)
    check('tri par numéro inversé', [r[0] for r in rows(pg)] == ['4', '3', '2', '1'], rows(pg))
    check('toast du tri inversé', pg.evaluate("document.getElementById('toastMsg').textContent") == 'Trié par numéro · …3, 2, 1', pg.evaluate("document.getElementById('toastMsg').textContent"))
    pg.click('#sortBtn'); pg.wait_for_timeout(150)
    check('puis Numéro repropose 1, 2, 3', menu()[1] == ['num', '0', '1, 2, 3…'], menu())
    if out: pg.screenshot(path=f'{out}/tri-inverse-390.png')
    pg.click('#sortMenu [data-sort=odds]'); pg.wait_for_timeout(150)
    pg.click('#sortBtn'); pg.click('#sortMenu [data-sort=odds]'); pg.wait_for_timeout(150)
    check('cote inversée : outsider d’abord', [r[1] for r in rows(pg)] == ['12', '6.8', '4.2', '3.5'], rows(pg))
    pg.click('#toastUndo'); pg.wait_for_timeout(150)
    pg.click('#sortBtn'); pg.wait_for_timeout(150)
    check('Annuler le tri inversé : Cote repropose outsider d’abord', menu()[0] == ['odds', '1', 'outsider d’abord'], menu())
    pg.click('#sortMenu [data-sort=stake]'); pg.wait_for_timeout(150)
    pg.click('#sortBtn'); pg.click('#sortMenu [data-sort=stake]'); pg.wait_for_timeout(150)
    check('mise inversée : plus petite d’abord', [r[1] for r in rows(pg)] == ['12', '6.8', '4.2', '3.5'], rows(pg))
    pg.click('#sortBtn'); pg.click('#sortMenu [data-sort=num]'); pg.wait_for_timeout(150)
    if out: pg.click('#sortBtn'); pg.wait_for_timeout(150); pg.screenshot(path=f'{out}/tri-menu-390.png'); pg.keyboard.press('Escape')
    # --- appui long : la 3e carte monte en 1re place ---
    cards = pg.evaluate("[...document.querySelectorAll('.rows .sel')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width-90,r.y+r.height/2,r.height]})")
    y_before = pg.evaluate('scrollY')
    long_drag(pg, cards[2][0], cards[2][1], cards[0][1] - 10)
    check('appui long + glisser : 3e → 1re', [r[0] for r in rows(pg)] == ['3', '1', '2', '4'], rows(pg))
    check('rien de soulevé après', pg.evaluate("!document.querySelector('.sel.lift,.drag-ph') && !document.body.classList.contains('dragging')"))
    # 1.36 : lâcher à moitié sur la dernière carte suffit pour prendre la dernière place
    cards = pg.evaluate("[...document.querySelectorAll('.rows .sel')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width-90,r.y+r.height/2,r.height]})")
    long_drag(pg, cards[0][0], cards[0][1], cards[3][1] - cards[3][2] * 0.3)
    check('dernière place sans aller sous la dernière carte', [r[0] for r in rows(pg)] == ['1', '2', '4', '3'], rows(pg))
    long_drag(pg, cards[3][0], cards[3][1], cards[0][1] + cards[0][2] * 0.3)
    check('1re place sans aller au-dessus de la 1re carte', [r[0] for r in rows(pg)] == ['3', '1', '2', '4'], rows(pg))
    cards = pg.evaluate("[...document.querySelectorAll('.rows .sel')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width-90,r.y+r.height/2,r.height]})")
    # glissement rapide vertical (sans attendre) : pas de déplacement
    touch(pg, [(cards[1][0], cards[1][1])], 'touchStart'); pg.wait_for_timeout(60)
    for k in range(1, 8): touch(pg, [(cards[1][0], cards[1][1] - 15 * k)], 'touchMove'); pg.wait_for_timeout(16)
    touch(pg, [], 'touchEnd'); pg.wait_for_timeout(600)
    check('défilement rapide : ordre inchangé', [r[0] for r in rows(pg)] == ['3', '1', '2', '4'], rows(pg))
    # glisser à droite : Remboursé toujours là
    c = pg.evaluate("(()=>{const r=document.querySelectorAll('.rows .sel')[1].getBoundingClientRect();return [r.x+40,r.y+r.height/2]})()")
    touch(pg, [c], 'touchStart'); pg.wait_for_timeout(40)
    for k in range(1, 10): touch(pg, [(c[0] + 22 * k, c[1])], 'touchMove'); pg.wait_for_timeout(16)
    touch(pg, [], 'touchEnd'); pg.wait_for_timeout(400)
    check('glisser à droite = Remboursé', pg.evaluate(ST + "[1].refund") is True)
    pg.click('.rows .sel:nth-child(2) .rchip'); pg.wait_for_timeout(100)
    # appui long sans bouger puis lâcher : pas de clic sur la mise (pas de toast « copiée »)
    pg.evaluate("document.getElementById('toast').hidden=true")
    c = pg.evaluate("(()=>{const r=document.querySelector('.rows .sel .cp').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()")
    touch(pg, [c], 'touchStart'); pg.wait_for_timeout(700); touch(pg, [], 'touchEnd'); pg.wait_for_timeout(300)
    check('appui long sur la mise : pas de copie', pg.evaluate("document.getElementById('toast').hidden"))
    check('pas d\'erreur (téléphone Turf)', not errs, errs)
    # --- Sport 360 : tri par nom, la couleur suit la ligne ---
    pg2, errs2 = page(b, 360, touch=True)
    fill(pg2, 'sport', ['6.8', '3.5', '4.2'], ['OM', 'Nul', 'PSG'])
    col0 = pg2.evaluate("Object.fromEntries([...document.querySelectorAll('.rows .sel')].map(e=>[e.querySelector('.nm').value,e.querySelector('.badge').style.getPropertyValue('--bc')]))")
    pg2.click('#sortBtn'); pg2.click('#sortMenu [data-sort=name]'); pg2.wait_for_timeout(150)
    check('Sport : tri par nom', [r[0] for r in rows(pg2)] == ['Nul', 'OM', 'PSG'], rows(pg2))
    col1 = pg2.evaluate("Object.fromEntries([...document.querySelectorAll('.rows .sel')].map(e=>[e.querySelector('.nm').value,e.querySelector('.badge').style.getPropertyValue('--bc')]))")
    check('Sport : couleur qui suit la ligne', col0 == col1, (col0, col1))
    pg2.click('#add'); pg2.wait_for_timeout(100)
    cols = pg2.evaluate("[...document.querySelectorAll('.rows .badge')].map(e=>e.style.getPropertyValue('--bc'))")
    check('Sport : nouvelle ligne d\'une autre couleur', len(set(cols)) == 4, cols)
    tw = pg2.evaluate("(()=>{const c=document.getElementById('cover').getBoundingClientRect(),a=document.querySelector('.sels .acts').getBoundingClientRect(),s=document.getElementById('sortBtn').getBoundingClientRect();return [c.right,s.right,a.left]})()")
    check('360 : Trier et texte ne touchent pas les boutons', tw[0] <= tw[2] - 4 and tw[1] <= tw[2] - 4, tw)
    check('pas d\'erreur (Sport 360)', not errs2, errs2)
    # --- indice : 3e temps ---
    pg3, errs3 = page(b, 390, touch=True, init="localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');")
    try: pg3.wait_for_selector('.mv-lbl', timeout=14000); pg3.wait_for_timeout(700)
    except Exception: pass
    seen = pg3.evaluate("!!document.querySelector('.mv-lbl')")
    txt = pg3.evaluate("(document.querySelector('.mv-lbl')||{}).textContent")
    if out: pg3.screenshot(path=f'{out}/indice-390.png')
    check('indice : bulle « Appui long »', seen and 'Appui long' in (txt or ''), txt)
    pg3.wait_for_timeout(3000)
    check('indice : tout retiré à la fin', pg3.evaluate("!document.querySelector('.mv-lbl,.drag-ph,.sel.lift')"))
    check('pas d\'erreur (indice)', not errs3, errs3)
    # --- PC 1440 : poignée à la souris, flèches, bouton Trier, libellés ---
    pg4, errs4 = page(b, 1440, 900)
    fill(pg4, 'turf', ['6.8', '3.5', '12', '4.2'])
    check('PC : Trier à côté d\'Ajouter', pg4.evaluate("document.getElementById('sortBtn').nextElementSibling===document.getElementById('add')"))
    g = pg4.evaluate("[...document.querySelectorAll('.rows .grip')].map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,getComputedStyle(e).display]})")
    check('PC : poignées visibles', all(x[2] != 'none' for x in g) and g[0][0] > 0, g[:2])  # 1.79 : la liste est à gauche sur PC
    pg4.mouse.move(g[3][0], g[3][1]); pg4.mouse.down()
    for k in range(1, 15): pg4.mouse.move(g[3][0], g[3][1] + (g[0][1] - 20 - g[3][1]) * k / 14); pg4.wait_for_timeout(16)
    if out: pg4.screenshot(path=f'{out}/pc-glisser-1440.png')
    pg4.mouse.up(); pg4.wait_for_timeout(300)
    check('PC : 4e ligne glissée en 1re', [r[0] for r in rows(pg4)] == ['4', '1', '2', '3'], rows(pg4))
    pg4.focus('.rows .sel:nth-child(1) .grip'); pg4.keyboard.press('ArrowDown'); pg4.wait_for_timeout(100)
    check('PC : flèche bas sur la poignée', [r[0] for r in rows(pg4)] == ['1', '4', '2', '3'], rows(pg4))
    lab = pg4.evaluate("[...document.querySelectorAll('#modeSeg button')].map(b=>b.innerText.trim())")
    check('PC : « Gain visé » une seule fois', lab == ['Mise fixe', 'Gain visé'], lab)
    check('pas d\'erreur (PC)', not errs4, errs4)
    b.close()
print(json.dumps({'ok': len(ok), 'bad': bad}, ensure_ascii=False, indent=1))
print('TOUT VA BIEN' if not bad else 'ÉCHECS')
