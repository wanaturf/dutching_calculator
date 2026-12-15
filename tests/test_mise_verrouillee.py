"""Vérifie la mise verrouillée (1.37, remplace la mise à la main) et la mise au minimum (1.42) dans WTEngine.compute.

Une ligne verrouillée fixe le retour commun R = mise × cote ; les autres sont calées dessus
((1 − décote) × R / cote), les remboursées sur la mise totale, et la mise totale devient un résultat.
Utilisation : python outils/build.py  puis  python tests/test_mise_verrouillee.py   Résultat attendu : "echecs": 0
"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
JS = r"""
const E = require(process.argv[1]);
const out = []; let fails = 0;
const close = (a, b) => Math.abs(a - b) < 0.006;
function check(nom, input, attendu) {
  const r = E.compute(Object.assign({ mode: 'stake', total: '100', target: '50' }, input));
  const ok = r.ok === attendu.ok && (!attendu.ok || (close(r.total, attendu.total) && attendu.stakes.every((s, i) => s === null || close(r.rows[i].stake, s)) && (attendu.gross === undefined || r.rows.every(o => !o.active || close(o.gross, attendu.gross)))));
  if (!ok) fails++;
  out.push({ nom, ok, total: r.total, stakes: r.rows.map(o => o.stake) });
}
const L = (o, s) => ({ odds: o, manual: true, manualStake: s });
check("exemple d'Arnaud", { rows: [L('4', '20'), { odds: '5' }, { odds: '10' }] }, { ok: true, total: 44, stakes: [20, 16, 8], gross: 36 });
check('gain visé ignoré', { mode: 'target', target: '500', rows: [L('4', '20'), { odds: '5' }, { odds: '10' }] }, { ok: true, total: 44, stakes: [20, 16, 8], gross: 36 });
check('virgule', { rows: [L('4', '20,5'), { odds: '5' }] }, { ok: true, total: 36.9, stakes: [20.5, 16.4] });
check('remboursé', { rows: [L('4', '20'), { odds: '5', refund: true }, { odds: '10' }] }, { ok: true, total: 35, stakes: [20, 7, 8] });
check('décote', { rows: [L('4', '20'), { odds: '5', cut: '0.3' }, { odds: '10' }] }, { ok: true, total: 39.2, stakes: [20, 11.2, 8] });
check('arrondi au 1', { step: '1', rows: [L('3', '10'), { odds: '7' }, { odds: '9' }] }, { ok: true, total: 17, stakes: [10, 4, 3] });
check('mise vide', { rows: [L('4', ''), { odds: '5' }] }, { ok: false });
check('cote vide = pas de verrou', { rows: [L('', '20'), { odds: '5' }, { odds: '5' }] }, { ok: true, total: 100, stakes: [null, 50, 50] });
// mise au minimum (1.42, choix d'Arnaud) : seule la mise trop basse monte au minimum, la mise verrouillée ne bouge pas
check("minimum : capture d'Arnaud", { minStake: '5', rows: [L('5', '50'), { odds: '6' }, { odds: '9' }, { odds: '100', floor: true }] }, { ok: true, total: 124.44, stakes: [50, 41.67, 27.78, 5] });
check('minimum non demandé', { minStake: '5', rows: [L('5', '50'), { odds: '6' }, { odds: '9' }, { odds: '100' }] }, { ok: true, total: 121.94, stakes: [50, 41.67, 27.78, 2.5] });
check('minimum sans verrou ignoré', { minStake: '5', rows: [{ odds: '2' }, { odds: '100', floor: true }] }, { ok: true, total: 100, stakes: [98.04, 1.96] });
check('minimum et remboursé', { minStake: '5', rows: [L('4', '20'), { odds: '5', refund: true }, { odds: '50', floor: true }] }, { ok: true, total: 31.25, stakes: [20, 6.25, 5] });
check('minimum et arrondi au 1', { minStake: '2,4', step: '1', rows: [L('3', '10'), { odds: '7' }, { odds: '40', floor: true }] }, { ok: true, total: 17, stakes: [10, 4, 3] });
const r = E.compute({ mode: 'stake', total: '100', rows: [L('4', '20'), { odds: '5' }] });
if (!r.locked) { fails++; out.push({ nom: 'drapeau locked', ok: false }); }
console.log(JSON.stringify({ cas: out.length, echecs: fails })); out.filter(o => !o.ok).forEach(o => console.log(JSON.stringify(o)));
"""
res = subprocess.run(['node', '-e', JS, str(ROOT / 'source' / 'engine.js')], capture_output=True, text=True)
print(res.stdout.strip() or res.stderr.strip())
sys.exit(0 if '"echecs":0' in res.stdout else 1)
