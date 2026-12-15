/* ---------- menus ---------- */
let menuRow = null;
function closeMenus() {
  $('rowMenu').hidden = true;
  $('sortMenu').hidden = true; $('sortBtn').setAttribute('aria-expanded', 'false');
  document.querySelectorAll('.kb[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  menuRow = null;
}
function openRowMenu(btn, id) {
  closeMenus();
  const L = t(), r = S.rows.find(x => x.id === id), m = $('rowMenu');
  menuRow = id;
  m.querySelector('[data-act=manual]').textContent = r.manual ? L.manualOff : L.manualOn;
  m.querySelector('[data-act=clear]').textContent = L.clear;
  const rm = m.querySelector('[data-act=remove]');
  rm.textContent = L.remove;
  rm.disabled = S.rows.length <= 2;
  m.hidden = false;
  const b = btn.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  const tk = window.matchMedia('(max-width:1023px)').matches ? $('ticket').getBoundingClientRect().top : window.innerHeight;
  let top = b.bottom + 4;
  if (top + mh > tk - 8) top = Math.max(8, b.top - mh - 4);
  m.style.top = top + 'px';
  m.style.left = Math.max(8, Math.min(window.innerWidth - mw - 8, b.right - mw)) + 'px';
  btn.setAttribute('aria-expanded', 'true');
  m.querySelector('button:not(:disabled)').focus({ preventScroll: true });
}

/* ---------- events ---------- */
const rowsEl = $('rows');
rowsEl.addEventListener('input', e => {
  const art = e.target.closest('.sel'); if (!art) return;
  const id = +art.dataset.id, i = S.rows.findIndex(r => r.id === id), r = S.rows[i];
  if (e.target.classList.contains('n')) {
    const v = e.target.value.replace(/\D/g, '').slice(0, 2);
    if (v !== e.target.value) e.target.value = v;
    r.num = v;
    const [bg, fg] = clothOf(label(r, i));
    const c = e.target.parentElement; c.style.background = bg; c.style.color = fg;
  } else if (e.target.classList.contains('nm')) {
    r.name = e.target.value;
    const bd = art.querySelector('.badge'); if (bd) { bd.textContent = initials(r.name); bd.className = 'c-no badge' + sBadgeCls(r.name, i); }
    update();
  } else if (e.target.classList.contains('odds')) {
    const v = cleanOdds(e.target.value);
    if (v !== e.target.value) e.target.value = v;
    r.odds = v;
    paintOdds(art, r);
  }
  else if (e.target.classList.contains('man')) r.manualStake = e.target.value;
  update();
});
rowsEl.addEventListener('keydown', e => {
  if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && e.target.classList.contains('odds')) {
    const art = e.target.closest('.sel'), r = S.rows.find(x => x.id === +art.dataset.id);
    e.preventDefault();
    stepOdds(art, r, e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
    return;
  }
  /* Entrée sur une cote, un numéro de tapis ou un nom d'issue (1.30) : même champ de la ligne suivante ; sur la dernière ligne, valide et ferme le clavier */
  /* Entrée dans la mise verrouillée : valide et ferme le clavier, sans passer à une autre case (demande d'Arnaud, 1.38) */
  if (e.key === 'Enter' && e.target.classList.contains('man')) { e.preventDefault(); e.target.blur(); return; }
  const kind = e.key === 'Enter' && ['odds', 'n', 'nm'].find(c => e.target.classList.contains(c));
  if (!kind) return;
  e.preventDefault();
  const list = [...rowsEl.querySelectorAll('.' + kind)], k = list.indexOf(e.target);
  if (k < list.length - 1) list[k + 1].focus();
  else e.target.blur();
});
rowsEl.addEventListener('click', e => {
  const art = e.target.closest('.sel'); if (!art) return;
  const id = +art.dataset.id, r = S.rows.find(x => x.id === id);
  // Sport : toucher la pastille ouvre la saisie du nom, comme le tapis de selle en Turf
  if (e.target.closest('.badge')) { const nm = art.querySelector('.nm'); if (nm) { nm.focus(); const n = nm.value.length; nm.setSelectionRange(n, n); } return; }
  const ob = e.target.closest('.ob');
  if (ob) { if (e.detail === 0 && !ob.disabled) stepRow(ob); return; }
  const dc = e.target.closest('.dchip');
  if (dc) { if (!dc.disabled) openCut(id); return; }
  const rf = e.target.closest('.cut');
  if (rf && !rf.disabled) { toggleRefund(art, r); return; }
  const cp = e.target.closest('.cp');
  if (cp) { copyStake(S.rows.findIndex(x => x.id === id)); return; }
  const kb = e.target.closest('.kb');
  if (kb) { e.stopPropagation(); if (menuRow === id) closeMenus(); else openRowMenu(kb, id); }
});

/* steppers: tap = one step, hold = repeat */
function toggleRefund(art, r) {
  r.refund = !r.refund;
  if (r.refund) r.cut = '';
  paintCut(art, r);
  update();
}
function paintCut(art, r) {
  const v = +r.cut || 0, cv = art.querySelector('.cv'), ne = noEff.has(r.id);
  if (!cv) return;
  cv.textContent = cutTxt(v);
  cv.classList.toggle('on', v > 0 && !r.refund && !ne);
  art.classList.toggle('cut-on', (r.showCut || v > 0) && !ne);
  art.querySelectorAll('.ob[data-k=cut]').forEach(b => { b.disabled = ne || r.manual || r.refund || (+b.dataset.d < 0 ? v <= 0 : v >= 0.9); });
  art.querySelectorAll('.cut').forEach(rf => { rf.setAttribute('aria-pressed', String(r.refund)); rf.disabled = r.manual; });
  const dc = art.querySelector('.dchip');
  if (dc) { const on = v > 0 && !r.refund && !ne; dc.textContent = dchipTxt(v, on); dc.classList.toggle('on', on); dc.disabled = ne || r.manual || r.refund; }
}
