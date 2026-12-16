/* Calculatrice du site (equilibet.com). Affichage et saisie seulement : tous les montants viennent de WTEngine.compute.
   État gardé sur l'appareil (clé equilibet.site.calc) ; une adresse ?v=sport&m=50&c=2.30,3.60&n=PSG,Nul remplit la liste. */

type Row = { num: string; name: string; odds: string; cut: string; refund: boolean; manual: boolean; manualStake: string };
type Vol = { mode: 'stake' | 'target'; total: string; target: string; commOn: boolean; rate: string; rows: Row[] };
type St = { vol: 'sport' | 'turf'; cur: string; vols: { sport: Vol; turf: Vol } };

const KEY = 'equilibet.site.calc';
const CLOTH = [['#D7263D', '#fff'], ['#F2F2EE', '#111'], ['#1F5FBF', '#fff'], ['#F6D02F', '#111'], ['#1E8A4C', '#fff'], ['#141414', '#F6D02F'], ['#F28C28', '#111'], ['#F4A6C1', '#111'], ['#2BB3B1', '#111'], ['#6B3FA0', '#fff'], ['#A3A8AE', '#6E0B1C'], ['#B5D334', '#111'], ['#7A4A2A', '#fff'], ['#7B1E3A', '#F6D02F'], ['#C8B88A', '#111'], ['#8EC5F0', '#7A0F22'], ['#22337A', '#fff'], ['#1F4D2B', '#F6D02F'], ['#3B5BDB', '#fff'], ['#D4A017', '#111']];
const SB = ['#2563EB', '#C2410C', '#7C3AED', '#0F766E', '#BE185D', '#4D7C0F', '#B45309', '#0369A1'];
const CURS = ['€', '£', '$'];
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const row = (o: Partial<Row> = {}): Row => Object.assign({ num: '', name: '', odds: '', cut: '', refund: false, manual: false, manualStake: '' }, o);

/* cote saisie → cote décimale pour le moteur (accepte 5/2 et « evens ») ; le texte saisi reste tel quel */
function oddsDec(s: string): string {
  const t = String(s).trim().toLowerCase().replace(',', '.');
  if (t === 'evens' || t === 'evs') return '2';
  const f = t.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
  if (f && +f[2] > 0) return String(1 + +f[1] / +f[2]);
  return t;
}

export function mountCalc(el: HTMLElement, E: any) {
  const conf = JSON.parse(el.dataset.conf!);
  const tx = conf.tx, fr = conf.lang === 'fr';
  const q = <T extends Element = HTMLElement>(s: string) => el.querySelector(s) as T;
  const loc = fr ? 'fr-FR' : 'en-GB';
  const n2 = (v: number) => v.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (v: number) => (S.cur === '€' ? `${n2(v)} €` : `${S.cur}${n2(v)}`);
  const sgn = (v: number) => (v > 0.004 ? '+' : v < -0.004 ? '−' : '') + money(Math.abs(v));
  const pct = (v: number) => (v * 100).toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + (fr ? ' %' : '%');

  const defaults = (): St => ({
    vol: 'sport', cur: fr ? '€' : '£',
    vols: {
      sport: { mode: 'stake', total: '50', target: '20', commOn: false, rate: '5', rows: (fr ? ['PSG', 'Nul', 'Lyon'] : ['Arsenal', 'Draw', 'Chelsea']).map((n, i) => row({ name: n, odds: ['2.30', '3.60', '4.50'][i] })) },
      turf: { mode: 'stake', total: '100', target: '50', commOn: false, rate: '5', rows: ['3.5', '5.2', '8', '12', ''].map((o, i) => row({ num: String(i + 1), odds: o })) }
    }
  });
  let S: St = defaults();
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (s && s.vols && s.vols.sport && s.vols.turf) S = Object.assign(defaults(), s);
  } catch (e) {}
  // une adresse d'exemple (articles) remplace la liste du volet concerné
  const P = new URLSearchParams(location.search);
  if (P.get('c')) {
    const v = P.get('v') === 'turf' ? 'turf' : 'sport', odds = P.get('c')!.split(',').slice(0, 30), names = (P.get('n') || '').split(',');
    S.vol = v;
    const d = S.vols[v];
    d.mode = 'stake'; d.total = P.get('m') || d.total; d.commOn = false;
    d.rows = odds.map((o, i) => row({ odds: o.replace(/[^\d./,]/g, ''), name: (names[i] || '').slice(0, 30), num: String(i + 1) }));
    while (d.rows.length < 2) d.rows.push(row({ num: String(d.rows.length + 1) }));
  }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  const D = () => S.vols[S.vol];
  let open = -1, sortDir = 0, toastT: any = 0, undo: Row[] | null = null;

  function toast(msg: string, act?: string, fn?: () => void) {
    const t = q('.toast'); t.hidden = false;
    (t.querySelector('span') as HTMLElement).textContent = msg;
    const b = t.querySelector('button') as HTMLButtonElement;
    b.hidden = !act; b.textContent = act || ''; b.onclick = () => { fn && fn(); t.hidden = true; };
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; undo = null; }, act ? 3000 : 1400);
  }
  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); toast(tx.copied); } catch (e) {}
  }

  /* ---------- lignes (reconstruites quand la structure change) ---------- */
  function rowHTML(x: Row, i: number) {
    const turf = S.vol === 'turf';
    const n = x.num || String(i + 1);
    const badge = turf
      ? `<span class="cloth" style="background:${CLOTH[(+n - 1) % 20 >= 0 ? (+n - 1) % 20 : i % 20][0]};color:${CLOTH[(+n - 1) % 20 >= 0 ? (+n - 1) % 20 : i % 20][1]}">${esc(n)}</span>`
      : `<span class="sb" style="background:${SB[i % SB.length]}">${esc((x.name || String.fromCharCode(65 + (i % 26))).slice(0, 3).toUpperCase())}</span>`;
    const cutV = x.cut ? Math.round(+x.cut * 100) : 0;
    return `<div class="crow${x.manual ? ' lk' : ''}" data-i="${i}">
      <span class="grip" aria-hidden="true">⋮⋮</span>${badge}
      <span class="c-name"><input value="${esc(x.name)}" placeholder="${tx.namePh}" data-k="name" maxlength="30" aria-label="${tx.name} ${i + 1}"></span>
      <span class="stp"><button type="button" data-s="-1" aria-label="−">−</button><input value="${esc(x.odds)}" placeholder="${tx.oddsPh}" data-k="odds" inputmode="decimal" autocomplete="off" aria-label="${tx.odds} ${turf ? 'n° ' + n : x.name || i + 1}"><button type="button" data-s="1" aria-label="+">+</button></span>
      <span class="ch c-ch"></span>
      <span class="c-stake">${x.manual ? `<span class="lockin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><input value="${esc(x.manualStake)}" data-k="manualStake" inputmode="decimal" aria-label="${tx.locked}"></span>` : '<button type="button" class="sv"></button>'}</span>
      <span class="c-gross"></span>
      <button type="button" class="dots${open === i ? ' on' : ''}" data-menu="${i}" aria-label="${tx.menu}" aria-haspopup="menu" aria-expanded="${open === i}">⋮</button>
      <span class="chips">${x.refund ? `<span class="chip">${tx.refund}</span>` : ''}${cutV ? `<span class="chip">${tx.cut} −${cutV}${fr ? ' %' : '%'}</span>` : ''}</span>
      ${open === i ? `<div class="menu" role="menu">
        <button type="button" role="menuitemcheckbox" aria-checked="${x.refund}" data-a="refund"><span>${tx.refund}<small>${tx.refundS}</small></span><span class="sw${x.refund ? ' on' : ''}"></span></button>
        <div class="mi"><span>${tx.cut}<small>${tx.cutS}</small></span><span class="cutstp"><button type="button" data-a="cut-">−</button><b>${cutV ? '−' + cutV + (fr ? ' %' : '%') : '0' + (fr ? ' %' : '%')}</b><button type="button" data-a="cut+">+</button></span></div>
        <button type="button" role="menuitem" data-a="lock"><span>${x.manual ? tx.unlock : tx.lock}<small>${tx.lockS}</small></span></button>
        <hr><button type="button" role="menuitem" class="del" data-a="del"><span>${tx.del}</span></button></div>` : ''}
    </div>`;
  }
  function build() {
    el.dataset.vol = S.vol;
    q('.list').innerHTML = D().rows.map(rowHTML).join('');
    paint();
  }

  /* ---------- montants (sans toucher aux champs) ---------- */
  function paint() {
    const d = D();
    el.classList.toggle('target', d.mode === 'target');
    el.querySelectorAll<HTMLElement>('.vols button').forEach(b => { const on = b.dataset.v === S.vol; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    el.querySelectorAll<HTMLElement>('.seg button').forEach(b => { const on = b.dataset.m === d.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    q('.cur').textContent = S.cur;
    q('.amtl').textContent = d.mode === 'stake' ? tx.amtFixed : tx.amtTarget;
    q('.pre').textContent = S.cur === '€' ? '' : S.cur; q('.suf').textContent = S.cur === '€' ? '€' : '';
    const ai = q<HTMLInputElement>('.amti'); if (document.activeElement !== ai) ai.value = d.mode === 'stake' ? d.total : d.target;
    const tg = q('.tg'); tg.classList.toggle('on', d.commOn); tg.setAttribute('aria-checked', String(d.commOn));
    const ri = q<HTMLInputElement>('.rate'); ri.disabled = !d.commOn; if (document.activeElement !== ri) ri.value = d.rate;

    const r = E.compute({ mode: d.mode, total: d.total, target: d.target, commissionOn: d.commOn, commissionRate: d.rate,
      rows: d.rows.map(x => ({ odds: oddsDec(x.odds), cut: x.cut, refund: x.refund, manual: x.manual, manualStake: x.manualStake })) });
    const ok = r.ok && r.summary, s = r.summary;
    el.querySelectorAll<HTMLElement>('.crow').forEach(rw => {
      const i = +rw.dataset.i!, o = r.rows[i] || {}, act = ok && o.active;
      const ch = rw.querySelector('.ch') as HTMLElement;
      ch.innerHTML = o.chance ? `<span class="bar"><i style="width:${Math.min(100, (o.chance * 100) / 0.5)}%"></i></span><span>${pct(o.chance)}</span>` : '<span class="dash">–</span>';
      const sv = rw.querySelector('.sv') as HTMLButtonElement | null;
      if (sv) { sv.textContent = act ? money(o.stake) : '–'; sv.classList.toggle('dash', !act); sv.disabled = !act; sv.dataset.v = act ? n2(o.stake) : ''; }
      const g = rw.querySelector('.c-gross') as HTMLElement;
      g.textContent = act ? sgn(o.gross) : '–'; g.classList.toggle('neg', !!act && o.gross < -0.004); g.classList.toggle('dash', !act);
      rw.classList.toggle('loss', !!act && o.gross < -0.004);
    });
    const cov = r.coverage || 0;
    (q('.cov .bar i') as HTMLElement).style.width = Math.min(100, cov * 100) + '%';
    q('.cov').classList.toggle('over', cov > 1);
    q('.covt').textContent = cov ? `${pct(cov).replace(/\s?%$/, '')} ${tx.cov}` : `– ${tx.cov}`;
    const warn = q('.warn'); warn.hidden = !(cov > 1); warn.textContent = tx.over;
    const net = q('.net');
    net.textContent = ok ? sgn(s.worstNet) : money(0);
    net.className = 'net' + (!ok ? ' zero' : s.worstNet < -0.004 ? ' neg' : '');
    q('.sub').textContent = !ok ? tx.empty : s.worstNet < -0.004 ? tx.loss : s.uniform ? tx.same : tx.depends;
    q('.sret').textContent = ok ? money(s.netReturn) : '–';
    q('.sodd').textContent = ok ? s.finalOdds.toLocaleString(loc, { minimumFractionDigits: 3, maximumFractionDigits: 3 }) : '–';
    q('.scom').textContent = ok && d.commOn ? money(s.commission) : '–';
    q('.totv').textContent = ok ? money(s.sumStakes) : '–';
    const lk = d.rows.findIndex(x => x.manual);
    el.classList.toggle('locked', lk >= 0 && !!r.locked);
    q('.lockbox').hidden = !(lk >= 0 && r.locked);
    q('.lockv').textContent = ok ? money(s.sumStakes) : '–';
    save();
  }

  /* ---------- actions ---------- */
  function step(i: number, dir: number, big = false) {
    const d = D(), x = d.rows[i], turf = S.vol === 'turf';
    const st = turf && !/\.\d\d/.test(x.odds.replace(',', '.')) ? 0.1 : 0.01, min = turf ? 1.1 : 1.01;
    const v = parseFloat(oddsDec(x.odds));
    const nv = isNaN(v) ? 2 : Math.max(min, Math.round((v + st * dir * (big ? 10 : 1)) / st) * st);
    x.odds = st === 0.1 ? nv.toFixed(1).replace(/\.0$/, '') : nv.toFixed(2);
    const inp = el.querySelector<HTMLInputElement>(`.crow[data-i="${i}"] [data-k=odds]`); if (inp) inp.value = x.odds;
    paint();
  }

  el.addEventListener('click', e => {
    const tgt = e.target as HTMLElement, b = tgt.closest('button') as HTMLButtonElement | null;
    if (!b) return;
    const d = D(), rw = b.closest('.crow') as HTMLElement | null, i = rw ? +rw.dataset.i! : -1;
    if (b.dataset.v) { S.vol = b.dataset.v as any; open = -1; build(); return; }
    if (b.dataset.m) { d.mode = b.dataset.m as any; paint(); return; }
    if (b.classList.contains('cur')) { S.cur = CURS[(CURS.indexOf(S.cur) + 1) % CURS.length]; paint(); return; }
    if (b.classList.contains('tg')) { d.commOn = !d.commOn; paint(); return; }
    if (b.classList.contains('add')) {
      if (d.rows.length >= 30) return;
      const used = new Set(d.rows.map((x, k) => x.num || String(k + 1)));
      let n = 1; while (used.has(String(n))) n++;
      d.rows.push(row({ num: String(n) })); open = -1; build(); return;
    }
    if (b.classList.contains('srt')) {
      sortDir = sortDir === 1 ? -1 : 1;
      const val = (x: Row) => { const v = parseFloat(oddsDec(x.odds)); return isNaN(v) ? Infinity : v; };
      const full = d.rows.filter(x => isFinite(val(x))), empty = d.rows.filter(x => !isFinite(val(x)));
      if (S.vol === 'turf') d.rows.forEach((x, k) => { if (!x.num) x.num = String(k + 1); });
      full.sort((a, c) => (val(a) - val(c)) * sortDir);
      d.rows = full.concat(empty); open = -1; build(); return;
    }
    if (b.classList.contains('clr')) {
      undo = d.rows.map(x => ({ ...x }));
      d.rows = d.rows.map((_, k) => row({ num: S.vol === 'turf' ? String(k + 1) : '' }));
      open = -1; build();
      toast(tx.cleared, tx.undo, () => { if (undo) { D().rows = undo; undo = null; build(); } });
      return;
    }
    if (b.classList.contains('copy')) {
      const r = E.compute({ mode: d.mode, total: d.total, target: d.target, commissionOn: d.commOn, commissionRate: d.rate,
        rows: d.rows.map(x => ({ odds: oddsDec(x.odds), cut: x.cut, refund: x.refund, manual: x.manual, manualStake: x.manualStake })) });
      if (!r.ok || !r.summary) return;
      const lines = d.rows.map((x, k) => r.rows[k] && r.rows[k].active ? `${S.vol === 'turf' ? (fr ? 'N° ' : 'No. ') + (x.num || k + 1) : x.name || k + 1} · ${x.odds} · ${money(r.rows[k].stake)}` : '').filter(Boolean);
      copy([...lines, '', `${tx.amtFixed} : ${money(r.summary.sumStakes)}`, `${tx.net} : ${sgn(r.summary.worstNet)}`, '', 'equilibet.com'].join('\n').replace(/ : /g, fr ? ' : ' : ': '));
      return;
    }
    if (b.classList.contains('sv')) { if (b.dataset.v) copy(b.dataset.v); return; }
    if (b.dataset.menu) { open = open === i ? -1 : i; build(); if (open >= 0) (el.querySelector('.menu button') as HTMLElement)?.focus(); return; }
    if (b.dataset.s) { step(i, +b.dataset.s); return; }
    if (b.dataset.a && i >= 0) {
      const x = d.rows[i], a = b.dataset.a;
      if (a === 'refund') x.refund = !x.refund;
      if (a === 'cut+' || a === 'cut-') { const c = Math.round((+x.cut || 0) * 10) + (a === 'cut+' ? 1 : -1); x.cut = c <= 0 ? '' : String(Math.min(9, c) / 10); }
      if (a === 'lock') {
        const was = x.manual;
        d.rows.forEach(y => (y.manual = false));
        if (!was) {
          const sv = el.querySelector<HTMLButtonElement>(`.crow[data-i="${i}"] .sv`);
          x.manual = true; x.manualStake = sv && sv.dataset.v ? sv.dataset.v.replace(/\s/g, '').replace(',', '.') : '10';
        }
        open = -1;
      }
      if (a === 'del') { if (d.rows.length > 2) d.rows.splice(i, 1); open = -1; }
      build();
      if (a === 'lock' && x.manual) { const li = el.querySelector<HTMLInputElement>(`.crow[data-i="${i}"] [data-k=manualStake]`); li?.focus(); li?.select(); }
      if (open >= 0) (el.querySelector(`.menu [data-a="${a}"]`) as HTMLElement)?.focus();
    }
  });
  // composedPath : le bouton cliqué peut avoir été remplacé entre-temps (la ligne est reconstruite)
  document.addEventListener('click', e => { if (open >= 0 && !e.composedPath().includes(el)) { open = -1; build(); } });
  el.addEventListener('click', e => { if (open >= 0 && !(e.target as HTMLElement).closest('.menu,.dots')) { open = -1; build(); } }, true);
  el.addEventListener('keydown', e => {
    const t = e.target as HTMLInputElement;
    if (e.key === 'Escape' && open >= 0) { const k = open; open = -1; build(); (el.querySelector(`.dots[data-menu="${k}"]`) as HTMLElement)?.focus(); return; }
    if (t.dataset && t.dataset.k === 'odds') {
      const i = +(t.closest('.crow') as HTMLElement).dataset.i!;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); step(i, e.key === 'ArrowUp' ? 1 : -1, e.shiftKey); }
      if (e.key === 'Enter') { e.preventDefault(); const nx = el.querySelector<HTMLInputElement>(`.crow[data-i="${i + 1}"] [data-k=odds]`); nx ? (nx.focus(), nx.select()) : t.blur(); }
    }
  });
  el.addEventListener('focusin', e => { const t = e.target as HTMLInputElement; if (t.matches('input[inputmode=decimal]')) setTimeout(() => { if (document.activeElement === t) t.select(); }, 0); });
  el.addEventListener('input', e => {
    const t = e.target as HTMLInputElement, d = D();
    if (t.classList.contains('amti')) d[d.mode === 'stake' ? 'total' : 'target'] = t.value;
    else if (t.classList.contains('rate')) d.rate = t.value;
    else if (t.dataset.k) {
      const rw = t.closest('.crow') as HTMLElement, i = +rw.dataset.i!;
      (d.rows[i] as any)[t.dataset.k] = t.value.slice(0, 30);
      if (t.dataset.k === 'name') { const sb = rw.querySelector('.sb'); if (sb) sb.textContent = (t.value || String.fromCharCode(65 + (i % 26))).slice(0, 3).toUpperCase(); }
    }
    paint();
  });
  build();
}
