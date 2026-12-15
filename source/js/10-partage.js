/* ---------- 1.21 : partager les mises (image + texte). Affichage seul : on reprend les montants du ticket, aucun calcul. ----------
   Téléphone : « Partager » envoie l'image SEULE au menu de partage (iPhone perd l'image ou le texte quand on envoie les deux),
   « Copier le texte » copie la liste. PC : « Copier l'image », « Télécharger », « Copier le texte ».
   L'image est dessinée dans un canvas (1080 px de large), dans le thème affiché, avec le logo de l'en-tête. */
let shFile = null, shText = '', shMode = 'dl', shUrl = '';
function shareData() {
  const L = t(), res = lastRes;
  if (!res || !res.ok) return null;
  const sm = res.summary, names = ids => ids.map(i => label(S.rows[i], i));
  const rows = res.rows.filter(o => o.active && !o.invalid).map(o => {
    const r = S.rows[o.i], raw = String(r.odds == null ? '' : r.odds).trim();
    const odds = !raw ? '' : DECIMAL_FMT(S.oddsFmt) ? (oddsText(oddsVal(raw), S.oddsFmt) || raw) : raw;
    const tag = r.refund ? L.refund : (+r.cut > 0 && !noEff.has(r.id) ? L.cut + ' −' + Math.round(r.cut * 100) + lc().pct : '');
    return { who: label(r, o.i), odds, stake: money(o.stake), tag, bc: colOf(r, o.i) };
  });
  if (!rows.length) return null;
  const net = money(sm.net, true);
  let sub, sub2 = '', loss = false;
  if (sm.uniform && !sm.lossRows.length) sub = sp() ? L.anyWinSp : L.anyWin;
  else {
    sub = L.ifWins('', names(sm.bestRows)).trim();
    if (sm.lossRows.length) { loss = true; sub2 = L.lossIf(money(-sm.worstGross), names(sm.worstRows)); }
    else sub2 = L.ifWins(money(sm.worstNet, true), names(sm.worstRows));
  }
  const d = new Date(), loc = S.lang === 'en' ? undefined : lc().tag;
  return {
    head: (sp() ? L.volSport : L.volTurf) + ' · ' + (S.rows.some(r => r.manual && oddsVal(r.odds) > 0) ? L.lockShort : S.mode === 'target' ? L.target : L.fixed),
    date: d.toLocaleDateString(loc, { day: '2-digit', month: '2-digit', year: 'numeric' }),
    time: d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' }),
    stamp: d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0'),
    net, neg: net.startsWith('−'), sub, sub2, loss, rows,
    total: money(res.total), ret: money(sm.netReturn), fo: odd3(sm.finalOdds),
    comm: S.commOn && sm.commission > 0 ? L.commDed(t().pct(dec(String(WTEngine.parseNum(S.rate) || 0)))) : L.noComm
  };
}
function shareText(d) {
  // Lisible dans WhatsApp, SMS ou mail (1.24) : mise totale en tête, puis les mises, puis les gains, séparés par des lignes vides.
  const L = t(), sep = S.lang === 'fr' ? '\u00a0: ' : S.lang === 'zh' ? '：' : ': ';
  const lines = [(sp() ? '⚽ ' : '🏇 ') + 'Equilibet · ' + d.head, '', '💰 ' + L.totalStake + sep + d.total, '', '🎯 ' + L.txtStakes];
  d.rows.forEach(r => {
    const who = sp() ? r.who : L.numW(r.who);
    lines.push('• ' + who + (r.odds ? ' · ' + L.txtOdds + ' ' + r.odds : '') + (r.tag ? ' (' + r.tag + ')' : '') + ' → ' + r.stake);
  });
  lines.push('', (d.neg || d.loss ? '⚠️ ' : '✅ ') + L.net + sep + d.net, d.sub);
  if (d.sub2) lines.push(d.sub2);
  lines.push(L.ret + sep + d.ret + ' · ' + L.finalOdds + sep + d.fo, d.comm, '', L.madeWith);
  return plain(lines.join('\n'));
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function fitText(c, txt, max) { if (c.measureText(txt).width <= max) return txt; let s = txt; while (s.length > 1 && c.measureText(s + '…').width > max) s = s.slice(0, -1); return s + '…'; }
function logoImg(col) {
  return new Promise(ok => {
    const src = document.querySelector('.brand .emblem') || document.querySelector('.emblem');
    if (!src) return ok(null);
    const sv = src.cloneNode(true);
    sv.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); sv.setAttribute('width', '120'); sv.setAttribute('height', '120'); sv.removeAttribute('class');
    sv.querySelectorAll('[class]').forEach(e => e.removeAttribute('class'));
    const im = new Image();
    im.onload = () => ok(im); im.onerror = () => ok(null);
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv.outerHTML.replace(/currentColor/g, col));
  });
}
// Mot-logo « Equilibet » (symbole #wrd, tracés de outils/mot-logo.py) dessiné dans l'image : ligne de base en y, h = hauteur des capitales.
function drawWord(c, x, y, h, cols) {
  const sym = document.getElementById('wrd'); if (!sym) return;
  const k = h / 70; // capitales de Barlow 700 : 70 unités sur 100
  c.save(); c.translate(x, y); c.scale(k, k);
  sym.querySelectorAll('path').forEach((p, i) => { c.fillStyle = cols[i] || cols[0]; c.fill(new Path2D(p.getAttribute('d'))); });
  c.restore();
}
async function drawShare(d) {
  const cs = getComputedStyle(document.documentElement), v = k => cs.getPropertyValue(k).trim();
  const C = { card: v('--card'), field: v('--field'), line: v('--line'), ink: v('--ink'), muted: v('--muted'), gink: v('--gink'), pos: v('--pos'), neg: v('--neg'), logo: v('--logo'), word: v('--word'), bet: v('--bet') };
  const BC = "'Barlow Condensed',sans-serif", B = 'Barlow,sans-serif';
  try { await Promise.all(['700 24px ' + BC, '600 18px ' + BC, '400 12px ' + B, '500 13px ' + B, '600 15px ' + B].map(f => document.fonts.load(f))); } catch (e) {}
  const logo = await logoImg(C.logo);
  const W = 360, K = 3, RH = 42, GAP = 6;
  const boxH = d.sub2 ? 125 : 107, boxY = 68, headY = boxY + boxH + 24, listY = headY + 12;
  const listH = d.rows.length * RH + (d.rows.length - 1) * GAP, sumY = listY + listH + 14, H = sumY + 82;
  const cv = document.createElement('canvas'); cv.width = W * K; cv.height = H * K;
  const c = cv.getContext('2d'); c.scale(K, K); c.textBaseline = 'alphabetic';
  c.fillStyle = C.card; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#D3B34C'); g.addColorStop(1, '#F2E3BB'); c.fillStyle = g; c.fillRect(0, 0, W, 5);
  // en-tête : logo, nom, volet · mode, date
  if (logo) c.drawImage(logo, 18, 20, 34, 34);
  drawWord(c, 61, 40, 22, [C.word, C.bet]);
  c.fillStyle = C.muted; c.font = '400 11px ' + B; c.fillText(fitText(c, d.head, 190), 61, 55);
  c.font = '400 12px ' + B; c.textAlign = 'right'; c.fillText(d.date, W - 18, 34); c.fillText(d.time, W - 18, 50);
  // gain net
  const tone = d.neg ? C.neg : C.pos;
  rr(c, 18, boxY, W - 36, boxH, 18); c.fillStyle = C.field; c.fill();
  c.globalAlpha = .11; c.fillStyle = tone; c.fill(); c.globalAlpha = .32; c.strokeStyle = tone; c.lineWidth = 1; c.stroke(); c.globalAlpha = 1;
  c.textAlign = 'center'; c.fillStyle = C.muted; c.font = '400 13px ' + B; c.fillText(t().net, W / 2, boxY + 27);
  c.fillStyle = tone; let fs = 46; c.font = '700 ' + fs + 'px ' + BC; while (c.measureText(d.net).width > W - 70 && fs > 26) { fs -= 2; c.font = '700 ' + fs + 'px ' + BC; } c.fillText(d.net, W / 2, boxY + 75);
  const line = (txt, y, col, w) => { let f = 13; c.font = w + ' ' + f + 'px ' + B; while (c.measureText(txt).width > W - 64 && f > 10) { f -= .5; c.font = w + ' ' + f + 'px ' + B; } c.fillStyle = col; c.fillText(fitText(c, txt, W - 64), W / 2, y); };
  line(d.sub, boxY + 96, C.ink, 500);
  if (d.sub2) line(d.sub2, boxY + 114, d.loss ? C.neg : C.muted, 400);
  // liste
  const xO = 236, xS = W - 30;
  c.fillStyle = C.muted; c.font = '400 11.5px ' + B; c.textAlign = 'left'; c.fillText(sp() ? t().colSel : t().colNo, 30, headY);
  c.textAlign = 'right'; c.fillText(t().colOdds, xO, headY); c.fillText(t().colStake, xS, headY);
  d.rows.forEach((r, k) => {
    const y = listY + k * (RH + GAP), mid = y + RH / 2;
    rr(c, 18, y, W - 36, RH, 13); c.fillStyle = C.field; c.fill();
    c.font = '700 23px ' + BC; c.fillStyle = C.gink; c.textAlign = 'right'; c.fillText(r.stake, xS, mid + 8);
    let ow = 0;
    if (r.odds) {
      c.font = '600 18px ' + BC; c.fillStyle = C.muted; c.fillText(r.odds, xO, mid + 6); ow = c.measureText(r.odds).width;
      c.font = '400 12px ' + B; c.globalAlpha = .75; c.fillText('@ ', xO - ow, mid + 5); ow += c.measureText('@ ').width; c.globalAlpha = 1;
    }
    let x = 30; c.textAlign = 'left';
    if (sp()) {
      // rond de couleur de la ligne, sans initiales : le nom est écrit juste à côté (Arnaud : sinon redondant)
      c.beginPath(); c.arc(x + 8, mid, 8, 0, Math.PI * 2); c.fillStyle = r.bc; c.fill();
      x += 26;
      c.font = '600 15px ' + B; c.fillStyle = C.ink; const nm = fitText(c, r.who, xO - ow - 12 - x - (r.tag ? 60 : 0)); c.fillText(nm, x, mid + 5); x += c.measureText(nm).width + 8;
    } else {
      const [bg, fg] = clothOf(r.who); c.font = '700 19px ' + BC; const tw = Math.max(32, c.measureText(r.who).width + 12);
      rr(c, x, mid - 15, tw, 30, 7); c.fillStyle = bg; c.fill(); c.strokeStyle = 'rgba(127,127,127,.35)'; c.lineWidth = 1; c.stroke();
      c.fillStyle = fg; c.textAlign = 'center'; c.fillText(r.who, x + tw / 2, mid + 7); c.textAlign = 'left'; x += tw + 10;
    }
    if (r.tag) { c.font = '400 11.5px ' + B; c.fillStyle = C.muted; c.fillText(fitText(c, r.tag, Math.max(20, xO - ow - 8 - x)), x, mid + 4); }
  });
  // bas : mise totale, retour, cote finale
  c.fillStyle = C.line; c.fillRect(18, sumY, W - 36, 1);
  [[t().totalStake, d.total, C.gink], [t().ret, d.ret, C.ink], [t().finalOdds, d.fo, C.ink]].forEach(([l, val, col], k) => {
    const cx = 18 + (W - 36) / 6 * (2 * k + 1); c.textAlign = 'center';
    c.fillStyle = C.muted; c.font = '400 11px ' + B; c.fillText(l, cx, sumY + 22);
    c.fillStyle = col; c.font = '700 18px ' + BC; c.fillText(fitText(c, val, (W - 36) / 3 - 4), cx, sumY + 42);
  });
  c.fillStyle = C.muted; c.font = '400 10.5px ' + B; c.globalAlpha = .9;
  c.textAlign = 'left'; c.fillText(d.comm, 18, sumY + 68); c.textAlign = 'right'; c.fillText(t().madeWith, W - 18, sumY + 68); c.globalAlpha = 1;
  return cv;
}
async function openShare() {
  const d = shareData(); if (!d) return;
  closeMenus();
  const L = t(), go = $('shGo');
  shText = shareText(d); shFile = null;
  $('shTitle').textContent = L.shareTitle; $('shClose').setAttribute('aria-label', L.close);
  $('shTx').innerHTML = ICON_CP2 + '<span>' + esc(L.copyTxt) + '</span>';
  $('shDl').innerHTML = ICON_DL + '<span>' + esc(L.dlImg) + '</span>';
  $('shPv').removeAttribute('src'); go.disabled = true; go.textContent = '…';
  $('shDl').hidden = true; $('shNote').hidden = true;
  $('scrim').hidden = false; $('shareDlg').hidden = false;
  const cv = await drawShare(d);
  if ($('shareDlg').hidden) return;
  if (shUrl) URL.revokeObjectURL(shUrl);
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png'));
  if (!blob || $('shareDlg').hidden) return;
  shUrl = URL.createObjectURL(blob); $('shPv').src = shUrl; $('shPv').alt = L.shareTitle;
  shFile = new File([blob], L.fileName + '-' + d.stamp + '.png', { type: 'image/png' });
  let can = false; try { can = !!(navigator.canShare && navigator.canShare({ files: [shFile] })); } catch (e) {}
  const clip = !!(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
  shMode = narrow.matches ? (can ? 'share' : 'dl') : (clip ? 'copy' : 'dl');
  go.innerHTML = (shMode === 'share' ? ICON_SHARE : shMode === 'copy' ? ICON_CP2 : ICON_DL) + '<span>' + esc(shMode === 'share' ? L.shareGo : shMode === 'copy' ? L.copyImg : L.dlImg) + '</span>';
  go.disabled = false;
  $('shDl').hidden = shMode !== 'copy';
  $('shNote').hidden = shMode !== 'copy'; $('shNote').textContent = L.pcNote;
  go.focus({ preventScroll: true });
}
function closeShare() { if ($('shareDlg').hidden) return; $('shareDlg').hidden = true; if ($('sheet').hidden && $('winDlg').hidden && $('cutSheet').hidden) $('scrim').hidden = true; }
function dlShare() {
  if (!shFile) return;
  const a = document.createElement('a'); a.href = shUrl; a.download = shFile.name; document.body.appendChild(a); a.click(); a.remove();
  closeShare(); toast(t().imgSaved);
}
$('shareBtn').addEventListener('click', openShare);
$('shClose').addEventListener('click', closeShare);
$('scrim').addEventListener('click', closeShare);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeShare(); });
$('shGo').addEventListener('click', async () => {
  if (!shFile) return;
  if (shMode === 'share') {
    try { await navigator.share({ files: [shFile] }); closeShare(); }
    catch (e) { if (e && e.name !== 'AbortError') dlShare(); }
  } else if (shMode === 'copy') {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': shFile })]); closeShare(); toast(t().imgCopied); }
    catch (e) { dlShare(); }
  } else dlShare();
});
$('shDl').addEventListener('click', dlShare);
$('shTx').addEventListener('click', async () => {
  const L = t(), txt = shText;
  closeShare();
  try { await navigator.clipboard.writeText(txt); toast(L.copied); }
  catch (e) { $('copyHint').textContent = L.copyBlocked; $('copyText').value = txt; $('copyBox').hidden = false; $('copyText').select(); }
});
