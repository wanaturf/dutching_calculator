/* ===== Essai « dicter la liste » (branche d'essai, pas encore validé) =====
   Le bouton micro ouvre un panneau : la phrase dictée (ou tapée, ou dictée avec le micro du clavier) est lue par parseVoice(),
   qui ne fait que remplir les champs (numéro ou nom, cote, mise totale ou gain visé). Aucun calcul nouveau : le moteur reçoit
   les mêmes champs que si on les avait tapés. La reconnaissance vocale est celle du navigateur (Web Speech API). */
const VC_TX = {
  fr: { btn: 'Dicter la liste', title: 'Dicter la liste', listen: 'Je t’écoute…', tap: 'Touche le micro et dis ta liste.', again: 'Touche le micro pour recommencer, ou corrige le texte.',
    none: 'Ce navigateur ne propose pas la dictée. Touche le texte puis le micro de ton clavier.', offline: 'Pas de connexion : la dictée du navigateur a besoin d’internet. Le micro du clavier peut marcher.',
    denied: 'Micro refusé. Autorise le micro pour ce site dans les réglages du navigateur.', silent: 'Je n’ai rien entendu. Touche le micro et réessaie.', fail: 'La dictée a échoué. Réessaie, ou tape la phrase.',
    ph: 'Ta phrase s’affiche ici. Tu peux aussi la taper ou la corriger.', fill: n => n ? `Remplir la liste (${n})` : 'Remplir la liste', miss: w => `Pas compris : « ${w} »`, filled: n => `Liste remplie (${n})`,
    stake: 'Mise', target: 'Gain visé', mic: 'Écouter', stop: 'Arrêter',
    ex: { turf: { tenth: 'numéro 3 à 4,5, numéro 7 à 12, mise 100', hundredth: 'numéro 3 à 4,25, numéro 7 à 12, mise 100', frac: 'numéro 3 à 5 contre 2, numéro 7 à 9 contre 4, mise 20', us: 'numéro 3 à plus 250, numéro 7 à plus 900, mise 50' },
      sport: { tenth: 'PSG 2,1, nul 3,4, Marseille 3,6, mise 50', hundredth: 'PSG 2,10, nul 3,40, Marseille 3,60, mise 50', frac: 'PSG 11 contre 10, nul 12 contre 5, Marseille 13 contre 5, mise 50', us: 'PSG plus 110, nul plus 240, Marseille plus 260, mise 50' } } },
  en: { btn: 'Dictate the list', title: 'Dictate the list', listen: 'Listening…', tap: 'Tap the mic and say your list.', again: 'Tap the mic to start again, or edit the text.',
    none: 'This browser has no dictation. Tap the text, then the mic on your keyboard.', offline: 'No connection: browser dictation needs the internet. Your keyboard mic may still work.',
    denied: 'Microphone blocked. Allow it for this site in your browser settings.', silent: 'I didn’t hear anything. Tap the mic and try again.', fail: 'Dictation failed. Try again, or type the sentence.',
    ph: 'Your sentence appears here. You can also type or edit it.', fill: n => n ? `Fill the list (${n})` : 'Fill the list', miss: w => `Not understood: “${w}”`, filled: n => `List filled (${n})`,
    stake: 'Stake', target: 'Target', mic: 'Listen', stop: 'Stop',
    ex: { turf: { tenth: 'number 3 at 4.5, number 7 at 12, stake 100', hundredth: 'number 3 at 4.25, number 7 at 12, stake 100', frac: 'number 3 at 5 to 2, number 7 at 9 to 4, stake 20', us: 'number 3 at plus 250, number 7 at plus 900, stake 50' },
      sport: { tenth: 'Arsenal 2.1, draw 3.4, Chelsea 3.6, stake 50', hundredth: 'Arsenal 2.10, draw 3.40, Chelsea 3.60, stake 50', frac: 'Arsenal 11 to 10, draw 12 to 5, Chelsea 13 to 5, stake 50', us: 'Arsenal plus 110, draw plus 240, Chelsea plus 260, stake 50' } } },
  de: { btn: 'Liste diktieren', title: 'Liste diktieren', listen: 'Ich höre zu…', tap: 'Tippe aufs Mikrofon und sprich deine Liste.', again: 'Tippe aufs Mikrofon, um neu zu beginnen, oder korrigiere den Text.',
    none: 'Dieser Browser bietet kein Diktat. Tippe auf den Text und dann aufs Mikrofon der Tastatur.', offline: 'Keine Verbindung: Das Diktat des Browsers braucht Internet. Das Mikrofon der Tastatur kann noch gehen.',
    denied: 'Mikrofon blockiert. Erlaube es für diese Seite in den Browsereinstellungen.', silent: 'Ich habe nichts gehört. Tippe aufs Mikrofon und versuche es erneut.', fail: 'Das Diktat ist fehlgeschlagen. Versuche es erneut oder tippe den Satz.',
    ph: 'Dein Satz erscheint hier. Du kannst ihn auch tippen oder korrigieren.', fill: n => n ? `Liste füllen (${n})` : 'Liste füllen', miss: w => `Nicht verstanden: „${w}“`, filled: n => `Liste gefüllt (${n})`,
    stake: 'Einsatz', target: 'Zielgewinn', mic: 'Zuhören', stop: 'Stopp',
    ex: { turf: { tenth: 'Nummer 3 auf 4,5, Nummer 7 auf 12, Einsatz 100', hundredth: 'Nummer 3 auf 4,25, Nummer 7 auf 12, Einsatz 100', frac: 'Nummer 3 auf 5/2, Nummer 7 auf 9/4, Einsatz 20', us: 'Nummer 3 auf plus 250, Nummer 7 auf plus 900, Einsatz 50' },
      sport: { tenth: 'Bayern 2,1, Unentschieden 3,4, Dortmund 3,6, Einsatz 50', hundredth: 'Bayern 2,10, Unentschieden 3,40, Dortmund 3,60, Einsatz 50', frac: 'Bayern 11/10, Unentschieden 12/5, Dortmund 13/5, Einsatz 50', us: 'Bayern plus 110, Unentschieden plus 240, Dortmund plus 260, Einsatz 50' } } },
  it: { btn: 'Detta la lista', title: 'Detta la lista', listen: 'Ti ascolto…', tap: 'Tocca il microfono e di’ la tua lista.', again: 'Tocca il microfono per ricominciare, o correggi il testo.',
    none: 'Questo browser non offre la dettatura. Tocca il testo, poi il microfono della tastiera.', offline: 'Nessuna connessione: la dettatura del browser richiede internet. Il microfono della tastiera può funzionare.',
    denied: 'Microfono bloccato. Consentilo per questo sito nelle impostazioni del browser.', silent: 'Non ho sentito nulla. Tocca il microfono e riprova.', fail: 'La dettatura non è riuscita. Riprova, o scrivi la frase.',
    ph: 'La tua frase appare qui. Puoi anche scriverla o correggerla.', fill: n => n ? `Riempi la lista (${n})` : 'Riempi la lista', miss: w => `Non capito: «${w}»`, filled: n => `Lista riempita (${n})`,
    stake: 'Puntata', target: 'Vincita', mic: 'Ascolta', stop: 'Ferma',
    ex: { turf: { tenth: 'numero 3 a 4,5, numero 7 a 12, puntata 100', hundredth: 'numero 3 a 4,25, numero 7 a 12, puntata 100', frac: 'numero 3 a 5/2, numero 7 a 9/4, puntata 20', us: 'numero 3 a più 250, numero 7 a più 900, puntata 50' },
      sport: { tenth: 'Inter 2,1, pareggio 3,4, Milan 3,6, puntata 50', hundredth: 'Inter 2,10, pareggio 3,40, Milan 3,60, puntata 50', frac: 'Inter 11/10, pareggio 12/5, Milan 13/5, puntata 50', us: 'Inter più 110, pareggio più 240, Milan più 260, puntata 50' } } },
  es: { btn: 'Dictar la lista', title: 'Dictar la lista', listen: 'Te escucho…', tap: 'Toca el micrófono y di tu lista.', again: 'Toca el micrófono para empezar de nuevo, o corrige el texto.',
    none: 'Este navegador no ofrece dictado. Toca el texto y luego el micrófono del teclado.', offline: 'Sin conexión: el dictado del navegador necesita internet. El micrófono del teclado puede funcionar.',
    denied: 'Micrófono bloqueado. Permítelo para este sitio en los ajustes del navegador.', silent: 'No he oído nada. Toca el micrófono y vuelve a intentarlo.', fail: 'El dictado ha fallado. Inténtalo de nuevo o escribe la frase.',
    ph: 'Tu frase aparece aquí. También puedes escribirla o corregirla.', fill: n => n ? `Rellenar la lista (${n})` : 'Rellenar la lista', miss: w => `No entendido: «${w}»`, filled: n => `Lista rellenada (${n})`,
    stake: 'Apuesta', target: 'Ganancia', mic: 'Escuchar', stop: 'Parar',
    ex: { turf: { tenth: 'número 3 a 4,5, número 7 a 12, apuesta 100', hundredth: 'número 3 a 4,25, número 7 a 12, apuesta 100', frac: 'número 3 a 5/2, número 7 a 9/4, apuesta 20', us: 'número 3 a más 250, número 7 a más 900, apuesta 50' },
      sport: { tenth: 'Madrid 2,1, empate 3,4, Barça 3,6, apuesta 50', hundredth: 'Madrid 2,10, empate 3,40, Barça 3,60, apuesta 50', frac: 'Madrid 11/10, empate 12/5, Barça 13/5, apuesta 50', us: 'Madrid más 110, empate más 240, Barça más 260, apuesta 50' } } },
  sv: { btn: 'Diktera listan', title: 'Diktera listan', listen: 'Jag lyssnar…', tap: 'Tryck på mikrofonen och säg din lista.', again: 'Tryck på mikrofonen för att börja om, eller rätta texten.',
    none: 'Den här webbläsaren har ingen diktering. Tryck på texten och sedan på tangentbordets mikrofon.', offline: 'Ingen anslutning: webbläsarens diktering kräver internet. Tangentbordets mikrofon kan fungera.',
    denied: 'Mikrofonen är blockerad. Tillåt den för sidan i webbläsarens inställningar.', silent: 'Jag hörde ingenting. Tryck på mikrofonen och försök igen.', fail: 'Dikteringen misslyckades. Försök igen eller skriv meningen.',
    ph: 'Din mening visas här. Du kan också skriva eller rätta den.', fill: n => n ? `Fyll listan (${n})` : 'Fyll listan', miss: w => `Inte förstått: ”${w}”`, filled: n => `Listan ifylld (${n})`,
    stake: 'Insats', target: 'Vinstmål', mic: 'Lyssna', stop: 'Stoppa',
    ex: { turf: { tenth: 'nummer 3 på 4,5, nummer 7 på 12, insats 100', hundredth: 'nummer 3 på 4,25, nummer 7 på 12, insats 100', frac: 'nummer 3 på 5/2, nummer 7 på 9/4, insats 20', us: 'nummer 3 på plus 250, nummer 7 på plus 900, insats 50' },
      sport: { tenth: 'AIK 2,1, oavgjort 3,4, Malmö 3,6, insats 50', hundredth: 'AIK 2,10, oavgjort 3,40, Malmö 3,60, insats 50', frac: 'AIK 11/10, oavgjort 12/5, Malmö 13/5, insats 50', us: 'AIK plus 110, oavgjort plus 240, Malmö plus 260, insats 50' } } },
  nb: { btn: 'Dikter listen', title: 'Dikter listen', listen: 'Jeg lytter…', tap: 'Trykk på mikrofonen og si listen din.', again: 'Trykk på mikrofonen for å begynne på nytt, eller rett teksten.',
    none: 'Denne nettleseren har ikke diktering. Trykk på teksten og så på mikrofonen på tastaturet.', offline: 'Ingen tilkobling: nettleserens diktering trenger internett. Mikrofonen på tastaturet kan fungere.',
    denied: 'Mikrofonen er blokkert. Tillat den for siden i nettleserens innstillinger.', silent: 'Jeg hørte ingenting. Trykk på mikrofonen og prøv igjen.', fail: 'Dikteringen mislyktes. Prøv igjen eller skriv setningen.',
    ph: 'Setningen din vises her. Du kan også skrive eller rette den.', fill: n => n ? `Fyll listen (${n})` : 'Fyll listen', miss: w => `Ikke forstått: «${w}»`, filled: n => `Listen fylt (${n})`,
    stake: 'Innsats', target: 'Gevinstmål', mic: 'Lytt', stop: 'Stopp',
    ex: { turf: { tenth: 'nummer 3 på 4,5, nummer 7 på 12, innsats 100', hundredth: 'nummer 3 på 4,25, nummer 7 på 12, innsats 100', frac: 'nummer 3 på 5/2, nummer 7 på 9/4, innsats 20', us: 'nummer 3 på pluss 250, nummer 7 på pluss 900, innsats 50' },
      sport: { tenth: 'Brann 2,1, uavgjort 3,4, Molde 3,6, innsats 50', hundredth: 'Brann 2,10, uavgjort 3,40, Molde 3,60, innsats 50', frac: 'Brann 11/10, uavgjort 12/5, Molde 13/5, innsats 50', us: 'Brann pluss 110, uavgjort pluss 240, Molde pluss 260, innsats 50' } } },
  zh: { btn: '口述清單', title: '口述清單', listen: '正在聆聽…', tap: '按咪高峰，說出你的清單。', again: '按咪高峰重新開始，或修改文字。',
    none: '這個瀏覽器不支援口述。請按文字，再用鍵盤上的咪高峰。', offline: '沒有網絡：瀏覽器的口述需要上網。鍵盤的咪高峰或可使用。',
    denied: '咪高峰被封鎖。請在瀏覽器設定中允許此網站使用。', silent: '聽不到聲音。請按咪高峰再試。', fail: '口述失敗。請再試，或直接輸入句子。',
    ph: '你的句子會顯示在這裡，也可以輸入或修改。', fill: n => n ? `填入清單（${n}）` : '填入清單', miss: w => `未能理解：「${w}」`, filled: n => `已填入清單（${n}）`,
    stake: '投注額', target: '目標盈利', mic: '聆聽', stop: '停止',
    ex: { turf: { tenth: '3號 4.5，7號 12，投注 100', hundredth: '3號 4.25，7號 12，投注 100', frac: '3號 5/2，7號 9/4，投注 20', us: '3號 +250，7號 +900，投注 50' },
      sport: { tenth: '傑志 2.1，和局 3.4，東方 3.6，投注 50', hundredth: '傑志 2.10，和局 3.40，東方 3.60，投注 50', frac: '傑志 11/10，和局 12/5，東方 13/5，投注 50', us: '傑志 +110，和局 +240，東方 +260，投注 50' } } }
};
const ICON_MIC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const ICON_STOP = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
/* mots des nombres (FR et EN) : la reconnaissance écrit d'habitude des chiffres, mais pas toujours (« numéro un », « five to two ») */
const VC_NUM = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
  vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, septante: 70, huitante: 80, octante: 80, nonante: 90, cent: 100, cents: 100, mille: 1000,
  one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000 };
const VC_KW = {
  sel: ['numero', 'num', 'no', 'n', 'nr', 'cheval', 'partant', 'number', 'horse', 'runner', 'nummer', 'pferd', 'cavallo', 'caballo', 'hast', 'hest', '號', '号'],
  at: ['a', 'at', 'cote', 'cotes', 'odds', 'price', '@', 'auf', 'quote', 'quota', 'cuota', 'pa', '賠率'],
  join: ['contre', 'sur', 'to', 'contra'],
  even: ['evens', 'even', 'evs', 'evans'],
  stake: ['mise', 'mises', 'miser', 'mets', 'total', 'totale', 'stake', 'stakes', 'bet', 'budget', 'einsatz', 'gesamteinsatz', 'puntata', 'posta', 'apuesta', 'importe', 'insats', 'innsats', '投注', '投注額'],
  target: ['gain', 'gains', 'gagner', 'objectif', 'cible', 'target', 'win', 'profit', 'gewinn', 'zielgewinn', 'vincita', 'ganancia', 'vinst', 'vinstmal', 'gevinst', 'gevinstmal', '目標', '盈利'],
  cur: ['€', '£', '$', 'euro', 'euros', 'livre', 'livres', 'pound', 'pounds', 'quid', 'dollar', 'dollars', 'kr', 'couronne', 'couronnes', 'krona', 'kronor', 'krone', 'kroner', 'franc', 'francs', 'franken', 'chf', 'hkd', '元', '港元', '蚊'],
  skip: ['le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'et', 'puis', 'ensuite', 'avec', 'pour', 'je', 'veux', 'vise', 'visee', 'the', 'and', 'then', 'with', 'for', 'of', 'i', 'want', 'my', 'ma', 'mon', 'un', 'une', 'a', 'an', 'est', 'is', 'match', 'on', 'der', 'die', 'das', 'und', 'mit', 'il', 'con', 'el', 'y', 'och', 'og', 'med'],
  plus: ['plus', 'pluss', 'piu', 'mas', '+'], minus: ['moins', 'minus', 'meno', 'menos', '-']
};
const vcKey = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const vcIs = (k, list) => VC_KW[list].includes(k);
/* découpe et met en forme : chaque élément est { k: type, v, a, b, w (mot d'origine) } */
function vcTokens(text, lang) {
  let s = ' ' + String(text || '') + ' ';
  if (lang === 'en' || lang === 'zh') s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');  // 1,000 = mille en anglais
  s = s.replace(/[’']/g, ' ').replace(/[−–—]/g, '-').replace(/\bn\s?[°º]/gi, ' numero ').replace(/[°º]/g, ' ')
    .replace(/(\d)\s*,\s*(?=\d)/g, (m, d) => m.includes(' ') ? d + ' , ' : d + '.')  // 4,5 → 4.5 ; « 4, 7 » reste séparé
    .replace(/(\d)\s+(?:virgule|point)\s+(?=\d)/gi, '$1.')
    .replace(/(\d)\s*\/\s*(\d)/g, '$1/$2')
    .replace(/([€£$@+])/g, ' $1 ').replace(/(^|\s)-(?=\d)/g, '$1- ')
    .replace(/[，、。；：！？「」]/g, ' , ').replace(/([\u3400-\u9fff])(?=[\d+@-])/g, '$1 ').replace(/(\d)(?=[\u3400-\u9fff])/g, '$1 ').replace(/(\d)(號|号|元|蚊)/g, '$1 $2 ').replace(/(號|号)\s*(\d)/g, '$1 $2').replace(/[,;:!?«»"“”„()…]/g, ' ').replace(/(\D)\.(?=\s|$)/g, '$1 ');
  const raw = s.split(/\s+/).filter(Boolean), out = [];
  for (const w of raw) {
    const k = vcKey(w).replace(/\.$/, '');
    let m;
    if ((m = /^(\d+)\/(\d+)$/.exec(k))) out.push({ k: 'frac', a: +m[1], b: +m[2], w });
    else if ((m = /^(\d+)-(\d+)$/.exec(k))) out.push({ k: 'dash', a: +m[1], b: +m[2], w });
    else if (/^\d+(\.\d+)?$/.test(k)) out.push({ k: 'num', v: parseFloat(k), int: !k.includes('.'), w });
    else if (/^\d+(\.\d+)?(€|£|\$|e|k)$/.test(k)) { out.push({ k: 'num', v: parseFloat(k), int: true, w }); out.push({ k: 'cur', w: '' }); }
    else if (k.split('-').every(p => p in VC_NUM) && k !== 'a') out.push(...k.split('-').map(p => ({ k: 'word#', v: VC_NUM[p], p, w })));
    else out.push({ k: 'w', key: k, w });
  }
  /* mots de nombres → nombre (« vingt-deux », « cent cinquante », « one hundred and fifty ») ; « un/une » n'en est un qu'après « numéro », « à », « contre » */
  const t2 = [];
  for (let i = 0; i < out.length; i++) {
    const x = out[i];
    if (x.k !== 'word#') { t2.push(x); continue; }
    const prev = t2[t2.length - 1];
    if ((x.p === 'un' || x.p === 'une') && !(prev && prev.k === 'w' && ['numero', 'a', 'contre', 'sur', 'cote', 'no', 'n'].includes(prev.key))) { t2.push({ k: 'w', key: x.p, w: x.w }); continue; }
    let total = 0, cur = x.v, last = x.v, j = i;
    if (cur === 1000) { total = 1000; cur = 0; }
    while (j + 1 < out.length) {
      let n = out[j + 1], skip = 0;
      if (n.k === 'w' && ['et', 'and'].includes(n.key) && out[j + 2] && out[j + 2].k === 'word#') { n = out[j + 2]; skip = 1; }
      if (n.k !== 'word#') break;
      const v = n.v;
      if (v === 100) { cur = (cur || 1) * 100; }
      else if (v === 1000) { total += (cur || 1) * 1000; cur = 0; }
      else if ((last % 100 === 0 && last >= 100 && v < 100) || (last >= 20 && last % 10 === 0 && v < 10) || (last === 60 && v >= 10 && v < 20) || (last === 80 && v >= 10 && v < 20) || ((cur === 80 || cur === 60) && v < 20)) cur += v;
      else if (last === 4 && v === 20) cur = 80;  // quatre-vingt
      else break;
      last = v; j += 1 + skip;
    }
    t2.push({ k: 'num', v: total + cur, int: true, w: out.slice(i, j + 1).map(o => o.w).join(' ') });
    i = j;
  }
  /* « 5 contre 2 », « 5 to 2 », « evens », « plus 150 », « moins 200 » */
  const t3 = [];
  for (let i = 0; i < t2.length; i++) {
    const x = t2[i], n1 = t2[i + 1], n2 = t2[i + 2];
    if (x.k === 'num' && x.int && n1 && n1.k === 'w' && ['virgule', 'point', 'dot'].includes(n1.key) && n2 && n2.k === 'num' && n2.int) { t2[i + 2] = { k: 'num', v: parseFloat(x.v + '.' + n2.v), int: false, w: x.w + ' ' + n1.w + ' ' + n2.w }; i++; continue; }
    if (x.k === 'num' && x.int && n1 && n1.k === 'w' && vcIs(n1.key, 'join') && n2 && n2.k === 'num' && n2.int && n2.v > 0) { t3.push({ k: 'frac', a: x.v, b: n2.v, w: x.w + ' ' + n1.w + ' ' + n2.w }); i += 2; continue; }
    if (x.k === 'w' && vcIs(x.key, 'even')) { t3.push({ k: 'frac', a: 1, b: 1, w: x.w }); continue; }
    if (x.k === 'w' && (vcIs(x.key, 'plus') || vcIs(x.key, 'minus')) && n1 && n1.k === 'num' && n1.v >= 100) { t3.push({ k: 'us', neg: vcIs(x.key, 'minus'), x: n1.v, w: x.w + n1.w }); i++; continue; }
    if (x.k === 'w' && ['€', '£', '$'].includes(x.w)) { t3.push({ k: 'cur', w: x.w }); continue; }
    if (x.k === 'w') {
      if (vcIs(x.key, 'cur')) t3.push({ k: 'cur', w: x.w });
      else if (vcIs(x.key, 'stake')) t3.push({ k: 'stake', w: x.w });
      else if (vcIs(x.key, 'target')) t3.push({ k: 'target', w: x.w });
      else if (vcIs(x.key, 'sel')) t3.push({ k: 'sel', w: x.w });
      else if (vcIs(x.key, 'at')) t3.push({ k: 'at', w: x.w });
      else if (x.w === ',') t3.push({ k: 'sep', w: x.w });
      else t3.push(x);
      continue;
    }
    t3.push(x);
  }
  return t3;
}
/* valeur décimale d'une cote dictée, selon le format du volet : « 7 » vaut 7/1 en cotes anglaises, « 250 » vaut +250 en américaines */
function vcOdds(x, fmt) {
  if (!x) return null;
  if (x.k === 'frac' || x.k === 'dash') return x.b > 0 && x.a > 0 ? { v: 1 + x.a / x.b, txt: fmt === 'frac' ? x.a + '/' + x.b : null } : null;
  if (x.k === 'us') return { v: x.neg ? 1 + 100 / x.x : 1 + x.x / 100, txt: fmt === 'us' ? (x.neg ? '−' : '+') + x.x : null };
  if (x.k === 'num') {
    if (fmt === 'frac' && x.int && x.v >= 1 && x.v <= 999) return { v: x.v + 1, txt: x.v + '/1' };
    if (fmt === 'us' && x.int && x.v >= 100) return { v: 1 + x.v / 100, txt: '+' + x.v };
    return x.v > 1 ? { v: x.v, txt: null } : null;
  }
  return null;
}
const vcOddsTok = x => x && (x.k === 'num' || x.k === 'frac' || x.k === 'us' || x.k === 'dash');
/* phrase → { rows: [{ lab, odds (texte au format du volet), v }], total, target, miss: [mots non compris] } */
function parseVoice(text, o) {
  o = o || {};
  const fmt = o.fmt || S.oddsFmt, sport = (o.vol || S.vol) === 'sport';
  const T = vcTokens(text, o.lang || S.lang), used = new Array(T.length).fill(false), res = { rows: [], total: null, target: null, miss: [] };
  const amt = (i, key) => {  // « mise 100 », « mise totale de 100 € », « gain visé 50 »
    let j = i + 1;
    while (T[j] && (T[j].k === 'stake' || T[j].k === 'target' || T[j].k === 'cur' || T[j].k === 'at' || (T[j].k === 'w' && vcIs(T[j].key, 'skip')))) j++;
    if (T[j] && T[j].k === 'num') { res[key] = T[j].v; for (let q = i; q <= j; q++) used[q] = true; if (T[j + 1] && T[j + 1].k === 'cur') used[j + 1] = true; return true; }
    return false;
  };
  for (let i = 0; i < T.length; i++) {
    if (T[i].k === 'stake' && amt(i, 'total')) res.target = null;
    else if (T[i].k === 'target' && amt(i, 'target')) res.total = null;
  }
  for (let i = 0; i < T.length; i++) {  // « … 100 euros » sans le mot « mise »
    if (!used[i] && T[i].k === 'num' && T[i + 1] && T[i + 1].k === 'cur' && res.total == null && res.target == null) { res.total = T[i].v; used[i] = used[i + 1] = true; }
  }
  const push = (lab, x, from, to) => {
    const c = vcOdds(x, fmt);
    for (let q = from; q <= to; q++) used[q] = true;
    if (!c || !(c.v >= 1.01 && c.v <= 1000)) { res.miss.push(T.slice(from, to + 1).map(z => z.w).join(' ')); return; }
    res.rows.push({ lab, odds: c.txt || oddsText(c.v, fmt), v: c.v });
  };
  let name = [], nameFrom = -1;
  for (let i = 0; i < T.length; i++) {
    if (used[i]) { if (sport && name.length) { res.miss.push(name.join(' ')); name = []; } continue; }
    const x = T[i];
    if (x.k === 'sep' || x.k === 'cur' || (x.k === 'w' && vcIs(x.key, 'skip') && !(sport && name.length))) { used[i] = true; continue; }
    if (!sport) {
      // Turf : [numéro] N [à] cote
      let j = i, lab = '';
      if (x.k === 'sel') j++;
      const n = T[j];
      if (n && n.k === 'num' && n.int && n.v >= 1 && n.v <= 99 && !used[j]) {
        let k = j + 1;
        while (T[k] && (T[k].k === 'at' || T[k].k === 'sel' || (T[k].k === 'w' && vcIs(T[k].key, 'skip')))) k++;
        if (vcOddsTok(T[k]) && !used[k] && (k > j + 1 || x.k === 'sel' || T[k].k !== 'num' || true)) { lab = String(n.v); push(lab, T[k], i, k); i = k; continue; }
        if (x.k === 'sel') { res.miss.push(T.slice(i, k).map(z => z.w).join(' ')); for (let q = i; q < k; q++) used[q] = true; i = k - 1; continue; }
      }
      if (x.k === 'at' && vcOddsTok(T[i + 1])) { push('', T[i + 1], i, i + 1); i++; continue; }
      if (vcOddsTok(x)) { push('', x, i, i); continue; }
      res.miss.push(x.w); used[i] = true; continue;
    }
    // Sport : nom [à] cote ; « 1 », « 2 » ou un score « 2-1 » servent de nom s'ils sont suivis de « à » et d'une cote
    if (x.k === 'w' || x.k === 'sel' || x.k === 'target' || x.k === 'stake') { if (!name.length) nameFrom = i; name.push(x.w); continue; }
    if (vcOddsTok(x)) {
      let k = i + 1;
      while (T[k] && T[k].k === 'at') k++;
      if (!name.length && k > i + 1 && vcOddsTok(T[k])) { const lab = x.k === 'dash' ? x.a + '-' + x.b : x.k === 'frac' ? x.a + '/' + x.b : x.w; push(lab, T[k], i, k); i = k; continue; }
      if (!name.length && x.k === 'dash' && vcOddsTok(T[i + 1])) { push(x.a + '-' + x.b, T[i + 1], i, i + 1); i++; continue; }
      const lab = name.join(' ');
      push(lab ? lab.charAt(0).toUpperCase() + lab.slice(1) : '', x, name.length ? nameFrom : i, i);
      name = []; continue;
    }
    if (x.k === 'at') { used[i] = true; continue; }
    res.miss.push(x.w); used[i] = true;
  }
  if (name.length) res.miss.push(name.join(' '));
  if (sport) res.rows.forEach(r => { if (/^(nul|match nul|draw|x|n)$/i.test(r.lab)) r.lab = /^(draw|x)$/i.test(r.lab) && !(/^x$/i.test(r.lab) && S.lang === 'fr') ? 'Draw' : 'Nul'; });
  return res;
}
/* reconnaissance vocale du navigateur */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let vcRec = null, vcOn = false, vcRes = null, vcErr = '';
const VT = () => VC_TX[S.lang] || VC_TX.en;
function vcLang() {
  const nav = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  if (nav.toLowerCase().startsWith(S.lang)) return nav;
  if (S.lang !== 'en') return (LC[S.lang] || LC.fr).tag;
  return ({ GB: 'en-GB', IE: 'en-IE', US: 'en-US', AU: 'en-AU', CA: 'en-CA', HK: 'en-HK', NZ: 'en-NZ' }[S.reg] || 'en-GB');
}
function vcMsg(txt, err) { $('vcMsg').textContent = txt; $('vcSt').classList.toggle('err', !!err); }
function vcPaintMic() {
  const b = $('vcMic'), V = VT();
  b.disabled = !SR; b.classList.toggle('on', vcOn);
  b.innerHTML = vcOn ? ICON_STOP : ICON_MIC;
  b.setAttribute('aria-label', vcOn ? V.stop : V.mic);
}
function vcStart() {
  const V = VT();
  if (!SR) { vcMsg(V.none, true); return; }
  if (!navigator.onLine) { vcMsg(V.offline, true); return; }
  try { if (vcRec) vcRec.abort(); } catch (e) {}
  vcErr = '';
  const r = new SR(); vcRec = r;
  r.lang = vcLang(); r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onstart = () => { vcOn = true; vcPaintMic(); vcMsg(V.listen); };
  r.onresult = e => { let s = ''; for (let i = 0; i < e.results.length; i++) s += e.results[i][0].transcript; $('vcText').value = s.trim(); vcShow(); };
  r.onerror = e => { vcErr = e.error; vcMsg(e.error === 'not-allowed' ? V.denied : e.error === 'service-not-allowed' || e.error === 'language-not-supported' ? V.none : e.error === 'no-speech' ? V.silent : e.error === 'network' ? V.offline : e.error === 'aborted' ? V.again : V.fail, e.error !== 'aborted'); };
  r.onend = () => { vcOn = false; vcPaintMic(); if (!vcErr) vcMsg(V.again); if (vcRec === r) vcRec = null; };
  try { r.start(); } catch (e) { vcMsg(V.fail, true); }
}
function vcStop() { try { if (vcRec) vcRec.stop(); } catch (e) {} }
function vcShow() {
  const V = VT(), txt = $('vcText').value;
  vcRes = txt.trim() ? parseVoice(txt) : { rows: [], total: null, target: null, miss: [] };
  const sym = CURS[S.cur];
  let h = vcRes.rows.map(r => {
    if (sp()) return `<li><span class="nm">${esc(r.lab || '?')}</span>${esc(r.odds)}</li>`;
    const [bg, fg] = r.lab ? clothOf(r.lab) : ['var(--line)', 'var(--ink)'];
    return `<li><span class="no" style="background:${bg};color:${fg}">${esc(r.lab || '?')}</span>${esc(r.odds)}</li>`;
  }).join('');
  if (vcRes.total != null) h += `<li class="amt">${esc(V.stake)} ${esc(money(vcRes.total))}</li>`;
  if (vcRes.target != null) h += `<li class="amt">${esc(V.target)} ${esc(money(vcRes.target))}</li>`;
  $('vcList').innerHTML = h;
  $('vcMiss').hidden = !vcRes.miss.length;
  $('vcMiss').textContent = vcRes.miss.length ? V.miss(vcRes.miss.join(' · ')) : '';
  $('vcGo').textContent = V.fill(vcRes.rows.length);
  $('vcGo').disabled = !vcRes.rows.length && vcRes.total == null && vcRes.target == null;
}
function openVoice() {
  closeMenus(); closeWin();
  const V = VT();
  $('vcTitle').textContent = V.title; $('vcClose').setAttribute('aria-label', t().close || 'Close');
  $('vcText').placeholder = V.ph; $('vcText').value = '';
  const q = { fr: ['« ', ' »'], de: ['„', '“'], it: ['«', '»'], es: ['«', '»'], nb: ['«', '»'], sv: ['”', '”'], zh: ['「', '」'] }[S.lang] || ['“', '”'];
  $('vcEx').textContent = q[0] + V.ex[sp() ? 'sport' : 'turf'][S.oddsFmt] + q[1];
  vcShow(); vcPaintMic();
  $('scrim').hidden = false; $('voiceSheet').hidden = false;
  if (SR && navigator.onLine) vcStart(); else { vcMsg(SR ? V.offline : V.none, true); }
}
function closeVoice() {
  if ($('voiceSheet').hidden) return;
  try { if (vcRec) vcRec.abort(); } catch (e) {}
  vcOn = false; $('voiceSheet').hidden = true; $('scrim').hidden = true;
  $('voiceBtn').focus({ preventScroll: true });
}
function vcFill() {
  if (!vcRes) return;
  const before = JSON.stringify({ rows: S.rows, mode: S.mode, total: S.total, target: S.target }), vol = S.vol, n = vcRes.rows.length;
  if (n) {
    S.rows = vcRes.rows.map(r => Object.assign(newRow(), sp() ? { name: r.lab } : { num: r.lab }, { odds: r.odds }));
    while (S.rows.length < 2) S.rows.push(newRow());
  }
  const num = x => lc().dc === ',' ? String(x).replace('.', ',') : String(x);
  if (vcRes.total != null) { S.mode = 'stake'; S.total = num(vcRes.total); }
  if (vcRes.target != null) { S.mode = 'target'; S.target = num(vcRes.target); }
  closeVoice(); applyStatic(); renderRows(); update();
  toast(VT().filled(n), () => { if (S.vol !== vol) return; const b = JSON.parse(before); S.rows = b.rows.map(r => Object.assign(r, { id: ++uid })); S.mode = b.mode; S.total = b.total; S.target = b.target; applyStatic(); renderRows(); update(); });
}
$('voiceBtn').addEventListener('click', openVoice);
$('vcClose').addEventListener('click', closeVoice);
$('vcMic').addEventListener('click', () => vcOn ? vcStop() : vcStart());
$('vcText').addEventListener('input', vcShow);
$('vcGo').addEventListener('click', vcFill);
$('scrim').addEventListener('click', closeVoice);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('voiceSheet').hidden) closeVoice(); });
window.__parseVoice = parseVoice;  // pour les tests

