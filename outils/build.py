"""Fabrique WanaTurf à partir des sources.

Utilisation (Python 3, aucune installation nécessaire) :
    python outils/build.py

Produit :
    site/          le dossier à publier (Cloudflare Workers, réglé par wrangler.jsonc à la racine)
    apercu.html    une version en un seul fichier, à ouvrir directement dans le navigateur pour tester

Pour publier une nouvelle version : change VERSION et DATE ci-dessous, relance le script,
puis republie le dossier site. Les téléphones qui ont installé l'appli verront le bandeau
« Mise à jour disponible ».
"""
import datetime
import json
import re
import shutil
from pathlib import Path

VERSION = '1.40'
DATE = '2026-12-15'  # format AAAA-MM-JJ, affiché « 14/12/2026 » dans l'appli

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'source'
SITE = ROOT / 'site'

# source/app.html est le squelette de la page : chaque ligne « /*@@INCLUDE css/x.css@@*/ » (dans un <style> ou
# le <script>) ou « <!--@@INCLUDE html/x.html@@--> » est remplacée par le contenu du fichier nommé, sans sa
# dernière fin de ligne. Les morceaux du script (js/) sont mis bout à bout dans un seul <script> et un seul bloc { } :
# ils partagent les mêmes variables, et leur ordre dans app.html est celui d'exécution.
INCLUDE = re.compile(r'^(?:/\*@@INCLUDE ([\w./-]+)@@\*/|<!--@@INCLUDE ([\w./-]+)@@-->)$', re.M)
used = []
def include(m):
    name = m.group(1) or m.group(2)
    used.append(name)
    text = (SRC / name).read_text(encoding='utf-8')
    assert text.endswith('\n'), f'source/{name} doit finir par une fin de ligne'
    return text[:-1]
src = INCLUDE.sub(include, (SRC / 'app.html').read_text(encoding='utf-8'))
assert '@@INCLUDE' not in src, 'repère INCLUDE mal écrit dans source/app.html (il doit occuper toute sa ligne)'
parts = sorted(str(f.relative_to(SRC)).replace('\\', '/') for d in ('css', 'html', 'js') for f in (SRC / d).glob('*.*'))
assert sorted(used) == parts, f'fichiers de source/css, html, js oubliés ou inclus deux fois : {sorted(set(parts) ^ set(used))}'
engine = (SRC / 'engine.js').read_text(encoding='utf-8')
for mark in ('/*@@ENGINE@@*/', '<!--@@HEAD@@-->', '/*@@PWA@@*/false', "/*@@VERSION@@*/{ v: 'dev', d: '' }"):
    assert src.count(mark) == 1, f'repère manquant ou en double dans source/app.html et ses morceaux : {mark}'
base = (src.replace('/*@@ENGINE@@*/', engine)
           .replace("/*@@VERSION@@*/{ v: 'dev', d: '' }", "{ v: '%s', d: '%s' }" % (VERSION, DATE)))

# 1) Aperçu en un seul fichier : polices Google Fonts, sans installation ni service worker
preview_head = '''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600&family=Barlow+Condensed:wght@500;600;700&display=swap">'''
(ROOT / 'apercu.html').write_text(base.replace('<!--@@HEAD@@-->', preview_head), encoding='utf-8')

# 2) Site à publier : polices locales, icônes, manifeste, service worker
(SITE / 'fonts').mkdir(parents=True, exist_ok=True)
(SITE / 'icons').mkdir(parents=True, exist_ok=True)
fonts = [('Barlow', 'barlow', w) for w in (400, 500, 600)] + [('Barlow Condensed', 'barlow-condensed', w) for w in (500, 600, 700)]
faces = []
for family, slug, weight in fonts:
    name = f'{slug}-latin-{weight}-normal.woff2'
    shutil.copy(SRC / 'fonts' / name, SITE / 'fonts' / name)
    faces.append(f"@font-face{{font-family:'{family}';font-style:normal;font-weight:{weight};font-display:swap;src:url(fonts/{name}) format('woff2')}}")
shutil.copy(SRC / 'fonts' / 'LICENSE-OFL.txt', SITE / 'fonts' / 'LICENSE-OFL.txt')
for name in ('icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png'):
    shutil.copy(SRC / 'icones' / name, SITE / 'icons' / name)

site_head = '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<link rel="preload" href="fonts/barlow-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/barlow-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>''' + '\n'.join(faces) + '</style>'
html = base.replace('<!--@@HEAD@@-->', site_head).replace('/*@@PWA@@*/false', 'true')
(SITE / 'index.html').write_text(html, encoding='utf-8')

manifest = {
    "id": "./", "name": "WanaTurf Dutching", "short_name": "WanaTurf",
    "description": "Calculatrice de dutching : répartir une mise sur plusieurs sélections.",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#08112C", "theme_color": "#08112C", "lang": "fr",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}
(SITE / 'manifest.webmanifest').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
(SITE / 'version.json').write_text(json.dumps({'v': VERSION, 'd': DATE}), encoding='utf-8')

cache = VERSION + '-' + datetime.datetime.now().strftime('%Y%m%d-%H%M')
# La page est mise en cache sous './' seulement : l'hébergeur redirige /index.html vers /, et une réponse
# redirigée en cache empêche l'appli de s'ouvrir hors connexion.
assets = (['./', './manifest.webmanifest']
          + [f'./icons/{n.name}' for n in sorted((SITE / 'icons').iterdir())]
          + [f'./fonts/{n.name}' for n in sorted((SITE / 'fonts').iterdir()) if n.suffix == '.woff2'])
sw = f'''/* WanaTurf service worker : fonctionne hors connexion, récupère les nouvelles versions dès qu'il y a du réseau */
const CACHE = 'wanaturf-{cache}';
const ASSETS = {json.dumps(assets)};
self.addEventListener('install', e => {{
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
self.addEventListener('fetch', e => {{
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/version.json')) return;
  if (req.mode === 'navigate') {{
    e.respondWith(fetch(req).then(res => {{
      if (res.ok && !res.redirected) {{ const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); }}
      return res;
    }}).catch(() => caches.match('./')));
    return;
  }}
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {{
    if (res.ok) {{ const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }}
    return res;
  }})));
}});
'''
(SITE / 'sw.js').write_text(sw, encoding='utf-8')
(SITE / '_headers').write_text('''/sw.js
  Cache-Control: no-cache
/version.json
  Cache-Control: no-store
/manifest.webmanifest
  Content-Type: application/manifest+json
  Cache-Control: no-cache
/fonts/*
  Cache-Control: public, max-age=31536000, immutable
''', encoding='utf-8')

print(f'WanaTurf {VERSION} du {DATE} : site/ et apercu.html prêts (cache {cache})')
