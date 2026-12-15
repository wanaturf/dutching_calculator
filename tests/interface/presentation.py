# Présentation du dutching (1.11) : ouverture au 1er lancement, 4 écrans, débordements, « Essayer avec l’exemple », pas de réouverture.
# Usage : python tests/interface/presentation.py site <dossier des captures>
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'; out = sys.argv[2] if len(sys.argv) > 2 else '.'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=site));port=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def run(name,locale,w,h,theme='dark',vol=None,phone=True):
        kw=dict(locale=locale,viewport={'width':w,'height':h},device_scale_factor=1)
        if phone: kw.update(has_touch=True,is_mobile=True,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148')
        ctx=b.new_context(**kw); pg=ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)))
        pre="localStorage.setItem('wanaturf.install', String(Date.now()));"
        if theme=='light' or vol:
            st={'v':3,'vol':vol or 'turf','reg':'FR','regAuto':True,'lang':'fr','cur':'EUR','theme':theme,'vols':{}}
            pre+="if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wanaturf.v1',%r);}"%json.dumps(st)
        pg.add_init_script(pre)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        if theme=='light' or vol:
            # pas un 1er lancement : ouvrir par les Réglages
            pg.evaluate("document.getElementById('howBtn').click()")
        vis=pg.evaluate("!document.getElementById('tour').hidden")
        info={'open':vis}
        for i in range(4):
            pg.wait_for_timeout(400)
            ov=pg.evaluate("""()=>{const c=document.getElementById('tourCard').getBoundingClientRect();const bad=[];document.querySelectorAll('#tour *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>c.right+1||r.left<c.left-1))bad.push(e.className||e.tagName);if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible'&&e.tagName!=='svg')bad.push('sw:'+(e.className||e.tagName))});const bd=document.getElementById('tourBody');return {bad, bodyScroll: bd.scrollHeight>bd.clientHeight+1}}""")
            info[f's{i+1}']=ov
            pg.screenshot(path=f'{out}/{name}-{i+1}.png')
            if i==1:
                pg.evaluate("document.querySelector('[data-pick=\"2\"]').click()"); pg.wait_for_timeout(350)
                pg.screenshot(path=f'{out}/{name}-2b.png')
            if i<3: pg.evaluate("document.querySelector('[data-tour=next]').click()")
        pg.evaluate("document.querySelector('[data-tour=try]').click()"); pg.wait_for_timeout(500)
        info['after']=pg.evaluate("({hidden:document.getElementById('tour').hidden, rows:[...document.querySelectorAll('#rows .sel')].length, net:(document.getElementById('tNet')||{}).textContent, seen:localStorage.getItem('wanaturf.tour')})")
        pg.screenshot(path=f'{out}/{name}-apres.png')
        # rechargement : ne doit plus s'ouvrir
        pg.reload(); pg.wait_for_timeout(300)
        info['reopen']=pg.evaluate("!document.getElementById('tour').hidden")
        info['errs']=errs; res[name]=info; ctx.close()
    run('fr-360','fr-FR',360,740)
    run('fr-390-turf','fr-FR',390,844,vol='turf')
    run('fr-360-light','fr-FR',360,740,theme='light',vol='turf')
    run('gb-360','en-GB',360,740)
    run('us-390','en-US',390,844)
    run('fr-360-small','fr-FR',360,640)
    run('pc-1024','fr-FR',1024,768,phone=False)
    run('pc-1440-light','fr-FR',1440,900,theme='light',vol='turf',phone=False)
print(json.dumps(res,indent=0,ensure_ascii=False))
ok = all(v['open'] and not v['reopen'] and not v['errs'] and v['after']['hidden'] and v['after']['rows'] == 3 and v['after']['net'].replace(' ', ' ') in ('+100,00 €', '+£100.00', '+$100.00')
         and not any(v[f's{i}']['bad'] for i in range(1, 5)) for v in res.values())
print('TOUT VA BIEN' if ok else 'ÉCHEC')
