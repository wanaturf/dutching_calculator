/* install on phone (Netlify build only) */
const PWA = /*@@PWA@@*/false;
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Appli installée sur téléphone : verrouille le portrait là où le système l'accepte (Android). Ailleurs (iPhone), le message « Tourne ton téléphone » prend le relais.
try { if (standalone && Math.min(screen.width, screen.height) < 600 && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (e) {}
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isIPad = /ipad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhone = isIOS || /android/i.test(navigator.userAgent) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
/* Inciter à installer l'appli (1.55, maquette validée par Arnaud) : téléphone et tablette, dans le navigateur seulement (jamais sur PC,
   jamais une fois installée). Fenêtre centrée après le 1er calcul, pas au démarrage. Android (Chrome) : « Installer » ouvre la fenêtre
   d'installation du navigateur ; iPhone : un guide en 3 étapes. Fermée : revient 3 jours après, puis 7 jours ; après 3 refus elle ne revient
   plus d'elle-même. L'entrée « Installer l'appli » des Réglages reste tant que l'appli n'est pas installée.
   Mémoire : wanaturf.install = { n: refus, t: date du dernier } (ancienne valeur = une date seule, comptée comme 1 refus). */
const SHARE_IC = '<svg width="18" height="20" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v10h14V12"/></svg>';
const PLUS_IC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
const DOTS_IC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>';
const INST_TX = {
  fr: { t: 'Installe Equilibet', subA: 'Gratuit, sans passer par le Play Store.', subI: 'Gratuit, sans passer par l’App Store.', b1: 'Plein écran, sans la barre du navigateur', b2: 'Marche même sans réseau', b3: 'Une icône sur ton écran d’accueil', go: 'Installer', later: 'Plus tard',
    li: 'Installer l’appli', liS: 'Plein écran, même sans réseau', gI: d => 'Installer sur ' + d, gA: 'Installer Equilibet', gSub: 'Gratuit, en 3 touches.',
    i1: s => 'Touche ' + s + ' Partager, en bas de Safari', i1b: 'ou « ··· » puis Partager', i2: 'Fais défiler, puis touche :', iRow: 'Sur l’écran d’accueil', i3: 'Touche « Ajouter », en haut à droite',
    a1: d => 'Ouvre le menu ' + d + ' du navigateur', a1b: 'en haut à droite dans Chrome', a2: 'Touche :', aRow: 'Installer l’appli', a2b: 'ou « Ajouter à l’écran d’accueil »', a3: 'Confirme avec « Installer »',
    end: 'Ensuite, ouvre Equilibet depuis son icône.', ok: 'J’ai compris', close: 'Fermer' },
  en: { t: 'Install Equilibet', subA: 'Free, no Play Store needed.', subI: 'Free, no App Store needed.', b1: 'Full screen, without the browser bar', b2: 'Works even offline', b3: 'An icon on your home screen', go: 'Install', later: 'Not now',
    li: 'Install the app', liS: 'Full screen, even offline', gI: d => 'Install on ' + d, gA: 'Install Equilibet', gSub: 'Free, in 3 taps.',
    i1: s => 'Tap ' + s + ' Share, at the bottom of Safari', i1b: 'or “···” then Share', i2: 'Scroll down, then tap:', iRow: 'Add to Home Screen', i3: 'Tap “Add”, top right',
    a1: d => 'Open the browser menu ' + d, a1b: 'top right in Chrome', a2: 'Tap:', aRow: 'Install app', a2b: 'or “Add to Home screen”', a3: 'Confirm with “Install”',
    end: 'Then open Equilibet from its icon.', ok: 'Got it', close: 'Close' },
  de: { t: 'Equilibet installieren', subA: 'Kostenlos, ohne Play Store.', subI: 'Kostenlos, ohne App Store.', b1: 'Vollbild, ohne Browserleiste', b2: 'Funktioniert auch offline', b3: 'Ein Symbol auf deinem Startbildschirm', go: 'Installieren', later: 'Später',
    li: 'App installieren', liS: 'Vollbild, auch offline', gI: d => 'Auf dem ' + d + ' installieren', gA: 'Equilibet installieren', gSub: 'Kostenlos, mit 3 Fingertipps.',
    i1: s => 'Tippe unten in Safari auf ' + s + ' Teilen', i1b: 'oder „···“ und dann Teilen', i2: 'Nach unten scrollen, dann tippen:', iRow: 'Zum Home-Bildschirm', i3: 'Tippe oben rechts auf „Hinzufügen“',
    a1: d => 'Öffne das Browsermenü ' + d, a1b: 'oben rechts in Chrome', a2: 'Tippe auf:', aRow: 'App installieren', a2b: 'oder „Zum Startbildschirm hinzufügen“', a3: 'Mit „Installieren“ bestätigen',
    end: 'Dann öffne Equilibet über das Symbol.', ok: 'Verstanden', close: 'Schließen' },
  es: { t: 'Instala Equilibet', subA: 'Gratis, sin pasar por Play Store.', subI: 'Gratis, sin pasar por App Store.', b1: 'Pantalla completa, sin la barra del navegador', b2: 'Funciona incluso sin conexión', b3: 'Un icono en tu pantalla de inicio', go: 'Instalar', later: 'Más tarde',
    li: 'Instalar la app', liS: 'Pantalla completa, incluso sin conexión', gI: d => 'Instalar en ' + d, gA: 'Instalar Equilibet', gSub: 'Gratis, en 3 toques.',
    i1: s => 'Toca ' + s + ' Compartir, abajo en Safari', i1b: 'o «···» y luego Compartir', i2: 'Desplázate y toca:', iRow: 'Añadir a pantalla de inicio', i3: 'Toca «Añadir», arriba a la derecha',
    a1: d => 'Abre el menú ' + d + ' del navegador', a1b: 'arriba a la derecha en Chrome', a2: 'Toca:', aRow: 'Instalar aplicación', a2b: 'o «Añadir a pantalla de inicio»', a3: 'Confirma con «Instalar»',
    end: 'Después, abre Equilibet desde su icono.', ok: 'Entendido', close: 'Cerrar' },
  it: { t: 'Installa Equilibet', subA: 'Gratis, senza passare dal Play Store.', subI: 'Gratis, senza passare dall’App Store.', b1: 'Schermo intero, senza la barra del browser', b2: 'Funziona anche offline', b3: 'Un’icona nella schermata Home', go: 'Installa', later: 'Più tardi',
    li: 'Installa l’app', liS: 'Schermo intero, anche offline', gI: d => 'Installa su ' + d, gA: 'Installa Equilibet', gSub: 'Gratis, in 3 tocchi.',
    i1: s => 'Tocca ' + s + ' Condividi, in basso in Safari', i1b: 'o «···» e poi Condividi', i2: 'Scorri e tocca:', iRow: 'Aggiungi alla schermata Home', i3: 'Tocca «Aggiungi», in alto a destra',
    a1: d => 'Apri il menu ' + d + ' del browser', a1b: 'in alto a destra in Chrome', a2: 'Tocca:', aRow: 'Installa app', a2b: 'o «Aggiungi a schermata Home»', a3: 'Conferma con «Installa»',
    end: 'Poi apri Equilibet dalla sua icona.', ok: 'Ho capito', close: 'Chiudi' },
  sv: { t: 'Installera Equilibet', subA: 'Gratis, utan Play Butik.', subI: 'Gratis, utan App Store.', b1: 'Helskärm, utan webbläsarens fält', b2: 'Fungerar även offline', b3: 'En ikon på hemskärmen', go: 'Installera', later: 'Inte nu',
    li: 'Installera appen', liS: 'Helskärm, även offline', gI: d => 'Installera på ' + d, gA: 'Installera Equilibet', gSub: 'Gratis, med 3 tryck.',
    i1: s => 'Tryck på ' + s + ' Dela, längst ner i Safari', i1b: 'eller ”···” och sedan Dela', i2: 'Skrolla ner och tryck på:', iRow: 'Lägg till på hemskärmen', i3: 'Tryck på ”Lägg till” uppe till höger',
    a1: d => 'Öppna webbläsarens meny ' + d, a1b: 'uppe till höger i Chrome', a2: 'Tryck på:', aRow: 'Installera app', a2b: 'eller ”Lägg till på startskärmen”', a3: 'Bekräfta med ”Installera”',
    end: 'Öppna sedan Equilibet från ikonen.', ok: 'Jag förstår', close: 'Stäng' },
  nb: { t: 'Installer Equilibet', subA: 'Gratis, uten Play Butikk.', subI: 'Gratis, uten App Store.', b1: 'Fullskjerm, uten nettleserlinjen', b2: 'Virker også uten nett', b3: 'Et ikon på startskjermen', go: 'Installer', later: 'Ikke nå',
    li: 'Installer appen', liS: 'Fullskjerm, også uten nett', gI: d => 'Installer på ' + d, gA: 'Installer Equilibet', gSub: 'Gratis, med 3 trykk.',
    i1: s => 'Trykk på ' + s + ' Del, nederst i Safari', i1b: 'eller «···» og så Del', i2: 'Rull ned og trykk på:', iRow: 'Legg til på Hjem-skjerm', i3: 'Trykk på «Legg til» øverst til høyre',
    a1: d => 'Åpne nettlesermenyen ' + d, a1b: 'øverst til høyre i Chrome', a2: 'Trykk på:', aRow: 'Installer appen', a2b: 'eller «Legg til på startskjermen»', a3: 'Bekreft med «Installer»',
    end: 'Åpne så Equilibet fra ikonet.', ok: 'Skjønner', close: 'Lukk' },
  zh: { t: '安裝 Equilibet', subA: '免費，無需經 Play 商店。', subI: '免費，無需經 App Store。', b1: '全螢幕，沒有瀏覽器列', b2: '離線亦可使用', b3: '主畫面上的圖示', go: '安裝', later: '稍後',
    li: '安裝 App', liS: '全螢幕，離線亦可使用', gI: d => '在 ' + d + ' 上安裝', gA: '安裝 Equilibet', gSub: '免費，3 個步驟。',
    i1: s => '按 Safari 底部的 ' + s + '「分享」', i1b: '或「···」再按「分享」', i2: '向下捲動，然後按：', iRow: '加至主畫面', i3: '按右上角的「新增」',
    a1: d => '打開瀏覽器選單 ' + d, a1b: 'Chrome 右上角', a2: '按：', aRow: '安裝應用程式', a2b: '或「加至主畫面」', a3: '按「安裝」確認',
    end: '之後從圖示開啟 Equilibet。', ok: '明白', close: '關閉' }
};
const IT = () => INST_TX[S.lang] || INST_TX.en;
const canOffer = PWA && window.self === window.top && isPhone && !standalone;
let deferredPrompt = null, installed = false, invited = false, inviteTimer = null;
const SNOOZE = 'wanaturf.install';
function instMem() {
  try { const v = localStorage.getItem(SNOOZE); if (!v) return { n: 0, t: 0 }; if (/^\d+$/.test(v)) return { n: 1, t: +v }; const o = JSON.parse(v); return { n: +o.n || 0, t: +o.t || 0 }; } catch (e) { return { n: 0, t: 0 }; }
}
function instRefused() { const m = instMem(); try { localStorage.setItem(SNOOZE, JSON.stringify({ n: m.n + 1, t: Date.now() })); } catch (e) {} }
function instDue() { const m = instMem(); if (m.n >= 3) return false; return !m.n || Date.now() - m.t >= (m.n === 1 ? 3 : 7) * 864e5; }
function installText() {
  const L = IT();
  $('idTitle').textContent = L.t; $('idSub').textContent = isIOS ? L.subI : L.subA;
  $('idB1').textContent = L.b1; $('idB2').textContent = L.b2; $('idB3').textContent = L.b3;
  $('idGo').textContent = L.go; $('idLater').textContent = L.later; $('idClose').setAttribute('aria-label', L.close); $('igClose').setAttribute('aria-label', L.close);
  $('instBtnT').textContent = L.li; $('instBtnS').textContent = L.liS;
  $('instBtn').hidden = !canOffer || installed;
  if (!$('instGuide').hidden) fillGuide();
}
function fillGuide() {
  const L = IT(), dev = isIPad ? 'iPad' : 'iPhone';
  $('igTitle').textContent = isIOS ? L.gI(dev) : L.gA; $('igSub').textContent = L.gSub; $('igOk').textContent = L.ok;
  const st = (n, main, sub, row) => '<li><span class="ig-n">' + n + '</span><div><p>' + main + '</p>' + (row ? '<div class="ig-row"><span>' + esc(row[0]) + '</span>' + row[1] + '</div>' : '') + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></li>';
  const ic = h => '<span class="ig-ic">' + h + '</span>';
  $('igSteps').innerHTML = isIOS
    ? st(1, L.i1(ic(SHARE_IC)).replace(/^([^<]*)/, m => esc(m)), L.i1b) + st(2, esc(L.i2), '', [L.iRow, PLUS_IC]) + st(3, esc(L.i3), L.end)
    : st(1, L.a1(ic(DOTS_IC)).replace(/^([^<]*)/, m => esc(m)), L.a1b) + st(2, esc(L.a2), L.a2b, [L.aRow, '']) + st(3, esc(L.a3), L.end);
}
let instFrom = null;
function openInvite() { closeMenus(); installText(); $('scrim').hidden = false; $('instDlg').hidden = false; $('idGo').focus({ preventScroll: true }); }
function closeInvite(refused) { if ($('instDlg').hidden) return; $('instDlg').hidden = true; if (refused) instRefused(); if ($('instGuide').hidden && $('sheet').hidden) $('scrim').hidden = true; }
function openGuide(from) { instFrom = from || null; fillGuide(); $('sheet').hidden = true; $('scrim').hidden = false; $('instGuide').hidden = false; $('igOk').focus({ preventScroll: true }); }
function closeGuide() { if ($('instGuide').hidden) return; $('instGuide').hidden = true; if (instFrom === 'set') $('sheet').hidden = false; else $('scrim').hidden = true; instFrom = null; }
async function doInstall(from) {
  if (deferredPrompt) {
    const p = deferredPrompt; deferredPrompt = null; closeInvite(false);
    p.prompt();
    let ok = false; try { ok = (await p.userChoice).outcome === 'accepted'; } catch (e) {}
    if (ok) { installed = true; installText(); } else if (from !== 'set') instRefused();
    return;
  }
  closeInvite(false); openGuide(from);
}
/* « 1er calcul » : au moins 2 mises calculées. La fenêtre attend 2,5 s, et attend encore tant qu'une saisie, un panneau ou la présentation est ouvert. */
function inviteReady() {
  if (!canOffer || installed || invited || !(deferredPrompt || isIOS) || !instDue()) return false;
  return !!(last && last.ok && last.rows.filter(o => o.active && o.stake > 0).length >= 2);
}
function inviteTry() {
  inviteTimer = null;
  if (!inviteReady()) return;
  const a = document.activeElement, busy = !$('scrim').hidden || (typeof tourOn === 'function' && tourOn()) || (a && a.matches && a.matches('input,textarea')) || document.visibilityState !== 'visible' || ($('splash') && $('splash').isConnected);
  if (busy) { inviteTimer = setTimeout(inviteTry, 3000); return; }
  invited = true; openInvite();
}
if (canOffer) setInterval(() => { if (!inviteTimer && inviteReady()) inviteTimer = setTimeout(inviteTry, 2500); }, 1000);
if (PWA && window.self === window.top) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (canOffer) {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
    window.addEventListener('appinstalled', () => { installed = true; deferredPrompt = null; closeInvite(false); closeGuide(); installText(); });
  }
}
$('idGo').addEventListener('click', () => doInstall('dlg'));
$('idLater').addEventListener('click', () => closeInvite(true));
$('idClose').addEventListener('click', () => closeInvite(true));
$('instBtn').addEventListener('click', () => doInstall('set'));
$('igOk').addEventListener('click', closeGuide);
$('igClose').addEventListener('click', closeGuide);
$('scrim').addEventListener('click', () => { closeInvite(true); if (!$('instGuide').hidden) { instFrom = null; closeGuide(); } });
document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('instGuide').hidden) { e.stopImmediatePropagation(); closeGuide(); } else if (!$('instDlg').hidden) { e.stopImmediatePropagation(); closeInvite(true); } }, true);

/* new version available (Netlify build) */
function syncNotices() { $('notices').hidden = $('upd').hidden; }
const verParts = v => String(v).split('.').map(n => parseInt(n, 10) || 0);
const isNewer = (a, b) => { const x = verParts(a), y = verParts(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0; } return false; };
let remoteVer = null, dismissedVer = null;
function updText() {
  if (!remoteVer) return;
  const L = t();
  $('updTitle').textContent = L.updTitle;
  $('updText').textContent = L.updText(remoteVer.v, remoteVer.d);
  $('updGo').textContent = L.updGo;
  $('updClose').setAttribute('aria-label', L.close);
}
async function checkUpdate() {
  if (document.visibilityState !== 'visible') return;
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) return;
    const j = await r.json();
    if (j && j.v && isNewer(j.v, APPVER.v) && j.v !== dismissedVer) { remoteVer = j; updText(); $('upd').hidden = false; syncNotices(); }
  } catch (e) {}
}
$('updGo').addEventListener('click', async () => {
  try { const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration(); if (reg) await reg.update(); } catch (e) {}
  location.reload();
});
$('updClose').addEventListener('click', () => { dismissedVer = remoteVer && remoteVer.v; $('upd').hidden = true; syncNotices(); });
if (PWA && window.self === window.top) {
  setTimeout(checkUpdate, 2500);
  document.addEventListener('visibilitychange', checkUpdate);
  setInterval(checkUpdate, 15 * 60 * 1000);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
}
/* tell once when the app has just been updated */
try {
  const seen = localStorage.getItem('wanaturf.seen');
  if (seen && seen !== APPVER.v && APPVER.v !== 'dev') setTimeout(() => toast(t().updated(APPVER.v, APPVER.d)), 700);
  localStorage.setItem('wanaturf.seen', APPVER.v);
} catch (e) {}

/* écran de lancement : 4 s sur téléphone et tablette, un toucher le passe */
const splash = $('splash');
if (splash) {
  /* exemple du dutching, comme la présentation : 100 répartis, chacun rapporte 200 (Turf 50/40/10, Sport 40/40/20), dans la monnaie choisie */
  const m0 = x => money(x).replace(/[.,]00(?=\D|$)/, '');
  (sp() ? [40, 40, 20] : [50, 40, 10]).forEach((x, i) => { $('spM' + (i + 1)).textContent = m0(x); });
  $('spG').textContent = m0(200);
  const drop = () => { if (splash.parentNode) splash.remove(); };
  splash.addEventListener('click', drop);
  setTimeout(drop, document.documentElement.classList.contains('nosplash') ? 0 : 4500);
}
setTimeout(() => swipeHint() || voiceHint(), splash && !document.documentElement.classList.contains('nosplash') ? 5300 : 1200);

/* Liste Turf encore vide sur téléphone : nombre de lignes ajusté à la hauteur réelle de l'écran. Sert quand la liste a été
   créée dans le navigateur avec la barre d'adresse (3 lignes) puis ouverte dans l'appli installée, qui a plus de hauteur.
   Ne touche jamais une liste où quelque chose est saisi, ni pendant une saisie (clavier ouvert). */
const blankRow = r => !r.num && !r.name && !r.odds && !r.cut && !r.refund && !r.manual && !r.showCut;
function fitBlankRows() {
  if (window.innerWidth !== refW) { refW = window.innerWidth; refH = window.innerHeight; } else refH = Math.max(refH, window.innerHeight);
  if (S.vol !== 'turf' || !narrow.matches) return;
  const a = document.activeElement; if (a && a.matches && a.matches('input')) return;
  if (S.rows.length > 4 || S.rows.length === defRows() || !S.rows.every(blankRow)) return;
  S.rows = freshRows(); closeMenus(); renderRows(); update();
}
window.addEventListener('resize', fitBlankRows);
window.addEventListener('pageshow', fitBlankRows);

renderAll();
fitBlankRows();
