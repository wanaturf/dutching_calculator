"""Dessine les mots-logos « Equilibet » et « WanaCreations » en tracés SVG (police Barlow 700).

Les tracés sont écrits dans source/html/lancement.html (symboles #wrd et #wcr) : l'appli n'a pas
besoin de charger une police de plus. À relancer seulement si on change un mot-logo.
Prérequis : pip install fonttools brotli uharfbuzz
  #wrd : « Equili » (couleur --word) + « bet » (couleur --bet), droit.
  #wcr : « Wana » (couleur du texte) + « Creations » (doré --gold), italique penché de 10° de plus, taille 0,8.
"""
import math, re
from pathlib import Path
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = Path(__file__).resolve().parent.parent
POL = ROOT / 'marque' / 'polices'


class Police:
    def __init__(self, nom):
        self.tt = TTFont(POL / nom)
        self.tt.flavor = None
        import io
        buf = io.BytesIO(); self.tt.save(buf)
        self.hbf = hb.Font(hb.Face(buf.getvalue()))
        self.gs = self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder()
        self.upm = self.tt['head'].unitsPerEm


def trace(police, texte, x0, taille, penche=0.0):
    """Tracé SVG du texte, ligne de base à y=0, en px pour la taille donnée. Renvoie (d, x_fin, bornes)."""
    buf = hb.Buffer(); buf.add_str(texte); buf.guess_segment_properties()
    hb.shape(police.hbf, buf, {'kern': True, 'liga': False})
    k, sk = taille / police.upm, math.tan(math.radians(penche))
    pen = SVGPathPen(police.gs, ntos=lambda v: ('%.2f' % v).rstrip('0').rstrip('.'))
    bp = BoundsPen(police.gs)
    x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        nom = police.order[info.codepoint]
        # x' = x0 + k*(x + gx) + sk*k*gy ; y' = -k*gy  (SVG : y vers le bas)
        m = (k, 0, sk * k, -k, x0 + k * (x + pos.x_offset), -k * pos.y_offset)
        police.gs[nom].draw(TransformPen(pen, m))
        police.gs[nom].draw(TransformPen(bp, m))
        x += pos.x_advance
    return pen.getCommands(), x0 + k * x, bp.bounds


def symbole(ident, morceaux):
    xs, ys = [], []
    for _, _, b in morceaux:
        xs += [b[0], b[2]]; ys += [b[1], b[3]]
    vb = f'{math.floor(min(xs))} {math.floor(min(ys))} {math.ceil(max(xs) - math.floor(min(xs)))} {math.ceil(max(ys) - math.floor(min(ys)))}'
    corps = ''.join(f'<path {attr} d="{d}"/>' for d, attr, _ in morceaux)
    return f'<symbol id="{ident}" viewBox="{vb}">{corps}</symbol>'


droit = Police('barlow-latin-700-normal.woff2')
ital = Police('barlow-latin-700-italic.woff2')

d1, x1, b1 = trace(droit, 'Equili', 0, 100)
d2, _, b2 = trace(droit, 'bet', x1, 100)
wrd = symbole('wrd', [(d1, 'fill="currentColor"', b1), (d2, 'style="fill:var(--bet)"', b2)])

d3, x3, b3 = trace(droit, 'Wana', 0, 100)
d4, _, b4 = trace(ital, 'Creations', x3 - 2, 80, penche=10)
wcr = symbole('wcr', [(d3, 'fill="currentColor"', b3), (d4, 'style="fill:var(--wcg)"', b4)])

f = ROOT / 'source' / 'html' / 'lancement.html'
html = f.read_text(encoding='utf-8')
html = re.sub(r'<symbol id="wcr".*?</symbol>', '', html, flags=re.S)
html, n = re.subn(r'<symbol id="wrd".*?</symbol>', lambda _: wrd + wcr, html, count=1, flags=re.S)
assert n == 1, 'symbole #wrd introuvable'
f.write_text(html, encoding='utf-8')
print('Mots-logos écrits :', re.search(r'id="wrd" viewBox="([^"]*)"', html)[1], '/', re.search(r'id="wcr" viewBox="([^"]*)"', html)[1])

# Fichiers du dossier marque (fond transparent) : version pour fond sombre et pour fond clair.
def fichier(nom, titre, sym, c1, c2):
    vb = re.search(r'viewBox="([^"]*)"', sym)[1]
    paths = re.findall(r'<path [^>]*d="([^"]*)"/>', sym)
    corps = ''.join(f'<path fill="{c}" d="{d}"/>' for c, d in zip((c1, c2), paths))
    (ROOT / 'marque' / nom).write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" role="img"><title>{titre}</title>{corps}</svg>\n', encoding='utf-8')

fichier('equilibet-fond-sombre.svg', 'Equilibet', wrd, '#E2C46E', '#F2F4F8')
fichier('equilibet-fond-clair.svg', 'Equilibet', wrd, '#08112C', '#8A6A10')
fichier('wanacreations-fond-sombre.svg', 'WanaCreations', wcr, '#EEF1F8', '#E3C66C')
fichier('wanacreations-fond-clair.svg', 'WanaCreations', wcr, '#08112C', '#8A6A10')
print('Fichiers marque/ écrits')
