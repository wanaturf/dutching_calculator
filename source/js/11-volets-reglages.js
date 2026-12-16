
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
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.vol) setVol(b.dataset.vol); });
$('lockMini').addEventListener('click', () => $('lockTag').click());
$('lockTag').addEventListener('click', () => { const r = S.rows.find(x => x.manual), el = r && document.querySelector(`.sel[data-id="${r.id}"] .man`); if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.focus(); } });
$('modeSeg').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  S.mode = b.dataset.mode; applyStatic(); update();
});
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
$('commOn').addEventListener('click', () => { S.commOn = !S.commOn; applyStatic(); update(); });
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

