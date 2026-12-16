var e=`equilibet.site.calc`,t=[[`#D7263D`,`#fff`],[`#F2F2EE`,`#111`],[`#1F5FBF`,`#fff`],[`#F6D02F`,`#111`],[`#1E8A4C`,`#fff`],[`#141414`,`#F6D02F`],[`#F28C28`,`#111`],[`#F4A6C1`,`#111`],[`#2BB3B1`,`#111`],[`#6B3FA0`,`#fff`],[`#A3A8AE`,`#6E0B1C`],[`#B5D334`,`#111`],[`#7A4A2A`,`#fff`],[`#7B1E3A`,`#F6D02F`],[`#C8B88A`,`#111`],[`#8EC5F0`,`#7A0F22`],[`#22337A`,`#fff`],[`#1F4D2B`,`#F6D02F`],[`#3B5BDB`,`#fff`],[`#D4A017`,`#111`]],n=[`#2563EB`,`#C2410C`,`#7C3AED`,`#0F766E`,`#BE185D`,`#4D7C0F`,`#B45309`,`#0369A1`],r=[`€`,`£`,`$`],i=e=>e.replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),a=(e={})=>Object.assign({num:``,name:``,odds:``,cut:``,refund:!1,manual:!1,manualStake:``},e);function o(e){let t=String(e).trim().toLowerCase().replace(`,`,`.`);if(t===`evens`||t===`evs`)return`2`;let n=t.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);return n&&+n[2]>0?String(1+ +n[1]/n[2]):t}function s(s,c){let l=JSON.parse(s.dataset.conf),u=l.tx,d=l.lang===`fr`,f=e=>s.querySelector(e),p=d?`fr-FR`:`en-GB`,m=e=>e.toLocaleString(p,{minimumFractionDigits:2,maximumFractionDigits:2}),h=e=>y.cur===`€`?`${m(e)} €`:`${y.cur}${m(e)}`,g=e=>(e>.004?`+`:e<-.004?`−`:``)+h(Math.abs(e)),_=e=>(e*100).toLocaleString(p,{minimumFractionDigits:1,maximumFractionDigits:1})+(d?` %`:`%`),v=()=>({vol:`sport`,cur:d?`€`:`£`,vols:{sport:{mode:`stake`,total:`50`,target:`20`,commOn:!1,rate:`5`,rows:(d?[`PSG`,`Nul`,`Lyon`]:[`Arsenal`,`Draw`,`Chelsea`]).map((e,t)=>a({name:e,odds:[`2.30`,`3.60`,`4.50`][t]}))},turf:{mode:`stake`,total:`100`,target:`50`,commOn:!1,rate:`5`,rows:[`3.5`,`5.2`,`8`,`12`,``].map((e,t)=>a({num:String(t+1),odds:e}))}}}),y=v();try{let t=JSON.parse(localStorage.getItem(e)||`null`);t&&t.vols&&t.vols.sport&&t.vols.turf&&(y=Object.assign(v(),t))}catch{}let b=new URLSearchParams(location.search);if(b.get(`c`)){let e=b.get(`v`)===`turf`?`turf`:`sport`,t=b.get(`c`).split(`,`).slice(0,30),n=(b.get(`n`)||``).split(`,`);y.vol=e;let r=y.vols[e];for(r.mode=`stake`,r.total=b.get(`m`)||r.total,r.commOn=!1,r.rows=t.map((e,t)=>a({odds:e.replace(/[^\d./,]/g,``),name:(n[t]||``).slice(0,30),num:String(t+1)}));r.rows.length<2;)r.rows.push(a({num:String(r.rows.length+1)}))}let x=()=>{try{localStorage.setItem(e,JSON.stringify(y))}catch{}},S=()=>y.vols[y.vol],C=-1,w=0,T=0,E=null;function D(e,t,n){let r=f(`.toast`);r.hidden=!1,r.querySelector(`span`).textContent=e;let i=r.querySelector(`button`);i.hidden=!t,i.textContent=t||``,i.onclick=()=>{n&&n(),r.hidden=!0},clearTimeout(T),T=setTimeout(()=>{r.hidden=!0,E=null},t?3e3:1400)}async function O(e){try{await navigator.clipboard.writeText(e),D(u.copied)}catch{}}function k(e,r){let a=y.vol===`turf`,o=e.num||String(r+1),s=a?`<span class="cloth" style="background:${t[(o-1)%20>=0?(o-1)%20:r%20][0]};color:${t[(o-1)%20>=0?(o-1)%20:r%20][1]}">${i(o)}</span>`:`<span class="sb" style="background:${n[r%n.length]}">${i((e.name||String.fromCharCode(65+r%26)).slice(0,3).toUpperCase())}</span>`,c=e.cut?Math.round(e.cut*100):0;return`<div class="crow${e.manual?` lk`:``}" data-i="${r}">
      <span class="grip" aria-hidden="true">⋮⋮</span>${s}
      <span class="c-name"><input value="${i(e.name)}" placeholder="${u.namePh}" data-k="name" maxlength="30" aria-label="${u.name} ${r+1}"></span>
      <span class="stp"><button type="button" data-s="-1" aria-label="−">−</button><input value="${i(e.odds)}" placeholder="${u.oddsPh}" data-k="odds" inputmode="decimal" autocomplete="off" aria-label="${u.odds} ${a?`n° `+o:e.name||r+1}"><button type="button" data-s="1" aria-label="+">+</button></span>
      <span class="ch c-ch"></span>
      <span class="c-stake">${e.manual?`<span class="lockin"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg><input value="${i(e.manualStake)}" data-k="manualStake" inputmode="decimal" aria-label="${u.locked}"></span>`:`<button type="button" class="sv"></button>`}</span>
      <span class="c-gross"></span>
      <button type="button" class="dots${C===r?` on`:``}" data-menu="${r}" aria-label="${u.menu}" aria-haspopup="menu" aria-expanded="${C===r}">⋮</button>
      <span class="chips">${e.refund?`<span class="chip">${u.refund}</span>`:``}${c?`<span class="chip">${u.cut} −${c}${d?` %`:`%`}</span>`:``}</span>
      ${C===r?`<div class="menu" role="menu">
        <button type="button" role="menuitemcheckbox" aria-checked="${e.refund}" data-a="refund"><span>${u.refund}<small>${u.refundS}</small></span><span class="sw${e.refund?` on`:``}"></span></button>
        <div class="mi"><span>${u.cut}<small>${u.cutS}</small></span><span class="cutstp"><button type="button" data-a="cut-">−</button><b>${c?`−`+c+(d?` %`:`%`):`0`+(d?` %`:`%`)}</b><button type="button" data-a="cut+">+</button></span></div>
        <button type="button" role="menuitem" data-a="lock"><span>${e.manual?u.unlock:u.lock}<small>${u.lockS}</small></span></button>
        <hr><button type="button" role="menuitem" class="del" data-a="del"><span>${u.del}</span></button></div>`:``}
    </div>`}function A(){s.dataset.vol=y.vol,f(`.list`).innerHTML=S().rows.map(k).join(``),j()}function j(){let e=S();s.classList.toggle(`target`,e.mode===`target`),s.querySelectorAll(`.vols button`).forEach(e=>{let t=e.dataset.v===y.vol;e.classList.toggle(`on`,t),e.setAttribute(`aria-selected`,String(t))}),s.querySelectorAll(`.seg button`).forEach(t=>{let n=t.dataset.m===e.mode;t.classList.toggle(`on`,n),t.setAttribute(`aria-pressed`,String(n))}),f(`.cur`).textContent=y.cur,f(`.amtl`).textContent=e.mode===`stake`?u.amtFixed:u.amtTarget,f(`.pre`).textContent=y.cur===`€`?``:y.cur,f(`.suf`).textContent=y.cur===`€`?`€`:``;let t=f(`.amti`);document.activeElement!==t&&(t.value=e.mode===`stake`?e.total:e.target);let n=f(`.tg`);n.classList.toggle(`on`,e.commOn),n.setAttribute(`aria-checked`,String(e.commOn));let r=f(`.rate`);r.disabled=!e.commOn,document.activeElement!==r&&(r.value=e.rate);let i=c.compute({mode:e.mode,total:e.total,target:e.target,commissionOn:e.commOn,commissionRate:e.rate,rows:e.rows.map(e=>({odds:o(e.odds),cut:e.cut,refund:e.refund,manual:e.manual,manualStake:e.manualStake}))}),a=i.ok&&i.summary,l=i.summary;s.querySelectorAll(`.crow`).forEach(e=>{let t=+e.dataset.i,n=i.rows[t]||{},r=a&&n.active,o=e.querySelector(`.ch`);o.innerHTML=n.chance?`<span class="bar"><i style="width:${Math.min(100,n.chance*100/.5)}%"></i></span><span>${_(n.chance)}</span>`:`<span class="dash">–</span>`;let s=e.querySelector(`.sv`);s&&(s.textContent=r?h(n.stake):`–`,s.classList.toggle(`dash`,!r),s.disabled=!r,s.dataset.v=r?m(n.stake):``);let c=e.querySelector(`.c-gross`);c.textContent=r?g(n.gross):`–`,c.classList.toggle(`neg`,!!r&&n.gross<-.004),c.classList.toggle(`dash`,!r),e.classList.toggle(`loss`,!!r&&n.gross<-.004)});let d=i.coverage||0;f(`.cov .bar i`).style.width=Math.min(100,d*100)+`%`,f(`.cov`).classList.toggle(`over`,d>1),f(`.covt`).textContent=d?`${_(d).replace(/\s?%$/,``)} ${u.cov}`:`– ${u.cov}`;let v=f(`.warn`);v.hidden=!(d>1),v.textContent=u.over;let b=f(`.net`);b.textContent=a?g(l.worstNet):h(0),b.className=`net`+(a?l.worstNet<-.004?` neg`:``:` zero`),f(`.sub`).textContent=a?l.worstNet<-.004?u.loss:l.uniform?u.same:u.depends:u.empty,f(`.sret`).textContent=a?h(l.netReturn):`–`,f(`.sodd`).textContent=a?l.finalOdds.toLocaleString(p,{minimumFractionDigits:3,maximumFractionDigits:3}):`–`,f(`.scom`).textContent=a&&e.commOn?h(l.commission):`–`,f(`.totv`).textContent=a?h(l.sumStakes):`–`;let C=e.rows.findIndex(e=>e.manual);s.classList.toggle(`locked`,C>=0&&!!i.locked),f(`.lockbox`).hidden=!(C>=0&&i.locked),f(`.lockv`).textContent=a?h(l.sumStakes):`–`,x()}function M(e,t,n=!1){let r=S().rows[e],i=y.vol===`turf`,a=i&&!/\.\d\d/.test(r.odds.replace(`,`,`.`))?.1:.01,c=i?1.1:1.01,l=parseFloat(o(r.odds)),u=isNaN(l)?2:Math.max(c,Math.round((l+a*t*(n?10:1))/a)*a);r.odds=a===.1?u.toFixed(1).replace(/\.0$/,``):u.toFixed(2);let d=s.querySelector(`.crow[data-i="${e}"] [data-k=odds]`);d&&(d.value=r.odds),j()}s.addEventListener(`click`,e=>{let t=e.target.closest(`button`);if(!t)return;let n=S(),i=t.closest(`.crow`),l=i?+i.dataset.i:-1;if(t.dataset.v)y.vol=t.dataset.v,C=-1,A();else if(t.dataset.m)n.mode=t.dataset.m,j();else if(t.classList.contains(`cur`))y.cur=r[(r.indexOf(y.cur)+1)%r.length],j();else if(t.classList.contains(`tg`))n.commOn=!n.commOn,j();else if(t.classList.contains(`add`)){if(n.rows.length>=30)return;let e=new Set(n.rows.map((e,t)=>e.num||String(t+1))),t=1;for(;e.has(String(t));)t++;n.rows.push(a({num:String(t)})),C=-1,A()}else if(t.classList.contains(`srt`)){w=w===1?-1:1;let e=e=>{let t=parseFloat(o(e.odds));return isNaN(t)?1/0:t},t=n.rows.filter(t=>isFinite(e(t))),r=n.rows.filter(t=>!isFinite(e(t)));y.vol===`turf`&&n.rows.forEach((e,t)=>{e.num||=String(t+1)}),t.sort((t,n)=>(e(t)-e(n))*w),n.rows=t.concat(r),C=-1,A()}else if(t.classList.contains(`clr`))E=n.rows.map(e=>({...e})),n.rows=n.rows.map((e,t)=>a({num:y.vol===`turf`?String(t+1):``})),C=-1,A(),D(u.cleared,u.undo,()=>{E&&(S().rows=E,E=null,A())});else if(t.classList.contains(`copy`)){let e=c.compute({mode:n.mode,total:n.total,target:n.target,commissionOn:n.commOn,commissionRate:n.rate,rows:n.rows.map(e=>({odds:o(e.odds),cut:e.cut,refund:e.refund,manual:e.manual,manualStake:e.manualStake}))});if(!e.ok||!e.summary)return;O([...n.rows.map((t,n)=>e.rows[n]&&e.rows[n].active?`${y.vol===`turf`?(d?`N° `:`No. `)+(t.num||n+1):t.name||n+1} · ${t.odds} · ${h(e.rows[n].stake)}`:``).filter(Boolean),``,`${u.amtFixed} : ${h(e.summary.sumStakes)}`,`${u.net} : ${g(e.summary.worstNet)}`,``,`equilibet.com`].join(`
`).replace(/ : /g,d?` : `:`: `))}else if(t.classList.contains(`sv`))t.dataset.v&&O(t.dataset.v);else if(t.dataset.menu)C=C===l?-1:l,A(),C>=0&&s.querySelector(`.menu button`)?.focus();else if(t.dataset.s)M(l,+t.dataset.s);else if(t.dataset.a&&l>=0){let e=n.rows[l],r=t.dataset.a;if(r===`refund`&&(e.refund=!e.refund),r===`cut+`||r===`cut-`){let t=Math.round((+e.cut||0)*10)+(r===`cut+`?1:-1);e.cut=t<=0?``:String(Math.min(9,t)/10)}if(r===`lock`){let t=e.manual;if(n.rows.forEach(e=>e.manual=!1),!t){let t=s.querySelector(`.crow[data-i="${l}"] .sv`);e.manual=!0,e.manualStake=t&&t.dataset.v?t.dataset.v.replace(/\s/g,``).replace(`,`,`.`):`10`}C=-1}if(r===`del`&&(n.rows.length>2&&n.rows.splice(l,1),C=-1),A(),r===`lock`&&e.manual){let e=s.querySelector(`.crow[data-i="${l}"] [data-k=manualStake]`);e?.focus(),e?.select()}C>=0&&s.querySelector(`.menu [data-a="${r}"]`)?.focus()}}),document.addEventListener(`click`,e=>{C>=0&&!e.composedPath().includes(s)&&(C=-1,A())}),s.addEventListener(`click`,e=>{C>=0&&!e.target.closest(`.menu,.dots`)&&(C=-1,A())},!0),s.addEventListener(`keydown`,e=>{let t=e.target;if(e.key===`Escape`&&C>=0){let e=C;C=-1,A(),s.querySelector(`.dots[data-menu="${e}"]`)?.focus()}else if(t.dataset&&t.dataset.k===`odds`){let n=+t.closest(`.crow`).dataset.i;if((e.key===`ArrowUp`||e.key===`ArrowDown`)&&(e.preventDefault(),M(n,e.key===`ArrowUp`?1:-1,e.shiftKey)),e.key===`Enter`){e.preventDefault();let r=s.querySelector(`.crow[data-i="${n+1}"] [data-k=odds]`);r?(r.focus(),r.select()):t.blur()}}}),s.addEventListener(`focusin`,e=>{let t=e.target;t.matches(`input[inputmode=decimal]`)&&setTimeout(()=>t.select(),0)}),s.addEventListener(`input`,e=>{let t=e.target,n=S();if(t.classList.contains(`amti`))n[n.mode===`stake`?`total`:`target`]=t.value;else if(t.classList.contains(`rate`))n.rate=t.value;else if(t.dataset.k){let e=t.closest(`.crow`),r=+e.dataset.i;if(n.rows[r][t.dataset.k]=t.value.slice(0,30),t.dataset.k===`name`){let n=e.querySelector(`.sb`);n&&(n.textContent=(t.value||String.fromCharCode(65+r%26)).slice(0,3).toUpperCase())}}j()}),A()}var c=Function(`/* Equilibet dutching engine.
   Same formulas as the 2025 calculator; additions:
   - profit cut per horse (0 to 0.9 in steps of 0.1): the horse is staked as if its chance were cut by that share,
     so its return is (1 - cut) x the return of the full horses (it can end in a loss, never the whole stake);
   - refunded horses are honoured in target-profit mode;
   - locked stake (1.37, replaces the old manual stake; input rows keep the names manual / manualStake): one selection is
     staked with an exact amount; its return sets the common return R, the others are staked to match it ((1 - cut) x R / odds),
     refunded ones on the total, and the total stake becomes a result: (locked + R x sum((1 - cut) / odds)) / (1 - sum(1 / refunded odds)).
     The mode, total and target are then ignored;
   - minimum stake with a locked stake (1.42): input.minStake and row.floor; a flagged row below the minimum is raised to it,
     nothing else moves (the total grows by the difference, refunded rows follow the total);
   - optional rounding of the stakes (input.step: 0.1, 1, 10…; absent or 0.01 = no change). Returns and profits are then
     worked out from the rounded stakes. Fixed stake: the total is kept (largest remainders); target: each stake to the nearest step. */
const WTEngine = (() => {
  const MIN_ODDS = 1.01, MAX_ODDS = 1000;

  function parseNum(v) {
    if (v === null || v === undefined) return NaN;
    const s = String(v).trim().replace(/[\\s\xA0 ]/g, '').replace(',', '.');
    if (s === '' || !/^\\+?(\\d+\\.?\\d*|\\.\\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }

  function compute(input) {
    const errors = [];
    const mode = input.mode === 'target' ? 'target' : 'stake';
    const commissionOn = !!input.commissionOn;
    const rate = commissionOn ? ((parseNum(input.commissionRate) || 0) / 100) : 0;

    const rows = (input.rows || []).map((r, i) => {
      const raw = r.odds === undefined || r.odds === null ? '' : String(r.odds).trim();
      const o = parseNum(raw);
      const filled = raw !== '';
      const invalid = filled && !(o >= MIN_ODDS && o <= MAX_ODDS);
      return {
        i,
        odds: filled && !invalid ? o : 0,
        invalid,
        refund: !!r.refund && !r.manual,
        cut: (!r.refund && !r.manual) ? (+r.cut || 0) : 0,
        manual: !!r.manual,
        manualStake: parseNum(r.manualStake) || 0,
        floor: !!r.floor && !r.refund && !r.manual
      };
    });

    const valid = rows.filter(r => r.odds > 0);
    const hasInvalid = rows.some(r => r.invalid);
    if (hasInvalid) errors.push('oddsRange');
    const manual = valid.find(r => r.manual) || null;
    const refunds = valid.filter(r => r.refund && r !== manual);
    const others = valid.filter(r => !r.refund && r !== manual);
    const weight = r => 1 - r.cut;
    const minStake = parseNum(input.minStake) || 0;
    const floored = r => manual && minStake > 0 && r.floor && !r.refund && r !== manual;

    let pRefund = 0; refunds.forEach(r => { pRefund += 1 / r.odds; });
    let W = 0; others.forEach(r => { W += weight(r) / r.odds; });
    let coverage = 0; valid.forEach(r => { coverage += 1 / r.odds; });
    const best = others.length ? Math.max(...others.map(weight)) : 0;

    let total;
    let target = null;
    if (manual) {
      /* mise verrouillée : le retour commun vient de la mise saisie, la mise totale devient un résultat */
      total = 0;
      if (manual.manualStake > 0 && !hasInvalid) {
        if (pRefund < 1 - 1e-9) {
          /* mise au minimum (1.42) : une ligne marquée « floor » sous le minimum est montée au minimum, les autres ne bougent pas ;
             le surplus s'ajoute à la mise totale (et aux remboursées, calées sur elle) */
          let extra = 0;
          if (minStake > 0) others.forEach(r => { if (r.floor) { const s = weight(r) * manual.manualStake * manual.odds / r.odds; if (s < minStake) extra += minStake - s; } });
          total = (manual.manualStake + manual.manualStake * manual.odds * W + extra) / (1 - pRefund);
        } else errors.push('refundInvalid');
      }
    } else if (mode === 'target') {
      target = parseNum(input.target) || 0;
      total = 0;
      if (target > 0 && valid.length && !hasInvalid) {
        const k = W > 0 ? best * (1 - pRefund) / W - 1 : 0;
        if (k > 0) total = target / k;
        else errors.push('targetUnreachable');
      }
    } else {
      total = parseNum(input.total) || 0;
    }

    let ok = total > 0 && valid.length > 0 && !hasInvalid;
    const out = rows.map(r => ({ i: r.i, invalid: r.invalid, active: r.odds > 0, chance: r.odds > 0 ? 1 / r.odds : null, stake: null, ret: null, gross: null }));

    if (ok) {
      let remaining = total;
      if (manual) remaining = total - manual.manualStake;
      {
        let refundStake = 0;
        refunds.forEach(r => { refundStake += total / r.odds; });
        if (refundStake > 0) remaining = remaining - refundStake;
        if (others.length > 0 && remaining <= 0) { ok = false; errors.push('refundInvalid'); }
        else {
          const R = manual ? manual.manualStake * manual.odds : W > 0 ? remaining / W : 0;
          valid.forEach(r => {
            const o = out[r.i];
            if (r === manual) { o.stake = r.manualStake; o.ret = o.stake * r.odds; }
            else if (r.refund) { o.stake = total / r.odds; o.ret = total; }
            else if (r.cut) { o.ret = weight(r) * R; o.stake = o.ret / r.odds; }
            else { o.stake = R / r.odds; o.ret = R; }
            if (floored(r) && o.stake < minStake) { o.stake = minStake; o.ret = o.stake * r.odds; o.floored = true; }
            o.gross = o.ret - total;
          });
        }
      }
    }

    /* arrondi des mises (1.10) : seulement au-delà du centime, sinon rien ne change */
    const step = parseNum(input.step) || 0;
    let rounded = false;
    if (ok && step > 0.0101) {
      const u = Math.round(step * 100);  // pas en centimes
      const act = valid.filter(r => r !== manual);
      const cents = act.map(r => out[r.i].stake * 100);
      let units;
      if (mode === 'stake' && !manual) {
        const free = Math.round((total - (manual ? manual.manualStake : 0)) * 100 / u);
        units = cents.map(c => Math.floor(c / u + 1e-9));
        let left = free - units.reduce((a, b) => a + b, 0);
        const order = cents.map((c, k) => [c / u - units[k], k]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
        for (let k = 0; left > 0 && order.length; k = (k + 1) % order.length, left--) units[order[k][1]]++;
      } else units = cents.map(c => Math.round(c / u));
      /* une mise montée au minimum ne redescend pas sous le minimum en l'arrondissant */
      act.forEach((r, k) => { if (out[r.i].floored) units[k] = Math.max(units[k], Math.ceil(minStake * 100 / u - 1e-9)); });
      let sum = manual ? manual.manualStake : 0;
      act.forEach((r, k) => { const o = out[r.i]; o.stake = units[k] * u / 100; o.ret = o.stake * r.odds; sum += o.stake; });
      if (manual) { const o = out[manual.i]; o.ret = o.stake * manual.odds; }
      total = Math.round(sum * 100) / 100;
      valid.forEach(r => { out[r.i].gross = out[r.i].ret - total; });
      rounded = true;
    }

    const result = { ok, errors, mode, locked: ok && !!manual, total, target, coverage, rate, rows: out, summary: null, rounded, step: rounded ? step : 0.01 };
    if (ok) {
      const act = out.filter(o => o.active);
      const fee = g => (commissionOn && g > 0) ? g * rate : 0;
      const maxRet = Math.max(...act.map(o => o.ret));
      const minRet = Math.min(...act.map(o => o.ret));
      const gross = maxRet - total, commission = fee(gross);
      const worstGross = minRet - total;
      let sumStakes = 0; act.forEach(o => { sumStakes += o.stake; });
      act.forEach(o => { o.net = o.gross - fee(o.gross); });
      result.summary = {
        finalReturn: maxRet,
        gross,
        commission,
        net: gross - commission,
        netReturn: maxRet - commission,
        finalOdds: maxRet / total,
        worstGross,
        worstNet: worstGross - fee(worstGross),
        uniform: Math.abs(maxRet - minRet) < 1e-9,
        bestRows: act.filter(o => Math.abs(o.ret - maxRet) < 1e-9).map(o => o.i),
        worstRows: act.filter(o => Math.abs(o.ret - minRet) < 1e-9).map(o => o.i),
        lossRows: act.filter(o => o.gross < -0.004999).map(o => o.i),
        sumStakes
      };
      if (result.summary.net < 0) errors.push('negativeProfit');
    }
    return result;
  }

  return { compute, parseNum, MIN_ODDS, MAX_ODDS };
})();
if (typeof module !== 'undefined') module.exports = WTEngine;

return WTEngine;`)();document.querySelectorAll(`.calc`).forEach(e=>s(e,c));