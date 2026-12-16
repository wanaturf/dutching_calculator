let uid = 0;
const newRow = () => ({ id: ++uid, num: '', name: '', odds: '', cut: '', refund: false, manual: false, manualStake: '', showCut: false, floor: false });
/* Lignes par défaut : Sport 3 (téléphone et PC) ; Turf 7 sur PC, 2 sur téléphone */
/* Turf sur téléphone : autant de lignes que l'écran en montre sans défiler (2 à 4), avec un espace avant le ticket.
   325 px = en-tête (121) + ticket et barre des volets (214) − écart de la dernière carte (10) ; + 6 px au moins avant le ticket ;
   102 px = carte + écart. 4 lignes dès 739 px de haut.
   Hauteur retenue : la plus grande vue pour la largeur actuelle. Le clavier réduit la hauteur (ignoré) ; la barre d'adresse
   du navigateur qui se cache, ou l'appli installée qui s'ouvre en plein écran, l'augmentent (pris en compte, voir fitBlankRows). */
let refW = window.innerWidth, refH = window.innerHeight;
const phoneRows = () => Math.max(2, Math.min(4, Math.floor((refH - 331) / 102)));
const defRows = (v = S.vol) => v === 'sport' ? 3 : window.matchMedia('(min-width:1024px)').matches ? 7 : phoneRows();
const freshRows = v => Array.from({ length: defRows(v) }, newRow);
/* Chaque volet (turf, sport) garde ses réglages de calcul et sa liste ; langue, devise et thème sont communs.
   Enregistrement v3 : { v: 3, vol, lang, cur, theme, vols: { turf: {…}, sport: {…} } }.
   En mémoire, les réglages du volet affiché sont « à plat » dans S (S.rows, S.mode…) ; ceux de l'autre volet dans S.vols. */
const VOL_KEYS = ['oddsFmt', 'mode', 'total', 'target', 'commOn', 'rate', 'minStake', 'rnd', 'rows'];
const RNDS = ['cent', 'mid', 'big'];
/* Régions : détectée au premier lancement (langue du téléphone), elle règle langue, monnaie et format des cotes de chaque volet.
   Chacun reste modifiable ensuite. Le thème n'en dépend jamais (sombre par défaut). lang : langue du pays (si elle est dans TX, sinon anglais). */
/* noms des régions dans les autres langues */
const REG_NAMES = {
  FR: { de: 'Frankreich', it: 'Francia', es: 'Francia', sv: 'Frankrike', nb: 'Frankrike', zh: '法國' },
  BE: { de: 'Belgien', it: 'Belgio', es: 'Bélgica', sv: 'Belgien', nb: 'Belgia', zh: '比利時' },
  CH: { de: 'Schweiz', it: 'Svizzera', es: 'Suiza', sv: 'Schweiz', nb: 'Sveits', zh: '瑞士' },
  GB: { de: 'Vereinigtes Königreich', it: 'Regno Unito', es: 'Reino Unido', sv: 'Storbritannien', nb: 'Storbritannia', zh: '英國' },
  IE: { de: 'Irland', it: 'Irlanda', es: 'Irlanda', sv: 'Irland', nb: 'Irland', zh: '愛爾蘭' },
  US: { de: 'USA', it: 'Stati Uniti', es: 'Estados Unidos', sv: 'USA', nb: 'USA', zh: '美國' },
  CA: { de: 'Kanada', it: 'Canada', es: 'Canadá', sv: 'Kanada', nb: 'Canada', zh: '加拿大' },
  AU: { de: 'Australien', it: 'Australia', es: 'Australia', sv: 'Australien', nb: 'Australia', zh: '澳洲' },
  HK: { de: 'Hongkong', it: 'Hong Kong', es: 'Hong Kong', sv: 'Hongkong', nb: 'Hongkong', zh: '香港' },
  SE: { de: 'Schweden', it: 'Svezia', es: 'Suecia', sv: 'Sverige', nb: 'Sverige', zh: '瑞典' },
  NO: { de: 'Norwegen', it: 'Norvegia', es: 'Noruega', sv: 'Norge', nb: 'Norge', zh: '挪威' },
  DK: { de: 'Dänemark', it: 'Danimarca', es: 'Dinamarca', sv: 'Danmark', nb: 'Danmark', zh: '丹麥' },
  DE: { de: 'Deutschland', it: 'Germania', es: 'Alemania', sv: 'Tyskland', nb: 'Tyskland', zh: '德國' },
  IT: { de: 'Italien', it: 'Italia', es: 'Italia', sv: 'Italien', nb: 'Italia', zh: '意大利' },
  ES: { de: 'Spanien', it: 'Spagna', es: 'España', sv: 'Spanien', nb: 'Spania', zh: '西班牙' },
  XX: { de: 'Anderes Land', it: 'Altro paese', es: 'Otro país', sv: 'Annat land', nb: 'Annet land', zh: '其他地區' }
};
const REGIONS = [
  ['FR', 'France', 'France', 'fr', 'EUR', 'tenth', 'hundredth', 'sport'],
  ['BE', 'Belgique', 'Belgium', 'fr', 'EUR', 'tenth', 'hundredth', 'sport'],
  ['CH', 'Suisse', 'Switzerland', 'fr', 'CHF', 'tenth', 'hundredth', 'sport'],
  ['GB', 'Royaume-Uni', 'United Kingdom', 'en', 'GBP', 'frac', 'frac', 'turf'],
  ['IE', 'Irlande', 'Ireland', 'en', 'EUR', 'frac', 'frac', 'turf'],
  ['US', 'États-Unis', 'United States', 'en', 'USD', 'frac', 'us', 'turf'],
  ['CA', 'Canada', 'Canada', 'en', 'USD', 'hundredth', 'hundredth', 'sport'],
  ['AU', 'Australie', 'Australia', 'en', 'USD', 'hundredth', 'hundredth', 'turf'],
  ['HK', 'Hong Kong', 'Hong Kong', 'zh', 'HKD', 'tenth', 'hundredth', 'turf'],
  ['SE', 'Suède', 'Sweden', 'sv', 'KR', 'hundredth', 'hundredth', 'turf'],
  ['NO', 'Norvège', 'Norway', 'nb', 'KR', 'hundredth', 'hundredth', 'turf'],
  ['DK', 'Danemark', 'Denmark', 'da', 'KR', 'hundredth', 'hundredth', 'turf'],
  ['DE', 'Allemagne', 'Germany', 'de', 'EUR', 'tenth', 'hundredth', 'sport'],
  ['IT', 'Italie', 'Italy', 'it', 'EUR', 'hundredth', 'hundredth', 'sport'],
  ['ES', 'Espagne', 'Spain', 'es', 'EUR', 'hundredth', 'hundredth', 'sport'],
  ['XX', 'Autre pays', 'Other country', 'en', 'EUR', 'hundredth', 'hundredth', 'sport']
].map(([code, fr, en, lang, cur, turf, sport, vol]) => ({ code, name: Object.assign({ fr, en }, REG_NAMES[code]), lang, cur, turf, sport, vol }));
const regOf = c => REGIONS.find(x => x.code === c) || REGIONS[0];
/* 1.39 : « 18+ · Jeu responsable ». Ligne d'aide nationale selon la Région (vérifiée le 15/12/2026). age : âge légal du pari
   (21 ans dans la plupart des États américains, 19 dans la plupart des provinces canadiennes). Sans numéro sûr : site seul. */
const RG_HELP = {
  FR: { n: 'Joueurs Info Service', tel: '09 74 75 13 13', dial: '0974751313', web: 'joueurs-info-service.fr' },
  BE: { n: 'Aide aux joueurs', web: 'aide-aux-joueurs.be' },
  CH: { n: 'SOS Jeu', tel: '0800 040 080', dial: '0800040080', web: 'sos-jeu.ch' },
  GB: { n: 'National Gambling Helpline (GamCare)', tel: '0808 8020 133', dial: '08088020133', web: 'gamcare.org.uk' },
  IE: { n: 'Gambling Care', tel: '1800 936 725', dial: '1800936725', web: 'gamblingcare.ie' },
  US: { n: 'National Problem Gambling Helpline', tel: '1-800-MY-RESET', dial: '18006973738', web: 'ncpgambling.org', age: 21 },
  CA: { n: 'Responsible Gambling Council', web: 'responsiblegambling.org', age: 19 },
  AU: { n: 'Gambling Help Online', tel: '1800 858 858', dial: '1800858858', web: 'gamblinghelponline.org.au' },
  HK: { n: { en: 'Gambling Counselling Hotline (Ping Wo Fund)', zh: '平和基金 戒賭輔導熱線' }, tel: '1834 633', dial: '1834633' },
  SE: { n: 'Stödlinjen', tel: '020-81 91 00', dial: '020819100', web: 'stodlinjen.se' },
  NO: { n: 'Hjelpelinjen', tel: '800 800 40', dial: '80080040', web: 'hjelpelinjen.no' },
  DK: { n: 'StopSpillet', tel: '70 22 28 25', dial: '70222825', web: 'stopspillet.dk' },
  DE: { n: 'BIÖG Beratungstelefon Glücksspielsucht', tel: '0800 1 37 27 00', dial: '08001372700', web: 'check-dein-spiel.de' },
  IT: { n: 'Telefono Verde Nazionale (ISS)', tel: '800 558 822', dial: '800558822', web: 'usciredalgioco.iss.it' },
  ES: { n: 'FEJAR', tel: '900 200 225', dial: '900200225', web: 'jugarbien.es' },
  XX: { n: 'Gambling Therapy', web: 'gamblingtherapy.org' }
};
const RG_TX = {
  fr: { t: 'Jeu responsable', line: 'Besoin d’aide ?', age: n => `Interdit aux moins de ${n} ans.`, msg: 'Jouer comporte des risques : endettement, isolement, dépendance.', k: 'Besoin d’aide ? Gratuit et anonyme.', call: 'Appeler', calc: 'Equilibet ne prend aucun pari : c’est une calculatrice. Fixe-toi une limite et fais des pauses.', c: r => `Ligne d’aide · ${r}` },
  en: { t: 'Responsible gambling', line: 'Need help?', age: n => `Strictly ${n}+ only.`, msg: 'Gambling can be addictive. Only bet what you can afford to lose.', k: 'Need help? Free and confidential.', call: 'Call', calc: 'Equilibet takes no bets: it’s only a calculator. Set yourself a limit and take breaks.', c: r => `Helpline · ${r}` },
  de: { t: 'Verantwortungsvolles Spielen', line: 'Brauchst du Hilfe?', age: n => `Erst ab ${n} Jahren.`, msg: 'Glücksspiel kann süchtig machen. Setze nur, was du verlieren kannst.', k: 'Brauchst du Hilfe? Kostenlos und anonym.', call: 'Anrufen', calc: 'Equilibet nimmt keine Wetten an, es ist nur ein Rechner. Setz dir ein Limit und mach Pausen.', c: r => `Hilfetelefon · ${r}` },
  it: { t: 'Gioco responsabile', line: 'Hai bisogno di aiuto?', age: n => `Vietato ai minori di ${n} anni.`, msg: 'Il gioco può causare dipendenza. Punta solo ciò che puoi permetterti di perdere.', k: 'Hai bisogno di aiuto? Gratuito e anonimo.', call: 'Chiama', calc: 'Equilibet non accetta scommesse: è solo una calcolatrice. Datti un limite e fai delle pause.', c: r => `Linea di aiuto · ${r}` },
  es: { t: 'Juego responsable', line: '¿Necesitas ayuda?', age: n => `Prohibido a menores de ${n} años.`, msg: 'El juego puede crear adicción. Apuesta solo lo que puedas permitirte perder.', k: '¿Necesitas ayuda? Gratis y confidencial.', call: 'Llamar', calc: 'Equilibet no acepta apuestas: es solo una calculadora. Ponte un límite y haz pausas.', c: r => `Línea de ayuda · ${r}` },
  sv: { t: 'Ansvarsfullt spelande', line: 'Behöver du hjälp?', age: n => `${n}-årsgräns.`, msg: 'Spel kan vara beroendeframkallande. Spela bara för pengar du har råd att förlora.', k: 'Behöver du hjälp? Gratis och anonymt.', call: 'Ring', calc: 'Equilibet tar inte emot spel, det är bara en räknare. Sätt en gräns och ta pauser.', c: r => `Stödlinje · ${r}` },
  nb: { t: 'Ansvarlig spill', line: 'Trenger du hjelp?', age: n => `${n}-årsgrense.`, msg: 'Pengespill kan være avhengighetsskapende. Spill bare for penger du har råd til å tape.', k: 'Trenger du hjelp? Gratis og anonymt.', call: 'Ring', calc: 'Equilibet tar ikke imot spill, det er bare en kalkulator. Sett deg en grense og ta pauser.', c: r => `Hjelpelinje · ${r}` },
  zh: { t: '負責任博彩', line: '需要協助？', age: n => `只限${n}歲或以上人士。`, msg: '賭博可導致上癮。只投注你能承擔損失的金額。', k: '需要協助？免費及保密。', call: '致電', calc: 'Equilibet 不接受任何投注，只是一個計算機。請為自己設定上限，並適時休息。', c: r => `求助熱線 · ${r}` }
};
function rgText() {
  const R = RG_TX[S.lang] || RG_TX.en, h = RG_HELP[S.reg] || RG_HELP.XX, age = (h.age || 18) + '+';
  const name = typeof h.n === 'string' ? h.n : (h.n[S.lang] || h.n.en), reg = regOf(S.reg), rn = reg.name[S.lang] || reg.name.en;
  ['rgAge1', 'rgAge2', 'rgAge3', 'rgAge4'].forEach(id => { $(id).textContent = age; });
  $('rgLineTxt').innerHTML = '';
  $('rgLineTxt').append(R.t + ' · ', Object.assign(document.createElement('u'), { textContent: R.line }));
  $('rgLine').setAttribute('aria-label', age + ' · ' + R.t + ' · ' + R.line); $('rgHead').setAttribute('aria-label', age + ' · ' + R.t); $('rgHead').title = age + ' · ' + R.t;
  $('rgBtnT').textContent = R.t; $('rgBtnS').textContent = name + (h.tel ? ' · ' + h.tel : '');
  $('rgTitle').textContent = R.t; $('rgAgeTxt').textContent = R.age(h.age || 18); $('rgMsg').textContent = R.msg;
  $('rgHelpK').textContent = R.k; $('rgName').textContent = name; $('rgCountry').textContent = R.c(rn);
  $('rgCall').hidden = !h.tel; if (h.tel) { $('rgCall').href = 'tel:' + h.dial; $('rgTel').textContent = R.call + ' ' + h.tel; }
  $('rgWeb').hidden = !h.web; if (h.web) { $('rgWeb').href = 'https://' + h.web; $('rgWebT').textContent = h.web; }
  $('rgCalc').textContent = R.calc; $('rgClose').setAttribute('aria-label', t().close);
}
const CURS = { EUR: '€', GBP: '£', USD: '$', KR: 'kr', CHF: 'CHF', HKD: 'HK$' };
const ODDS_FMTS = ['tenth', 'hundredth', 'frac', 'us'];
const LANG_OF = { zh: 'HK', yue: 'HK', fr: 'FR', sv: 'SE', nb: 'NO', nn: 'NO', no: 'NO', da: 'DK', de: 'DE', it: 'IT', es: 'ES' };
function detectRegion() {
  let tag = 'fr-FR';
  try { tag = (navigator.languages && navigator.languages[0]) || navigator.language || tag; } catch (e) {}
  const parts = String(tag).split(/[-_]/), lg = parts[0].toLowerCase();
  const rg = (parts.slice(1).find(x => /^[A-Za-z]{2}$/.test(x)) || '').toUpperCase();
  const code = rg && rg !== 'XX' && REGIONS.some(x => x.code === rg) ? rg : (LANG_OF[lg] || 'XX');
  return { code, lang: LANG_UI[lg] || 'en' };
}
let REG = 'FR';  // région utilisée pour les réglages par défaut d'un volet
const volDefaults = v => ({ oddsFmt: regOf(REG)[v === 'sport' ? 'sport' : 'turf'], mode: 'stake', total: '100', target: '', commOn: v !== 'sport', rate: '5', minStake: '', rnd: 'cent' });
const pickVol = o => { const r = {}; VOL_KEYS.forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return r; };
function volState(o, v) {
  const out = Object.assign(volDefaults(v), o ? pickVol(o) : {});
  if (!RNDS.includes(out.rnd)) out.rnd = 'cent';
  if (typeof out.minStake !== 'string') out.minStake = '';
  out.rows = o && Array.isArray(o.rows) && o.rows.length >= 2 ? o.rows.map(r => Object.assign(newRow(), r, { id: ++uid })) : freshRows(v);
  return out;
}
const defaults = () => {
  const d = detectRegion(), g = regOf(d.code);
  REG = g.code;
  /* 1.76 (Arnaud) : 1er lancement sur Paris sportifs dans tous les pays (avant : le volet de la région, Turf au Royaume-Uni…) */
  return Object.assign({ v: 3, vol: 'sport', reg: g.code, regAuto: true, lang: d.lang, cur: g.cur, theme: 'system', vfirst: '', vols: {} }, volState(null, 'sport'));
};

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (!s || typeof s !== 'object') return null;
    /* 1.73 : volet placé en premier ('' = celui de la région) */
    const vfirst = s.vfirst === 'sport' || s.vfirst === 'turf' ? s.vfirst : '';
    const vol = s.vol === 'sport' ? 'sport' : 'turf';
    let vols;
    if (s.v >= 3 && s.vols && typeof s.vols === 'object') vols = s.vols;
    else {
      /* v1 et v2 (jusqu'à la 1.6.2) : réglages à plat = volet Turf. Maquette Sport (aperçus) : volet affiché à plat, l'autre dans vols. */
      if (!Array.isArray(s.rows) || s.rows.length < 2) return null;
      const flat = pickVol(s);
      if (!(s.v >= 2)) { s.lang = 'fr'; while (flat.rows.length < defRows('turf')) flat.rows.push(newRow()); }
      vols = {};
      if (s.vols && typeof s.vols === 'object') ['turf', 'sport'].forEach(v => { if (s.vols[v]) vols[v] = Object.assign({ mode: s.mode, total: s.total, target: s.target, commOn: s.commOn, rate: s.rate }, s.vols[v]); });
      vols[vol] = flat;
    }
    /* jusqu'à la 1.8 : pas de région enregistrée, les réglages par défaut restent ceux de la France */
    const reg = REGIONS.some(x => x.code === s.reg) ? s.reg : 'FR';
    REG = reg;
    ['turf', 'sport'].forEach(v => { if (vols[v] && !ODDS_FMTS.includes(vols[v].oddsFmt)) delete vols[v].oddsFmt; });
    return Object.assign({ v: 3, vol, reg, regAuto: !!s.regAuto && REGIONS.some(x => x.code === s.reg), lang: LC[s.lang] ? s.lang : 'fr', cur: CURS[s.cur] ? s.cur : 'EUR', theme: s.theme === 'light' || s.theme === 'dark' ? s.theme : 'system', vfirst, vols }, volState(vols[vol], vol));
  } catch (e) { return null; }
}
/* premier lancement : rien d'enregistré et présentation jamais vue */
const TOUR_NEW = (() => { try { return !localStorage.getItem(KEY) && !localStorage.getItem('wanaturf.tour'); } catch (e) { return false; } })();
let S = load() || defaults();
const sp = () => S.vol === 'sport';
/* 1.73 (demande d'Arnaud) : volet placé en premier (à gauche dans la barre du bas et dans l'en-tête du PC) : choisi dans les Réglages
   (« Volet en premier »), sinon Paris sportifs (1.76 : dans tous les pays ; avant, celui de la région).
   Les deux volets restent toujours affichés (masquer un volet : refusé par Arnaud, le micro doit rester en bas au milieu).
   On rouvre toujours sur le dernier volet utilisé. */
const firstVol = () => S.vfirst || 'sport';  // 1.76 (Arnaud) : Paris sportifs en premier par défaut dans tous les pays, téléphone et PC
const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify({ v: 3, vol: S.vol, reg: S.reg, regAuto: S.regAuto, lang: S.lang, cur: S.cur, theme: S.theme, vfirst: S.vfirst, vols: Object.assign({}, S.vols, { [S.vol]: pickVol(S) }) })); } catch (e) {}
};

const $ = id => document.getElementById(id);
const t = () => TX[S.lang];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dec = s => lc().dc === ',' ? s.replace('.', ',') : s;
const label = (r, i) => S.vol === 'sport' ? ((r.name || '').trim() || t().outcome + ' ' + (i + 1)) : (r.num || String(i + 1));

function money(x, signed) {
  const s = Math.abs(x).toFixed(2);
  const neg = x < 0 && s !== '0.00', plus = signed && x > 0 && s !== '0.00';
  let [a, b] = s.split('.');
  a = a.replace(/\B(?=(\d{3})+(?!\d))/g, lc().gs);
  const sym = CURS[S.cur] || '€';
  const body = symPre() ? `${sym}${S.cur === 'CHF' ? '\u00a0' : ''}${a}${lc().dc}${b}` : `${a}${lc().dc}${b}\u00a0${sym}`;
  return (neg ? '−' : plus ? '+' : '') + body;
}
/* symbole devant le montant : en anglais et en chinois, sauf pour kr */
const symPre = () => !!lc().pre && S.cur !== 'KR';
/* arrondi des mises (1.10), réglé par volet : centime, moyen, gros ; kr et HK$ comptent en unités (1 et 10) */
const stepOf = k => { const big = S.cur === 'KR' || S.cur === 'HKD'; return k === 'mid' ? (big ? 1 : 0.1) : k === 'big' ? (big ? 10 : 1) : 0.01; };
const stepVal = () => stepOf(S.rnd);
const amt = x => money(x).replace(/[.,]00(?=\D|$)/, '');  // « 1 £ », « 0,10 £ »
const minVal = () => WTEngine.parseNum(S.minStake) || 0;
const plain = s => s.replace(/−/g, '-').replace(/[  ]/g, ' ');
const odd3 = x => dec(x.toFixed(3));
const pct = x => t().pct(dec((x * 100).toFixed(1)));
const clothOf = n => CLOTH[((parseInt(n, 10) || 1) - 1) % CLOTH.length];

