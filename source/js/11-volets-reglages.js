
$('scrim').addEventListener('click', closeWin);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeWin(); });
$('clearAll').addEventListener('click', () => {
  const before = JSON.stringify(S.rows);
  S.rows = freshRows();
  closeMenus(); renderRows(); update();
  toast(t().cleared, () => { S.rows = JSON.parse(before).map(r => Object.assign(r, { id: ++uid })); renderRows(); update(); });
});
document.addEventListener('click', e => { if (!e.target.closest('.menu')) closeMenus(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenus(); });
window.addEventListener('resize', closeMenus);
window.addEventListener('scroll', () => { if (!$('rowMenu').hidden || !$('sortMenu').hidden) closeMenus(); }, { passive: true });

function setVol(v) {
  if (S.vol === v || !volShown(v)) return;
  S.vols[S.vol] = pickVol(S);
  Object.assign(S, volState(S.vols[v], v));
  S.vol = v; document.documentElement.dataset.vol = v;
  clearTimeout(toastTimer); $('toast').hidden = true; undoFn = null;  // « Annuler » ne doit jamais remettre une liste dans l'autre volet
  closeMenus(); applyStatic(); renderRows(); update(); fitBlankRows();
}
/* 1.73 : « Inverser » sous Volets : l'autre volet passe en premier */
function swapVols() { S.vfirst = firstVol() === 'sport' ? 'turf' : 'sport'; applyStatic(); save(); }
$('vsHint').addEventListener('click', e => { if (e.target.closest('#vsSwap')) swapVols(); });
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.vol) setVol(b.dataset.vol); });
$('lockMini').addEventListener('click', () => $('lockTag').click());
$('lockTag').addEventListener('click', () => { const r = S.rows.find(x => x.manual), el = r && document.querySelector(`.sel[data-id="${r.id}"] .man`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); } });
$('modeSeg').addEventListener('click', e => {
  if (Date.now() < segNoClick) { e.preventDefault(); return; }  // le clic qui suit un glissement est ignoré
  const b = e.target.closest('button'); if (!b) return;
  const from = $('modeSeg').querySelector('.knob').getBoundingClientRect();
  S.mode = b.dataset.mode; applyStatic(); update(); segSlide(from);
});
/* Glisser la pastille dorée Mise fixe / Gain visé (1.52) : on peut aussi la faire glisser au doigt d'une position à l'autre, comme un
   interrupteur de téléphone. Le geste ne part que de la pastille elle-même et reste limité au bouton (touch-action:none) : il ne gêne ni
   le défilement ni les gestes sur les cartes. Seuil : la pastille doit dépasser la moitié du trajet, sinon elle revient à sa place.
   Le toucher reste possible. Sur téléphone les deux choix sont empilés (glissement vertical), sur PC côte à côte (horizontal). */
let segNoClick = 0, segSlide = null;
{
  const seg = $('modeSeg'), knob = document.createElement('i'); let d = null;
  knob.className = 'knob'; knob.setAttribute('aria-hidden', 'true'); seg.prepend(knob);
  const btn = m => seg.querySelector(`button[data-mode="${m}"]`);
  /* (1.54) Seul le translate est animé, jamais left/top : la pastille est posée d'un coup à sa nouvelle place, puis glisse depuis
     l'endroit où on la voyait (technique « FLIP »). Avant, left/top (calculés par la page) et le translate (calculé à part par la carte
     graphique) s'animaient en sens contraires : sur téléphone ils n'avançaient pas au même rythme, d'où le liseré qui tremblait à
     l'arrivée. Positions exactes au centième de pixel (getBoundingClientRect), plus d'arrondi au pixel près (offsetTop). */
  const spot = b => { const r = b.getBoundingClientRect(), q = seg.getBoundingClientRect(); return { x: r.left - q.left - seg.clientLeft, y: r.top - q.top - seg.clientTop, w: r.width, h: r.height }; };
  const place = from => {
    const b = btn(S.mode); if (!b || !b.offsetWidth || (d && d.moved)) return;
    const p = spot(b);
    Object.assign(knob.style, { left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px' });
    if (!from) return;
    const k = knob.getBoundingClientRect(); knob.style.transition = 'none'; knob.style.transform = '';
    const n = knob.getBoundingClientRect(), dx = from.left - n.left, dy = from.top - n.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) { knob.style.transition = ''; return; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; void knob.offsetWidth;  // part d'où on la voyait…
    knob.style.transition = ''; knob.style.transform = '';                           // …et glisse jusqu'à sa place
  };
  new ResizeObserver(() => place()).observe(seg);
  new MutationObserver(() => place()).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  seg.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b || b.dataset.mode !== S.mode || (e.pointerType === 'mouse' && e.button)) return;
    const o = btn(S.mode === 'target' ? 'stake' : 'target'), v = getComputedStyle(seg).flexDirection === 'column';
    const span = v ? spot(o).y - spot(b).y : spot(o).x - spot(b).x;  // trajet signé vers l'autre choix
    d = { id: e.pointerId, v, span, x: e.clientX, y: e.clientY, moved: false, off: 0 };
  });
  seg.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const raw = d.v ? e.clientY - d.y : e.clientX - d.x;
    if (!d.moved) { if (Math.abs(raw) < 6) return; d.moved = true; seg.setPointerCapture(d.id); seg.classList.add('drag'); }
    d.off = Math.max(Math.min(raw, Math.max(0, d.span)), Math.min(0, d.span));
    knob.style.transform = d.v ? `translateY(${d.off}px)` : `translateX(${d.off}px)`;
    seg.classList.toggle('over', Math.abs(d.off) > Math.abs(d.span) / 2);
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return;
    const g = d; d = null; if (!g.moved) return;
    segNoClick = Date.now() + 400;
    const go = e.type === 'pointerup' && Math.abs(g.off) > Math.abs(g.span) / 2, from = knob.getBoundingClientRect();
    seg.classList.remove('drag', 'over');
    if (go) { S.mode = S.mode === 'target' ? 'stake' : 'target'; applyStatic(); update(); }
    place(from);
  };
  segSlide = place;
  seg.addEventListener('pointerup', end); seg.addEventListener('pointercancel', end);
}
$('amount').addEventListener('input', e => { if (S.mode === 'target') S.target = e.target.value; else S.total = e.target.value; update(); });
$('rate').addEventListener('input', e => { S.rate = e.target.value; update(); });
$('minStake').addEventListener('input', e => { S.minStake = e.target.value; update(); paintSums(); });
$('minStake').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
$('tMinBtn').addEventListener('click', () => {
  if (minGo === null) return;
  if (minGo.floor) { minGo.floor.forEach(i => { S.rows[i].floor = true; }); update(); return; }
  const v = dec(Number.isInteger(minGo) ? String(minGo) : minGo.toFixed(2));
  if (S.mode === 'target') S.target = v; else S.total = v;
  applyStatic(); update();
});
$('commOn').addEventListener('click', e => { if (Date.now() < commNoClick) { e.preventDefault(); return; } S.commOn = !S.commOn; applyStatic(); update(); });
/* 1.65 : l'interrupteur de commission du ticket est debout (1.63). Glisser le doigt dessus déclenchait « tirer pour actualiser » de Chrome
   (signalé par Arnaud sur Samsung). Le geste reste maintenant sur le bouton (touch-action:none dans ticket.css) et fait basculer
   l'interrupteur comme on s'y attend : vers le haut = avec commission, vers le bas = sans (seuil 8 px). Le toucher marche toujours. */
let commNoClick = 0;
{
  const sw = $('commOn'); let g = null;
  sw.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') g = { id: e.pointerId, y: e.clientY, done: false }; });
  sw.addEventListener('pointermove', e => {
    if (!g || g.id !== e.pointerId || g.done) return;
    const dy = e.clientY - g.y; if (Math.abs(dy) < 8) return;
    g.done = true; commNoClick = Date.now() + 400;
    const want = dy < 0; if (want !== S.commOn) { S.commOn = want; applyStatic(); update(); }
  });
  const end = e => { if (g && g.id === e.pointerId) g = null; };
  sw.addEventListener('pointerup', end); sw.addEventListener('pointercancel', end);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-set]'); if (!b) return;
  const k = b.dataset.set, v = b.dataset.val;
  if (S[k] === v) return;
  if (k === 'oddsFmt') convertRows(S.rows, S.oddsFmt, v);
  S[k] = v;
  if (k === 'vshow') { if (v !== 'both') setVol(v); applyStatic(); save(); return; }
  if (k === 'lang') renderAll(); else if (k === 'cur' || k === 'rnd') { applyStatic(); update(); } else if (k === 'oddsFmt') { applyStatic(); renderRows(); update(); } else { applyStatic(); save(); }
});
/* panneau « Décote » (pastille de la carte) */
let cutRow = null;
function fillCut() {
  const L = t(), i = S.rows.findIndex(x => x.id === cutRow), r = S.rows[i];
  if (!r) { closeCut(); return; }
  const n = label(r, i);
  $('csTitle').textContent = L.cutFor(n);
  $('csClose').setAttribute('aria-label', L.close);
  const cur = Math.round((+r.cut || 0) * 10);
  $('csGrid').innerHTML = Array.from({ length: 10 }, (_, k) => `<button type="button" data-v="${k}" class="${k ? '' : 'none'}" aria-pressed="${k === cur}">${k ? cutTxt(k / 10) : L.cutNone}</button>`).join('');
  /* gain brut de ce cheval s'il gagne, avec et sans décote (le moteur n'est pas modifié, on le rappelle seulement) */
  const gross = c => {
    const res = WTEngine.compute({ mode: S.mode, total: S.total, target: S.target, commissionOn: S.commOn, commissionRate: S.rate, step: stepVal(),
      minStake: minVal(), rows: S.rows.map(x => Object.assign(engRow(x), { cut: x === r ? c : x.cut })) });
    return res.ok && res.rows[i].active ? money(res.rows[i].gross, true) : '–';
  };
  const now = gross(r.cut), wo = gross('');
  $('csIf').textContent = L.cutIf(n);
  $('csWo').textContent = L.cutWithout(wo);
  $('csWo').hidden = !cur;
  $('csV').textContent = now;
  $('csV').className = now.startsWith('−') ? 'neg' : now.startsWith('+') ? 'pos' : '';
}
function openCut(id) { closeMenus(); cutRow = id; fillCut(); $('scrim').hidden = false; $('cutSheet').hidden = false; const f = $('csGrid').querySelector('[aria-pressed=true]'); if (f) f.focus({ preventScroll: true }); }
function closeCut() {
  if ($('cutSheet').hidden) return;
  $('cutSheet').hidden = true; $('scrim').hidden = true;
  const b = document.querySelector(`.sel[data-id="${cutRow}"] .dchip`); cutRow = null;
  if (b && !b.disabled) b.focus({ preventScroll: true });
}
$('csGrid').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const r = S.rows.find(x => x.id === cutRow); if (!r) return closeCut();
  const k = +b.dataset.v;
  r.cut = k ? (k / 10).toFixed(1) : ''; r.showCut = false;
  const art = document.querySelector(`.sel[data-id="${r.id}"]`);
  if (art) paintCut(art, r);
  update();
  closeCut();
});
$('csClose').addEventListener('click', closeCut);
$('scrim').addEventListener('click', closeCut);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCut(); });

/* settings sheet (phones) */
function openSheet() { closeMenus(); setAcc(null); $('scrim').hidden = false; $('sheet').hidden = false; $('regBtn').focus({ preventScroll: true }); }
function closeSheet() { if ($('sheet').hidden) return; $('regSheet').hidden = true; $('sheet').hidden = true; $('scrim').hidden = true; (window.matchMedia('(min-width:1024px)').matches ? $('prefBtn') : $('gear')).focus({ preventScroll: true }); }
$('gear').addEventListener('click', openSheet);
$('sheetClose').addEventListener('click', closeSheet);
/* Région : nom dans les Réglages, résumé sur PC, liste des régions */
function fmtLabel(f) { const L = t(); return f === 'tenth' ? L.ex1 : f === 'hundredth' ? L.ex2 : f === 'frac' ? L.ex3 : L.ex4; }
function paintRegion() {
  const L = t(), g = regOf(S.reg);
  $('regName').textContent = g.name[S.lang];
  $('langName').textContent = LANG_NAMES[S.lang];
  $('regHint').textContent = S.regAuto ? L.regSubAuto : L.regSub;
  $('shStk').textContent = L.stkVol(sp());
  paintSums();
  $('shOdds').textContent = L.oddsFmtVol(sp());
  $('shMin').textContent = L.minVol(sp());
  $('shRnd').textContent = L.rndVol(sp());
  document.querySelectorAll('#rndSeg [data-val]').forEach(b => { b.textContent = amt(stepOf(b.dataset.val)); });
  if (document.activeElement !== $('minStake')) $('minStake').value = S.minStake;
  $('prefSum').textContent = `${g.name[S.lang]} · ${CURS[S.cur]} · ${fmtLabel(S.oddsFmt)}`;
  $('prefBtn').setAttribute('aria-label', L.settings + ' : ' + $('prefSum').textContent);
  $('regClose').setAttribute('aria-label', L.close);
}
/* résumés des rubriques repliées */
function paintSums() {
  const L = t();
  $('sumLoc').textContent = `${L.langName[S.lang]} · ${CURS[S.cur]} · ${fmtLabel(S.oddsFmt)}`;
  $('sumStk').textContent = (minVal() > 0 ? L.minSum(amt(minVal())) : L.noMin) + ' · ' + L.rndSum(amt(stepOf(S.rnd)));
}
function setAcc(k) {
  document.querySelectorAll('#sheet .acc-h').forEach(h => { const on = h.dataset.acc === k; h.setAttribute('aria-expanded', String(on)); $(h.getAttribute('aria-controls')).hidden = !on; });
}
document.querySelectorAll('#sheet .acc-h').forEach(h => h.addEventListener('click', () => {
  setAcc(h.getAttribute('aria-expanded') === 'true' ? null : h.dataset.acc);
  if (h.getAttribute('aria-expanded') === 'true') { const b = $(h.getAttribute('aria-controls')); requestAnimationFrame(() => b.scrollIntoView({ block: 'nearest', behavior: 'smooth' })); }
}));
function fillRegions() {
  const L = t();
  $('regList').innerHTML = REGIONS.map(g => {
    const lg = TX[g.lang] ? g.lang : 'en';
    const f = g.turf === g.sport ? fmtLabel(g.turf) : fmtLabel(g.turf) + ' / ' + fmtLabel(g.sport);
    return `<button type="button" role="listitem" data-reg="${g.code}" aria-pressed="${g.code === S.reg}"><b>${esc(g.name[S.lang])}</b><span>${esc(L.langName[lg])} · ${CURS[g.cur]} · ${esc(f)}</span></button>`;
  }).join('');
}
let listMode = 'reg';
function openRegions() { listMode = 'reg'; $('regTitle').textContent = t().region; fillRegions(); $('regSheet').hidden = false; const f = $('regList').querySelector('[aria-pressed=true]'); if (f) f.focus({ preventScroll: true }); }
function closeRegions() { if ($('regSheet').hidden) return false; $('regSheet').hidden = true; $(listMode === 'lang' ? 'langBtn' : 'regBtn').focus({ preventScroll: true }); return true; }
/* langues : nom dans sa langue, et en petit dans la langue affichée quand elle est différente */
function openLangs() {
  listMode = 'lang'; $('regTitle').textContent = t().language;
  $('regList').innerHTML = LANG_ORDER.map(l => `<button type="button" role="listitem" data-lang="${l}" lang="${LC[l].html}" aria-pressed="${l === S.lang}"><b>${esc(LANG_NAMES[l])}</b></button>`).join('');
  $('regSheet').hidden = false; const f = $('regList').querySelector('[aria-pressed=true]'); if (f) f.focus({ preventScroll: true });
}
/* choisir une région : langue, monnaie et format des cotes des deux volets (les cotes déjà saisies sont converties) */
function setRegion(code) {
  const g = regOf(code);
  REG = g.code; S.reg = g.code; S.regAuto = false;
  S.lang = TX[g.lang] ? g.lang : 'en';
  S.cur = g.cur;
  const cur = S.vol, other = cur === 'sport' ? 'turf' : 'sport';
  convertRows(S.rows, S.oddsFmt, g[cur]); S.oddsFmt = g[cur];
  const o = S.vols[other];
  if (o) { const from = ODDS_FMTS.includes(o.oddsFmt) ? o.oddsFmt : g[other]; if (Array.isArray(o.rows)) convertRows(o.rows, from, g[other]); o.oddsFmt = g[other]; }
  renderAll();
}
$('regBtn').addEventListener('click', openRegions);
$('regClose').addEventListener('click', closeRegions);
$('langBtn').addEventListener('click', openLangs);
$('regList').addEventListener('click', e => { const l = e.target.closest('[data-lang]'); if (l) { if (l.dataset.lang !== S.lang) { S.lang = l.dataset.lang; renderAll(); } closeRegions(); return; } const b = e.target.closest('[data-reg]'); if (!b) return; if (b.dataset.reg !== S.reg || S.regAuto) setRegion(b.dataset.reg); closeRegions(); });
$('prefBtn').addEventListener('click', openSheet);

$('scrim').addEventListener('click', closeSheet);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !closeRegions()) closeSheet(); });
window.matchMedia('(min-width:1024px)').addEventListener('change', closeSheet);

