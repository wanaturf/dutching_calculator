# 1.80 : écoute continue (le micro reste ouvert malgré les pauses, relance si le navigateur coupe, arrêt au toucher
# ou après 10 s sans parole) et texte dicté ajouté au curseur sans rien effacer. Reconnaissance vocale simulée.
# Usage : python tests/interface/dictee-continue.py site [captures]
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'
shots = sys.argv[2] if len(sys.argv) > 2 else None
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, info=''):
    print(('OK  ' if ok else 'ÉCHEC ') + name, '' if ok else info)
    if not ok: fails.append(name)
FAKE = """
window.__srs = [];
class FakeSR { constructor() { window.__srs.push(this); this.state = 'new'; }
  start() { this.state = 'on'; setTimeout(() => this.onstart && this.onstart(), 10); }
  stop() { if (this.state !== 'on') return; this.state = 'off'; setTimeout(() => this.onend && this.onend(), 10); }
  abort() { this.state = 'off'; } }
window.SpeechRecognition = FakeSR;
window.__say = (parts) => { const r = window.__srs[window.__srs.length - 1]; const res = parts.map(([t, fin, c]) => { const a = [{ transcript: t, confidence: c == null ? 0.9 : c }]; a.isFinal = fin; return a; }); r.onresult && r.onresult({ resultIndex: 0, results: res }); };
window.__cut = () => { const r = window.__srs[window.__srs.length - 1]; r.state = 'off'; r.onend && r.onend(); };
"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for w, h, scheme in ((390, 844, 'light'), (360, 740, 'dark'), (1440, 900, 'dark')):
        ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, color_scheme=scheme)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.clock.install()
        pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');" + FAKE)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.clock.run_for(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg.clock.run_for(100)
        mic = '#voiceTab' if w < 1024 else '#voiceBtn'
        pg.evaluate(f"document.querySelector('{mic}').click()"); pg.clock.run_for(100)
        n = lambda: pg.evaluate("window.__srs.length")
        val = lambda: pg.input_value('#vcText')
        on = lambda: pg.evaluate("document.getElementById('vcMic').classList.contains('on')")
        check(f'{w} écoute continue demandée', pg.evaluate("window.__srs[0].continuous === true"))
        check(f'{w} « Touche le micro pour arrêter »', 'arrêter' in pg.text_content('#vcMsg'), pg.text_content('#vcMsg'))
        pg.evaluate("__say([['numéro 3 à 4,5', true]])"); pg.clock.run_for(50)
        pg.evaluate("__cut()"); pg.clock.run_for(100)  # le navigateur coupe pendant une pause
        check(f'{w} relancé après une coupure du navigateur', n() == 2 and on(), n())
        pg.clock.run_for(4000)  # pause de 4 s : toujours ouvert
        check(f'{w} pause de 4 s : micro toujours ouvert', on())
        pg.evaluate("__say([['numéro 7', true], ['numéro 7 à 8', true]])"); pg.clock.run_for(50)  # Android répète en allongeant
        check(f'{w} texte gardé et doublon retiré', val() == 'numéro 3 à 4,5 numéro 7 à 8', val())
        if shots: pg.screenshot(path=f'{shots}/ecoute-{w}-{scheme}.png')
        pg.click('#vcMic'); pg.clock.run_for(100)
        check(f'{w} toucher le micro arrête', not on() and n() == 2, [on(), n()])
        check(f'{w} texte gardé après l’arrêt', val() == 'numéro 3 à 4,5 numéro 7 à 8', val())
        # curseur au milieu : relancer ajoute à cet endroit, n'efface rien
        pg.evaluate("const t = document.getElementById('vcText'); t.focus(); t.setSelectionRange(14, 14); t.dispatchEvent(new Event('click'))")
        pg.click('#vcMic'); pg.clock.run_for(100)
        pg.evaluate("__say([['remboursé', true]])"); pg.clock.run_for(50)
        check(f'{w} relancer ajoute au curseur', val() == 'numéro 3 à 4,5 remboursé numéro 7 à 8', val())
        pg.evaluate("__say([['remboursé', true], ['mise', false]])"); pg.clock.run_for(50)
        check(f'{w} mot provisoire affiché', val() == 'numéro 3 à 4,5 remboursé mise numéro 7 à 8', val())
        pg.evaluate("__say([['remboursé', true], ['mise 100', true]])"); pg.clock.run_for(50)
        pg.clock.run_for(10500)  # 10 s sans parole : arrêt seul
        check(f'{w} arrêt seul après 10 s de silence', not on(), on())
        check(f'{w} texte complet', val() == 'numéro 3 à 4,5 remboursé mise 100 numéro 7 à 8', val())
        chips = pg.eval_on_selector_all('#vcList li', 'l => l.map(x => x.textContent)')
        check(f'{w} aperçu compris', len(chips) == 3, chips)
        # relancer sans curseur placé dans le texte : ajout à la fin
        pg.evaluate("document.getElementById('vcText').blur()")
        check(f'{w} croix visible', pg.is_visible('#vcClr'))
        if shots: pg.screenshot(path=f'{shots}/fini-{w}-{scheme}.png')
        pg.click('#vcClr'); pg.clock.run_for(50)
        check(f'{w} croix vide le texte', val() == '' and pg.is_hidden('#vcClr'), val())
        pg.click('#vcMic'); pg.clock.run_for(100)
        pg.evaluate("__say([['numéro 2 à 3', true]])"); pg.clock.run_for(50)
        # 1.84 : « efface tout » à la voix vide la liste tout de suite, sans valider, et l'écoute continue
        pg.click('#vcGo'); pg.clock.run_for(400)
        rows = lambda: pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); return s.vols[s.vol].rows.filter(r => r.odds).length; }")
        pg.evaluate(f"document.querySelector('{mic}').click()"); pg.clock.run_for(100)
        check(f'{w} liste remplie avant « efface tout »', rows() >= 1, rows())
        pg.evaluate("__say([['efface tout', true]])"); pg.clock.run_for(100)
        check(f'{w} « efface tout » vide la liste sans valider', rows() == 0 and val() == '' and on() and pg.is_visible('#voiceSheet'), [rows(), val(), on()])
        check(f'{w} message « Liste vidée »', 'vidée' in pg.text_content('#vcMsg'), pg.text_content('#vcMsg'))
        pg.evaluate("__say([['efface tout', true], ['numéro 5 à 6', true]])"); pg.clock.run_for(50)
        check(f'{w} nouvelle dictée aussitôt', val() == 'numéro 5 à 6', val())
        pg.click('#vcCancel'); pg.clock.run_for(200)
        st = [pg.is_hidden('#voiceSheet'), on(), pg.evaluate("window.__srs[window.__srs.length-1].state")]
        check(f'{w} fermer arrête sans relancer', st == [True, False, 'off'], st)
        pg.clock.run_for(2000)
        check(f'{w} pas de relance après fermeture', pg.evaluate("window.__srs.length") == n())
        check(f'{w} sans erreur', not errs, errs)
        ctx.close()
print('TOUT VA BIEN' if not fails else f'{len(fails)} échec(s)')
