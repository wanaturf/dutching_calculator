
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
  if (S.vol === v) return;
  S.vols[S.vol] = pickVol(S);
  Object.assign(S, volState(S.vols[v], v));
  S.vol = v; document.documentElement.dataset.vol = v;
  clearTimeout(toastTimer); $('toast').hidden = true; undoFn = null;  // « Annuler » ne doit jamais remettre une liste dans l'autre volet
  closeMenus(); applyStatic(); renderRows(); update(); fitBlankRows();
}
/* 1.73 : l'autre volet passe en premier (dictée « inverse les volets ») */
function swapVols() { S.vfirst = firstVol() === 'sport' ? 'turf' : 'sport'; applyStatic(); save(); }
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.vol) setVol(b.dataset.vol); });
$('lockMini').addEventListener('click', () => $('lockTag').click());
$('lockTag').addEventListener('click', () => { const r = S.rows.find(x => x.manual), el = r && document.querySelector(`.sel[data-id="${r.id}"] .man`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); } });
$('modeSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.mode = b.dataset.mode; applyStatic(); update();
});
/* Glisser la pastille d'un sélecteur (1.52 pour Mise fixe / Gain visé, 1.74 pour tous les sélecteurs à pastille : Mise fixe / Gain visé,
   monnaie, format des cotes, arrondi, volet en premier, apparence). Même comportement partout, comme un interrupteur de téléphone :
   - le geste ne part que de la pastille dorée (le choix en cours) ; partir d'un autre choix ne fait rien, le toucher le choisit ;
   - la pastille suit le doigt et prend la largeur des choix qu'elle survole ; au lâcher, elle va sur le choix le plus proche
     (avec deux choix : plus de la moitié du trajet = change, sinon revient) ;
   - un toucher fait aussi glisser la pastille jusqu'au nouveau choix ;
   - vertical quand les choix sont empilés (ticket du téléphone), horizontal sinon.
   Le geste reste sur le sélecteur : touch-action:none pour Mise fixe / Gain visé, pan-y ailleurs (la feuille des Réglages défile
   toujours au doigt vertical). Le choix final passe par un vrai clic du bouton : le reste de l'appli (enregistrement, mesure
   d'audience, dictée) ne voit aucune différence.
   (1.54) Seul le translate est animé, jamais left/top (technique « FLIP ») : sinon le liseré tremblait à l'arrivée sur Android. */
function segGlide(seg) {
  const knob = document.createElement('i'); let d = null, from = null, noClick = 0;
  knob.className = 'knob'; knob.setAttribute('aria-hidden', 'true'); seg.prepend(knob); seg.classList.add('glide');
  const btns = () => [...seg.querySelectorAll('button')].filter(b => b.offsetWidth);
  const cur = () => seg.querySelector('button[aria-pressed="true"]');
  const vert = () => getComputedStyle(seg).flexDirection === 'column';
  const spot = b => { const r = b.getBoundingClientRect(), q = seg.getBoundingClientRect(); return { x: r.left - q.left - seg.clientLeft, y: r.top - q.top - seg.clientTop, w: r.width, h: r.height }; };
  const place = f => {
    const b = cur(); if (!b || !b.offsetWidth || (d && d.moved)) { knob.style.opacity = b && b.offsetWidth ? '' : '0'; return; }
    const p = spot(b);
    Object.assign(knob.style, { left: p.x + 'px', top: p.y + 'px', width: p.w + 'px', height: p.h + 'px', borderRadius: getComputedStyle(b).borderRadius, opacity: '' });
    if (!f) return;  // simple remise en place (taille, langue…) : une animation en cours continue
    knob.style.transition = 'none'; knob.style.transform = '';
    const n = knob.getBoundingClientRect(), dx = f.left - n.left, dy = f.top - n.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(f.width - n.width) < 0.5) { void knob.offsetWidth; knob.style.transition = ''; return; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; knob.style.width = f.width + 'px'; void knob.offsetWidth;  // part d'où on la voyait…
    knob.style.transition = ''; knob.style.transform = ''; knob.style.width = p.w + 'px';                          // …et glisse jusqu'à sa place
  };
  const ro = new ResizeObserver(() => place()); ro.observe(seg); seg.querySelectorAll('button').forEach(b => ro.observe(b));
  new MutationObserver(() => { const f = from; from = null; place(f); }).observe(seg, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  /* le clic qui suit un glissement est ignoré ; tout clic note d'où part la pastille, pour la faire glisser jusqu'au nouveau choix */
  seg.addEventListener('click', e => {
    if (e.isTrusted && Date.now() < noClick) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (e.target.closest('button')) { from = knob.getBoundingClientRect(); setTimeout(() => { from = null; }, 0); }
  }, true);
  seg.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (!b || b !== cur() || (e.pointerType === 'mouse' && e.button)) return;
    const v = vert(), all = btns().map(x => ({ b: x, p: spot(x) }));
    const c = p => v ? p.y + p.h / 2 : p.x + p.w / 2;
    d = { id: e.pointerId, v, all, i: all.findIndex(o => o.b === b), x: e.clientX, y: e.clientY, moved: false, c, hot: b, near: null };
  });
  seg.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const raw = d.v ? e.clientY - d.y : e.clientX - d.x;
    if (!d.moved) { if (Math.abs(raw) < 6 || d.all.length < 2) return; d.moved = true; try { seg.setPointerCapture(d.id); } catch (er) {} seg.classList.add('drag'); d.hot.classList.add('hot'); }
    const A = d.all, cs = A.map(o => d.c(o.p)), at = Math.max(cs[0], Math.min(cs[cs.length - 1], cs[d.i] + raw));
    let k = 0; while (k < A.length - 2 && at > cs[k + 1]) k++;
    const t = cs[k + 1] === cs[k] ? 0 : (at - cs[k]) / (cs[k + 1] - cs[k]), P = A[k].p, Q = A[k + 1].p, S0 = A[d.i].p;
    const lerp = (u, w) => u + (w - u) * t;
    if (d.v) knob.style.transform = `translateY(${lerp(P.y, Q.y) - S0.y}px)`;
    else { knob.style.transform = `translateX(${lerp(P.x, Q.x) - S0.x}px)`; knob.style.width = lerp(P.w, Q.w) + 'px'; }
    d.near = t > 0.5 ? k + 1 : k;
    const hot = A[d.near].b; if (hot !== d.hot) { d.hot.classList.remove('hot'); hot.classList.add('hot'); d.hot = hot; }
  });
  const end = e => {
    if (!d || e.pointerId !== d.id) return;
    const g = d; d = null; g.hot.classList.remove('hot'); if (!g.moved) return;
    noClick = Date.now() + 400; seg.classList.remove('drag');
    const f = knob.getBoundingClientRect(), to = e.type === 'pointerup' && g.near != null ? g.all[g.near].b : null;
    if (to && to !== cur()) { to.click(); from = f; } else place(f);  // to.click() change aria-pressed : l'observateur fait glisser la pastille depuis f
  };
  seg.addEventListener('pointerup', end); seg.addEventListener('pointercancel', end);
  return place;
}
document.querySelectorAll('.seg').forEach(segGlide);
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

