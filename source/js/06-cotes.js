/* Formats de cote : dixièmes (PMU), centièmes, anglais (fractions 5/2) et américain (+150 / −200).
   Le texte saisi reste tel quel dans r.odds ; oddsVal() le lit selon le format du volet et donne la cote décimale exacte
   (5/2 → 3,5 ; −200 → 1,5), seule valeur envoyée au moteur de calcul (inchangé). */
const DECIMAL_FMT = f => f === 'tenth' || f === 'hundredth';
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
function oddsVal(str, f) {
  f = f || S.oddsFmt;
  const s = String(str == null ? '' : str).trim().replace(/[\s  ]/g, '');
  if (s === '') return NaN;
  if (DECIMAL_FMT(f)) return WTEngine.parseNum(s);
  if (f === 'frac') {
    if (/^evs?$/i.test(s)) return 2;
    const m = /^(\d+)(?:\/(\d+))?$/.exec(s);
    if (!m) return NaN;
    const a = +m[1], b = m[2] === undefined ? 1 : +m[2];
    return a > 0 && b > 0 ? 1 + a / b : NaN;
  }
  const m = /^([+\-−]?)(\d+(?:[.,]\d+)?)$/.exec(s);
  if (!m) return NaN;
  const x = parseFloat(m[2].replace(',', '.'));
  if (!(x >= 100)) return NaN;
  return m[1] === '-' || m[1] === '−' ? 1 + 100 / x : 1 + x / 100;
}
/* texte envoyé au moteur : celui de toujours en dixièmes et centièmes ; la cote décimale exacte sinon */
const oddsEng = r => {
  if (DECIMAL_FMT(S.oddsFmt)) return r.odds;
  const raw = String(r.odds == null ? '' : r.odds).trim();
  if (raw === '') return '';
  const v = oddsVal(raw);
  return v > 0 ? String(v) : 'x';
};
/* écriture d'une cote décimale dans un format (conversion au changement de format ou de région) */
function fracOf(v) {
  const x = v - 1;
  if (!(x > 0)) return '';
  for (let b = 1; b <= 100; b++) { const a = Math.round(x * b); if (a > 0 && Math.abs(a / b - x) < 1e-9) return a + '/' + b; }
  const b = 100, a = Math.round(x * 100), g = gcd(a, b);
  return a > 0 ? a / g + '/' + b / g : '';
}
function usOf(v) {
  if (!(v > 1)) return '';
  if (v >= 2) { const x = Math.round((v - 1) * 100); return '+' + x; }
  return '−' + Math.round(100 / (v - 1));
}
function oddsText(v, f) {
  if (!(v > 1)) return '';
  if (f === 'frac') return fracOf(v);
  if (f === 'us') return usOf(v);
  const c = Math.round(v * 100);
  if (f === 'hundredth') return dec((c / 100).toFixed(2));
  return dec(c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(c % 10 === 0 ? 1 : 2));
}
function convertRows(rows, from, to) {
  if (from === to) return;
  rows.forEach(r => {
    if (!String(r.odds || '').trim()) return;
    if (DECIMAL_FMT(from) && DECIMAL_FMT(to)) return;  // dixièmes ↔ centièmes : rien ne change, comme avant
    const v = oddsVal(r.odds, from);
    if (v > 1) r.odds = oddsText(v, to);
  });
}
/* saisie au clavier de chiffres : en anglais, la virgule (ou le point) écrit « / » ; en américain, elle écrit « − » devant le nombre */
function cleanOdds(v) {
  if (S.oddsFmt === 'frac') {
    let t = v.replace(/[.,]/g, '/').replace(/[^0-9/eEvVsS]/g, '');
    if (/\d/.test(t)) { t = t.replace(/[^0-9/]/g, ''); const i = t.indexOf('/'); if (i > -1) t = t.slice(0, i + 1) + t.slice(i + 1).replace(/\//g, ''); }
    return t;
  }
  if (S.oddsFmt === 'us') {
    const neg = (v.match(/[.,\-−]/g) || []).length % 2 === 1, pos = !neg && /\+/.test(v), d = v.replace(/[^0-9]/g, '');
    return (neg ? '−' : pos ? '+' : '') + d;
  }
  return v;
}
/* échelles des boutons − et + : la liste habituelle des bookmakers anglais, et des pas réguliers en américain */
const FRAC_LADDER = (() => {
  const l = ['1/100', '1/66', '1/50', '1/40', '1/33', '1/25', '1/20', '1/16', '1/14', '1/12', '1/10', '1/9', '1/8', '1/7', '2/13', '1/6', '2/11', '1/5', '2/9', '1/4', '2/7', '3/10', '1/3', '4/11', '2/5', '4/9', '1/2', '8/15', '4/7', '8/13', '4/6', '8/11', '4/5', '5/6', '10/11', '1/1', '21/20', '11/10', '6/5', '5/4', '11/8', '6/4', '13/8', '7/4', '15/8', '2/1', '9/4', '5/2', '11/4', '3/1', '10/3', '7/2', '4/1', '9/2', '5/1', '11/2', '6/1', '13/2', '7/1', '15/2', '8/1', '17/2', '9/1', '10/1', '11/1', '12/1', '14/1', '16/1', '18/1', '20/1', '22/1', '25/1', '28/1', '33/1', '40/1', '50/1', '66/1', '80/1', '100/1', '125/1', '150/1', '200/1', '250/1', '300/1', '400/1', '500/1', '750/1', '999/1'];
  return l.map(x => [x, oddsVal(x, 'frac')]);
})();
const US_LADDER = (() => {
  const pos = [], neg = [];
  for (let x = 100; x <= 99900;) { pos.push(x); x += x < 200 ? 5 : x < 500 ? 10 : x < 1000 ? 25 : x < 2000 ? 50 : x < 10000 ? 100 : 1000; }
  for (let x = 105; x <= 10000;) { neg.push(x); x += x < 200 ? 5 : x < 500 ? 10 : x < 1000 ? 25 : x < 2000 ? 50 : x < 5000 ? 100 : 1000; }
  return neg.reverse().map(x => ['−' + x, 1 + 100 / x]).concat(pos.map(x => ['+' + x, 1 + x / 100]));
})();
const ladder = () => S.oddsFmt === 'frac' ? FRAC_LADDER : S.oddsFmt === 'us' ? US_LADDER : null;
/* dixièmes et centièmes : calcul en centimes, comme avant */
/* le pas suit la précision saisie : en dixièmes, une cote tapée au centième (5,01 ou 5,10) avance de 0,01
   et garde ses deux décimales, pour que 5,09 + donne 5,10 puis 5,11 (demande d'Arnaud, 1.70) */
const fineOdds = r => S.oddsFmt === 'hundredth' || /[.,]\d{2}/.test(String(r && r.odds != null ? r.odds : ''));
const oddsStepC = r => fineOdds(r) ? 1 : 10;
const oddsMin = r => fineOdds(r) ? 101 : 110;
const fmtOdds = (c, r) => oddsText(c / 100, fineOdds(r) ? 'hundredth' : S.oddsFmt);
function oddsBounds(r) {
  const v = oddsVal(r.odds), L = ladder();
  if (L) return { down: v > 0 && v > L[0][1] + 1e-9, up: !(v > 0) || v < L[L.length - 1][1] - 1e-9 };
  const c = v > 0 ? Math.round(v * 100) : 0;
  return { down: c > oddsMin(r), up: c < 100000 };
}
function paintOdds(art, r) {
  const b = oddsBounds(r), [mi, pl] = art.querySelectorAll('.ob[data-k=odds]');
  mi.disabled = !b.down;
  pl.disabled = !b.up;
  const o = art.querySelector('.odds'); o.classList.toggle('long', o.value.length > 4);
}
function stepOdds(art, r, dir, big) {
  const v = oddsVal(r.odds), L = ladder();
  let str;
  if (L) {
    const n = big ? 10 : 1;
    let k;
    if (!(v > 0)) { if (dir < 0) return false; k = L.findIndex(e => Math.abs(e[1] - 2) < 1e-9); }
    else if (dir > 0) { const j = L.findIndex(e => e[1] > v + 1e-9); if (j < 0) return false; k = Math.min(L.length - 1, j + n - 1); }
    else { let j = -1; L.forEach((e, i) => { if (e[1] < v - 1e-9) j = i; }); if (j < 0) return false; k = Math.max(0, j - n + 1); }
    str = L[k][0];
  } else {
    let nc;
    if (!(v > 0)) { if (dir < 0) return false; nc = 200; }
    else {
      const k = Math.round(v * 100), st = oddsStepC(r), n = big ? 10 : 1;
      nc = dir > 0 ? (Math.floor(k / st) + n) * st : (Math.ceil(k / st) - n) * st;
      nc = Math.min(100000, Math.max(oddsMin(r), nc));
      if (dir > 0 ? nc <= k : nc >= k) return false;
    }
    str = fmtOdds(nc, r);
  }
  r.odds = str;
  art.querySelector('.odds').value = str;
  paintOdds(art, r);
  update();
  const b = oddsBounds(r);
  return dir > 0 ? b.up : b.down;
}
function stepRow(btn) {
  if (btn.disabled) return false;
  const art = btn.closest('.sel'), r = S.rows.find(x => x.id === +art.dataset.id), d = +btn.dataset.d;
  if (btn.dataset.k === 'odds') return stepOdds(art, r, d);
  const c = Math.min(0.9, Math.max(0, Math.round(((+r.cut || 0) + 0.1 * d) * 10) / 10));
  r.cut = c ? c.toFixed(1) : '';
  r.showCut = true;
  paintCut(art, r);
  update();
  return c > 0 && c < 0.9;
}
let hold = null;
function clearHold() { if (hold) clearTimeout(hold.t); hold = null; }
rowsEl.addEventListener('pointerdown', e => {
  const b = e.target.closest('.ob');
  if (!b || b.disabled || (e.pointerType === 'mouse' && e.button !== 0)) return;
  clearHold();
  const h = hold = { b, rep: false, t: 0, n: 0 };
  const tick = () => { if (hold !== h) return; h.rep = true; h.n++; if (stepRow(b)) h.t = setTimeout(tick, h.n < 8 ? 110 : h.n < 20 ? 70 : 45); else clearHold(); };
  h.t = setTimeout(tick, 420);
});
document.addEventListener('pointerup', e => {
  if (!hold) return;
  const h = hold; clearHold();
  if (!h.rep && e.target.closest && e.target.closest('.ob') === h.b) stepRow(h.b);
});
document.addEventListener('pointercancel', clearHold);
rowsEl.addEventListener('contextmenu', e => { if (e.target.closest('.ob')) e.preventDefault(); });

$('rowMenu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || menuRow === null) return;
  const id = menuRow, i = S.rows.findIndex(r => r.id === id), r = S.rows[i];
  closeMenus();
  if (b.dataset.act === 'manual') {
    if (r.manual) { r.manual = false; S.rows.forEach(x => { x.floor = false; }); renderRows(); }
    else {
      const o = last && last.ok && last.rows[i].active ? last.rows[i].stake : null;
      S.rows.forEach(x => { x.manual = false; x.floor = false; });
      r.manual = true; r.refund = false; r.cut = ''; r.showCut = false;
      r.manualStake = o !== null ? dec(o.toFixed(2)) : '';
      renderRows(id, '.man');
    }
  } else if (b.dataset.act === 'clear') {
    Object.assign(r, { num: '', name: '', odds: '', cut: '', refund: false, manual: false, manualStake: '', showCut: false, floor: false });
    renderRows();
  } else if (b.dataset.act === 'remove' && S.rows.length > 2) {
    removeRow(i);
    return;
  }
  update();
});

