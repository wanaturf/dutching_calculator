# Barre « Sélections » + Vider + « + » collée en haut sur téléphone (1.8.16).
# Usage : python tests/interface/plus-colle.py site <dossier_sortie>
import os, sys, threading, http.server, functools
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def chk(c, msg):
    print(('ok   ' if c else 'ÉCHEC ') + msg)
    if not c: bad.append(msg)
JS = """() => { const a = document.getElementById('add').getBoundingClientRect(), t = document.getElementById('ticket').getBoundingClientRect();
  const s = [...document.querySelectorAll('.rows .sel')], last = s[s.length-1].getBoundingClientRect();
  const full = s.filter(e => { const r = e.getBoundingClientRect(); return r.top >= a.bottom && r.bottom <= t.top; }).length;
  const over = [...document.querySelectorAll('.rows .sel .v, .rows .sel .odds')].some(e => e.scrollWidth > e.clientWidth + 1);
  return { at: a.top, ab: a.bottom, vh: innerHeight, tt: t.top, lt: last.top, lb: last.bottom, n: s.length, full, stuck: document.querySelector('.sels>.top').classList.contains('stuck'), y: scrollY, over }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for (w, h, mob) in ((360, 740, True), (390, 844, True), (1024, 768, False), (1440, 900, False)):
        for mode in ('dark', 'light'):
            ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, device_scale_factor=2 if w < 1024 else 1)
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');localStorage.setItem('wanaturf.v1', JSON.stringify({v:3,vol:'turf',lang:'fr',cur:'EUR',theme:'%s',vols:{}}))" % mode)
            pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
            pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
            tag = f'{w}-{mode}'
            s0 = pg.evaluate(JS)
            if w < 1024:
                chk(s0['full'] >= (4 if h >= 739 else 3), f"{tag} : {s0['full']} lignes entières visibles au départ")
                chk(not s0['stuck'], f'{tag} : pas de trait sous la barre en haut de page')
            pg.screenshot(path=f'{out}/{tag}-0-depart.png')
            for i in range(8):
                pg.click('#add'); pg.wait_for_timeout(450)
                s = pg.evaluate(JS)
                if w < 1024:
                    chk(s['at'] >= 0 and s['ab'] <= s['tt'], f"{tag} : + visible après ajout {i+1} (haut {s['at']:.0f})")
                    chk(s['lb'] <= s['tt'] + 1 and s['lt'] >= s['ab'], f"{tag} : nouvelle ligne {s['n']} entre la barre et le ticket ({s['lt']:.0f}-{s['lb']:.0f}, ticket {s['tt']:.0f})")
            pg.wait_for_timeout(600)
            s = pg.evaluate(JS)
            if w < 1024: chk(s['stuck'], f'{tag} : trait sous la barre une fois collée')
            for i, o in enumerate(pg.query_selector_all('.rows .sel .odds')): o.fill(str(3 + 2.3 * i)[:4]); o.dispatch_event('input')
            pg.evaluate("document.activeElement&&document.activeElement.blur()"); pg.wait_for_timeout(500)
            chk(not pg.evaluate(JS)['over'], f'{tag} : aucun montant ne déborde')
            pg.screenshot(path=f'{out}/{tag}-1-apres-ajouts.png')
            chk(not errs, f'{tag} : aucune erreur {errs}')
            ctx.close()
    b.close()
print('TOUT VA BIEN' if not bad else f'{len(bad)} ÉCHEC(S)')
