# 1.84 (choix d'Arnaud) : barre du bas cachée au défilement → petit micro doré flottant au-dessus du ticket (téléphone seulement)
# python tests/interface/micro-flottant.py site [dossier des captures]
import sys, os, json
from playwright.sync_api import sync_playwright
out = sys.argv[2] if len(sys.argv) > 2 else None; fails=[]; site = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else 'site')
with sync_playwright() as p:
  b = p.chromium.launch(executable_path='/opt/pw-browsers/chromium')
  for w,h,sch in ((360,740,'dark'),(390,844,'light'),(1024,768,'dark')):
    ctx=b.new_context(locale='fr-FR',viewport={'width':w,'height':h},color_scheme=sch,device_scale_factor=2 if w<1024 else 1)
    pg=ctx.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2')")
    pg.goto('file://'+site+'/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    for _ in range(4): pg.click('#addBtn') if pg.is_visible('#addBtn') else None
    vis=lambda: pg.evaluate("getComputedStyle(document.getElementById('voiceFab')).opacity")
    a=vis()
    pg.evaluate("document.body.classList.add('navhide')"); pg.wait_for_timeout(400)
    bb=vis()
    geo=pg.evaluate("() => { const f=document.getElementById('voiceFab').getBoundingClientRect(), t=document.querySelector('.ticket').getBoundingClientRect(); return {fab:[f.left,f.top,f.right,f.bottom], ticketTop:t.top, ticketRight:t.right}; }")
    if w<1024:
      ok = a=='0' and bb=='1' and geo['fab'][3] <= geo['ticketTop']-4 and geo['fab'][2] <= w
      ok = ok and pg.evaluate("getComputedStyle(document.querySelector('.tabmic .mc')).opacity") == '0'
      if out: pg.screenshot(path=f'{out}/micro-flottant-{w}-{sch}.png')
      pg.click('#voiceFab'); pg.wait_for_timeout(200); ok = ok and pg.is_visible('#voiceSheet')
    else:
      ok = not pg.is_visible('#voiceFab')
    ok = ok and not errs
    if not ok: fails.append(w)
    print(w, sch, 'OK' if ok else 'ÉCHEC', a, bb, geo, errs)
print('TOUT VA BIEN' if not fails else f'{len(fails)} échec(s)')
