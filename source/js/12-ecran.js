/* copy */
let toastTimer;
let undoFn = null;
function toast(msg, undo) {
  $('toastMsg').textContent = msg;
  undoFn = undo || null;
  $('toastUndo').hidden = !undo;
  $('toastUndo').textContent = t().undo;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; undoFn = null; }, undo ? 3000 : 1800);
}
$('toastUndo').addEventListener('click', () => { const f = undoFn; $('toast').hidden = true; undoFn = null; if (f) f(); });
const DEV_SEP = (1.5).toLocaleString(navigator.language || 'en').indexOf(',') > -1 ? ',' : '.';
async function copyStake(i) {
  const res = last, o = res && res.ok ? res.rows[i] : null;
  if (!o || !o.active) return;
  const L = t(), n = label(S.rows[i], i), txt = o.stake.toFixed(2).replace('.', DEV_SEP);
  try { await navigator.clipboard.writeText(txt); toast(L.stakeCopied(n, txt)); }
  catch (e) { $('copyHint').textContent = L.copyBlocked; $('copyText').value = txt; $('copyBox').hidden = false; $('copyText').select(); }
}
$('copyClose').addEventListener('click', () => { $('copyBox').hidden = true; });

/* Champs de nombres : au toucher (ou au clic), tout le nombre est sélectionné pour être remplacé directement.
   Vaut pour tout champ inputmode="decimal" ou "numeric" (cotes, mise à la main, numéro, montant, commission), y compris ceux ajoutés plus tard. */
const NUM_FIELD = 'input[inputmode="decimal"],input[inputmode="numeric"]';
function selectAll(el) {
  const v = el.value; if (!v) return;
  const all = () => { if (document.activeElement !== el || el.value !== v) return; try { el.setSelectionRange(0, el.value.length); } catch (e) { el.select(); } };
  all(); requestAnimationFrame(all); setTimeout(all, 30);
}
let numTap = null;
document.addEventListener('pointerdown', e => { const el = e.target.closest && e.target.closest(NUM_FIELD); numTap = el && document.activeElement !== el ? el : null; }, true);
document.addEventListener('focusin', e => { if (e.target.matches(NUM_FIELD)) selectAll(e.target); });
/* le relâchement du premier toucher place le curseur et défait la sélection : on l'en empêche, une seule fois */
document.addEventListener('mouseup', e => { if (numTap && e.target === numTap) { e.preventDefault(); selectAll(numTap); } numTap = null; }, true);
document.addEventListener('touchend', e => { if (numTap && e.target === numTap) selectAll(numTap); }, true);

/* keyboard-aware slip on phones */
const narrow = window.matchMedia('(max-width:1023px)');
document.addEventListener('focusin', e => { if (!narrow.matches || !e.target.matches('input')) return; const inT = !!e.target.closest('.ticket'); document.body.classList.toggle('typing', !inT); document.body.classList.toggle('typing-t', inT); });
document.addEventListener('focusout', () => { setTimeout(() => { if (!document.activeElement || !document.activeElement.matches('input')) document.body.classList.remove('typing', 'typing-t'); }, 60); });
['amount', 'rate'].forEach(id => $(id).addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } }));
/* Fermer le clavier sans Entrée valide aussi la saisie (1.60, bug signalé par Arnaud sur Samsung).
   1) Toucher ailleurs : si le champ montre autre chose que ce qui est enregistré (clavier qui garde le texte « en composition »
      sans prévenir la page), on rejoue la saisie au moment où le champ perd la main, comme le fait chaque frappe. */
function commitField(el) {
  if (!el || !el.matches || !el.matches('input')) return;
  const art = el.closest('.sel'), NO = {}; let cur = NO;
  if (art) {
    const r = S.rows.find(x => x.id === +art.dataset.id); if (!r) return;
    const c = el.classList;
    cur = c.contains('odds') ? r.odds : c.contains('n') ? r.num : c.contains('nm') ? r.name : c.contains('man') ? r.manualStake : NO;
  } else if (el.id === 'amount') cur = S.mode === 'target' ? S.target : S.total;
  else if (el.id === 'rate') cur = S.rate;
  else if (el.id === 'minStake') cur = S.minStake;
  if (cur === NO || String(cur == null ? '' : cur) === el.value) return;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
['compositionend', 'change', 'focusout'].forEach(ev => document.addEventListener(ev, e => commitField(e.target), true));
/* 2) Clavier fermé par la flèche du clavier ou le bouton retour d'Android : le champ garde la main sans que rien ne le dise.
   On le voit à la hauteur visible qui revient à la normale : on lâche alors le champ, comme avec Entrée. */
if (window.visualViewport) {
  const vv = window.visualViewport; let vvW = innerWidth, vvMax = vv.height, kbOpen = false;
  vv.addEventListener('resize', () => {
    if (innerWidth !== vvW) { vvW = innerWidth; vvMax = vv.height; kbOpen = false; return; }
    if (Math.abs(vv.scale - 1) > 0.01) return;
    const h = vv.height; if (h > vvMax) vvMax = h;
    if (h < vvMax - 150) { kbOpen = true; return; }
    if (!kbOpen || h < vvMax - 60) return;
    kbOpen = false;
    const a = document.activeElement;
    if (narrow.matches && a && a.matches && a.matches('input')) a.blur();
  });
}
/* --nh : hauteur de la barre d'onglets ; --th : ce qui couvre le bas de l'écran (ticket du téléphone + barre) */
const setTh = () => { const nh = narrow.matches ? $('tabbar').offsetHeight : 0, st = document.documentElement.style; st.setProperty('--nh', nh + 'px'); st.setProperty('--th', (narrow.matches ? $('ticket').offsetHeight : 0) + nh + 'px'); };
/* Coupon (téléphone) : déplace Mise fixe | Gain visé, le montant et la commission dans le ticket ; les remet en place sur PC */
const couponParts = [[$('lockTag'), $('tMode')], [$('modeSeg'), $('tMode')], [$('amount').closest('.box'), $('tAmt')], [$('rate').closest('.fld'), $('tComm')], [$('tBtns'), $('add').parentNode, true]]
  .map(([el, dest, first]) => { const m = document.createComment(''); el.before(m); return { el, dest, first, m }; });
const placeCoupon = () => couponParts.forEach(({ el, dest, first, m }) => { if (!narrow.matches) m.after(el); else if (first) dest.prepend(el); else dest.appendChild(el); });
placeCoupon();
narrow.addEventListener('change', () => { placeCoupon(); applyStatic(); });
// bouton « Trier » (1.34) : à côté du titre sur téléphone, à côté d'« Ajouter » sur PC
const sortSpot = document.createComment('');
$('sortBtn').before(sortSpot);
const placeSort = () => { if (narrow.matches) sortSpot.after($('sortBtn')); else $('add').before($('sortBtn')); };
placeSort();
narrow.addEventListener('change', placeSort);
/* Cartes resserrées (1.49) : hauteur réellement visible = 100svh (navigateur avec ses barres affichées, ou appli installée), moins le ticket
   et la barre des volets. Si les premières cartes (Sport 3, Turf selon l'écran) dépassent sous le ticket, --sq les resserre, jusqu'à 1 au plus.
   svh ne bouge ni avec la barre d'adresse qui se cache au défilement ni avec le clavier : les cartes ne changent pas de taille en cours de route. */
const svhProbe = document.createElement('div');
svhProbe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none';
document.body.appendChild(svhProbe);
function fitCards() {
  const st = document.documentElement.style, cards = $('rows').children;
  const n = Math.min(cards.length, defRows());
  if (!narrow.matches || n < 1) { st.removeProperty('--sq'); return; }
  const prev = st.getPropertyValue('--sq'); st.removeProperty('--sq');
  const vis = svhProbe.offsetHeight || window.innerHeight;
  const th = $('ticket').offsetHeight + $('tabbar').offsetHeight;
  const need = cards[n - 1].getBoundingClientRect().bottom + window.scrollY + 8 - (vis - th);
  const room = n * (S.vol === 'sport' ? 18 : 15) + (n - 1) * 6;
  const sq = Math.max(0, Math.min(1, need / room));
  if (sq > 0) st.setProperty('--sq', sq.toFixed(3)); else if (prev) st.removeProperty('--sq');
}
const slipObs = new ResizeObserver(() => { setTh(); fitCards(); });
slipObs.observe($('ticket')); slipObs.observe($('tabbar'));
narrow.addEventListener('change', () => { setTh(); fitCards(); });
window.addEventListener('resize', fitCards);
/* Barre des volets cachée au défilement : téléphone seulement (écran de moins de 600 px de petit côté), jamais sur tablette ni PC.
   Vers le bas (plus de 12 px d'affilée, hors du haut de la page) : cachée tout de suite.
   Vers le haut : elle ne revient qu'une fois le défilement terminé (doigt levé et page immobile depuis 250 ms), ou en haut de page. */
const navAuto = () => narrow.matches && Math.min(screen.width, screen.height) < 600;
let navY = window.scrollY, navRun = 0, navUp = false, navTouch = false, navT = 0;
const navShow = on => document.body.classList.toggle('navhide', !on);
const navLater = () => { clearTimeout(navT); if (navUp) navT = setTimeout(() => { if (!navTouch && navUp) { navUp = false; navShow(true); } }, 250); };
window.addEventListener('scroll', () => {
  const y = window.scrollY, d = y - navY; navY = y;
  if (!navAuto() || y <= 40 || document.documentElement.scrollHeight <= innerHeight + 2) { navRun = 0; navUp = false; clearTimeout(navT); navShow(true); return; }
  if (!d) return;
  navRun = (navRun > 0) === (d > 0) ? navRun + d : d;
  if (navRun > 12) { navUp = false; navShow(false); } else if (navRun < -8) navUp = true;
  navLater();
}, { passive: true });
document.addEventListener('touchstart', () => { navTouch = true; clearTimeout(navT); }, { passive: true });
document.addEventListener('touchend', e => { navTouch = e.touches.length > 0; navLater(); }, { passive: true });
document.addEventListener('touchcancel', () => { navTouch = false; navLater(); }, { passive: true });
narrow.addEventListener('change', () => { if (!navAuto()) navShow(true); });
/* Barre du « + » collée en haut (téléphone) : trait et ombre dessous seulement quand elle est collée. */
const selTop = document.querySelector('.sels>.top');
const setStuck = () => { const on = narrow.matches && selTop.getBoundingClientRect().top <= parseFloat(getComputedStyle(selTop).top) + .5 && window.scrollY > 0; selTop.classList.toggle('stuck', on); };
window.addEventListener('scroll', setStuck, { passive: true });
narrow.addEventListener('change', setStuck); setStuck();

/* 1.50 (demande d'Arnaud) : téléphone, les panneaux qui montent du bas se ferment en les tirant vers le bas,
   par la barre grise du haut ou par le titre ; au-delà d'un quart (ou d'un geste rapide), ils se ferment comme avec la croix */
const SHEET_X = { sheet: 'sheetClose', regSheet: 'regClose', rgSheet: 'rgClose', cutSheet: 'csClose', shareDlg: 'shClose', lgSheet: 'lgClose' };
Object.keys(SHEET_X).forEach(id => {
  const el = $(id);
  if (!el.querySelector('.cs-grab')) el.prepend(Object.assign(document.createElement('div'), { className: 'cs-grab' }));
  el.querySelector('.cs-grab').setAttribute('aria-hidden', 'true');
  let y0 = null, dy = 0, t0 = 0, pid = null;
  el.addEventListener('pointerdown', e => {
    if (!narrow.matches || e.button || !e.target.closest('.cs-grab, .sh-top') || e.target.closest('button, a, input, textarea, select')) return;
    y0 = e.clientY; dy = 0; t0 = Date.now(); pid = e.pointerId;
    try { el.setPointerCapture(pid); } catch (er) {}
    el.style.transition = 'none';
  });
  el.addEventListener('pointermove', e => {
    if (y0 == null || e.pointerId !== pid) return;
    dy = Math.max(0, e.clientY - y0);
    el.style.transform = `translate(-50%, ${dy}px)`;
  });
  const end = () => {
    if (y0 == null) return;
    y0 = null;
    const fast = dy > 30 && dy / Math.max(1, Date.now() - t0) > 0.6, shut = fast || dy > Math.min(120, el.offsetHeight / 4);
    el.style.transition = 'transform .2s ease';
    if (shut) {
      el.style.transform = 'translate(-50%, 100%)';
      setTimeout(() => { $(SHEET_X[id]).click(); el.style.transition = el.style.transform = ''; }, 190);
    } else {
      el.style.transform = '';
      setTimeout(() => { el.style.transition = ''; }, 220);
    }
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
});
