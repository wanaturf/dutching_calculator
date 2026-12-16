# Glisser la pastille de tous les sélecteurs (1.74) : monnaie, format des cotes, arrondi, volet en premier, apparence.
# Pour chacun : petit glissement = rien ; glisser jusqu'au dernier choix = choisi, pastille dessous ; glisser vers le 1er = choisi ;
# partir d'un autre choix ne fait rien ; un toucher fait glisser la pastille ; la pastille n'est jamais plus large que le sélecteur.
# Usage : python tests/interface/glisser-reglages.py site <dossier_sortie>  -> "echecs": [] et erreurs vides
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
res, errs, fails = {}, [], []
SEGS = [('cur', 'loc'), ('oddsFmt', 'loc'), ('rnd', 'stk'), ('vfirst', None), ('theme', None)]
def val(pg, k): return pg.evaluate(f"(document.querySelector('#sheet [data-set={k}][aria-pressed=true]')||{{}}).dataset?.val||''")
def vals(pg, k): return pg.evaluate(f"[...document.querySelectorAll('#sheet [data-set={k}]')].map(b=>b.dataset.val)")
def aligned(pg, k):
    return pg.evaluate(f"""(()=>{{const s=document.querySelector('#sheet [data-set={k}]').parentNode,n=s.querySelector('.knob').getBoundingClientRect(),
      b=s.querySelector('[aria-pressed=true]').getBoundingClientRect();return Math.abs(n.left-b.left)<1&&Math.abs(n.width-b.width)<1&&Math.abs(n.top-b.top)<1}})()""")
def box(pg, k, v): return pg.locator(f'#sheet [data-set={k}][data-val="{v}"]').bounding_box()
def drag(pg, k, frm, to, frac=1.0, shot=None):
    a, o = box(pg, k, frm), box(pg, k, to)
    x0, y0 = a['x'] + a['width'] / 2, a['y'] + a['height'] / 2; x1 = o['x'] + o['width'] / 2
    pg.mouse.move(x0, y0); pg.mouse.down()
    for i in range(1, 13): pg.mouse.move(x0 + (x1 - x0) * frac * i / 12, y0)
    if shot: pg.wait_for_timeout(40); pg.locator(f'#sheet [data-set={k}]').first.locator('..').screenshot(path=shot)
    pg.mouse.up(); pg.wait_for_timeout(320)
def chk(name, cond):
    res[name] = cond
    if not cond: fails.append(name)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for w, h, sch in [(360, 740, 'dark'), (390, 844, 'light'), (1024, 768, 'light'), (1440, 900, 'dark')]:
        pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme=sch)
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.evaluate("localStorage.clear();localStorage.setItem('wanaturf.install',JSON.stringify({n:3,t:Date.now()}));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"); pg.reload(); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.click('.gear' if w < 1024 else '#prefBtn'); pg.wait_for_timeout(250)
        tag = f'{w}-{sch}'
        for k, acc in SEGS:
            if acc and pg.get_attribute(f'[data-acc={acc}]', 'aria-expanded') != 'true': pg.click(f'[data-acc={acc}]'); pg.wait_for_timeout(250)
            vs = [v for v in vals(pg, k) if pg.locator(f'#sheet [data-set={k}][data-val="{v}"]').is_visible()]
            if k == 'theme': pg.click(f'#sheet [data-set=theme][data-val={"dark" if sch == "dark" else "light"}]'); pg.wait_for_timeout(300)  # garder le thème de la capture
            c0 = val(pg, k); i0 = vs.index(c0); last = vs[-1] if i0 != len(vs) - 1 else vs[0]
            nxt = vs[i0 + 1] if i0 + 1 < len(vs) else vs[i0 - 1]
            drag(pg, k, c0, nxt, 0.3); chk(f'{tag} {k} petit glissement: reste', val(pg, k) == c0 and aligned(pg, k))
            drag(pg, k, c0, last, 1.0, f'{out}/{tag}-{k}-pendant.png' if k in ('cur', 'theme') else None)
            chk(f'{tag} {k} glissé jusqu\'à {last}', val(pg, k) == last and aligned(pg, k))
            drag(pg, k, c0, last, 1.0); chk(f'{tag} {k} depuis un autre choix: rien', val(pg, k) == last)
            pg.click(f'#sheet [data-set={k}][data-val="{c0}"]')
            pg.evaluate(f"window.T=[];window.TR=true;(function f(){{const r=document.querySelector('#sheet [data-set={k}]').parentNode.querySelector('.knob').getBoundingClientRect();T.push(r.left);TR&&requestAnimationFrame(f)}})()")
            pg.wait_for_timeout(350); t = pg.evaluate('TR=false;T')
            chk(f'{tag} {k} toucher: choisi et la pastille glisse', val(pg, k) == c0 and aligned(pg, k) and len(set(round(x) for x in t)) > 2)
            chk(f'{tag} {k} pastille dans le sélecteur', pg.evaluate(f"(()=>{{const s=document.querySelector('#sheet [data-set={k}]').parentNode.getBoundingClientRect(),n=s&&document.querySelector('#sheet [data-set={k}]').parentNode.querySelector('.knob').getBoundingClientRect();return n.left>=s.left-0.5&&n.right<=s.right+0.5}})()"))
        if k == 'theme': pg.click('#sheet [data-set=theme][data-val=system]'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{out}/{tag}-reglages.png'); pg.close()
    b.close()
print(json.dumps({'echecs': fails, 'erreurs': errs, 'nb': len(res)}, ensure_ascii=False))
