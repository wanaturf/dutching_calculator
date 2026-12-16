/* 1.66 (1.67 : volet, langue et appareil sur chaque événement) : mesure d'audience anonyme (Umami Cloud, liste des événements validée par Arnaud le 16/12/2026).
   Pas de script externe : l'appli envoie elle-même de petits messages JSON à Umami (même format que leur traceur).
   Umami en déduit pays (adresse IP jetée ensuite), système, navigateur, appareil, langue, visites et durée.
   Jamais envoyé : cotes, montants, noms d'issues ou de chevaux, texte dicté.
   Rien n'est envoyé : dans apercu.html (PWA faux), sans identifiant de site (MZ_SITE vide), hors connexion (pas de file d'attente),
   si le navigateur demande « ne pas me suivre » (Do Not Track, Global Privacy Control), ou si l'utilisateur a coupé
   « Statistiques anonymes » dans Mentions légales · Confidentialité (clé wanaturf.stats = '0' ; '1' = accepté malgré Do Not Track).
   Ce morceau est lu en dernier : les autres morceaux appellent mz() (fonction remontée en tête du bloc) ; les envois partent
   au plus tôt après la fin du script (setTimeout), quand toutes les constantes existent. */
function mzSite() { return 'b01ab16d-36ac-4261-9e28-0824e7fc8ed7'; }  // Website ID du site Equilibet dans Umami Cloud (public, pas secret)
const MZ_URL = 'https://cloud.umami.is/api/send';
var mzQ, mzSent, mzReady;  // var sans valeur : pas d'erreur si mz() est appelé avant cette ligne
function mzPref() {
  let v = null; try { v = localStorage.getItem('wanaturf.stats'); } catch (e) {}
  if (v === '0') return false;
  if (v === '1') return true;
  return !(navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true);
}
/* rien depuis l'ordinateur de travail (localhost, 127.0.0.1 : tests d'interface), sauf pour le test de la mesure (clé wanaturf.mzlocal) */
function mzLocal() { if (!/^(localhost|127\.|\[::1\]|$)/.test(location.hostname)) return false; try { return localStorage.getItem('wanaturf.mzlocal') !== '1'; } catch (e) { return true; } }
function mzOn() { return !!(PWA && mzSite() && window.self === window.top && !mzLocal() && mzPref()); }
/* name vide = page vue ; once = clé : une seule fois par visite */
function mz(name, data, once) {
  try {
    if (once) { mzSent = mzSent || new Set(); if (mzSent.has(once)) return; mzSent.add(once); }
    /* 1.67 : chaque événement porte aussi le volet, la langue de l'appli et l'appareil (comparables d'une étape à l'autre) */
    if (name && name !== 'ouverture' && name !== 'fin') { try { data = Object.assign({ volet: S.vol, langue: S.lang, appareil: window.matchMedia('(min-width:1024px)').matches ? 'pc' : 'telephone' }, data); } catch (e) {} }
    (mzQ = mzQ || []).push([name || '', data || null, Date.now()]);
    if (mzReady) setTimeout(mzFlush, 0);
  } catch (e) {}
}
function mzFlush() {
  const q = mzQ || []; mzQ = [];
  if (!q.length || !mzOn() || !navigator.onLine) return;  // hors connexion : on oublie, rien n'est gardé
  const base = {
    website: mzSite(), hostname: location.hostname, url: location.pathname || '/', title: 'Equilibet',
    language: navigator.language || '', screen: (screen.width || 0) + 'x' + (screen.height || 0)
  };
  q.forEach(([name, data]) => {
    const p = Object.assign({}, base);
    if (name) { p.name = name.slice(0, 50); if (data) p.data = data; }
    else if (document.referrer && !document.referrer.startsWith(location.origin)) p.referrer = document.referrer;
    try { fetch(MZ_URL, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'event', payload: p }) }).catch(() => {}); } catch (e) {}
  });
}
const mzWide = () => window.matchMedia('(min-width:1024px)').matches;
const mzApp = () => { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
const mzRows = n => n <= 2 ? '2' : n <= 4 ? '3-4' : n <= 7 ? '5-7' : n <= 12 ? '8-12' : '13+';
/* ouverture : une page vue + l'état des réglages */
/* nouveau ou revenu (validé par Arnaud le 16/12) : seule la date du premier lancement est gardée sur l'appareil (clé wanaturf.first,
   au jour près) ; on n'envoie que la tranche d'ancienneté, jamais la date ni aucun identifiant.
   Ceux qui utilisaient l'appli avant la 1.66 n'ont pas de date : « revenu », ancienneté « avant 1.66 ». */
let mzNew = null;
function mzAge() {
  let f = null; try { f = localStorage.getItem('wanaturf.first'); } catch (e) {}
  if (!f) {
    const d = new Date(), day = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (mzNew === null) mzNew = TOUR_NEW;
    try { localStorage.setItem('wanaturf.first', mzNew ? day : 'old'); } catch (e) {}
    f = mzNew ? day : 'old';
  }
  if (f === 'old') return { visiteur: 'revenu', anciennete: 'avant 1.66' };
  const n = Math.floor((Date.now() - new Date(f + 'T00:00:00').getTime()) / 864e5);
  if (mzNew) { mzNew = false; return { visiteur: 'nouveau', anciennete: 'jour 1' }; }
  return { visiteur: 'revenu', anciennete: n < 1 ? 'jour 1' : n <= 7 ? '2-7 j' : n <= 30 ? '8-30 j' : n <= 91 ? '1-3 mois' : '3 mois+' };
}
function mzOpen() {
  mzSent = new Set();  // nouvelle visite : les « une fois par visite » repartent
  mz('');
  mz('ouverture', Object.assign({
    volet: S.vol, langue: S.lang, region: S.reg + (S.regAuto ? ' (auto)' : ''), monnaie: S.cur, theme: S.theme,
    mode_ecran: document.documentElement.dataset.mode, cotes: S.oddsFmt, installee: mzApp() ? 'oui' : 'non',
    appareil: mzWide() ? 'pc' : 'telephone', version: APPVER.v
  }, mzAge()));
}
/* calcul et fonctions utilisées : vus dans le dernier résultat, une fois par visite */
function mzWatch() {
  if (!last || !last.ok || document.visibilityState !== 'visible') return;
  const act = last.rows.filter(o => o.active && o.stake > 0).length;
  if (act < 2) return;
  mz('calcul', { volet: S.vol, mode: S.rows.some(r => r.manual) ? 'verrouillee' : S.mode, lignes: mzRows(act), commission: S.commOn ? 'oui' : 'non', arrondi: S.rnd, mise_min: S.minStake ? 'oui' : 'non' }, 'calcul');
  if (S.rows.some(r => r.refund)) mz('fonction', { f: 'rembourse', volet: S.vol }, 'f-rembourse');
  if (S.rows.some(r => !r.refund && WTEngine.parseNum(r.cut) > 0)) mz('fonction', { f: 'decote', volet: S.vol }, 'f-decote');
  if (S.rows.some(r => r.manual)) mz('fonction', { f: 'mise_verrouillee', volet: S.vol }, 'f-verrou');
  if (S.vol === 'sport' && S.rows.some(r => (r.name || '').trim())) mz('fonction', { f: 'noms_sport' }, 'f-noms');
}
/* touches : un seul écouteur, en capture, qui ne change rien au comportement */
document.addEventListener('click', e => {
  const c = s => e.target.closest && e.target.closest(s);
  let b;
  if ((b = c('#tabbar [data-vol]')) && b.dataset.vol !== S.vol) mz('volet', { vers: b.dataset.vol });
  else if (c('#shareBtn')) mz('partage', { etape: 'ouvert' });
  else if (c('#shGo')) mz('partage', { etape: shMode === 'share' ? 'image_partagee' : shMode === 'copy' ? 'image_copiee' : 'image_telechargee' });
  else if (c('#shDl')) mz('partage', { etape: 'image_telechargee' });
  else if (c('#shTx')) mz('partage', { etape: 'texte_copie' });
  else if (c('#voiceBtn,#voiceTab')) mz('dictee', { etape: 'ouverte' });
  else if ((b = c('[data-set]')) && S[b.dataset.set] !== b.dataset.val) mz('reglage', { nom: b.dataset.set, valeur: b.dataset.val });
  else if ((b = c('#regList [data-lang]')) && b.dataset.lang !== S.lang) mz('reglage', { nom: 'langue', valeur: b.dataset.lang });
  else if ((b = c('#regList [data-reg]'))) mz('reglage', { nom: 'region', valeur: b.dataset.reg });
  else if (c('#commOn')) mz('reglage', { nom: 'commission', valeur: S.commOn ? 'non' : 'oui' });
  else if ((b = c('#modeSeg button')) && b.dataset.mode !== S.mode) mz('reglage', { nom: 'mode', valeur: b.dataset.mode });
  else if (c('#gear,#prefBtn')) mz('page', { nom: 'reglages' }, 'p-reglages');
  else if (c('#rgLine,#rgHead,#rgBtn')) mz('page', { nom: 'jeu_responsable' });
  else if (c('#lgBtn,#lgLine')) mz('page', { nom: 'mentions' });
  else if (c('#tInfo')) mz('page', { nom: 'gain_net' }, 'p-gain');
  else if (c('#howBtn')) mz('presentation', { etape: 'relancee' });
  else if ((b = c('#sortMenu [data-sort]'))) mz('fonction', { f: 'trier', par: b.dataset.sort + (b.dataset.rev === '1' ? '_inverse' : '') });
  else if (c('#clearAll')) mz('fonction', { f: 'vider' }, 'f-vider');
  else if (c('#toastUndo')) mz('fonction', { f: 'annuler' }, 'f-annuler');
  else if (c('#tMinBtn')) mz('fonction', { f: 'passer_au_minimum' }, 'f-min');
  else if (c('#idLater,#idClose')) mz('installation', { etape: 'plus_tard' });
  else if (c('#idCopy')) mz('installation', { etape: 'lien_copie' });
  else if (c('#idGo')) mz('installation', { etape: dlgMode === 'open' ? 'ouvrir_navigateur' : 'installer' });
  else if (c('#instBtn')) mz('installation', { etape: 'reglages' });
  else if (c('#updGo')) mz('mise_a_jour', { de: APPVER.v, vers: (remoteVer && remoteVer.v) || '' });
}, true);
/* erreurs de l'appli : 3 au plus par visite, message court, sans adresse complète */
let mzErr = 0;
function mzError(msg, src, line) {
  if (++mzErr > 3) return;
  const f = String(src || '').split('/').pop().split('?')[0];
  mz('erreur', { message: String(msg || '').slice(0, 200), ou: (f || '?') + ':' + (line || 0), version: APPVER.v });
}
window.addEventListener('error', e => mzError(e.message, e.filename, e.lineno));
window.addEventListener('unhandledrejection', e => { const r = e.reason; mzError('promesse : ' + (r && r.message ? r.message : String(r)), '', 0); });
/* fin de visite (pour la durée) et retour après 30 min (nouvelle visite) */
let mzHid = 0;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { mzHid = Date.now(); mz('fin', null); mzFlush(); }
  else if (mzHid && Date.now() - mzHid > 30 * 60 * 1000) { mzHid = 0; mzOpen(); }
});
/* départ : après la fin du script (toutes les constantes existent), sans gêner le premier affichage */
setTimeout(() => {
  mzReady = true;
  const old = mzQ || []; mzQ = [];
  mzOpen();
  mzQ = mzQ.concat(old);  // ce qui a été noté pendant le démarrage part après l'ouverture
  mzFlush();
  setInterval(mzWatch, 4000);
}, 1500);
