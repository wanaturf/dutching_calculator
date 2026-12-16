/* swipe (phones), on both volets.
   Left: past 35 % of its width (or a quick flick) the row is removed, with « Annuler » for 3 s.
     As in the ⋮ menu, the list keeps at least 2 rows: the card then only moves a little and comes back.
   Right: past 25 % (or a quick flick) « Remboursé » is switched on or off (green background), and the card comes back.
     Not with a manual stake (the Remboursé chip is disabled then): the card only moves a little. */
const ICON_BIN = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>';
const ICON_REFUND = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>';
let sw = null, swEat = false;
function swipeReset(art, bg, back) {
  setTimeout(() => rowsEl.classList.remove('swiping'), back ? 220 : 0);
  if (back) { art.classList.add('swipe-back'); art.style.transform = ''; setTimeout(() => { art.classList.remove('swipe-back'); bg.remove(); }, 220); }
  else { art.style.transform = ''; bg.remove(); }
}
rowsEl.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' || !narrow.matches || sw) return;
  const art = e.target.closest('.sel');
  if (!art || e.target.closest('.ob,.kb,.man')) return;
  sw = { art, id: +art.dataset.id, x: e.clientX, y: e.clientY, dx: 0, t: e.timeStamp, pid: e.pointerId, on: false, bg: null };
});
rowsEl.addEventListener('pointermove', e => {
  if (!sw || e.pointerId !== sw.pid) return;
  const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
  if (!sw.on) {
    if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { sw = null; return; }
    if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    sw.on = true; sw.dir = dx < 0 ? -1 : 1;
    hintSet(2);  // geste trouvé : plus d'indice
    clearHold(); closeMenus();
    if (document.activeElement && sw.art.contains(document.activeElement)) document.activeElement.blur();
    try { sw.art.setPointerCapture(sw.pid); } catch (err) { /* ignore */ }
    const L = t(), bg = sw.bg = document.createElement('div');
    const r = S.rows.find(x => x.id === sw.id);
    if (sw.dir < 0) {
      sw.lock = S.rows.length <= 2;
      bg.className = 'swipe-bg' + (sw.lock ? ' locked' : '');
      bg.innerHTML = sw.lock ? '<span>' + esc(L.keepTwo) + '</span>' : ICON_BIN + '<span>' + esc(L.remove) + '</span>';
    } else {
      sw.lock = !r || r.manual;
      bg.className = 'swipe-bg right' + (sw.lock ? ' locked' : '');
      bg.innerHTML = ICON_REFUND + '<span>' + esc(r && r.refund ? L.refundOff : L.refund) + '</span>';
    }
    bg.style.top = sw.art.offsetTop + 'px'; bg.style.height = sw.art.offsetHeight + 'px';
    rowsEl.appendChild(bg);
    sw.art.classList.add('swiping'); rowsEl.classList.add('swiping');
  }
  const w = sw.art.offsetWidth;
  if (sw.dir < 0) sw.dx = Math.min(0, sw.lock ? Math.max(-w * 0.42, dx * 0.6) : dx);
  else sw.dx = Math.max(0, sw.lock ? Math.min(w * 0.2, dx * 0.4) : Math.min(w * 0.6, dx));
  sw.art.style.transform = `translateX(${sw.dx}px)`;
  if (sw.lock) return;
  sw.bg.style.opacity = String(Math.min(1, 0.35 + Math.abs(sw.dx) / (w * (sw.dir < 0 ? 0.35 : 0.25)) * 0.65));
});
function swipeEnd(e, cancel) {
  if (!sw || e.pointerId !== sw.pid) return;
  const s = sw; sw = null;
  if (!s.on) return;
  swEat = true; setTimeout(() => { swEat = false; }, 350);
  s.art.classList.remove('swiping');
  const w = s.art.offsetWidth, fast = Math.abs(s.dx) / Math.max(1, e.timeStamp - s.t) > 0.6 && Math.abs(s.dx) > 50;
  if (s.dir > 0) {
    const r = S.rows.find(x => x.id === s.id);
    if (!cancel && !s.lock && r && (s.dx > w * 0.25 || fast)) toggleRefund(s.art, r);
    swipeReset(s.art, s.bg, true); return;
  }
  if (cancel || s.lock || !(-s.dx > w * 0.35 || fast)) { swipeReset(s.art, s.bg, true); return; }
  s.art.classList.add('swipe-out');
  s.art.style.transform = `translateX(${-w - 30}px)`; s.art.style.opacity = '0';
  setTimeout(() => {
    s.bg.remove(); rowsEl.classList.remove('swiping');
    const i = S.rows.findIndex(r => r.id === s.id);
    if (i < 0 || S.rows.length <= 2) { renderRows(); update(); return; }
    removeRow(i);
  }, 190);
}
/* Swipe hint: on the first two launches (phones), the first card slides alone to the left (red « Supprimer », bin, arrow ←)
   then to the right (gold « Remboursé », arrow →), then comes back. Nothing is removed or changed.
   Stops for good once the user has swiped a card. Any touch stops it at once. Key 'wanaturf.swipehint' = launches shown. */
const HINT_KEY = 'wanaturf.swipehint';
const ICON_AL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const ICON_AR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const ICON_UD = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/></svg>';
let hintRun = null, hintDone = false;
const hintCount = () => { try { return +localStorage.getItem(HINT_KEY) || 0; } catch (e) { return 2; } };
const hintSet = n => { try { localStorage.setItem(HINT_KEY, String(n)); } catch (e) {} };
function swipeHint() {
  if (hintDone || hintRun || sw || !narrow.matches || tourOn() || hintCount() >= 2) return;
  if (!$('sheet').hidden || !$('rowMenu').hidden || (document.activeElement && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return;
  const art = rowsEl.querySelector('.sel'); if (!art) return;
  const rc = art.getBoundingClientRect(); if (rc.top < 0 || rc.bottom > window.innerHeight) return;
  hintDone = true; hintSet(hintCount() + 1);
  const L = t(), d = Math.round(art.offsetWidth * 0.46), run = hintRun = { art, bg: null, timers: [] };
  const bgOf = dir => {
    if (run.bg) run.bg.remove();
    const bg = run.bg = document.createElement('div');
    bg.className = 'swipe-bg hint' + (dir > 0 ? ' right' : '');
    bg.innerHTML = dir < 0 ? `<span class="sw-arr">${ICON_AL}</span>${ICON_BIN}<span>${esc(L.remove)}</span>` : `${ICON_REFUND}<span>${esc(L.refund)}</span><span class="sw-arr">${ICON_AR}</span>`;
    bg.style.top = art.offsetTop + 'px'; bg.style.height = art.offsetHeight + 'px';
    rowsEl.appendChild(bg);
  };
  const at = (ms, fn) => run.timers.push(setTimeout(fn, ms));
  art.classList.add('swipe-hint'); rowsEl.classList.add('swiping');
  at(0, () => { bgOf(-1); art.style.transform = `translateX(${-d}px)`; });
  at(1700, () => { art.style.transform = ''; });
  at(2250, () => { bgOf(1); art.style.transform = `translateX(${d}px)`; });
  at(3950, () => { art.style.transform = ''; });
  // 3e temps (1.34) : la carte se soulève et descend, bulle « Appui long, puis glisse pour ranger », emplacement en pointillés
  at(4500, () => {
    if (run.bg) { run.bg.remove(); run.bg = null; }
    const sh = Math.round(art.offsetHeight * 0.55), ph = run.ph = document.createElement('div'), lb = run.lb = document.createElement('div');
    ph.className = 'drag-ph'; ph.style.top = art.offsetTop + 'px'; ph.style.height = art.offsetHeight + 'px';
    lb.className = 'mv-lbl'; lb.style.top = (art.offsetTop + Math.max(0, (sh - 36) / 2)) + 'px';
    lb.innerHTML = ICON_UD + '<span>' + esc(L.hintMove) + '</span>';
    rowsEl.append(ph, lb);
    art.classList.add('lift'); art.style.transform = `translateY(${sh}px) scale(1.03)`;
  });
  at(6700, () => { art.style.transform = ''; });
  at(7200, () => { endHint(); voiceHint(); });  // 1.52 : puis l'indice de la dictée
  return true;
}
function endHint() {
  const r = hintRun; if (!r) return;
  hintRun = null; r.timers.forEach(clearTimeout);
  r.art.style.transform = ''; r.art.classList.remove('swipe-hint', 'lift');
  if (r.bg) r.bg.remove();
  if (r.ph) r.ph.remove();
  if (r.lb) r.lb.remove();
  rowsEl.classList.remove('swiping');
}
document.addEventListener('pointerdown', endHint, true);
/* Remove row i (menu ⋮ or swipe), with « Annuler » for 3 s.
   Turf: the other horses keep their number. A horse with no number typed shows its position (placeholder),
   so before removing we write that number in, otherwise the horses below would be renumbered. */
function removeRow(i) {
  const before = JSON.stringify(S.rows), vol = S.vol;
  if (S.vol !== 'sport') S.rows.forEach((r, k) => { if (!r.num) r.num = String(k + 1); });
  S.rows.splice(i, 1);
  renderRows(); update(); mz('fonction', { f: 'supprimer_ligne' }, 'f-suppr');
  toast(t().removed, () => { if (S.vol !== vol) return; S.rows = JSON.parse(before).map(r => Object.assign(r, { id: ++uid })); renderRows(); update(); });
}
rowsEl.addEventListener('pointerup', e => swipeEnd(e, false));
rowsEl.addEventListener('pointercancel', e => swipeEnd(e, true));
rowsEl.addEventListener('click', e => { if (swEat) { e.stopPropagation(); e.preventDefault(); swEat = false; } }, true);

function addRow(focus) {
  const r = newRow();
  if (S.vol === 'sport' && S.rows.some(x => x.ci != null)) {  // lignes déjà déplacées : la nouvelle prend une couleur libre
    const used = new Set(S.rows.map((x, k) => (x.ci != null ? x.ci : k) % SPORT_COL.length));
    r.ci = [...Array(SPORT_COL.length).keys()].find(k => !used.has(k)); if (r.ci === undefined) r.ci = S.rows.length;
  }
  S.rows.push(r);
  renderRows(focus ? r.id : null);
  update();
  if (!focus) { const el = document.querySelector(`.sel[data-id="${r.id}"]`); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}
$('add').addEventListener('click', () => addRow(false));
