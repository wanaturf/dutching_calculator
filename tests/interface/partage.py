# Partager les mises (1.21) : bouton, fenêtre, image dessinée, texte copié. Téléphone 360/390, PC 1024/1440, clair et sombre.
# Usage : python tests/interface/partage.py site <dossier_sortie>
import os, sys, threading, http.server, functools, base64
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
CASES = {
  'turf': ("{vol:'turf',mode:'stake',total:'100',commOn:true,rate:'5',rows:[['1','4'],['2','5'],['3','7'],['4','12']]}", 4),
  'rmb': ("{vol:'turf',mode:'stake',total:'100',commOn:false,rate:'5',rows:[['3','4',1],['5','6'],['8','9']]}", 3),
  'sport': ("{vol:'sport',mode:'stake',total:'100',commOn:false,rate:'5',rows:[['Lens','2.5'],['Match nul avec un nom très très long','4.2'],['Lille','4.5']]}", 3),
}
FILL = """(c) => { const ar = document.querySelectorAll('.rows .sel'); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    for (w, h, mob) in ((360, 740, True), (390, 844, True), (1024, 768, False), (1440, 900, False)):
        for mode in ('dark', 'light'):
            for case in (('turf', 'rmb', 'sport') if w in (390, 1440) else ('turf',)):
                ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': h}, screen={'width': w, 'height': h}, is_mobile=mob, has_touch=mob, device_scale_factor=2 if w < 1024 else 1)
                ctx.grant_permissions(['clipboard-read', 'clipboard-write'])
                pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                spec, n = CASES[case]
                vol = 'sport' if case == 'sport' else 'turf'
                if mob: pg.add_init_script("navigator.canShare=()=>true;navigator.share=async d=>{window.__shared={n:(d.files||[]).length,text:d.text||'',type:d.files&&d.files[0]&&d.files[0].type}};")
                pg.add_init_script("""localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');
                  const c=%s; let id=0; const rows=c.rows.map(r=>({id:++id,num:c.vol==='turf'?r[0]:'',name:c.vol==='sport'?r[0]:'',odds:r[1],cut:'',refund:!!r[2],manual:false,manualStake:'',showCut:false}));
                  const v={mode:c.mode,total:c.total,target:'',commOn:c.commOn,rate:c.rate,rows,oddsFmt:c.vol==='sport'?'hundredth':'tenth'};
                  localStorage.setItem('wanaturf.v1', JSON.stringify({v:3,vol:c.vol,reg:'FR',lang:'fr',cur:'EUR',theme:'%s',vols:{[c.vol]:v}}))""" % (spec, mode))
                pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(400)
                pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
                tag = f'{w}-{mode}-{case}'
                chk(pg.is_visible('#shareBtn') and pg.is_enabled('#shareBtn'), f'{tag} : bouton Partager visible et actif')
                if mob: chk(pg.evaluate("document.getElementById('shareBtn').closest('.acts')!==null"), f'{tag} : bouton dans la barre Sélections')
                if case == 'turf': pg.screenshot(path=f'{out}/{tag}-0-bouton.png')
                pg.click('#shareBtn')
                pg.wait_for_function("document.getElementById('shPv').complete && document.getElementById('shPv').naturalWidth>0", timeout=5000)
                pg.wait_for_timeout(300)
                info = pg.evaluate("""() => { const i=document.getElementById('shPv'), r=document.getElementById('shareDlg').getBoundingClientRect();
                   const bt=[...document.querySelectorAll('.sh-bt button')].filter(x=>!x.hidden).map(x=>({t:x.textContent,over:x.scrollWidth>x.clientWidth+1}));
                   return {nw:i.naturalWidth, nh:i.naturalHeight, top:r.top, bottom:r.bottom, vh:innerHeight, bt}; }""")
                chk(info['nw'] == 1080, f"{tag} : image de 1080 px de large ({info['nw']}×{info['nh']})")
                chk(info['top'] >= 0 and info['bottom'] <= info['vh'] + 1, f"{tag} : fenêtre entière à l'écran ({info['top']:.0f}-{info['bottom']:.0f})")
                chk(not any(x['over'] for x in info['bt']), f"{tag} : aucun bouton ne déborde {[x['t'] for x in info['bt']]}")
                src = pg.evaluate("document.getElementById('shPv').src")
                data = pg.evaluate("async (u)=>{const b=await (await fetch(u)).blob();return await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}", src)
                open(f'{out}/{tag}-image.png', 'wb').write(base64.b64decode(data.split(',')[1]))
                pg.screenshot(path=f'{out}/{tag}-1-fenetre.png')
                if mob:
                    chk('Partager' in pg.inner_text('#shGo'), f'{tag} : bouton doré « Partager » quand le téléphone sait partager une image')
                    pg.click('#shGo'); pg.wait_for_timeout(300)
                    sh = pg.evaluate('window.__shared')
                    chk(sh and sh['n'] == 1 and sh['type'] == 'image/png' and not sh['text'], f'{tag} : partage de l’image seule {sh}')
                    chk(pg.is_hidden('#shareDlg'), f'{tag} : fenêtre fermée après le partage')
                    pg.click('#shareBtn'); pg.wait_for_function("!document.getElementById('shGo').disabled", timeout=5000)
                else:
                    chk('Copier' in pg.inner_text('#shGo') and pg.is_visible('#shDl'), f'{tag} : PC : Copier l’image et Télécharger')
                    pg.click('#shGo'); pg.wait_for_timeout(400)
                    chk(pg.is_hidden('#shareDlg') and 'Image copiée' in pg.inner_text('#toast'), f'{tag} : image copiée ({pg.inner_text("#toast")})')
                    pg.click('#shareBtn'); pg.wait_for_function("!document.getElementById('shGo').disabled", timeout=5000)
                pg.click('#shTx'); pg.wait_for_timeout(300)
                clip = pg.evaluate("navigator.clipboard.readText()")
                chk(clip.split('\n')[0].endswith(('Mise fixe', 'Gain visé')) and 'Equilibet ·' in clip.split('\n')[0] and 'Mise totale' in clip.split('\n')[2] and pg.is_hidden('#shareDlg'), f'{tag} : texte copié, fenêtre fermée')
                chk(len([l for l in clip.split('\n') if '€' in l]) >= n + 2, f'{tag} : texte avec les {n} mises')
                if w == 390 and mode == 'dark': open(f'{out}/texte-{case}.txt', 'w').write(clip)
                chk(not errs, f'{tag} : aucune erreur {errs}')
                ctx.close()
    b.close()
print('TOUT VA BIEN' if not bad else f'{len(bad)} ÉCHEC(S)')
