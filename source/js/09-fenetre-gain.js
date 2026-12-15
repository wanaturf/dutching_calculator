// Icône à côté de « Gain net » (téléphone) : ⓘ verte, ou ⚠ rouge si perte ; un toucher ouvre la fenêtre
// « gain selon le gagnant » : titre, phrase du ticket et gain net de chaque sélection (affichage seul, aucun calcul).
let lastRes = null;
function setInfo() {
  const note = $('tNote'), ib = $('tInfo'), neg = note.classList.contains('neg'), has = !!note.textContent;
  ib.hidden = !has;
  ib.className = 't-ib' + (neg ? ' neg' : '');
  ib.innerHTML = neg ? ICON_WARN : ICON_INFO;
  ib.setAttribute('aria-label', t().infoBtn);
  if (!has) closeWin(); else if (!$('winDlg').hidden) fillWin();
}
function fillWin() {
  const L = t(), res = lastRes, note = $('tNote'), neg = note.classList.contains('neg'), dlg = $('winDlg');
  if (!res || !res.ok) return;
  dlg.classList.toggle('neg', neg);
  $('wdIc').innerHTML = neg ? ICON_WARN : ICON_INFO;
  $('wdTitle').textContent = neg ? L.lossTitle : L.winTitle;
  $('wdH1').textContent = sp() ? L.winColSp : L.winCol; $('wdH2').textContent = L.winNet;
  $('wdOk').textContent = L.gotIt;
  const low = new Set(res.summary.worstRows);
  $('wdList').innerHTML = res.rows.filter(o => o.active && !o.invalid).map(o => {
    const r = S.rows[o.i], v = money(o.net, true), cls = v.startsWith('−') ? 'neg' : v.startsWith('+') ? 'pos' : '';
    const tag = r.refund ? L.refund : (+r.cut > 0 && !noEff.has(r.id) ? L.cut + ' −' + Math.round(r.cut * 100) + lc().pct : '');
    let who;
    if (S.vol === 'sport') who = `<span class="wd-nm">${esc(label(r, o.i))}</span>`;
    else { const [bg, fg] = clothOf(label(r, o.i)); who = `<span class="wd-no" style="background:${bg};color:${fg}">${esc(label(r, o.i))}</span>`; }
    return `<li class="wd-row${cls === 'neg' ? ' loss' : low.has(o.i) && !res.summary.uniform ? ' low' : ''}">${who}<span class="wd-tag">${esc(tag)}</span><span class="wd-v ${cls}">${esc(v)}</span></li>`;
  }).join('');
}
function openWin() { closeMenus(); fillWin(); $('scrim').hidden = false; $('winDlg').hidden = false; $('wdOk').focus({ preventScroll: true }); }
function closeWin() { if ($('winDlg').hidden) return; $('winDlg').hidden = true; if ($('sheet').hidden) $('scrim').hidden = true; }
$('tInfo').addEventListener('click', e => { e.stopPropagation(); openWin(); });
$('wdOk').addEventListener('click', () => { closeWin(); $('tInfo').focus({ preventScroll: true }); });
