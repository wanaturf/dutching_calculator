/* ---------- thème : Système (suit le téléphone, même quand il bascule tout seul le soir), Clair ou Sombre ---------- */
const darkMq = window.matchMedia('(prefers-color-scheme: dark)'), lightMq = window.matchMedia('(prefers-color-scheme: light)');
/* dans le site equilibet.com (appli dans un cadre), le thème choisi sur le site l'emporte */
const siteTheme = () => { if (!document.documentElement.classList.contains('embed')) return ''; try { const v = localStorage.getItem('equilibet.site.theme'); return v === 'light' || v === 'dark' ? v : ''; } catch (e) { return ''; } };
const modeOf = th => siteTheme() || (th === 'light' || th === 'dark' ? th : lightMq.matches ? 'light' : 'dark');
function paintTheme() {
  const m = modeOf(S.theme);
  document.documentElement.dataset.mode = m;
  document.querySelector('meta[name=theme-color]').content = m === 'light' ? '#E6EAF2' : '#08112C';
  const h = document.getElementById('thHint'), L = t();
  if (h) h.textContent = S.theme === 'system' ? L.thSys(m === 'dark') : L.thFix(m === 'dark');
}
const onScheme = () => { if (S.theme === 'system') paintTheme(); };
[darkMq, lightMq].forEach(q => { if (q.addEventListener) q.addEventListener('change', onScheme); else if (q.addListener) q.addListener(onScheme); });

/* ---------- rendering ---------- */
function applyStatic() {
  const L = t(), root = document.documentElement;
  root.lang = lc().html;
  root.dataset.vol = S.vol;
  root.dataset.vfirst = firstVol();
  { const tb = $('tabbar'), f = firstVol(); tb.append(tb.querySelector(`[data-vol="${f}"]`), $('voiceTab'), tb.querySelector(`[data-vol="${f === 'sport' ? 'turf' : 'sport'}"]`)); } // ordre de la touche Tab = ordre affiché (1.79)
  paintTheme();
  { const vb = $('voiceBtn'), vl = { fr: 'Dicter la liste', en: 'Dictate the list', de: 'Liste diktieren', it: 'Detta la lista', es: 'Dictar la lista', sv: 'Diktera listan', nb: 'Dikter listen', zh: '口述清單' }[S.lang] || 'Dictate the list'; vb.setAttribute('aria-label', vl); vb.title = vl; $('voiceTab').setAttribute('aria-label', vl);
    $('voiceTabL').textContent = { fr: 'Dicter', en: 'Dictate', de: 'Diktieren', it: 'Detta', es: 'Dictar', sv: 'Diktera', nb: 'Dikter', zh: '口述' }[S.lang] || 'Dictate'; }
  document.querySelectorAll('[data-t]').forEach(el => { const v = L[el.dataset.t]; if (typeof v !== 'string') return; if (el.dataset.t === 'credit') el.innerHTML = v.replace('WanaCreations', '<svg class="wcw" role="img" aria-label="WanaCreations"><use href="#wcr"/></svg>'); else el.textContent = v; });
  document.querySelectorAll('[data-set]').forEach(b => b.setAttribute('aria-pressed', String(S[b.dataset.set] === b.dataset.val)));
  document.querySelectorAll('[data-g]').forEach(g => g.setAttribute('aria-label', L[g.dataset.g]));
  document.querySelectorAll('[data-a]').forEach(b => b.setAttribute('aria-label', L[b.dataset.a]));
  document.querySelectorAll('[data-tip]').forEach(b => { b.title = L[b.dataset.tip]; });
  $('gear').setAttribute('aria-label', L.settings);
  $('sheetClose').setAttribute('aria-label', L.close);
  $('clearAll').setAttribute('aria-label', L.clearLbl);
  $('shareBtn').setAttribute('aria-label', L.shareLbl);
  $('ver').textContent = $('ver2').textContent = L.version(APPVER.v, APPVER.d);
  rgText(); lgText();
  updText();
  installText();
  document.querySelectorAll('#modeSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === S.mode));
  document.querySelectorAll('#tabbar button[data-vol]').forEach(b => b.setAttribute('aria-pressed', b.dataset.vol === S.vol));
  $('tabbar').setAttribute('aria-label', L.volNav);
  document.querySelectorAll('[data-set=vfirst]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.val === firstVol())));  // '' = Paris sportifs
  $('amountLabel').textContent = S.mode === 'target' ? L.targetLbl : L.totalStake;
  $('amount').value = S.mode === 'target' ? S.target : S.total;
  $('amount').placeholder = window.matchMedia('(max-width:1023px)').matches ? '100' : S.mode === 'target' ? L.amtPhT : L.amtPhS;
  $('tAmtLbl').textContent = S.mode === 'target' ? L.amtPhT : L.amtPhS;
  $('rate').value = S.rate;
  $('rate').disabled = !S.commOn;
  $('commOn').setAttribute('aria-pressed', S.commOn);
  $('commOn').setAttribute('aria-label', L.commOn);
  const sym = CURS[S.cur] || '€';
  document.querySelectorAll('.sym.pre,.sym.post').forEach(el => { el.textContent = sym; el.classList.toggle('long', sym.length > 1); el.hidden = el.classList.contains('pre') ? !symPre() : symPre(); });
  paintRegion();
}

/* Paris sportifs (1.25) : pastille de couleur à gauche de la cote, comme le tapis de selle du Turf.
   4 caractères au plus, tirés du nom : initiales (« PSG », « NUL », « RM »), score tel quel (« 2-1 »), « +2,5 » ; rond de couleur vide si le nom est vide (pas de numéro, choix d'Arnaud).
   Couleurs sans vert (gain), rouge (perte) ni or (choisi) ; toutes à 4,5:1 au moins avec le texte blanc. */
const SPORT_COL = ['#2563EB', '#C2410C', '#7C3AED', '#0F766E', '#BE185D', '#475569', '#92400E', '#0369A1'];
const STOP = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'l', 'd', 'et', 'of', 'the', 'and', 'à', 'a', 'au', 'en', 'fc', 'ac', 'as', 'sc', 'cf']);
function initials(name) {
  const s = String(name || '').trim(); if (!s) return '';
  const sc = s.match(/^(\d{1,2})\s*[-:\/]\s*(\d{1,2})$/); if (sc) return sc[1] + '-' + sc[2];
  const pm = s.match(/^(plus|over|moins|under)\b\D*(\d+(?:[.,]\d+)?)/i); if (pm) return ((/^(plus|over)$/i.test(pm[1]) ? '+' : '−') + pm[2]).slice(0, 4).replace(/[.,]$/, '');
  const w = s.split(/[\s'’\-]+/).filter(Boolean), k = w.filter(x => !STOP.has(x.toLowerCase()));
  const ws = k.length ? k : w;
  // 3 caractères (choix d'Arnaud, 1.31) : 1 mot → 3 premières lettres ; 2 mots → initiale + 2 lettres du 2e (« Real Madrid » → RMA, « Paris SG » → PSG) ;
  // 3 mots ou plus → 3 initiales. Le score (« 2-1 ») et « +2,5 » restent tels quels.
  const num = x => /^[+\-]?\d/.test(x);
  if (ws.length === 1) { const x = ws[0]; return (num(x) ? x.slice(0, 4) : x.slice(0, 3)).toUpperCase(); }
  if (ws.length === 2 && !num(ws[0]) && !num(ws[1])) return (ws[0][0] + ws[1].slice(0, 2)).toUpperCase();
  return ws.map(x => num(x) ? x : x[0]).join('').slice(0, 3).toUpperCase();
}
/* couleur de la pastille Sport : selon la place de la ligne, ou celle qu'elle avait avant d'être déplacée (r.ci, 1.34) */
const colOf = (r, i) => SPORT_COL[(r.ci != null ? r.ci : i) % SPORT_COL.length];
const sBadgeCls = name => { const n = initials(name).length; return n === 1 ? ' l1' : n >= 4 ? ' l4' : ''; };
function rowHTML(r, i) {
  const L = t(), n = label(r, i), [bg, fg] = clothOf(n), who = sp() ? n : L.no + ' ' + n;
  const cv = +r.cut || 0;
  const cutGroup = `<div class="cst"><button type="button" class="ob" data-k="cut" data-d="-1" aria-label="${esc(L.cutDown)}"${r.manual || r.refund || cv <= 0 ? ' disabled' : ''}>−</button><output class="cv${cv > 0 && !r.refund ? ' on' : ''}">${cutTxt(cv)}</output><button type="button" class="ob" data-k="cut" data-d="1" aria-label="${esc(L.cutUp)}"${r.manual || r.refund || cv >= 0.9 ? ' disabled' : ''}>+</button></div><button type="button" class="cut wide" data-cut="refund" aria-pressed="${r.refund}"${r.manual ? ' disabled' : ''}>${L.refund}</button>`;
  const ob = oddsBounds(r), dMinus = !ob.down, dPlus = !ob.up;
  const stake = r.manual
    ? `<span class="manw">${ICON_LOCK}<input class="man" value="${esc(r.manualStake)}" inputmode="decimal" enterkeyhint="done" autocomplete="off" aria-label="${esc(L.lockOn(who))}"></span>`
    : `<button type="button" class="cp" aria-label="${esc(L.copyStake(n))}"><span class="cpi">${ICON_CP}</span><span class="v" data-o="stake">–</span></button>`;
  const dOn = cv > 0 && !r.refund && !noEff.has(r.id);
  const chip = `<button type="button" class="cut rchip" data-cut="refund" aria-pressed="${r.refund}"${r.manual ? ' disabled' : ''}>${L.refund}</button><button type="button" class="dchip${dOn ? ' on' : ''}" aria-haspopup="dialog" aria-label="${esc(L.cutHead + ' ' + who)}"${noEff.has(r.id) || r.manual || r.refund ? ' disabled' : ''}>${dchipTxt(cv, dOn)}</button>`;
  return `<article class="sel${r.showCut || cv > 0 ? ' cut-on' : ''}" data-id="${r.id}">
<button type="button" class="grip" aria-label="${esc(L.moveRow + ' ' + who)}" title="${esc(L.moveRow)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.8"/><circle cx="15" cy="6" r="1.8"/><circle cx="9" cy="12" r="1.8"/><circle cx="15" cy="12" r="1.8"/><circle cx="9" cy="18" r="1.8"/><circle cx="15" cy="18" r="1.8"/></svg></button>
${S.vol === 'sport' ? `<span class="c-no badge${sBadgeCls(r.name, i)}" aria-hidden="true" style="--bc:${colOf(r, i)}">${esc(initials(r.name))}</span><div class="c-nrow"><label class="c-name"><input class="nm" value="${esc(r.name)}" placeholder="${esc(sportEx(i))}" maxlength="30" autocomplete="off" enterkeyhint="${i === S.rows.length - 1 ? 'done' : 'next'}" aria-label="${esc(L.outcome + ' ' + (i + 1))}"></label></div>` : `<label class="cloth c-no" style="background:${bg};color:${fg}" title="${esc(L.runner)}"><input class="n" value="${esc(r.num)}" placeholder="${i + 1}" inputmode="numeric" maxlength="2" autocomplete="off" enterkeyhint="${i === S.rows.length - 1 ? 'done' : 'next'}" aria-label="${esc(L.runner)}"></label>`}
<div class="c-odds"><div class="c-oh"><label class="lb" for="o${r.id}">${L.odds}</label></div><div class="ost"><button type="button" class="ob" data-k="odds" data-d="-1" aria-label="${esc(L.oddsDown)}"${dMinus ? ' disabled' : ''}>−</button><input id="o${r.id}" class="odds${String(r.odds || '').length > 4 ? ' long' : ''}" value="${esc(r.odds)}" placeholder="${esc(L.odds)}" inputmode="decimal" enterkeyhint="${i === S.rows.length - 1 ? 'done' : 'next'}" autocomplete="off" aria-label="${esc(L.odds + ' ' + who)}"><button type="button" class="ob" data-k="odds" data-d="1" aria-label="${esc(L.oddsUp)}"${dPlus ? ' disabled' : ''}>+</button></div></div>
<div class="c-chip">${chip}</div>
<div class="c-chance"><span class="v" data-o="chance">–</span></div>
<div class="c-stake"><span class="lb">${r.manual ? L.lockShort : L.stake + ' ' + ICON_CP}</span>${stake}<span class="c-min" data-o="min" hidden></span></div>
<div class="c-ret"><span class="v" data-o="ret">–</span></div>
<div class="c-gross"><span class="lb">${L.gross}</span><span class="v" data-o="gross">–</span></div>
<div class="c-menu"><button type="button" class="kb" aria-haspopup="menu" aria-label="${esc(L.options(n))}">${ICON_DOTS}</button></div>
<div class="c-cut" role="group" aria-label="${esc(L.cutHead + ' ' + who)}"><span class="lb">${L.cut}</span>${cutGroup}</div>
<div class="c-loss" data-o="loss" hidden></div>
<p class="c-err" data-o="err" hidden></p>
</article>`;
}

function renderRows(focusId, focusSel) {
  $('rows').innerHTML = S.rows.map(rowHTML).join('');
  try { fitCards(); } catch (e) {}  // cartes resserrées si besoin (12-ecran.js)
  if (focusId) {
    const el = document.querySelector(`.sel[data-id="${focusId}"] ${focusSel || '.odds'}`);
    if (el) {
      el.focus();
      el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }
}

function renderAll() { applyStatic(); renderRows(); update(); }

/* plus petite mise totale (ou gain visé) qui met toutes les mises au minimum ; null si impossible (mise à la main trop petite) */
/* ligne envoyée au moteur ; floor (1.42) : « mettre au minimum », seulement avec une mise verrouillée */
const engRow = r => ({ odds: oddsEng(r), cut: r.cut, refund: r.refund, manual: r.manual, manualStake: r.manualStake, floor: !!r.floor });
function minFix(res, under, mn) {
  if (!mn || !res.ok) return null;
  const rows = S.rows.map(r => ({ odds: oddsEng(r), cut: r.cut, refund: r.refund, manual: r.manual, manualStake: r.manualStake }));
  if (rows.some(r => r.manual && WTEngine.parseNum(r.odds) > 0)) return null;  // mise verrouillée : la mise totale n'est pas saisie
  const key = S.mode === 'target' ? 'target' : 'total', base = WTEngine.parseNum(S[key]) || 0;
  /* point de départ : mises exactes (sans arrondi), puis on monte pas à pas jusqu'à ce que tout passe, arrondi compris */
  const q0 = WTEngine.compute({ mode: S.mode, total: S.total, target: S.target, commissionOn: S.commOn, commissionRate: S.rate, rows });
  if (!q0.ok) return null;
  let f = 1; q0.rows.forEach((o, i) => { if (o.active && !rows[i].manual) f = Math.max(f, o.stake > 0 ? mn / o.stake : 1); });
  const inc = Math.max(0.1, stepVal());
  let v = Math.max(Math.ceil(base / inc - 1e-9), Math.floor(base * f * (stepVal() > 0.0101 ? 0.8 : 1) / inc)) * inc;
  for (let k = 0; k < 400; k++, v += inc) {
    const q = WTEngine.compute({ mode: S.mode, total: v, target: v, commissionOn: S.commOn, commissionRate: S.rate, step: stepVal(), rows });
    if (q.ok && q.rows.every((o, i) => !o.active || rows[i].manual || o.stake >= mn - 1e-9)) return Math.round(v * 100) / 100;
  }
  return null;
}
let minGo = null;
function paintMin(res, under, mn) {
  const L = t(), box = $('tMin'), btn = $('tMinBtn');
  box.hidden = !under.size;
  if (!under.size) { minGo = null; return; }
  const ids = [...under], n = label(S.rows[ids[0]], ids[0]);
  $('tMinTxt').innerHTML = ICON_WARN + ' ' + esc(mn ? (ids.length > 1 ? L.underMany(ids.length, amt(mn)) : L.underOne(n, amt(mn))) : (ids.length > 1 ? L.zeroMany(ids.length) : L.zeroOne(n)));
  /* mise verrouillée (1.42, choix d'Arnaud) : la mise verrouillée ne bouge pas ; le bouton monte seulement les mises trop basses au minimum */
  if (res.locked) {
    const fl = mn ? ids.filter(i => !S.rows[i].refund && !S.rows[i].manual) : [];
    minGo = fl.length ? { floor: fl } : null;
    btn.hidden = !minGo;
    if (minGo) btn.textContent = fl.length > 1 ? L.floorMany(amt(mn)) : L.floorOne(label(S.rows[fl[0]], fl[0]), amt(mn));
    return;
  }
  minGo = minFix(res, under, mn);
  btn.hidden = minGo === null;
  if (minGo !== null) btn.textContent = S.mode === 'target' ? L.goTarget(amt(minGo)) : L.goTo(amt(minGo));
}
let last = null, noEff = new Set();
function update() {
  const L = t();
  const res = WTEngine.compute({
    mode: S.mode, total: S.total, target: S.target, commissionOn: S.commOn, commissionRate: S.rate, step: stepVal(),
    minStake: minVal(), rows: S.rows.map(engRow)
  });
  last = res;
  /* mise verrouillée (1.37) : la mise totale devient un résultat ; Mise fixe | Gain visé et le montant laissent la place au verrou */
  const lki = S.rows.findIndex(r => r.manual && oddsVal(r.odds) > 0), locked = lki >= 0;
  document.documentElement.classList.toggle('locked', locked);
  $('lockTag').hidden = !locked; $('lockTot').hidden = !locked; $('lockMini').hidden = !locked;
  if (locked) {
    const lr = S.rows[lki], lw = sp() ? label(lr, lki) : L.no + ' ' + label(lr, lki), ls = WTEngine.parseNum(lr.manualStake);
    $('lockTag').innerHTML = ICON_LOCK + '<span class="lw">' + esc(L.lockOn(lw)) + (ls > 0 ? ' : <b>' + esc(money(ls)) + '</b>' : '') + '</span><b class="ls">' + esc(L.lockShort) + '</b><span class="ls">' + esc(lw) + '</span>';
    $('lockTot').textContent = res.ok ? money(res.total) : '—'; $('lockTot').style.setProperty('--n', $('lockTot').textContent.length);
    $('lockMini').innerHTML = ICON_LOCK + '<span>' + esc(sp() ? label(lr, lki) : L.no + label(lr, lki)) + '</span>'; $('lockMini').setAttribute('aria-label', L.lockOn(lw));
    $('tAmtLbl').textContent = L.totalStat;
  } else $('tAmtLbl').textContent = S.mode === 'target' ? L.amtPhT : L.amtPhS;
  // Décote sans effet : avec moins de 2 sélections « normales » (cote saisie, ni remboursée ni mise à la main),
  // la décote n'a personne à qui se comparer et s'annule. Affichage seul : « Décote » grisée dans le menu ⋮, ligne Décote masquée
  // sur la carte (téléphone), boutons grisés sur PC ; la valeur reste en mémoire et revient avec un 3e cheval.
  const plain = S.rows.filter(r => oddsVal(r.odds) > 0 && !r.refund && !r.manual);
  noEff = new Set(plain.length < (locked ? 1 : 2) ? plain.map(r => r.id) : []);
  rowsEl.querySelectorAll('.sel[data-id]').forEach(art => { const r = S.rows.find(x => x.id === +art.dataset.id); if (r) paintCut(art, r); });
  /* mise au minimum (1.42, choix d'Arnaud) : le ticket montre en grand le gain des autres sélections (le cas commun),
     pas celui du cheval monté au minimum ; la ligne grise et la fenêtre ⓘ donnent le gain plus fort. Affichage seul. */
  let sm = res.summary;
  if (res.ok && res.rows.some(o => o.floored) && !sm.uniform && !sm.lossRows.length) {
    const wc = S.commOn && sm.worstGross > 0 ? sm.worstGross * res.rate : 0;
    sm = Object.assign({}, sm, { net: sm.worstNet, worstNet: sm.net, worstGross: sm.gross, worstRows: sm.bestRows, bestRows: sm.worstRows,
      commission: wc, netReturn: res.total + sm.worstGross - wc, finalOdds: (res.total + sm.worstGross) / res.total });
  }
  /* mise minimale (1.10) : alerte seulement, aucun montant ne change. Une mise arrondie à 0 est signalée aussi. */
  const mn = minVal(), under = new Set();
  if (res.ok) res.rows.forEach((o, i) => { if (o.active && (o.stake < mn - 1e-9 || (res.rounded && o.stake < 0.005))) under.add(i); });
  paintMin(res, under, mn);

  S.rows.forEach((r, i) => {
    const el = document.querySelector(`.sel[data-id="${r.id}"]`);
    if (!el) return;
    const o = res.rows[i], n = label(r, i);
    const put = (k, txt, cls) => { const v = el.querySelector(`[data-o="${k}"]`); if (!v) return; v.textContent = txt; v.className = 'v' + (cls ? ' ' + cls : '') + (txt.length > 8 ? ' long' : '') + (txt.length > 11 ? ' xl' : ''); v.style.setProperty('--n', txt.length); };
    put('chance', o.chance ? pct(o.chance) : '–');
    if (res.ok && o.active) {
      put('stake', money(o.stake));
      put('ret', money(o.ret));
      const g = o.gross, gs = money(g, true);
      put('gross', gs, gs.startsWith('−') ? 'neg' : gs.startsWith('+') ? 'pos' : 'zero');
    } else { put('stake', '–', 'zero'); put('ret', '–', 'zero'); put('gross', '–', 'zero'); }
    const loss = res.ok && o.active && money(o.gross).startsWith('−');
    el.classList.toggle('loss', loss);
    const lossEl = el.querySelector('[data-o="loss"]');
    lossEl.hidden = !loss;
    if (loss) lossEl.innerHTML = ICON_WARN + '<span>' + esc(L.lossLine(n, money(-o.gross))) + '</span>';
    const und = under.has(i), mEl = el.querySelector('[data-o="min"]');
    el.classList.toggle('under', und);
    const atMin = !und && res.ok && o.floored;
    el.classList.toggle('atmin', atMin);
    if (mEl) { mEl.hidden = !(und && mn) && !atMin; mEl.textContent = und && mn ? L.minShort(amt(mn)) : atMin ? L.atMin : ''; }
    el.classList.toggle('bad', o.invalid);
    el.querySelector('.odds').setAttribute('aria-invalid', o.invalid);
    const err = el.querySelector('[data-o="err"]');
    err.hidden = !o.invalid;
    err.textContent = o.invalid ? (S.oddsFmt === 'frac' ? L.oddsRangeFrac : S.oddsFmt === 'us' ? L.oddsRangeUs : L.oddsRange) : '';
  });

  // header line
  $('cover').textContent = res.coverage > 0 ? L.cover(pct(res.coverage)) : sp() ? L.noOddsSp : L.noOdds;

  // alert
  const shown = res.errors.find(e => e !== 'oddsRange') || null;
  $('alert').hidden = !shown;
  const at = shown ? (sp() && L[shown + 'Sp']) || L[shown] : '';
  if ($('alert').textContent !== at) $('alert').textContent = at;

  // amount hint (target mode)
  $('amountHint').hidden = !(S.mode === 'target' || locked) || !res.ok;
  if ((S.mode === 'target' || locked) && res.ok) { $('amountHintLbl').textContent = locked ? L.lockTot : L.targetTotal; $('amountHintVal').textContent = money(res.total); }

  // ticket
  const net = $('tNet'), note = $('tNote');
  lastRes = res;
  $('shareBtn').disabled = !(res.ok && res.rows.some(o => o.active && !o.invalid));
  $('clearAll').disabled = S.rows.length === defRows() && S.rows.every(r => !r.num && !r.name && !r.odds && !r.cut && !r.refund && !r.manual);
  if (res.ok) {
    const ns = money(sm.net, true);
    net.textContent = ns; net.style.setProperty('--n', ns.length);
    net.className = 't-net' + (ns.startsWith('−') ? ' neg' : ns.startsWith('+') ? ' pos' : '');
    const names = ids => ids.map(i => label(S.rows[i], i));
    if (sm.lossRows.length) {
      const worst = sm.worstRows;
      note.className = 't-note neg';
      note.innerHTML = ICON_WARN + '<span>' + esc(L.lossIf(money(-sm.worstGross), names(worst))) + '</span>';
    } else if (!sm.uniform) {
      note.className = 't-note';
      note.textContent = L.ifWins(money(sm.worstNet, true), names(sm.worstRows));
    } else { note.className = 't-note'; note.textContent = ''; }
    setInfo();
  } else {
    net.textContent = money(0); net.style.setProperty('--n', net.textContent.length);
    net.className = 't-net none';
    note.className = 't-note';
    note.textContent = '';
    setInfo();
  }
  const rl = $('tRnd');
  rl.hidden = !(res.ok && res.rounded);
  if (!rl.hidden) rl.innerHTML = esc(L.rndLine(amt(res.step))) + (sm.uniform ? '' : '<span class="rr">' + esc(L.rndRange(money(sm.worstNet), money(sm.net))) + '</span>');
  const stats = S.mode === 'target' && !locked
    ? [[L.totalStat, res.ok ? money(res.total) : '—'], [L.ret, res.ok ? money(sm.netReturn) : '—'], [L.finalOdds, res.ok ? odd3(sm.finalOdds) : '—']]
    : [[L.ret, res.ok ? money(sm.netReturn) : '—'], [L.finalOdds, res.ok ? odd3(sm.finalOdds) : '—'], [L.commStat, res.ok && S.commOn ? (sm.commission > 0 ? '−' : '') + money(sm.commission) : '—']];
  stats.forEach(([l, v], k) => { $('s' + (k + 1) + 'l').textContent = l; const el = $('s' + (k + 1) + 'v'); el.textContent = v; el.className = 'v' + (v === '—' ? ' none' : ''); });
  $('s1v').parentElement.classList.toggle('t-hl', S.mode === 'target' && !locked);
  save();
}

