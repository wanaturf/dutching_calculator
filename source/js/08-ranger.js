/* ---------- 1.34 : ranger les lignes. Changer l'ordre ne change aucun montant (chaque ligne garde sa cote et ses options).
   « Trier » : par cote (favori d'abord), par numéro (Turf) ou nom (Sport), par mise (plus grosse d'abord), « Annuler » 3 s.
   Téléphone : appui long (0,45 s, doigt immobile) sur une carte, puis glisser. Un mouvement avant reste un défilement ou un glissement
   gauche/droite (Supprimer / Remboursé). PC : poignée ⠿ à gauche de chaque ligne (souris), ou flèches haut/bas sur la poignée. ---------- */
// Avant de changer l'ordre : en Turf, un cheval sans numéro saisi garde celui qu'il affiche ; en Sport, chaque pastille garde sa couleur.
function pinOrder() {
  S.rows.forEach((r, k) => { if (S.vol !== 'sport') { if (!r.num) r.num = String(k + 1); } else if (r.ci == null) r.ci = k; });
}
const sortLast = {};  // 1.72 : dernier tri par volet { kind, rev }, pour proposer son contraire
function openSortMenu() {
  const was = !$('sortMenu').hidden; closeMenus(); if (was) return;
  const L = t(), m = $('sortMenu'), btn = $('sortBtn');
  // 1.72 : le dernier tri choisi (dans ce volet) propose son contraire au prochain appui, et ainsi de suite.
  const lastS = sortLast[S.vol] || {};
  const items = [['odds', L.sOdds, L.sOddsH, L.sOddsR], S.vol === 'sport' ? ['name', L.sName, L.sNameH, L.sNameR] : ['num', L.sNum, L.sNumH, L.sNumR], ['stake', L.sStake, L.sStakeH, L.sStakeR]];
  m.innerHTML = `<div class="mh" aria-hidden="true">${esc(L.sortBy)}</div>` + items.map(([k, a, b, r]) => {
    const rev = lastS.kind === k && !lastS.rev;
    return `<button type="button" role="menuitem" data-sort="${k}" data-rev="${rev ? 1 : 0}" data-lab="${esc(a)}">${esc(a)} <small>${esc(rev ? r : b)}</small></button>`;
  }).join('');
  m.hidden = false;
  const b = btn.getBoundingClientRect(), mw = m.offsetWidth;
  m.style.top = (b.bottom + 6) + 'px';
  m.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, narrow.matches ? b.left : b.right - mw)) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  m.querySelector('button').focus({ preventScroll: true });
}
$('sortBtn').addEventListener('click', e => { e.stopPropagation(); openSortMenu(); });
$('sortMenu').addEventListener('click', e => { const b = e.target.closest('[data-sort]'); if (b) sortRows(b.dataset.sort, b.dataset.lab, b.dataset.rev === '1'); });
function sortRows(kind, lab, rev) {
  closeMenus();
  const before = JSON.stringify(S.rows), vol = S.vol, res = last && last.ok ? last : null, prevS = sortLast[vol];
  sortLast[vol] = { kind, rev: !!rev };
  pinOrder();
  const num = x => { const v = WTEngine.parseNum(x); return isFinite(v) && v > 0 ? v : Infinity; };
  const key = (r, k) => kind === 'odds' ? num(oddsEng(r))
    : kind === 'stake' ? (res && res.rows[k] && res.rows[k].active ? -res.rows[k].stake : Infinity)
    : kind === 'num' ? num(r.num) : null;
  const coll = new Intl.Collator(lc().tag, { numeric: true, sensitivity: 'base' });
  const list = S.rows.map((r, k) => ({ r, k, v: key(r, k), n: (r.name || '').trim() }));
  list.sort((a, b) => {
    // À l'envers (rev) : seul l'ordre des valeurs s'inverse ; les lignes vides ou sans mise restent en bas.
    const d = rev ? -1 : 1;
    if (kind === 'name') return (!a.n - !b.n) || d * coll.compare(a.n, b.n) || a.k - b.k;
    return a.v === b.v ? a.k - b.k : a.v === Infinity ? 1 : b.v === Infinity ? -1 : d * (a.v - b.v);
  });
  S.rows = list.map(x => x.r);
  renderRows(); update();
  const L = t(), hint = rev ? { odds: L.sOddsR, num: L.sNumR, name: L.sNameR, stake: L.sStakeR }[kind] : '';
  toast(L.sorted(lab) + (hint ? ' · ' + hint : ''), () => { if (S.vol !== vol) return; sortLast[vol] = prevS; S.rows = JSON.parse(before).map(r => Object.assign(r, { id: ++uid })); renderRows(); update(); });
}
function moveRow(from, to) {
  if (to < 0 || to >= S.rows.length || to === from) return false;
  pinOrder();
  const [r] = S.rows.splice(from, 1); S.rows.splice(to, 0, r);
  renderRows(); update();
  return true;
}
let lp = null, drag = null;
function startDrag(art, y, pid) {
  closeMenus(); clearHold(); endHint();
  if (sw) { if (sw.bg) swipeReset(sw.art, sw.bg, true); sw = null; }
  if (document.activeElement && art.contains(document.activeElement)) document.activeElement.blur();
  rowsEl.classList.add('dragging');
  const cards = [...rowsEl.querySelectorAll('.sel')], from = cards.indexOf(art); if (from < 0) return;
  const tops = cards.map(c => c.offsetTop), hs = cards.map(c => c.offsetHeight), h = hs[from];
  const gap = cards.length > 1 ? tops[1] - tops[0] - hs[0] : 0;
  const ph = document.createElement('div'); ph.className = 'drag-ph'; ph.style.height = h + 'px'; ph.style.top = tops[from] + 'px';
  rowsEl.appendChild(ph);
  drag = { art, cards, from, to: from, tops, hs, h, step: h + gap, y0: y + window.scrollY, cy: y, pid, ph, raf: 0 };
  art.classList.add('lift', 'drag'); document.body.classList.add('dragging');
  try { art.setPointerCapture(pid); } catch (e) { /* ignore */ }
  if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
  dragLayout();
  const tick = () => {
    if (!drag) return;
    const top = narrow.matches ? rowsEl.closest('.sels').querySelector('.top').getBoundingClientRect().bottom + 12 : 40;
    const bot = window.innerHeight - (narrow.matches ? parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--th')) || 0 : 0) - 12;
    const d = drag.cy < top ? drag.cy - top : drag.cy > bot ? drag.cy - bot : 0;
    if (d) { window.scrollBy(0, Math.max(-16, Math.min(16, d / 3))); dragLayout(); }
    drag.raf = requestAnimationFrame(tick);
  };
  drag.raf = requestAnimationFrame(tick);
}
function dragLayout() {
  const d = drag, n = d.cards.length;
  let dy = d.cy + window.scrollY - d.y0;
  dy = Math.max(d.tops[0] - d.tops[d.from], Math.min(d.tops[n - 1] + d.hs[n - 1] - d.h - d.tops[d.from], dy));
  d.art.style.transform = `translateY(${dy}px)` + (narrow.matches ? ' scale(1.03)' : '');
  // on dépasse une carte dès que le bord de la carte tenue passe son milieu : le bas en descendant, le haut en montant
  // (1.36 : avant, c'était le centre, et la dernière place ne s'obtenait qu'en lâchant sous la dernière carte)
  const top = d.tops[d.from] + dy, bot = top + d.h;
  let to = d.from;
  d.cards.forEach((el, k) => { const mid = d.tops[k] + d.hs[k] / 2; if (k > d.from && bot > mid) to++; else if (k < d.from && top < mid) to--; });
  d.to = to;
  d.cards.forEach((el, k) => {
    if (k === d.from) return;
    el.style.transform = k < d.from && k >= to ? `translateY(${d.step}px)` : k > d.from && k <= to ? `translateY(${-d.step}px)` : '';
  });
  d.ph.style.top = (to <= d.from ? d.tops[to] : d.tops[to] + d.hs[to] - d.h) + 'px';
}
function endDrag(cancel) {
  const d = drag; if (!d) return;
  drag = null; cancelAnimationFrame(d.raf);
  swEat = true; setTimeout(() => { swEat = false; }, 350);
  d.cards.forEach(el => { el.style.transform = ''; });
  d.art.classList.remove('lift', 'drag'); d.ph.remove();
  rowsEl.classList.remove('dragging'); document.body.classList.remove('dragging');
  if (!cancel) { moveRow(d.from, d.to); mz('fonction', { f: 'deplacer_ligne' }, 'f-deplacer'); }
}
const lpStop = () => { if (lp) { clearTimeout(lp.t); lp = null; } };
rowsEl.addEventListener('pointerdown', e => {
  if (drag) return;
  const g = e.target.closest('.grip');
  if (g) { if (narrow.matches || (e.pointerType === 'mouse' && e.button !== 0)) return; e.preventDefault(); g.focus({ preventScroll: true }); startDrag(g.closest('.sel'), e.clientY, e.pointerId); return; }
  if (e.pointerType === 'mouse' || !narrow.matches) return;
  const art = e.target.closest('.sel');
  if (!art || e.target.closest('.ob,.kb,.man') || (e.target.matches('input') && document.activeElement === e.target)) return;
  lpStop();
  const l = lp = { art, x: e.clientX, y: e.clientY, pid: e.pointerId };
  l.t = setTimeout(() => { if (lp !== l) return; lp = null; if (sw && sw.on) return; startDrag(l.art, l.y, l.pid); }, 450);
});
rowsEl.addEventListener('pointermove', e => {
  if (drag) { if (e.pointerId === drag.pid) { drag.cy = e.clientY; dragLayout(); } return; }
  if (lp && e.pointerId === lp.pid && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 8) lpStop();
});
document.addEventListener('pointerup', e => { lpStop(); if (drag && e.pointerId === drag.pid) endDrag(false); });
document.addEventListener('pointercancel', e => { lpStop(); if (drag && e.pointerId === drag.pid) endDrag(true); });
// pendant le déplacement, le doigt ne fait plus défiler la page ; au lâcher, pas de toucher sur ce qui est dessous (champ, pastille)
rowsEl.addEventListener('touchmove', e => { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
rowsEl.addEventListener('touchend', e => { if ((drag || swEat) && e.cancelable) e.preventDefault(); }, { passive: false });
rowsEl.addEventListener('contextmenu', e => { if (drag || lp) e.preventDefault(); });
rowsEl.addEventListener('keydown', e => {
  const g = e.target.closest('.grip'); if (!g || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault();
  const id = g.closest('.sel').dataset.id, i = S.rows.findIndex(r => r.id === +id);
  if (moveRow(i, i + (e.key === 'ArrowUp' ? -1 : 1))) { const ng = rowsEl.querySelector(`.sel[data-id="${id}"] .grip`); if (ng) ng.focus(); }
});

