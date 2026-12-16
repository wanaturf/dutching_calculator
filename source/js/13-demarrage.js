/* install on phone (Netlify build only) */
const PWA = /*@@PWA@@*/false;
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Appli installée sur téléphone : verrouille le portrait là où le système l'accepte (Android). Ailleurs (iPhone), le message « Tourne ton téléphone » prend le relais.
try { if (standalone && Math.min(screen.width, screen.height) < 600 && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (e) {}
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let deferredPrompt = null, installKind = null;
const SNOOZE = 'wanaturf.install';
const snoozed = () => { try { return Date.now() - (+localStorage.getItem(SNOOZE) || 0) < 3 * 864e5; } catch (e) { return false; } };
function installText() {
  if (!installKind) return;
  const L = t();
  $('instTitle').textContent = L.instTitle;
  $('instGo').textContent = L.instGo;
  $('instGo').hidden = installKind !== 'prompt';
  $('instClose').setAttribute('aria-label', L.instClose);
  if (installKind === 'prompt') $('instText').textContent = L.instAndroid;
  else $('instText').innerHTML = esc(L.instIOS) + ' <svg class="share" width="16" height="18" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v10h14V12"/></svg> ' + esc(L.instIOS2);
}
function showInstall(kind) {
  if (standalone || snoozed()) return;
  installKind = kind; installText(); $('install').hidden = false; syncNotices();
}
const isPhone = isIOS || /android/i.test(navigator.userAgent) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
if (PWA && window.self === window.top) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (isPhone) {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; showInstall('prompt'); });
    window.addEventListener('appinstalled', () => { $('install').hidden = true; deferredPrompt = null; syncNotices(); });
    if (isIOS && !standalone) showInstall('ios');
  }
}
$('instGo').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  try { await deferredPrompt.userChoice; } catch (e) {}
  deferredPrompt = null; $('install').hidden = true; syncNotices();
});
$('instClose').addEventListener('click', () => { $('install').hidden = true; syncNotices(); try { localStorage.setItem(SNOOZE, String(Date.now())); } catch (e) {} });

/* new version available (Netlify build) */
function syncNotices() { $('notices').hidden = $('install').hidden && $('upd').hidden; }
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
