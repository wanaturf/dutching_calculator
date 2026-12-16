"""Régénère les icônes de l'appli (dossier source/icones) à partir de outils/icone-modele.html.

Inutile tant que le logo ne change pas : les icônes sont déjà fournies.
Demande Playwright :  pip install playwright  puis  playwright install chromium
Utilisation :         python outils/icones.py
"""
import asyncio
import os
from pathlib import Path
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
MODELE = (ROOT / 'outils' / 'icone-modele.html').as_uri()
OUT = ROOT / 'source' / 'icones'
# nom, taille en px, arrondi du fond, largeur du logo camembert (sur 512) ; depuis la 1.46 (Equilibet), le camembert remplace la tête de cheval
SPECS = [("icon-192.png", 192, 112, 330), ("icon-512.png", 512, 112, 330), ("maskable-512.png", 512, 0, 270),
         ("apple-touch-icon.png", 180, 0, 340), ("favicon-32.png", 32, 96, 470)]


async def main():
    async with async_playwright() as p:
        exe = os.environ.get('CHROME_PATH')
        browser = await (p.chromium.launch(executable_path=exe) if exe else p.chromium.launch())
        for name, size, rx, mw in SPECS:
            page = await browser.new_page(viewport={"width": size, "height": size})
            await page.goto(MODELE)
            await page.evaluate("""([size,rx,mw])=>{const s=document.getElementById('s');s.setAttribute('width',size);s.setAttribute('height',size);
              document.getElementById('bg').setAttribute('rx',rx);const m=document.getElementById('m');
              m.setAttribute('x',(512-mw)/2);m.setAttribute('y',(512-mw)/2);m.setAttribute('width',mw);m.setAttribute('height',mw);}""", [size, rx, mw])
            await page.screenshot(path=str(OUT / name), omit_background=True, clip={"x": 0, "y": 0, "width": size, "height": size})
            await page.close()
        await browser.close()
    print('Icônes régénérées dans source/icones')

asyncio.run(main())
