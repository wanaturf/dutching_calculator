/* Equilibet dutching engine.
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
    const s = String(v).trim().replace(/[\s  ]/g, '').replace(',', '.');
    if (s === '' || !/^\+?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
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
