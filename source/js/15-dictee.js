/* ===== Dicter la liste (1.40 ; remboursé, décote, mode et commission en 1.43 ; corrections et effacement en 1.45) =====
   Le bouton micro ouvre un panneau : la phrase dictée (ou tapée, ou dictée avec le micro du clavier) est lue par parseVoice(),
   qui ne fait que remplir les champs (numéro ou nom, cote, remboursé, décote, mise fixe ou gain visé et montant, commission).
   Ce qui n'est pas dit reste comme à l'écran. Sans aucune cote dite (« numéro 5 remboursé »), les lignes déjà à l'écran sont modifiées. Aucun calcul nouveau : le moteur reçoit
   les mêmes champs que si on les avait tapés. La reconnaissance vocale est celle du navigateur (Web Speech API). */
const VC_TX = {
  fr: { more: 'Tu peux aussi dire : 5 sélections (ou ajoute 2 lignes, enlève une ligne), le 3 devient le 5, remboursé, décote 30 (ou réduction, cut, moins 30 %), mise fixe ou gain visé 50, commission 5 (ou sans commission). Pour revenir dessus : « le 3 finalement remboursé », « ajoute le 9 à 12 », « supprime le 5 », « efface toute la liste » (ou remets à zéro). Et aussi : partage, ouvre les réglages, actualise, passe en paris sportifs, trie par cote, verrouille le 3 à 20, copie la mise du 3, mode sombre, passe en anglais, monnaie en livres, cotes anglaises, arrondi à l’euro, mise minimale 2, région Royaume-Uni, mentions légales, jeu responsable, désactive les statistiques, installe l’appli, comment ça marche. Pour corriger : la deuxième ligne est remboursée, le dernier n’est plus remboursé, enlève la décote du 7, décote 30 sur le 7, la cote du 3 à 5, verrouille la 2e ligne à 20, débloque le 3, vide la ligne 3, efface la cote du 3, mets le 5 en premier, échange le 3 et le 5, augmente la mise de 20, double la mise, plus de décote, annule (la dernière correction).', apply: 'Appliquer', noComm: 'Sans commission', notFound: w => `${w} : pas dans la liste`, btn: 'Dicter la liste', title: 'Dicter la liste', listen: 'Je t’écoute…', tap: 'Touche le micro et dis ta liste.', again: 'Touche le micro pour continuer à dicter, ou corrige le texte.',
    none: 'Ce navigateur ne propose pas la dictée. Touche le texte puis le micro de ton clavier.', offline: 'Pas de connexion : la dictée du navigateur a besoin d’internet. Le micro du clavier peut marcher.',
    denied: 'Micro refusé. Autorise le micro pour ce site dans les réglages du navigateur.', silent: 'Je n’ai rien entendu. Touche le micro et réessaie.', fail: 'La dictée a échoué. Réessaie, ou tape la phrase.',
    ph: 'Ta phrase s’affiche ici. Tu peux aussi la taper ou la corriger.', fill: n => n ? `Remplir la liste (${n})` : 'Remplir la liste', miss: w => `Pas compris : « ${w} »`, filled: n => `Liste remplie (${n})`,
    stake: 'Mise', target: 'Gain visé', mic: 'Écouter', stop: 'Arrêter',
    ex: { turf: { tenth: 'numéro 3 à 4,5, numéro 7 à 12, mise 100', hundredth: 'numéro 3 à 4,25, numéro 7 à 12, mise 100', frac: 'numéro 3 à 5 contre 2, numéro 7 à 9 contre 4, mise 20', us: 'numéro 3 à plus 250, numéro 7 à plus 900, mise 50' },
      sport: { tenth: 'PSG 2,1, nul 3,4, Marseille 3,6, mise 50', hundredth: 'PSG 2,10, nul 3,40, Marseille 3,60, mise 50', frac: 'PSG 11 contre 10, nul 12 contre 5, Marseille 13 contre 5, mise 50', us: 'PSG plus 110, nul plus 240, Marseille plus 260, mise 50' } } },
  en: { more: 'You can also say: 5 rows (or add 2 rows, remove a row), number 3 becomes 5, refund, cut 30 (or deduction, reduction, minus 30 %), fixed stake or target 50, commission 5 (or no commission). To change it later: “number 3 actually refund”, “add number 9 at 12”, “remove number 5”, “clear the list”. And also: share, open settings, refresh, switch to sports, sort by odds, lock number 3 at 20, copy the stake of number 3, dark mode, switch to French, currency in euros, fractional odds, rounding to the nearest pound, minimum stake 2, region United Kingdom, legal notice, responsible gambling, turn off statistics, install the app, how does it work. To correct: the second row is a refund, the last one is no longer a refund, remove the cut on number 7, cut 30 on number 7, the odds of number 3 to 5, lock the 2nd row at 20, unlock number 3, empty row 3, clear the odds of number 3, put number 5 first, swap 3 and 5, increase the stake by 20, double the stake, no more cuts, undo (the last change).', apply: 'Apply', noComm: 'No commission', notFound: w => `${w}: not in the list`, btn: 'Dictate the list', title: 'Dictate the list', listen: 'Listening…', tap: 'Tap the mic and say your list.', again: 'Tap the mic to keep dictating, or edit the text.',
    none: 'This browser has no dictation. Tap the text, then the mic on your keyboard.', offline: 'No connection: browser dictation needs the internet. Your keyboard mic may still work.',
    denied: 'Microphone blocked. Allow it for this site in your browser settings.', silent: 'I didn’t hear anything. Tap the mic and try again.', fail: 'Dictation failed. Try again, or type the sentence.',
    ph: 'Your sentence appears here. You can also type or edit it.', fill: n => n ? `Fill the list (${n})` : 'Fill the list', miss: w => `Not understood: “${w}”`, filled: n => `List filled (${n})`,
    stake: 'Stake', target: 'Target', mic: 'Listen', stop: 'Stop',
    ex: { turf: { tenth: 'number 3 at 4.5, number 7 at 12, stake 100', hundredth: 'number 3 at 4.25, number 7 at 12, stake 100', frac: 'number 3 at 5 to 2, number 7 at 9 to 4, stake 20', us: 'number 3 at plus 250, number 7 at plus 900, stake 50' },
      sport: { tenth: 'Arsenal 2.1, draw 3.4, Chelsea 3.6, stake 50', hundredth: 'Arsenal 2.10, draw 3.40, Chelsea 3.60, stake 50', frac: 'Arsenal 11 to 10, draw 12 to 5, Chelsea 13 to 5, stake 50', us: 'Arsenal plus 110, draw plus 240, Chelsea plus 260, stake 50' } } },
  de: { more: 'Du kannst auch sagen: 5 Zeilen, erstattet (oder Nichtstarter), Abzug 30, Einsatz oder Zielgewinn 50, Provision 5 (oder ohne Provision). Später ändern: „Nummer 3 doch erstattet“, „Nummer 9 auf 12 hinzufügen“, „entferne Nummer 5“, „lösche alles“. Und auch: teilen, öffne die Einstellungen, Sportwetten, sortiere nach Quote, fixiere Nummer 3 auf 20, kopiere den Einsatz von Nummer 3, dunkler Modus, auf Englisch, Mindesteinsatz 2.', apply: 'Übernehmen', noComm: 'Ohne Provision', notFound: w => `${w}: nicht in der Liste`, btn: 'Liste diktieren', title: 'Liste diktieren', listen: 'Ich höre zu…', tap: 'Tippe aufs Mikrofon und sprich deine Liste.', again: 'Tippe aufs Mikrofon, um weiter zu diktieren, oder korrigiere den Text.',
    none: 'Dieser Browser bietet kein Diktat. Tippe auf den Text und dann aufs Mikrofon der Tastatur.', offline: 'Keine Verbindung: Das Diktat des Browsers braucht Internet. Das Mikrofon der Tastatur kann noch gehen.',
    denied: 'Mikrofon blockiert. Erlaube es für diese Seite in den Browsereinstellungen.', silent: 'Ich habe nichts gehört. Tippe aufs Mikrofon und versuche es erneut.', fail: 'Das Diktat ist fehlgeschlagen. Versuche es erneut oder tippe den Satz.',
    ph: 'Dein Satz erscheint hier. Du kannst ihn auch tippen oder korrigieren.', fill: n => n ? `Liste füllen (${n})` : 'Liste füllen', miss: w => `Nicht verstanden: „${w}“`, filled: n => `Liste gefüllt (${n})`,
    stake: 'Einsatz', target: 'Zielgewinn', mic: 'Zuhören', stop: 'Stopp',
    ex: { turf: { tenth: 'Nummer 3 auf 4,5, Nummer 7 auf 12, Einsatz 100', hundredth: 'Nummer 3 auf 4,25, Nummer 7 auf 12, Einsatz 100', frac: 'Nummer 3 auf 5/2, Nummer 7 auf 9/4, Einsatz 20', us: 'Nummer 3 auf plus 250, Nummer 7 auf plus 900, Einsatz 50' },
      sport: { tenth: 'Bayern 2,1, Unentschieden 3,4, Dortmund 3,6, Einsatz 50', hundredth: 'Bayern 2,10, Unentschieden 3,40, Dortmund 3,60, Einsatz 50', frac: 'Bayern 11/10, Unentschieden 12/5, Dortmund 13/5, Einsatz 50', us: 'Bayern plus 110, Unentschieden plus 240, Dortmund plus 260, Einsatz 50' } } },
  it: { more: 'Puoi anche dire: 5 righe, rimborsato (o non partente), riduzione 30, puntata o vincita 50, commissione 5 (o senza commissione). Per cambiare dopo: «numero 3 invece rimborsato», «aggiungi numero 9 a 12», «elimina numero 5», «cancella tutto». E anche: condividi, apri le impostazioni, scommesse sportive, ordina per quota, blocca il numero 3 a 20, modalità scura, in inglese, puntata minima 2.', apply: 'Applica', noComm: 'Senza commissione', notFound: w => `${w}: non è nella lista`, btn: 'Detta la lista', title: 'Detta la lista', listen: 'Ti ascolto…', tap: 'Tocca il microfono e di’ la tua lista.', again: 'Tocca il microfono per continuare a dettare, o correggi il testo.',
    none: 'Questo browser non offre la dettatura. Tocca il testo, poi il microfono della tastiera.', offline: 'Nessuna connessione: la dettatura del browser richiede internet. Il microfono della tastiera può funzionare.',
    denied: 'Microfono bloccato. Consentilo per questo sito nelle impostazioni del browser.', silent: 'Non ho sentito nulla. Tocca il microfono e riprova.', fail: 'La dettatura non è riuscita. Riprova, o scrivi la frase.',
    ph: 'La tua frase appare qui. Puoi anche scriverla o correggerla.', fill: n => n ? `Riempi la lista (${n})` : 'Riempi la lista', miss: w => `Non capito: «${w}»`, filled: n => `Lista riempita (${n})`,
    stake: 'Puntata', target: 'Vincita', mic: 'Ascolta', stop: 'Ferma',
    ex: { turf: { tenth: 'numero 3 a 4,5, numero 7 a 12, puntata 100', hundredth: 'numero 3 a 4,25, numero 7 a 12, puntata 100', frac: 'numero 3 a 5/2, numero 7 a 9/4, puntata 20', us: 'numero 3 a più 250, numero 7 a più 900, puntata 50' },
      sport: { tenth: 'Inter 2,1, pareggio 3,4, Milan 3,6, puntata 50', hundredth: 'Inter 2,10, pareggio 3,40, Milan 3,60, puntata 50', frac: 'Inter 11/10, pareggio 12/5, Milan 13/5, puntata 50', us: 'Inter più 110, pareggio più 240, Milan più 260, puntata 50' } } },
  es: { more: 'También puedes decir: 5 filas, reembolsado (o no corre), reducción 30, apuesta o ganancia 50, comisión 5 (o sin comisión). Para cambiar después: «número 3 mejor reembolsado», «añade número 9 a 12», «elimina número 5», «borra todo». Y además: compartir, abre los ajustes, deportes, ordena por cuota, bloquea el número 3 a 20, modo oscuro, en inglés, apuesta mínima 2.', apply: 'Aplicar', noComm: 'Sin comisión', notFound: w => `${w}: no está en la lista`, btn: 'Dictar la lista', title: 'Dictar la lista', listen: 'Te escucho…', tap: 'Toca el micrófono y di tu lista.', again: 'Toca el micrófono para seguir dictando, o corrige el texto.',
    none: 'Este navegador no ofrece dictado. Toca el texto y luego el micrófono del teclado.', offline: 'Sin conexión: el dictado del navegador necesita internet. El micrófono del teclado puede funcionar.',
    denied: 'Micrófono bloqueado. Permítelo para este sitio en los ajustes del navegador.', silent: 'No he oído nada. Toca el micrófono y vuelve a intentarlo.', fail: 'El dictado ha fallado. Inténtalo de nuevo o escribe la frase.',
    ph: 'Tu frase aparece aquí. También puedes escribirla o corregirla.', fill: n => n ? `Rellenar la lista (${n})` : 'Rellenar la lista', miss: w => `No entendido: «${w}»`, filled: n => `Lista rellenada (${n})`,
    stake: 'Apuesta', target: 'Ganancia', mic: 'Escuchar', stop: 'Parar',
    ex: { turf: { tenth: 'número 3 a 4,5, número 7 a 12, apuesta 100', hundredth: 'número 3 a 4,25, número 7 a 12, apuesta 100', frac: 'número 3 a 5/2, número 7 a 9/4, apuesta 20', us: 'número 3 a más 250, número 7 a más 900, apuesta 50' },
      sport: { tenth: 'Madrid 2,1, empate 3,4, Barça 3,6, apuesta 50', hundredth: 'Madrid 2,10, empate 3,40, Barça 3,60, apuesta 50', frac: 'Madrid 11/10, empate 12/5, Barça 13/5, apuesta 50', us: 'Madrid más 110, empate más 240, Barça más 260, apuesta 50' } } },
  sv: { more: 'Du kan också säga: 5 rader, återbetald (eller struken), avdrag 30, insats eller målvinst 50, provision 5 (eller utan provision). För att ändra senare: ”nummer 3 istället återbetald”, ”lägg nummer 9 på 12”, ”radera nummer 5”, ”rensa allt”. Och även: dela, öppna inställningarna, hästspel eller sport, sortera efter odds, lås nummer 3 på 20, mörkt läge, på engelska, minsta insats 2.', apply: 'Verkställ', noComm: 'Utan provision', notFound: w => `${w}: finns inte i listan`, btn: 'Diktera listan', title: 'Diktera listan', listen: 'Jag lyssnar…', tap: 'Tryck på mikrofonen och säg din lista.', again: 'Tryck på mikrofonen för att fortsätta diktera, eller rätta texten.',
    none: 'Den här webbläsaren har ingen diktering. Tryck på texten och sedan på tangentbordets mikrofon.', offline: 'Ingen anslutning: webbläsarens diktering kräver internet. Tangentbordets mikrofon kan fungera.',
    denied: 'Mikrofonen är blockerad. Tillåt den för sidan i webbläsarens inställningar.', silent: 'Jag hörde ingenting. Tryck på mikrofonen och försök igen.', fail: 'Dikteringen misslyckades. Försök igen eller skriv meningen.',
    ph: 'Din mening visas här. Du kan också skriva eller rätta den.', fill: n => n ? `Fyll listan (${n})` : 'Fyll listan', miss: w => `Inte förstått: ”${w}”`, filled: n => `Listan ifylld (${n})`,
    stake: 'Insats', target: 'Målvinst', mic: 'Lyssna', stop: 'Stoppa',
    ex: { turf: { tenth: 'nummer 3 på 4,5, nummer 7 på 12, insats 100', hundredth: 'nummer 3 på 4,25, nummer 7 på 12, insats 100', frac: 'nummer 3 på 5/2, nummer 7 på 9/4, insats 20', us: 'nummer 3 på plus 250, nummer 7 på plus 900, insats 50' },
      sport: { tenth: 'AIK 2,1, oavgjort 3,4, Malmö 3,6, insats 50', hundredth: 'AIK 2,10, oavgjort 3,40, Malmö 3,60, insats 50', frac: 'AIK 11/10, oavgjort 12/5, Malmö 13/5, insats 50', us: 'AIK plus 110, oavgjort plus 240, Malmö plus 260, insats 50' } } },
  nb: { more: 'Du kan også si: 5 rader, refundert (eller strøket), fradrag 30, innsats eller målgevinst 50, provisjon 5 (eller uten provisjon). For å endre senere: «nummer 3 heller refundert», «legg nummer 9 på 12», «slett nummer 5», «slett alt». Og også: åpne innstillingene, hestespill eller sport, sorter etter odds, lås nummer 3 på 20, mørk modus, på engelsk, minste innsats 2.', apply: 'Bruk', noComm: 'Uten provisjon', notFound: w => `${w}: finnes ikke i listen`, btn: 'Dikter listen', title: 'Dikter listen', listen: 'Jeg lytter…', tap: 'Trykk på mikrofonen og si listen din.', again: 'Trykk på mikrofonen for å fortsette å diktere, eller rett teksten.',
    none: 'Denne nettleseren har ikke diktering. Trykk på teksten og så på mikrofonen på tastaturet.', offline: 'Ingen tilkobling: nettleserens diktering trenger internett. Mikrofonen på tastaturet kan fungere.',
    denied: 'Mikrofonen er blokkert. Tillat den for siden i nettleserens innstillinger.', silent: 'Jeg hørte ingenting. Trykk på mikrofonen og prøv igjen.', fail: 'Dikteringen mislyktes. Prøv igjen eller skriv setningen.',
    ph: 'Setningen din vises her. Du kan også skrive eller rette den.', fill: n => n ? `Fyll listen (${n})` : 'Fyll listen', miss: w => `Ikke forstått: «${w}»`, filled: n => `Listen fylt (${n})`,
    stake: 'Innsats', target: 'Målgevinst', mic: 'Lytt', stop: 'Stopp',
    ex: { turf: { tenth: 'nummer 3 på 4,5, nummer 7 på 12, innsats 100', hundredth: 'nummer 3 på 4,25, nummer 7 på 12, innsats 100', frac: 'nummer 3 på 5/2, nummer 7 på 9/4, innsats 20', us: 'nummer 3 på pluss 250, nummer 7 på pluss 900, innsats 50' },
      sport: { tenth: 'Brann 2,1, uavgjort 3,4, Molde 3,6, innsats 50', hundredth: 'Brann 2,10, uavgjort 3,40, Molde 3,60, innsats 50', frac: 'Brann 11/10, uavgjort 12/5, Molde 13/5, innsats 50', us: 'Brann pluss 110, uavgjort pluss 240, Molde pluss 260, innsats 50' } } },
  zh: { more: '也可以說：5 行、退款、扣減 30、注碼或目標盈利 50、佣金 5（或不收佣金）。之後修改：「3號改為退款」、「加 9號 12」、「刪除 5號」、「清除全部」。還可以說：分享、打開設定、賽馬或體育、按賠率排序、鎖定 3號 20、深色模式、轉英文、最低注碼 2。', apply: '套用', noComm: '不收佣金', notFound: w => `${w}：不在清單內`, btn: '口述清單', title: '口述清單', listen: '正在聆聽…', tap: '按咪高峰，說出你的清單。', again: '按咪高峰繼續口述，或修改文字。',
    none: '這個瀏覽器不支援口述。請按文字，再用鍵盤上的咪高峰。', offline: '沒有網絡：瀏覽器的口述需要上網。鍵盤的咪高峰或可使用。',
    denied: '咪高峰被封鎖。請在瀏覽器設定中允許此網站使用。', silent: '聽不到聲音。請按咪高峰再試。', fail: '口述失敗。請再試，或直接輸入句子。',
    ph: '你的句子會顯示在這裡，也可以輸入或修改。', fill: n => n ? `填入清單（${n}）` : '填入清單', miss: w => `未能理解：「${w}」`, filled: n => `已填入清單（${n}）`,
    stake: '注碼', target: '目標盈利', mic: '聆聽', stop: '停止',
    ex: { turf: { tenth: '3號 4.5，7號 12，注碼 100', hundredth: '3號 4.25，7號 12，注碼 100', frac: '3號 5/2，7號 9/4，注碼 20', us: '3號 +250，7號 +900，注碼 50' },
      sport: { tenth: '傑志 2.1，和局 3.4，東方 3.6，注碼 50', hundredth: '傑志 2.10，和局 3.40，東方 3.60，注碼 50', frac: '傑志 11/10，和局 12/5，東方 13/5，注碼 50', us: '傑志 +110，和局 +240，東方 +260，注碼 50' } } }
};
const ICON_MIC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const ICON_STOP = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
/* mots des nombres (FR et EN) : la reconnaissance écrit d'habitude des chiffres, mais pas toujours (« numéro un », « five to two ») */
const VC_NUM = { zero: 0, un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13, quatorze: 14, quinze: 15, seize: 16,
  vingt: 20, vingts: 20, trente: 30, quarante: 40, cinquante: 50, soixante: 60, septante: 70, huitante: 80, octante: 80, nonante: 90, cent: 100, cents: 100, mille: 1000,
  one: 1, two: 2, three: 3, four: 4, five: 5, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
  twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100, thousand: 1000,
  /* 1.69 : allemand, italien, espagnol, suédois, norvégien (mots simples ; « en », « to », « ti », « ni », « once » écartés, trop ambigus) */
  eins: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwolf: 12, zwanzig: 20, dreissig: 30, vierzig: 40, funfzig: 50, hundert: 100, tausend: 1000,
  uno: 1, due: 2, tre: 3, quattro: 4, cinque: 5, sei: 6, sette: 7, otto: 8, nove: 9, dieci: 10, undici: 11, dodici: 12, venti: 20, trenta: 30, quaranta: 40, cinquanta: 50, cento: 100,
  dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, doce: 12, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, cien: 100, ciento: 100, mil: 1000,
  ett: 1, tva: 2, fyra: 4, fem: 5, sex: 6, sju: 7, atta: 8, nio: 9, tio: 10, elva: 11, tolv: 12, tjugo: 20, trettio: 30, fyrtio: 40, femtio: 50, hundra: 100, tusen: 1000,
  fire: 4, seks: 6, atte: 8, elleve: 11, tjue: 20, tretti: 30, forti: 40, femti: 50, hundre: 100 };
const VC_KW = {
  sel: ['numero', 'num', 'no', 'n', 'nr', 'cheval', 'partant', 'number', 'horse', 'runner', 'nummer', 'pferd', 'cavallo', 'caballo', 'hast', 'hest', 'hasten', 'hesten', '號', '号'],
  at: ['a', 'at', 'cote', 'cotes', 'odds', 'price', '@', 'auf', 'quote', 'quota', 'cuota', 'pa', 'zu', '賠率'],
  join: ['contre', 'sur', 'to', 'contra'],
  even: ['evens', 'even', 'evs', 'evans'],
  stake: ['mise', 'mises', 'miser', 'mets', 'total', 'totale', 'stake', 'stakes', 'bet', 'budget', 'einsatz', 'gesamteinsatz', 'puntata', 'posta', 'apuesta', 'importe', 'insats', 'innsats', 'insatsen', 'innsatsen', '投注', '投注額', '注碼', '注码'],
  target: ['gain', 'gains', 'gagner', 'objectif', 'cible', 'target', 'win', 'profit', 'gewinn', 'zielgewinn', 'vincita', 'guadagno', 'obiettivo', 'ganancia', 'beneficio', 'vinst', 'vinstmal', 'malvinst', 'gevinst', 'gevinstmal', 'malgevinst', 'målgevinst', '目標', '盈利', '目標盈利'],
  cur: ['€', '£', '$', 'euro', 'euros', 'livre', 'livres', 'pound', 'pounds', 'quid', 'dollar', 'dollars', 'kr', 'couronne', 'couronnes', 'krona', 'kronor', 'krone', 'kroner', 'franc', 'francs', 'franken', 'chf', 'hkd', '元', '港元', '蚊'],
  skip: ['brut', 'brute', 'gross', 'brutto', 'lordo', 'bruto', 'le', 'la', 'les', 'l', 'de', 'du', 'des', 'd', 'et', 'puis', 'ensuite', 'avec', 'pour', 'je', 'veux', 'vise', 'visee', 'the', 'and', 'then', 'with', 'for', 'of', 'i', 'want', 'my', 'ma', 'mon', 'un', 'une', 'a', 'an', 'est', 'is', 'match', 'on', 'der', 'die', 'das', 'und', 'mit', 'il', 'con', 'el', 'y', 'och', 'og', 'med', 'fixe', 'fixed', 'fija', 'fissa', 'fest', 'fester', 'fast', 'vise', 'visee', 'vises', 'obiettivo', 'objetivo', 'mal', 'ziel', 'totale', 'total', 'taux', 'rate', 'sur', 'on', 'cheval', 'est', 'passe', 'passer', 'devient', 'become', 'becomes', 'is', 'aussi', 'also', 'auch', 'anche', 'tambien', 'ocksa', 'ogsa', 'en', 'ist', 'e', 'es', 'ar', 'er'],
  refund: ['rembourse', 'remboursee', 'rembourses', 'remboursees', 'rembourser', 'np', 'forfait', 'nonpartant', 'scratched', 'withdrawn', 'refund', 'refunded', 'void', 'nonrunner', 'erstattet', 'nichtstarter', 'rimborsato', 'rimborso', 'nonpartente', 'reembolsado', 'reembolso', 'retirado', 'aterbetald', 'aterbetalning', 'struken', 'refundert', 'refusjon', 'struket', 'strøket', '退款', '退出', '退賽'],
  cut: ['decote', 'decotes', 'decotee', 'decoter', 'decotte', 'reduction', 'reductions', 'reduc', 'reduit', 'reduite', 'reduire', 'minore', 'minoree', 'minoration', 'abattement', 'rabais', 'cut', 'cuts',
    'deduction', 'deductions', 'reduced', 'r4', 'abzug', 'kurzung', 'reduzierung', 'reduziert', 'riduzione', 'ridotto', 'ridotta', 'reduccion', 'reducido', 'descuento',
    'avdrag', 'avdraget', 'reducering', 'reducerad', 'fradrag', 'fradraget', 'reduksjon', 'redusert', 'deduccion', '扣減', '扣减', '折扣', '減', '减'],
  comm: ['commission', 'commissions', 'comm', 'provision', 'provisjon', 'kommission', 'commissione', 'comision', '佣金'],
  corr: ['finalement', 'fait', 'plutot', 'maintenant', 'desormais', 'change', 'changer', 'modifie', 'modifier', 'corrige', 'corriger', 'ajoute', 'ajouter', 'rajoute', 'rajouter',
    'actually', 'now', 'instead', 'update', 'add', 'doch', 'jetzt', 'stattdessen', 'hinzufugen', 'korrigiere', 'invece', 'ora', 'aggiungi', 'cambia', 'correggi',
    'ahora', 'mejor', 'anade', 'corrige', 'istallet', 'nu', 'lagg', 'heller', 'legg', 'endre', '改', '改為', '加', '其實', '其实'],
  del: ['reinitialise', 'reinitialiser', 'raz', 'efface', 'effacer', 'supprime', 'supprimer', 'enleve', 'enlever', 'retire', 'retirer', 'vide', 'vider', 'recommence', 'recommencer', 'clear', 'delete', 'remove', 'reset', 'erase',
    'losche', 'loschen', 'entferne', 'leere', 'cancella', 'elimina', 'togli', 'svuota', 'borra', 'quita', 'vacia', 'rensa', 'radera', 'fjern', 'slett', '清除', '清空', '刪除', '删除'],
  act_share: ['partage', 'partager', 'partages', 'share', 'teilen', 'teile', 'condividi', 'condividere', 'comparte', 'compartir', 'dela', '分享'],
  act_set: ['reglages', 'reglage', 'preferences', 'parametres', 'settings', 'options', 'einstellungen', 'impostazioni', 'ajustes', 'configuracion', 'installningar', 'installningarna', 'innstillinger', 'innstillingene', '設定'],
  act_reload: ['rafraichis', 'rafraichir', 'rafraichi', 'rafraichit', 'actualise', 'actualiser', 'reactualise', 'reactualiser', 'recharge', 'recharger', 'refresh', 'reload', 'aktualisieren', 'aktualisiere', 'aggiorna', 'ricarica', 'actualiza', 'recarga', 'uppdatera', 'ladda', 'oppdater', '重新整理', '刷新'],
  vol_turf: ['hippique', 'hippiques', 'turf', 'courses', 'racing', 'pferdewetten', 'ippica', 'hipica', 'ippiche', 'trav', 'galopp', 'pferderennen', 'corse', 'carreras', 'hastspel', 'hestespill', 'travspel', '賽馬'],
  vol_sport: ['sportif', 'sportifs', 'sport', 'sports', 'sportwetten', 'sportive', 'sportivi', 'deportes', 'deportivas', 'sportspel', 'sportsspill', '體育'],
  ren_pre: ['renomme', 'renommer', 'renumerote', 'renumeroter', 'rename', 'renumber', 'change', 'changer', 'modifie', 'modifier', 'remplace', 'remplacer', 'replace', 'umbenennen', 'benenne', 'rinomina', 'renombra', 'byt', 'dop', 'endre', '改名'],
  ren_mid: ['devient', 'deviennent', 'appelle', 'sappelle', 'nomme', 'becomes', 'called', 'named', 'wird', 'heisst', 'diventa', 'chiama', 'llama', 'blir', 'heter', 'heter', '改為', '改做'],
  ren_link: ['en', 'par', 'pour', 'to', 'into', 'by', 'as', 'zu', 'in', 'con', 'a', 'por', 'till', 'til', '做', '為'],
  rowsw: ['ligne', 'lignes', 'selection', 'selections', 'chevaux', 'partants', 'issues', 'line', 'lines', 'row', 'rows', 'selections', 'horses', 'runners',
    'zeile', 'zeilen', 'auswahl', 'auswahlen', 'pferde', 'riga', 'righe', 'selezione', 'selezioni', 'cavalli', 'linea', 'lineas', 'fila', 'filas', 'seleccion', 'selecciones', 'caballos',
    'rad', 'rader', 'val', 'hastar', 'linje', 'linjer', 'valg', 'hester', '行', '項', '項目', '匹'],
  rowadd: ['ajoute', 'ajouter', 'ajoutes', 'rajoute', 'rajouter', 'encore', 'add', 'another', 'hinzufugen', 'fuge', 'noch', 'aggiungi', 'ancora', 'anade', 'anadir', 'otra', 'otras', 'lagg', 'till', 'legg', 'til', '加', '增加'],
  rowfill: ['nouvelle', 'nouvelles', 'nouveau', 'nouveaux', 'autre', 'autres', 'vide', 'vides', 'supplementaire', 'supplementaires', 'new', 'more', 'extra', 'empty', 'other', 'neue', 'weitere', 'leere',
    'nuova', 'nuove', 'altra', 'altre', 'vuote', 'nueva', 'nuevas', 'vacias', 'mas', 'nya', 'fler', 'tomma', 'nye', 'flere', 'tomme', '新'],
  listw: ['liste', 'list', 'tout', 'toute', 'tous', 'toutes', 'all', 'everything', 'alles', 'tutto', 'tutta', 'lista', 'todo', 'toda', 'allt', 'alt', '全部', '清單', 'selections', 'selection'],
  neg: ['desactive', 'desactiver', 'desactivee', 'coupe', 'couper', 'disable', 'deactivate', 'deaktiviere', 'deaktivieren', 'disattiva', 'desactiva', 'avaktivera', 'deaktiver', 'sans', 'pas', 'non', 'not', 'nicht', 'ikke', 'inte', 'aucune', 'aucun', 'no', 'without', 'ohne', 'keine', 'kein', 'senza', 'sin', 'utan', 'uten', 'ingen', '無', '冇', '不'],
  off: ['off', 'coupee', 'aus', 'spenta', 'apagada', 'av'],
  pct: ['%', 'pourcent', 'pourcents', 'percent', 'prozent', 'procent', 'prosent', 'porcentaje'],
  plus: ['plus', 'pluss', 'piu', 'mas', '+'], minus: ['moins', 'minus', 'meno', 'menos', '-']
};
/* mots autour d'une action ou d'un volet, ignorés (« ouvre les réglages », « passe en paris sportifs », « partage les mises ») */
const VC_NEAR = ['ouvre', 'ouvrir', 'ouvres', 'open', 'affiche', 'afficher', 'montre', 'show', 'lance', 'lancer', 'fais', 'go', 'va', 'aller', 'vers', 'dans', 'mes', 'volet', 'onglet', 'tab', 'mode',
  'paris', 'pari', 'bets', 'betting', 'wetten', 'scommesse', 'apuestas', 'spel', 'mises', 'resultat', 'image', 'ticket', 'stakes', 'app', 'appli', 'application', 'page', 'ecran', 'screen',
  'offne', 'apri', 'abre', 'oppna', 'apne', 'gehe', 'vai', 've', 'ga', 'passe', 'passer', 'switch', 'zu', 'los', 'las', 'gli', 'le', '打開'];
const vcKey = w => w.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const vcIs = (k, list) => VC_KW[list].includes(k);
/* 1.68 (demande d'Arnaud : « la dictée doit tout piloter, y compris ce qu'on ajoute ») : commandes reconnues sur la phrase entière,
   puis effacées avant la lecture des sélections. Chaque fonction de l'appli a sa ligne ici ; une nouvelle fonction doit y être ajoutée.
   Le texte est mis en minuscules sans accents, caractère par caractère (mêmes positions que la phrase d'origine). */
const VC_CB = '(?<![\\p{L}\\p{N}])', VC_CE = '(?![\\p{L}\\p{N}])';
const VC_OPEN = "(?:(?:ouvre|ouvrir|ouvres|affiche|afficher|montre|montre[sz]?|lance|lancer|va|aller|voir|vois|open|show|display|go|offne|zeige|apri|mostra|abre|muestra|oppna|visa|apne|vis|打開|開)(?:[\\s']+(?:moi|me|les|la|le|l|des|du|de|mes|the|my|to|die|das|den|il|lo|el|los|las|a|på)(?=[\\s']))*[\\s']+)?";
const vcRe = s => new RegExp(VC_CB + VC_OPEN + '(?:' + s + ')' + VC_CE, 'gud');
const vcRe0 = s => new RegExp(VC_CB + '(?:' + s + ')' + VC_CE, 'gud');
const VC_NUMW = Object.keys(VC_NUM).join('|');
const vcAmt = x => x == null ? null : /\d/.test(x) ? +x.replace(',', '.') : VC_NUM[x] != null ? VC_NUM[x] : null;
const VC_LANGW = [['fr', 'francais|french|franzosisch|francese|frances|franska|fransk|法文|法語'], ['en', 'anglais|english|englisch|inglese|ingles|engelska|engelsk|英文|英語'],
  ['de', 'allemand|german|deutsch|tedesco|aleman|tyska|tysk|德文|德語'], ['it', 'italien|italian|italienisch|italiano|italienska|italiensk|意大利文'],
  ['es', 'espagnol|spanish|spanisch|spagnolo|espanol|spanska|spansk|西班牙文'], ['sv', 'suedois|swedish|schwedisch|svedese|sueco|svenska|svensk|瑞典文'],
  ['nb', 'norvegien|norwegian|norwegisch|norvegese|noruego|norska|norsk|挪威文'], ['zh', 'chinois|chinese|chinesisch|cinese|chino|kinesiska|kinesisk|中文|廣東話']];
const VC_LANG_ZH = '(?:轉|改|換|用|轉為|改為|換成)[\\s]*(?:法文|法語|英文|英語|德文|德語|意大利文|西班牙文|瑞典文|挪威文|中文)';
let VC_REGW = null;  // noms des régions dans toutes les langues, le plus long d'abord
const vcRegW = () => VC_REGW || (VC_REGW = REGIONS.flatMap(g => Object.values(g.name).map(n => [vcKey(n).replace(/[-’']/g, ' '), g.code])).sort((a, b) => b[0].length - a[0].length));
const vcEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '[\\s-]+');
/* 1.73 : volet en premier (« inverse les volets », « turf en premier », « mets les paris sportifs en premier ») */
const VC_VSP = "(?:(?:les[\\s']+)?(?:paris|bets|betting|wetten|scommesse|apuestas)[\\s']+)?(?:sportifs?|sports?|sportwetten|sportive|deportivas|deportes|sportspel|sportsspill|體育)";
const VC_VTF = "(?:(?:les[\\s']+)?(?:paris|bets|betting)[\\s']+)?(?:hippiques?|turf|horse[\\s']+racing|racing|courses?(?:[\\s']+de[\\s']+chevaux)?|pferdewetten|ippica|hipica|hastspel|hestespill|賽馬)";
const VC_VART = "(?:(?:le|les|la|l|the|die|den|i|gli|il|los|las|el)[\\s']+)?(?:(?:volets?|onglets?|tabs?|reiter|bereiche?|sezion[ei]|schede|secci(?:on|ones)|pestanas?|flikar?|flikarna|faner?|fanene|版面)[\\s']+)?";
const VC_VWAY = "(?:volets|onglets|tabs|reiter|bereiche|sezioni|schede|secciones|pestanas|flikar|flikarna|faner|fanene|版面)";
const vcVolOf = m => new RegExp(VC_CB + '(?:' + VC_VSP + ')' + VC_CE, 'u').test(m) && !new RegExp(VC_CB + '(?:' + VC_VTF + ')' + VC_CE, 'u').test(m) ? 'sport' : 'turf';
/* 1.83 : montants à la voix (« augmente la mise de 20 », « double le gain visé ») et libellé d'une ligne citée */
const VC_AART = "(?:(?:la|le|l|ma|mon|the|my|die|den|meinen|il|el|mi|min)[\\s']+)?";
const VC_AW = "(mises?(?:[\\s']+(?:totale|fixe|globale))?|stakes?|total|budget|einsatz|puntata|apuesta|insats(?:en)?|innsats(?:en)?|gains?(?:[\\s']+(?:vise|visee|brut))?|objectif|target|profit|gewinn|zielgewinn|vincita|guadagno|ganancia|beneficio|vinst(?:en)?|gevinst(?:en)?)";
const VC_ANUM = "(\\d+(?:[.,]\\d+)?|" + VC_NUMW + ")(?:[\\s']*(?:€|£|\\$|euros?|livres?|pounds?|dollars?|kr|chf|francs?))?";
const vcAmtV = (w, op, n) => n == null || !(n > 0) ? null : { f: /^(?:gain|objectif|target|profit|gewinn|zielgewinn|vincita|guadagno|ganancia|beneficio|vinst|gevinst)/.test(w) ? 'target' : 'stake', op, n };
const vcLabOf = (g, sport, o, k = 1) => { if (!g[k]) return null; const w = o.slice(g.indices[k][0], g.indices[k][1]); if (/^#\d+$/.test(w)) return { lab: w }; if (sport) return { lab: w }; return vcAmt(g[k]) != null && vcAmt(g[k]) >= 1 && vcAmt(g[k]) <= 99 ? { lab: String(vcAmt(g[k])) } : null; };
const VC_CMDS = [
  ['vols', () => vcRe0("(?:inverse|inverser|echange|echanger|swap|reverse|tausche|vertausche|inverti|invierte|bytt|byt[\\s']+plats[\\s']+pa|對調)[\\s']+(?:(?:l|le|les|la|the|die|i|gli|las)[\\s']+)?(?:(?:ordre|order|reihenfolge|ordine|orden)[\\s']+(?:(?:des|of|the|der|delle|dei|de|las)[\\s']+)*)?" + VC_VWAY
    + "|(?:" + VC_VSP + "|" + VC_VTF + ")[\\s']+(?:en[\\s']+premier|d[\\s']+abord|first|zuerst|per[\\s']+prim[oa]|primero|forst|排先)"
    + "|(?:" + VC_VART.replace("(?:(?:le|", "(?:(?:mets|met|place|put|setze|metti|pon|satt|sett)[\\s']+)?(?:(?:le|") + ")(?:" + VC_VSP + "|" + VC_VTF + ")[\\s']+(?:en[\\s']+)?(?:premier|premiere)(?:[\\s']+position)?"),
    m => /inverse|echange|swap|reverse|tausch|inverti|invierte|byt|對調/.test(m) ? 'swap' : 'f:' + vcVolOf(m)],
  /* 1.83 (demande d'Arnaud) : corrections après coup. Les places (« la 2e ligne ») sont déjà devenues « numéro 7 » ou « #2 » (vcRefs). */
  ['undo', () => vcRe0("^[\\s,.!]*(?:(?:annule|annuler|annulez|defais|defaire|undo|revert|mach[\\s']+(?:das[\\s']+)?ruckgangig|ruckgangig|annulla|deshacer|deshaz|angra|angre|復原|撤銷)(?:[\\s']+(?:ca|cela|tout|ce|que|j|ai|dit|la|le|l|ma|mon|derniere|dernier|the|last|that|it|this|my|die|letzte|l|ultima|el|la|det|den|siste|sista|senaste))*(?:[\\s']+(?:correction|modification|modif|changement|action|change|edit|anderung|correzione|modifica|cambio|correccion|andring|endring|endringen|andringen))?|(?:retour|reviens|revenir)[\\s']+en[\\s']+arriere|go[\\s']+back|zuruck|torna[\\s']+indietro|vuelve[\\s']+atras|ga[\\s']+tillbaka|ga[\\s']+tilbake)[\\s,.!]*$"), () => true],
  ['clearodds', () => vcRe0("(?:efface|effacer|supprime|supprimer|enleve|enlever|retire|retirer|vide|vider|clear|delete|remove|erase|losche|loschen|entferne|cancella|togli|borra|quita|ta[\\s']+bort|radera|fjern|slett)[\\s']+(?:(?:la|les|le|l|the|die|den|il|el|lo)[\\s']+)?(?:cotes?|odds|price|quote|quota|cuota|kvoten?|oddset)[\\s']+(?:(?:du|de|la|l|des|of|for|on|von|vom|der|del|della|di|for|pa|til|the|numero|no|n|le)[\\s']+)+(#?[\\p{L}\\p{N}]+)"),
    (m, g, sport, o) => vcLabOf(g, sport, o)],
  ['clearrow', () => vcRe0("(?:vide|vider|videz|empty|leere|leeren|svuota|vacia|tøm)[\\s']+(?:(?:la|le|l|the|die|den|il|el|lo)[\\s']+)?(?:(?:ligne|line|row|zeile|riga|fila|linea|rad|raden|linje|linjen|numero|no|n|cheval|horse|nummer|nr|issue)[\\s']+)?(?!(?:liste|list|tout|toute|tous|toutes|all|everything|alles|tutto|lista|todo|toda|allt|alt|selections)" + VC_CE + ")(#?[\\p{L}\\p{N}]+)"),
    (m, g, sport, o) => vcLabOf(g, sport, o)],
  ['swap', () => vcRe0("(?:echange|echanger|inverse|inverser|intervertis|intervertir|permute|permuter|swap|tausche|vertausche|scambia|inverti|intercambia|byt[\\s']+plats[\\s']+pa|byt|bytt)[\\s']+(?:(?:le|la|l|the|die|den|il|el|lo|numero|no|n|nr|nummer|number)[\\s']+)*(#?[\\p{L}\\p{N}]+)[\\s']+(?:et|and|und|e|y|och|og|avec|with|mit|con|med)[\\s']+(?:(?:le|la|l|the|die|den|il|el|lo|numero|no|n|nr|nummer|number)[\\s']+)*(#?[\\p{L}\\p{N}]+)"),
    (m, g, sport, o) => { const a = vcLabOf(g, sport, o, 1), b = vcLabOf(g, sport, o, 2); return a && b && a.lab !== b.lab ? { a: a.lab, b: b.lab } : null; }],
  ['move', () => vcRe0("(?:(?:mets|met|place|deplace|bouge|monte|descends|descend|remonte|passe|put|move|setze|verschiebe|metti|sposta|pon|mueve|satt|flytta|sett|flytt)[\\s']+)?(?:(?:le|la|l|the|die|den|il|el|lo|numero|no|n|nr)[\\s']+)*(#?[\\p{L}\\p{N}]+)[\\s']+(?:(?:tout|all|ganz|del|tutto)[\\s']+)?(?:(?:en|au|a|to|the|at|nach|in|al|i|till|til|pa|on|tout)[\\s']+)*(?:(?:la|le|l|the)[\\s']+)?(premiere?|haut|tete|debut|top|first|beginning|oben|anfang|zuerst|cima|inizio|primo|arriba|principio|primero|toppen|forst|øverst|overst|bas|derniere?|fin|bottom|last|end|unten|ende|zuletzt|fondo|ultimo|abajo|botten|sist|nederst)(?:[\\s']+(?:de|of|der|della|del)[\\s']+(?:(?:la|the)[\\s']+)?(?:liste|list|lista))?"),
    (m, g, sport, o) => { if (/^(?:turf|sport|sports|paris|volet|volets|tab|tabs)$/.test(g[1])) return null; const r = vcLabOf(g, sport, o); return r ? { lab: r.lab, to: /^(?:bas|derniere?|fin|bottom|last|end|unten|ende|zuletzt|fondo|ultimo|abajo|botten|sist|nederst)$/.test(g[2]) ? 'bottom' : 'top' } : null; }],
  ['amt', () => vcRe0("(augmente|augmenter|augmentes|monte|hausse|increase|raise|erhohe|aumenta|sube|oka|øk|baisse|baisser|diminue|diminuer|reduis|reduire|descends|lower|decrease|reduce|senke|verringere|reduziere|abbassa|riduci|diminuisci|baja|disminuye|sank|minska|senk|reduser)[\\s']+" + VC_AART + VC_AW + "[\\s']+(?:de|of|by|um|di|en|med|with|par)[\\s']+" + VC_ANUM),
    (m, g) => vcAmtV(g[2], /^(?:augment|monte|hausse|increase|raise|erhohe|aumenta|sube|oka|øk)/.test(g[1]) ? '+' : '-', vcAmt(g[3]))],
  ['amt', () => vcRe0("(ajoute|ajouter|rajoute|add|fuge|aggiungi|anade|suma|lagg[\\s']+till|legg[\\s']+til|enleve|enlever|retire|retirer|soustrais|enleves|take|subtract|ziehe|togli|quita|resta|ta[\\s']+bort|trekk)[\\s']+" + VC_ANUM + "[\\s']+(?:a|au|aux|to|on|zu|zum|zur|alla|al|till|til|de|du|from|off|von|vom|da|dalla|fran|fra)[\\s']+" + VC_AART + VC_AW),
    (m, g) => vcAmtV(g[3], /^(?:ajout|rajout|add|fuge|aggiungi|anade|suma|lagg|legg)/.test(g[1]) ? '+' : '-', vcAmt(g[2]))],
  ['amt', () => vcRe0("(double|doubles|doubler|verdopple|verdoppeln|raddoppia|duplica|dubblera|dobl[ae]|triple|tripler|verdreifache|triplica|tredubbla)[\\s']+" + VC_AART + VC_AW),
    (m, g) => vcAmtV(g[2], '*', /^(?:tripl|verdrei|tredub)/.test(g[1]) ? 3 : 2)],
  ['amt', () => vcRe0("(?:divise|diviser|divide|halve|halbiere|halbieren|dimezza|halvera|halver)[\\s']+" + VC_AART + VC_AW + "(?:[\\s']+(?:par|by|durch|per|entre|med|pa|in)[\\s']+(?:deux|2|two|zwei|due|dos|tva|to))?|(?:la[\\s']+)?moitie[\\s']+(?:de[\\s']+)?" + VC_AART + VC_AW + "|half[\\s']+(?:the[\\s']+)?" + VC_AW),
    (m, g) => vcAmtV(g[1] || g[2] || g[3], '/', 2)],
  ['nocut', () => vcRe0("(?:plus|aucune|pas)[\\s']+de[\\s']+decotes?|aucune[\\s']+decote|(?:enleve|retire|supprime|efface|annule|enlever|retirer|supprimer|remove|clear)[\\s']+(?:(?:toutes|all)[\\s']+)?(?:les|the)[\\s']+(?:decotes|cuts|deductions)|(?:sans|pas[\\s']+de)[\\s']+decotes?[\\s']+(?:partout|nulle[\\s']+part|sur[\\s']+toutes(?:[\\s']+les[\\s']+lignes)?)|no[\\s']+(?:more[\\s']+)?(?:cuts|deductions)|keine[\\s']+abzuge(?:[\\s']+mehr)?|nessuna[\\s']+riduzione|ningun[\\s']+descuento|sin[\\s']+descuentos|inga[\\s']+avdrag|ingen[\\s']+fradrag"), () => true],
  ['stats', () => vcRe0("(?:(?:desactive|desactiver|desactives|coupe|couper|refuse|refuser|arrete|arreter|stoppe|disable|turn[\\s']+off|stop|deaktiviere|deaktivieren|disattiva|desactiva|stang[\\s']+av|sla[\\s']+av|active|activer|actives|reactive|reactiver|accepte|accepter|remets|enable|turn[\\s']+on|allow|aktiviere|aktivieren|attiva|activa|sla[\\s']+pa|(?:pas|plus|sans|no|without|keine|niente|sin|inga|ingen)(?:[\\s']+de)?)[\\s']+(?:(?:les|la|le|l|the|mes|my|die|le)[\\s']+)*)?(?:statistiques?|stats|statistics|mesure[\\s']+d[\\s']+audience|analytics|tracking|statistik(?:en)?|statistiche|estadisticas|statistikk|統計)(?:[\\s']+(?:anonymes?|anonymous|anonyme|anonime|anonimas|anonyma|anonym))?"),
    m => /desactiv|coupe|refus|arret|stopp|disable|off|stop|deaktiv|disattiva|desactiva|stang|sla av|^\s*(?:pas|plus|sans|no|without|keine|niente|sin|inga|ingen)\b/.test(m) ? false : /activ|accept|remets|enable|on\b|allow|aktiv|attiva|activa|sla pa/.test(m) ? true : 'open'],
  ['legal', () => vcRe("mentions?[\\s']+legales?(?:[\\s']+(?:et|and|·)[\\s']+(?:la[\\s']+)?(?:politique[\\s']+de[\\s']+)?confidentialite)?|(?:politique[\\s']+de[\\s']+)?confidentialite|vie[\\s']+privee|legal[\\s']+notice|privacy(?:[\\s']+policy)?|impressum|datenschutz|note[\\s']+legali|aviso[\\s']+legal|privacidad|integritet(?:spolicy)?|personvern|私隱|法律聲明"), () => true],
  ['rg', () => vcRe("(?:le[\\s']+)?jeux?[\\s']+responsables?|responsible[\\s']+(?:gambling|gaming|betting)|aide[\\s']+aux?[\\s']+joueurs?|joueurs[\\s']+info[\\s']+service|verantwortungsvolles[\\s']+spielen|gioco[\\s']+responsabile|juego[\\s']+responsable|ansvarsfullt[\\s']+spelande|ansvarlig[\\s']+spill|負責任博彩|18\\+|dix[\\s']+huit[\\s']+plus"), () => true],
  ['install', () => vcRe("(?:installe|installer|installes|install|installiere|installieren|installa|instala|installera|安裝)(?:[\\s']+(?:l|la|le|the|die|lo|equilibet|app|appli|application|lapplication|lappli|en|on|sur|mon|my|ecran|d|accueil|home|screen|telephone|phone))*"), () => true],
  ['tour', () => vcRe("comment[\\s']+(?:ca|ça)[\\s']+(?:marche|fonctionne)|c[\\s']+est[\\s']+quoi[\\s']+le[\\s']+dutching|how[\\s']+(?:does[\\s']+)?(?:it|this|dutching)[\\s']+works?|tutoriel|tuto|tutorial|didacticiel|presentation(?:[\\s']+du[\\s']+dutching)?|explique[\\s']+(?:moi[\\s']+)?le[\\s']+dutching|wie[\\s']+funktioniert[\\s']+(?:es|das)|come[\\s']+funziona|como[\\s']+funciona|hur[\\s']+fungerar[\\s']+det|hvordan[\\s']+fungerer[\\s']+det|點樣用|使用說明"), () => true],
  ['win', () => vcRe("detail[\\s']+(?:des|du)[\\s']+gains?|gains?[\\s']+(?:par|selon[\\s']+le|pour[\\s']+chaque)[\\s']+(?:cheval|chevaux|gagnant|selection|resultat|issue)|(?:profit|win)[\\s']+breakdown|profit[\\s']+(?:per|by)[\\s']+(?:horse|selection|outcome|winner)"), () => true],
  ['theme', () => vcRe("(?:(?:le[\\s']+)?(?:mode|theme|apparence|affichage)[\\s']+(?:en[\\s']+)?(?:sombre|nuit|noir|clair|jour|blanc|systeme|automatique|auto)|(?:passe|mets|met|bascule|switch)[\\s']+(?:en|au|to)[\\s']+(?:mode[\\s']+)?(?:sombre|nuit|clair|jour|dark|light)(?:[\\s']+(?:mode|theme))?|(?:dark|light|night|day|system)[\\s']+(?:mode|theme)|(?:dunkler|heller|dunkel|hell|dunklen|hellen)[\\s']+(?:modus|design)|(?:modo|modalita|tema)[\\s']+(?:scur[oa]|chiar[oa]|oscuro|claro)|(?:morkt|ljust|mork|lys|mørkt|mørk)[\\s']+(?:lage|tema|modus|lege)|深色模式|淺色模式)"),
    m => /sombre|nuit|noir|dark|night|dunk|scur|oscuro|mork|mørk|深/.test(m) ? 'dark' : /clair|jour|blanc|light|day|hell|chiar|claro|ljus|lys|淺/.test(m) ? 'light' : 'system'],
  ['lang', () => vcRe("(?:(?:la[\\s']+)?(?:langue|language|sprache|lingua|idioma|sprak|språk|語言)(?:[\\s']+(?:en|in|to|a|på|auf))?|(?:passe|mets|met|parle|switch|change|speak)[\\s']+(?:la[\\s']+langue[\\s']+|language[\\s']+)?(?:en|to|in|auf)|en|in|auf|pa)[\\s']+(?:" + VC_LANGW.map(x => x[1]).join('|') + ")|" + VC_LANG_ZH),
    m => (VC_LANGW.find(x => new RegExp(VC_CB + '(?:' + x[1] + ')' + VC_CE, 'u').test(m)) || VC_LANGW.find(x => x[1].split('|').some(w => /[\u3400-\u9fff]/.test(w) && m.includes(w))) || [])[0]],
  ['cur', () => vcRe("(?:(?:la[\\s']+)?(?:monnaie|devise|currency|wahrung|valuta|moneda|貨幣)(?:[\\s']+(?:en|in|to|a))?|(?:passe|mets|met|switch)[\\s']+(?:la[\\s']+monnaie[\\s']+)?(?:en|to|in))[\\s']+(?:(?:l|le|la|les)[\\s']+)?(?:euros?|livres?(?:[\\s']+sterling)?|pounds?|sterling|dollars?(?:[\\s']+(?:de[\\s']+)?hong[\\s']+kong)?|hong[\\s']+kong[\\s']+dollars?|couronnes?|kronor|krona|kroner|krone|crowns?|francs?(?:[\\s']+suisses?)?|swiss[\\s']+francs?|franken|chf|hkd|港元)"),
    m => /hong|hkd|港/.test(m) ? 'HKD' : /euro/.test(m) ? 'EUR' : /livre|pound|sterling/.test(m) ? 'GBP' : /dollar/.test(m) ? 'USD' : /couronne|kron|krone|crown/.test(m) ? 'KR' : 'CHF'],
  ['fmt', () => vcRe("(?:(?:le[\\s']+)?format[\\s']+(?:des[\\s']+)?(?:cotes?|odds)|(?:les[\\s']+)?cotes|odds(?:[\\s']+format)?|quoten|quote|cuotas|kvoter|odds)[\\s']+(?:(?:en|au|aux|a|in|to|as|på)[\\s']+)?(?:(?:format|la|le)[\\s']+)?(?:dixiemes?|centiemes?|decimales?|anglaises?|fractionnaires?|fractions?|britanniques?|americaines?|us|tenths?|hundredths?|decimals?|fractional|american|moneyline|uk|amerikanisch|britisch|dezimal)"),
    m => /dixieme|tenth/.test(m) ? 'tenth' : /centieme|hundredth|decimal|dezimal/.test(m) ? 'hundredth' : /anglais|fraction|britann|uk|britisch/.test(m) ? 'frac' : 'us'],
  ['rnd', () => vcRe0("(?:sans|pas[\\s']+d)[\\s']+arrondis?|no[\\s']+rounding|(?:l[\\s']+)?(?:arrondi[rse]?|arrondis|rounding|round|runden|rundung|arrotonda(?:mento)?|redondeo|redondea|avrundning|avrunding)(?:[\\s']+(?:des[\\s']+mises|the[\\s']+stakes|stakes|mises))?[\\s']+(?:(?:a|au|aux|to|the|nearest|l|le|la)[\\s']+)*(?:centimes?|cents?|pennies|penny|(?:10|dix|ten)[\\s']+(?:centimes|cents|pence)|dixiemes?|0[.,]10?|0[.,]01|unites?|euros?|livres?|pounds?|dollars?|couronnes?|francs?|1|un|une|one|10|dix|ten)"),
    m => { const big = S.cur === 'KR' || S.cur === 'HKD';
      if (/sans|pas|no rounding/.test(m) || /centime|cent|penn|0[.,]01/.test(m) && !/(10|dix|ten)[\s']+(centime|cent|pence)/.test(m)) return 'cent';
      if (/(10|dix|ten)[\s']+(centime|cent|pence)|dixieme|0[.,]1/.test(m)) return big ? null : 'mid';
      if (/(?:^|\s)(10|dix|ten)$/.test(m.trim())) return big ? 'big' : null;
      return big ? 'mid' : 'big'; }],
  ['min', () => vcRe0("(?:sans|pas[\\s']+de|aucune|no|without|keine|nessuna|sin|ingen)[\\s']+(?:mise|stake|einsatz|puntata|apuesta|insats|innsats)[\\s']+(?:minimale|minimum|minima|minimo)|no[\\s']+minimum[\\s']+stake|(?:la[\\s']+)?(?:(?:mise|stake|einsatz|puntata|apuesta|insats|innsats)s?[\\s']+(?:minimale|minimum|mini|minimal|minima|minimo|minsta|minste)|minimum[\\s']+stake|mindesteinsatz|(?:minsta|minste|lagsta|laveste)[\\s']+(?:insats|innsats)(?:en)?|最低注碼)(?:[\\s']+(?:de|a|à|of|to|von|di|on|en))?(?:[\\s']+(\\d+(?:[.,]\\d+)?|" + VC_NUMW + "))?(?:[\\s']*(?:€|£|\\$|euros?|livres?|pounds?|dollars?|kr|chf))?"),
    (m, g) => /^(?:sans|pas|aucune|no|without|keine|nessuna|sin|ingen)\b/.test(m.trim()) ? '' : vcAmt(g[1]) != null ? String(vcAmt(g[1])) : 'open'],
  ['sort', () => vcRe0("(?:trie|trier|tri|range|ranger|classe|classer|sort|order|sortiere|sortieren|ordina|ordena|sortera|sorter)(?:[\\s']+(?:les|la|le|lignes|selections|chevaux|issues|rows|the|by|par|nach|per|por|efter|etter|selon|en|ordre))*[\\s']+(?:cotes?|odds|quoten?|quote|cuotas?|kvoter|quota|oddsen|numeros?|number|numbers|nummer|nummern|nomi?|noms?|name|names|nombre|nombres|namn|navn|alphabetique|alphabetical|ordre[\\s']+alphabetique|mises?|stakes?|einsatz|einsatze|puntat[ae]|apuestas?|insats|insatser|innsats|innsatser)|按[\\s]*(?:賠率|號碼|名稱|注碼)[\\s]*排序"),
    (m, g, sport) => /cote|odds|quot|cuota|kvot|賠率/.test(m) ? 'odds' : /mise|stake|einsatz|puntat|apuesta|insats|innsats|注碼/.test(m) ? 'stake' : sport ? 'name' : 'num'],
  ['copy', () => vcRe0("(?:copie|copier|copies|copy|kopiere|kopieren|copia|kopiera|kopier|複製)[\\s']+(?:(?:la|le|l|the|die|den|dem|du|de|des|of|on|for|von|auf|di|del|il|el|lo|det|pa|for|mise|stake|einsatz|puntata|apuesta|insats|insatsen|innsats|innsatsen|numero|no|n|cheval|number|horse|issue|ligne|selection|row|nr|nummer)[\\s']+)+(#?[\\p{L}\\p{N}]+)"),
    (m, g, sport, o) => { if (!/mise|stake|einsatz|puntata|apuesta|insats|innsats/.test(m)) return null; const w = o.slice(g.indices[1][0], g.indices[1][1]); return { lab: /^#\d+$/.test(w) ? w : sport && /^\d+$/.test(g[1]) ? '#' + g[1] : vcAmt(g[1]) != null && !sport ? String(vcAmt(g[1])) : w }; }],
  ['unlock', () => vcRe0("(?:deverrouille|deverrouiller|debloque|debloquer|libere|liberer|unlock|release|entsperre|entsperren|sblocca|desbloquea|libera|las[\\s']+upp|las[\\s']+opp|解除鎖定|(?:enleve|retire|supprime|remove|entferne|togli|quita)[\\s']+(?:le|the|den|das|il|el)[\\s']+(?:verrou|verrouillage|cadenas|lock|schloss|blocco|bloqueo))(?:[\\s']+(?:la|les|le|l|the|die|tout|tous|all|mise|mises|stake|stakes|du|de|des|of|on|numero|no|n|cheval|issue|ligne|selection|row|nr|nummer))*(?:[\\s']+#?\\d+(?![.,]\\d))?"), () => true],
  ['lock', () => vcRe0("(?:verrouille|verrouiller|bloque|bloquer|lock|sperre|sperren|fixiere|fixieren|blocca|bloquea|鎖定|las(?=[\\s']+(?:nummer|nr|insatsen|innsatsen|hasten|hesten))|fixe[rz]?(?=[\\s']+la[\\s']+mise[\\s']+(?:du|de|des)))(?:[\\s']+(?:la|le|l|the|die|den|mise|stake|einsatz|du|de|des|on|of|for|auf|di|del|il|el|lo|numero|no|n|cheval|number|horse|issue|ligne|selection|row|nr|nummer|puntata|apuesta|insatsen|innsatsen|hasten|hesten))*[\\s']+(#?[\\p{L}\\p{N}]+)(?:[\\s']+(?:a|à|at|to|sur|pour|auf|su|en|på|pa|til|till|號)[\\s']+(\\d+(?:[.,]\\d+)?|" + VC_NUMW + "))?(?:[\\s']*(?:€|£|\\$|euros?|livres?|pounds?|dollars?))?"),
    (m, g, sport, o) => { const w = o.slice(g.indices[1][0], g.indices[1][1]); return { lab: /^#\d+$/.test(w) ? w : sport && /^\d+$/.test(g[1]) ? '#' + g[1] : vcAmt(g[1]) != null && !sport ? String(vcAmt(g[1])) : w, amt: vcAmt(g[2]) }; }],
  ['reg', () => vcRe0("(?:(?:la[\\s']+)?(?:region|pays|country|land|paese|pais|地區)(?:[\\s']+(?:en|in|to|a|:))?|(?:je[\\s']+suis|je[\\s']+joue|i[\\s']+am|i[\\s']+bet|i[\\s']+play)[\\s']+(?:en|au|aux|in|a))[\\s']+(?:(?:la|le|les|l|the)[\\s']+)?(?:" + vcRegW().map(x => vcEsc(x[0])).join('|') + ")"),
    m => { const n = m.replace(/[-’']/g, ' ').replace(/\s+/g, ' '); const f = vcRegW().find(x => n.endsWith(' ' + x[0]) || n === x[0]); return f ? f[1] : null; }]
].map(([k, re, val]) => ({ k, re: null, mk: re, val }));
/* 1.83 (demande d'Arnaud : corriger le pari après coup à la voix) : désigner une ligne par sa place (« la deuxième ligne », « la 2e »,
   « ligne 2 » = la place, alors que « le 2 » reste le numéro, « la dernière », « l'avant-dernière »), ou par « celui-là » (la dernière citée).
   vcRefs remplace ces mots par une forme déjà comprise : « numéro 7 » en Turf (le numéro affiché sur cette ligne), « #2 » en Sport.
   vcFix remet ensuite les tournures de correction dans l'ordre que lit parseVoice (« enlève la décote du 7 » → « 7 sans décote »). */
const vcN = s => { let n = ''; for (let i = 0; i < s.length; i++) { const c = s[i] === '’' ? "'" : s[i], k = vcKey(c); n += k.length === 1 ? k : c; } return n; };
function vcSub(st, re, fn) {  // remplace dans la phrase (st.s) et sa copie sans accents (st.n), mêmes positions
  const hits = []; re.lastIndex = 0; let m;
  while ((m = re.exec(st.n))) { if (!m[0]) { re.lastIndex++; continue; } const r = fn(m, st.s.slice(m.index, m.index + m[0].length)); if (r != null) hits.push([m.index, m.index + m[0].length, r]); }
  hits.reverse().forEach(([a, b, r]) => { st.s = st.s.slice(0, a) + r + st.s.slice(b); st.n = st.n.slice(0, a) + vcN(r) + st.n.slice(b); });
  return hits.length;
}
const VC_ORD = { premier: 1, premiere: 1, '1er': 1, '1re': 1, '1ere': 1, first: 1, '1st': 1, erste: 1, ersten: 1, erster: 1, erstes: 1, prima: 1, primo: 1, primera: 1, primero: 1, primer: 1, forsta: 1, forste: 1, 'første': 1,
  deuxieme: 2, second: 2, seconde: 2, '2nd': 2, zweite: 2, zweiten: 2, seconda: 2, secondo: 2, segunda: 2, segundo: 2, andra: 2, andre: 2,
  troisieme: 3, third: 3, '3rd': 3, dritte: 3, dritten: 3, terza: 3, terzo: 3, tercera: 3, tercero: 3, tercer: 3, tredje: 3,
  quatrieme: 4, fourth: 4, vierte: 4, vierten: 4, quarta: 4, quarto: 4, cuarta: 4, cuarto: 4, fjarde: 4, fjerde: 4,
  cinquieme: 5, fifth: 5, funfte: 5, funften: 5, quinta: 5, quinto: 5, femte: 5, sixieme: 6, sixth: 6, sechste: 6, sechsten: 6, sesta: 6, sesto: 6, sexta: 6, sexto: 6, sjatte: 6, sjette: 6,
  septieme: 7, seventh: 7, siebte: 7, siebten: 7, settima: 7, settimo: 7, septima: 7, septimo: 7, sjunde: 7, sjuende: 7, syvende: 7,
  huitieme: 8, eighth: 8, achte: 8, achten: 8, ottava: 8, ottavo: 8, octava: 8, octavo: 8, attonde: 8, attende: 8,
  neuvieme: 9, ninth: 9, neunte: 9, neunten: 9, nona: 9, nono: 9, novena: 9, noveno: 9, nionde: 9, niende: 9,
  dixieme: 10, tenth: 10, zehnte: 10, zehnten: 10, decima: 10, decimo: 10, tionde: 10, tiende: 10 };
const VC_LAST = 'dernier|derniere|last|letzte|letzten|letzter|letztes|ultima|ultimo|sista|siste';
const VC_LAST2 = "avant[\\s'-]+derniere?|penultimate|second[\\s'-]+to[\\s'-]+last|last[\\s'-]+but[\\s'-]+one|vorletzte[nrs]?|penultim[oa]|nast[\\s'-]+sista|nest[\\s'-]+siste";
const VC_ART = "(?:le|la|l|the|der|die|das|den|dem|il|lo|el|al|det)";
const VC_PREP = "(?:de|du|of|von|vom|di|del|della|dello|for|pa)";
const VC_ROWW = "(?:ligne|selection|cheval|issue|choix|line|row|horse|outcome|option|zeile|auswahl|pferd|riga|selezione|cavallo|linea|fila|seleccion|caballo|raden|rad|linjen|linje|valet|valget|hasten|hesten)";
const VC_ROWB = "(?:ligne|line|row|zeile|riga|linea|fila|rad|raden|linje|linjen)";
const VC_ROWS = "(?:issue|selection|outcome|option|ergebnis|esito|resultado|utfall|utfallet)";
const VC_NOTAFTER = "(?![\\s']+(?:correction|modification|modif|changement|action|fois|change|edit|commande|minute|seconde|aenderung|correzione|cambio|andring|endring))";
const VC_PRON = "(?:celui|celle)[\\s'-]+(?:la|ci)|(?:le|la)[\\s']+meme|(?:lui|elle)[\\s']+aussi|this[\\s']+one|that[\\s']+one|the[\\s']+same(?:[\\s']+one)?|derselbe|dieselbe|dasselbe|lo[\\s']+stesso|la[\\s']+stessa|el[\\s']+mismo|la[\\s']+misma|den[\\s']+har|den[\\s']+dar|den[\\s']+samme";
let vcLastRef = null;  // dernière ligne touchée à la voix, pour « celui-là » dans la phrase suivante
function vcRefs(text, sport) {
  const st = { s: String(text || ''), n: vcN(String(text || '')) }, lost = [];
  const vol = sport ? 'sport' : 'turf', rows = vol === S.vol ? S.rows : (S.vols && S.vols[vol] && S.vols[vol].rows) || [];
  const lastFull = () => { for (let i = rows.length - 1; i >= 0; i--) if (!vcEmpty(rows[i])) return i; return rows.length - 1; };
  const canon = i => sport ? '#' + (i + 1) : 'numero ' + (rows[i].num || String(i + 1));
  const at = (i, prep, o) => { if (i < 0 || i >= rows.length) { lost.push(o.trim()); return ' , '; } return ' ' + (prep ? prep + ' ' : '') + canon(i) + ' '; };
  const ordN = w => { w = w.replace(/[\s'-]+/g, ' ').trim(); if (w in VC_ORD) return VC_ORD[w]; const m = /^(\d{1,2})(?:e|eme|ieme|er|re|ere|st|nd|rd|th|\.)$/.exec(w); return m ? +m[1] : null; };
  const ORD = "(?:" + Object.keys(VC_ORD).sort((a, b) => b.length - a.length).join('|') + "|\\d{1,2}(?:e|eme|ieme|er|re|ere|st|nd|rd|th)|" + VC_LAST2 + "|" + VC_LAST + ")";
  let k = 0;
  /* A. « la deuxième (ligne) », « du dernier », « the last one » ; B. « ligne 2 », « row 2 » (et « issue 2 » en Sport) ; C. « andra raden » ; chinois 第二行 */
  k += vcSub(st, new RegExp(VC_CB + "(?:(" + VC_PREP + ")[\\s']+(?:" + VC_ART + "[\\s']+)?|" + VC_ART + "[\\s']+)(" + ORD + ")(?:[\\s']+(?:" + VC_ROWW + "|one))?" + VC_NOTAFTER + VC_CE, 'gu'), (m, o) => {
    const w = m[2], n = new RegExp('^(?:' + VC_LAST2 + ')$', 'u').test(w) ? lastFull() : new RegExp('^(?:' + VC_LAST + ')$', 'u').test(w) ? lastFull() + 1 : ordN(w);
    return n == null ? null : at(n - 1, m[1], o); });
  k += vcSub(st, new RegExp(VC_CB + "(?:(" + VC_PREP + ")[\\s']+)?(?:" + VC_ART + "[\\s']+)?(?:" + VC_ROWB + (sport ? '|' + VC_ROWS : '') + ")[\\s']+(?:(?:numero|no|n|nr|number|nummer)[\\s']+)?(\\d{1,2}|" + VC_NUMW + ")(?!\\s*[.,]\\s*\\d)" + VC_CE, 'gu'), (m, o) => {
    const n = vcAmt(m[2]); return n == null || n < 1 ? null : at(n - 1, m[1], o); });
  k += vcSub(st, new RegExp(VC_CB + "(" + ORD + ")[\\s']+(?:raden|linjen|valet|valget|rad|linje)" + VC_CE, 'gu'), (m, o) => {
    const w = m[1], n = new RegExp('^(?:' + VC_LAST + ')$', 'u').test(w) ? lastFull() + 1 : ordN(w); return n == null ? null : at(n - 1, '', o); });
  k += vcSub(st, /倒數第二(?:行|項|個|匹)?|最後(?:一)?(?:行|項|個|匹)|第\s*(\d{1,2}|[一二兩三四五六七八九十]+)\s*(?:行|項|個|匹)/gu, (m, o) => {
    const n = m[0].startsWith('倒') ? lastFull() : m[0].startsWith('最') ? lastFull() + 1 : /\d/.test(m[1]) ? +m[1] : +zhNum(m[1]); return at(n - 1, '', o); });
  /* « celui-là », « le même », « il court finalement » : la dernière ligne citée dans la phrase, sinon la dernière touchée à la voix */
  const prevRef = a => {
    const before = st.n.slice(0, a), re = sport ? /#(\d+)/g : /(?:numero|no|n|le|du|au|nr|number)\s+(\d{1,2})(?![\d.,])/g; let m, last = null;
    while ((m = re.exec(before))) last = sport ? '#' + m[1] : 'numero ' + m[1];
    if (!last && vcLastRef && vcLastRef.vol === vol) last = sport ? vcLastRef.lab : 'numero ' + vcLastRef.lab;
    return last;
  };
  k += vcSub(st, new RegExp(VC_CB + "(?:" + VC_PRON + ")" + VC_CE + "|" + VC_CB + "(?:il|elle|it|er|sie)(?=[\\s']+(?:court|part|ne|n[\\s']+est|est|runs|is|isn|lauft|startet|ist|corre|springer|loper)" + VC_CE + ")", 'gu'), m => { const r = prevRef(m.index); return r ? ' ' + r + ' ' : null; });
  return { s: st.s, edit: k > 0, lost };
}
const VC_RFW = () => VC_KW.refund.concat(['remboursement', 'remboursements', 'rembourses', 'remboursees', 'refunds', 'erstattung', 'rimborsi']).map(vcEsc).join('|');
const VC_CTW = () => VC_KW.cut.map(vcEsc).join('|');
const VC_CL = "((?:(?![\\s']+(?:et|and|und|y|och|og|puis|then|aussi|also)[\\s']+)[^,.;!?])+?)(?=[\\s']*(?:[,.;!?]|[\\s']+(?:et|and|und|y|och|og|puis|then)[\\s']+|$))";
const VC_TOP = "(?:sur|pour|on|for|auf|fur|su|per|para|pa|til|till)";
const VC_OF = "(?:du|de[\\s']+la|de[\\s']+l|de|des|pour[\\s']+le|pour[\\s']+la|pour|sur[\\s']+le|sur[\\s']+la|sur|of|for|on|from|von|vom|der|del|della|dello|di|pa|til|for)";
const VC_RMV = "(?:enleve|enlever|enleves|retire|retirer|retires|supprime|supprimer|annule|annuler|efface|effacer|remove|cancel|undo|delete|entferne|entfernen|losche|togli|rimuovi|annulla|quita|elimina|ta[\\s']+bort|fjern)";
function vcFix(text) {
  const st = { s: text, n: vcN(text) }, RF = VC_RFW(), CT = VC_CTW(); let k = 0;
  /* « concernant le pari de Toulon, la mise doit être remboursée » (Arnaud, 1.84) → « Toulon remboursé » */
  k += vcSub(st, new RegExp(VC_CB + "(?:(?:concernant|pour|sur|au[\\s']+sujet[\\s']+de|a[\\s']+propos[\\s']+de|quant[\\s']+a|regarding|about|for|on|zu|bei|per|riguardo[\\s']+a|sobre|para|om|for)[\\s']+)?(?:(?:le|la|l|the|ce|cette|mon|ma|my|this|die|der|den|il|el|la)[\\s']+)(?:pari|paris|match|rencontre|ligne|selection|issue|bet|game|wette|spiel|scommessa|partita|apuesta|partido|spel|spill|kamp|match)[\\s']+(?:de|du|des|sur|on|of|for|auf|von|di|del|su|de|pa|om)[\\s']+(?:(?:la|le|l|the)[\\s']+)?", 'gu'), () => ' ');
  k += vcSub(st, new RegExp(VC_CB + "(?:la|sa|the)[\\s']+(?:mise|stake|einsatz|puntata|apuesta|insats|innsats)[\\s']+(?:du[\\s']+|(?:de|des|sur|on|of|for|von|auf|di|del|su|pa|for)[\\s']+(?:(?:la|le|l|the)[\\s']+)?(?![\\d\\s]))(?=[^,.;!?]*(?:" + RF + ")" + VC_CE + ")", 'gu'), () => ' ');
  k += vcSub(st, new RegExp("[\\s,;:]*(?:(?:la|sa|cette|ma|le|son|the|its|die|der|il|la|el|su)[\\s']+)?(?:mise|pari|bet|stake|einsatz|wette|puntata|scommessa|apuesta|insats|innsats)?[\\s']*(?:" + VC_CB + "(?:ne|n)[\\s']+)?" + VC_CB + "(?:doit|devra|devrait|va|sera|est|will|should|must|is|muss|soll|wird|ist|deve|dovra|e|debe|sera|es|ska|skall|ar|skal|er|blir)(?:[\\s']+(?:etre|be|been|werden|sein|essere|ser|estar|bli|vara|pas|not|nicht|non|no|inte|ikke))*[\\s']+(?=(?:" + RF + ")" + VC_CE + ")", 'gu'), (m, o) => /pas|not|nicht|non|no|inte|ikke/.test(m[0]) ? ' pas ' : ' ');
  /* participes avec accent : « le match est annulé », « reporté » = remboursé (« annule » sans accent reste « annuler ») */
  vcSub(st, /(?<![\p{L}\p{N}])(?:annulee?s?|reportee?s?)(?![\p{L}\p{N}])/gu, (m, o) => /é/i.test(o) ? ' remboursé ' : null);
  vcSub(st, new RegExp(VC_CB + "(?:cancell?ed|postponed|abandoned|abgesagt|verschoben|annullat[oaie]|rinviat[oaie]|cancelad[oa]s?|suspendid[oa]s?|aplazad[oa]s?|installd|installt|avlyst|utsatt)" + VC_CE, 'gu'), () => ' remboursé ');
  /* « le 3 est retiré », « forfait », « ne court pas », « scratched » = remboursé */
  vcSub(st, new RegExp(VC_CB + "(?:(?:est|a[\\s']+ete|sont|ont[\\s']+ete|is|has[\\s']+been|was|ist|wurde)[\\s']+(?:retiree?s?|forfaits?|scratched|withdrawn|out|zuruckgezogen|ritirat[oa]|retirad[oa]|struken|strøket)|forfaits?|np|scratched|scratch|withdrawn|zuruckgezogen|ritirat[oa]|ne[\\s']+(?:court|part|participe|courra|partira|prend)[\\s']+(?:pas|plus)(?:[\\s']+(?:le[\\s']+)?depart)?|(?:doesn[\\s']*t|does[\\s']+not|won[\\s']*t|will[\\s']+not|isn[\\s']*t|is[\\s']+not)[\\s']+(?:run|running|start|starting)|not[\\s']+running|lauft[\\s']+nicht|startet[\\s']+nicht|springer[\\s']+inte|starter[\\s']+ikke|loper[\\s']+ikke)" + VC_CE, 'gu'), () => ' remboursé ');
  /* il court finalement = plus remboursé */
  k += vcSub(st, new RegExp(VC_CB + "(?:court|part|runs|is[\\s']+running|lauft|startet|corre|parte|springer|starter|loper)[\\s']+(?:finalement|quand[\\s']+meme|en[\\s']+fait|after[\\s']+all|anyway|doch|alla[\\s']+fine|comunque|al[\\s']+final|anda|likevel)" + VC_CE, 'gu'), () => ' pas remboursé ');
  /* « n'est plus remboursé », « plus remboursé », « no longer refunded » = pas remboursé */
  vcSub(st, new RegExp(VC_CB + "(?:n[\\s']*(?:est|sont)[\\s']+)?(?:plus|no[\\s']+longer|not|nicht[\\s']+mehr|nicht|non[\\s']+piu|ya[\\s']+no|inte[\\s']+langre|ikke[\\s']+lenger)[\\s']+(?:" + RF + ")" + VC_CE, 'gu'), () => ' pas remboursé ');
  /* « enlève le remboursement du 3 » → « 3 pas remboursé » ; « enlève la décote du 7 » → « 7 sans décote » */
  k += vcSub(st, new RegExp(VC_CB + VC_RMV + "[\\s']+(?:(?:le|la|l|les|the|den|die|das|il|el|lo)[\\s']+)?(?:(" + RF + ")|(" + CT + "))[\\s']+" + VC_OF + "[\\s']+" + VC_CL, 'gu'), (m, o) => {
    const cl = o.slice(m[0].length - m[3].length); return ' ' + cl + (m[1] ? ' pas remboursé ' : ' sans décote '); });
  /* « décote 30 sur le 7 », « sans décote pour PSG », « remboursé pour le 3 » → la sélection d'abord */
  k += vcSub(st, new RegExp(VC_CB + "((?:" + CT + ")[\\s']+(?:de[\\s']+)?\\d+(?:[.,]\\d+)?[\\s']*(?:%|pour[\\s']*cent|percent)?|(?:sans|no|without|ohne|senza|sin|utan|uten|pas[\\s']+de)[\\s']+(?:" + CT + ")|(?:pas[\\s']+)?(?:" + RF + "))[\\s']+" + VC_TOP + "[\\s']+" + VC_CL, 'gu'), (m, o) => {
    const cl = o.slice(m[0].length - m[2].length), md = o.slice(0, m[1].length); return ' ' + cl + ' ' + md + ' '; });
  /* « la cote du 3 à 5 » → « 3 à 5 » ; « PSG passe à 2,10 » → « PSG à 2,10 » */
  k += vcSub(st, new RegExp(VC_CB + "(?:(?:la|les|the|die|il|el|den)[\\s']+)?(?:cotes?|odds|price|quote|quota|cuota|kvoten?|oddset)[\\s']+" + VC_OF + "[\\s']+", 'gu'), () => ' ');
  k += vcSub(st, new RegExp("[\\s']+(?:passe|passent|est|sont|is|now|ist|jetzt|devient|becomes|goes|maintenant)(?:[\\s']+(?:maintenant|now|jetzt))?(?=[\\s']+(?:a|à|at|to|auf|zu)[\\s']+[\\d+-])", 'gu'), () => ' ');
  /* « mets le 3 à 5 », « mets PSG à 2,10 » : la cote (pas la mise) */
  k += vcSub(st, new RegExp(VC_CB + "(?:mets|met|mettre|put|set|setze|metti|pon|satt|sett)[\\s']+(?!(?:(?:le|la|l|the)[\\s']+)?(?:mise|mises|stake|total|totale|gain|gains|target|budget|objectif|einsatz|puntata|apuesta|insats|innsats|commission|arrondi|minimum)" + VC_CE + ")((?:(?:le|la|l|the)[\\s']+)?[#\\p{L}\\p{N}][#\\p{L}\\p{N}' -]*?)(?=[\\s']+(?:a|à|at|to|auf|zu)[\\s']+[\\d+-])", 'gu'), (m, o) => ' ' + o.slice(o.length - m[1].length) + ' ');
  return { s: st.s, edit: k > 0 };
}
function vcCmds(text, sport) {
  let s = String(text || ''), n = '';
  const o0 = s;
  for (let i = 0; i < s.length; i++) { const c = s[i] === '’' ? "'" : s[i], k = vcKey(c); n += k.length === 1 ? k : c; }
  const out = [], cut = [];
  VC_CMDS.forEach(c => {
    if (!c.re) c.re = c.mk();
    c.re.lastIndex = 0; let m;
    while ((m = c.re.exec(n))) {
      const a = m.index, b = a + m[0].length;
      if (cut.some(([x, y]) => a < y && b > x)) continue;
      const v = c.val(m[0], m, sport, o0);
      if (v == null) continue;
      cut.push([a, b]);
      if (!out.some(o => o.k === c.k && JSON.stringify(o.v) === JSON.stringify(v))) out.push({ k: c.k, v, at: a });
    }
  });
  cut.sort((x, y) => y[0] - x[0]).forEach(([a, b]) => { s = s.slice(0, a) + ' , ' + s.slice(b); });
  return { cmds: out.sort((x, y) => x.at - y.at), rest: s };
}
/* découpe et met en forme : chaque élément est { k: type, v, a, b, w (mot d'origine) } */
function vcTokens(text, lang) {
  let s = ' ' + String(text || '') + ' ';
  if (lang === 'en' || lang === 'zh') s = s.replace(/(\d),(\d{3})(?!\d)/g, '$1$2');  // 1,000 = mille en anglais
  s = s.replace(/\b(?:non|pas)[\s-]?(?:partants?|runners?)\b/gi, ' nonrunner ').replace(/\bnon[\s-]?partente\b|\bno[\s-]?(?:corre|sale|participa)\b/gi, ' nonrunner ').replace(/\b(?:pour|per|por)\s?(?:cents?|cento|ciento)\b/gi, ' % ').replace(/%/g, ' % ');
  s = s.replace(/\b(?:remets?|remettre|remise|mets?|mettre)\s+(?:tout\s+|la\s+liste\s+)?(?:à|a)\s+z[ée]ro\b/gi, ' efface tout ').replace(/\bs\s?['’]\s?appelle\b/gi, ' sappelle ');
  /* décote mal transcrite : « à 8 de côte 30 », « des côtes 30 » après un nombre ; « rule 4 » (déduction anglaise) */
  s = s.replace(/(\d)\s+d[eé]s?\s+c[oô]tt?[eé]?s?\s+(?=(?:de\s+|à\s+)?\d{1,2}(?![.,]?\d)(?!\s*(?:virgule|point)))/gi, '$1 decote ')
    .replace(/\brule\s*(?:4|four|iv)\b/gi, ' cut ');
  s = s.replace(/[’']/g, ' ').replace(/[−–—]/g, '-').replace(/\bn\s?[°º]/gi, ' numero ').replace(/[°º]/g, ' ')
    .replace(/(\d)\s*,\s*(?=\d)/g, (m, d) => m.includes(' ') ? d + ' , ' : d + '.')  // 4,5 → 4.5 ; « 4, 7 » reste séparé
    .replace(/(\d)\s+(?:virgule|point|komma|virgola|coma)\s+(?=\d)/gi, '$1.')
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
    if (x.k === 'num' && x.int && n1 && n1.k === 'w' && ['virgule', 'point', 'dot', 'komma', 'virgola', 'coma', 'punto'].includes(n1.key) && n2 && n2.k === 'num' && n2.int) { t2[i + 2] = { k: 'num', v: parseFloat(x.v + '.' + n2.v), int: false, w: x.w + ' ' + n1.w + ' ' + n2.w }; i++; continue; }
    if (x.k === 'num' && x.int && n1 && n1.k === 'w' && vcIs(n1.key, 'join') && n2 && n2.k === 'num' && n2.int && n2.v > 0) { t3.push({ k: 'frac', a: x.v, b: n2.v, w: x.w + ' ' + n1.w + ' ' + n2.w }); i += 2; continue; }
    if (x.k === 'w' && vcIs(x.key, 'even')) { t3.push({ k: 'frac', a: 1, b: 1, w: x.w }); continue; }
    if (x.k === 'w' && vcIs(x.key, 'minus') && n1 && n1.k === 'num' && n1.v > 0 && n1.v <= 90 && n2 && n2.k === 'w' && vcIs(n2.key, 'pct')) { t3.push({ k: 'cutk', w: x.w }); continue; }
    if (x.k === 'w' && (vcIs(x.key, 'plus') || vcIs(x.key, 'minus')) && n1 && n1.k === 'num' && n1.v >= 100) { t3.push({ k: 'us', neg: vcIs(x.key, 'minus'), x: n1.v, w: x.w + n1.w }); i++; continue; }
    if (x.k === 'w' && ['€', '£', '$'].includes(x.w)) { t3.push({ k: 'cur', w: x.w }); continue; }
    if (x.k === 'w') {
      if (vcIs(x.key, 'cur')) t3.push({ k: 'cur', w: x.w });
      else if (vcIs(x.key, 'stake')) t3.push({ k: 'stake', w: x.w });
      else if (vcIs(x.key, 'target')) t3.push({ k: 'target', w: x.w });
      else if (vcIs(x.key, 'refund')) t3.push({ k: 'refund', w: x.w });
      else if (vcIs(x.key, 'cut')) { const pv = t3[t3.length - 1]; if (pv && pv.k === 'cutk') pv.w += ' ' + x.w; else t3.push({ k: 'cutk', w: x.w }); }  // « rule 4 deduction » = un seul mot
      else if (vcIs(x.key, 'comm')) t3.push({ k: 'comm', w: x.w });
      else if (vcIs(x.key, 'pct')) t3.push({ k: 'pct', w: x.w });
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
/* phrase → { rows: [{ lab, odds (texte au format du volet, '' si non dite), v, refund, cut }], mode, total, target, comm: { on, rate }, miss: [mots non compris] }
   Rien n'est calculé ici : ce sont les valeurs des champs, comme si on les avait tapées. */
/* 1.69 : le chinois s'écrit sans espaces. On sépare les mots connus (« 3號賠率4.5 », « 目標盈利50 », « 不收佣金 »)
   et on remplace les chiffres chinois (三號, 四點五) par des chiffres, pour que la suite les lise comme ailleurs. */
const ZH_D = { 零: 0, 一: 1, 二: 2, 兩: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function zhNum(w) {
  const [a, b] = w.split('點');
  const int = x => { if (!x) return 0; let t = 0, c = 0;
    for (const ch of x) { if (ch in ZH_D) c = ZH_D[ch]; else if (ch === '十') { t += (c || 1) * 10; c = 0; } else if (ch === '百') { t += (c || 1) * 100; c = 0; } else if (ch === '千') { t += (c || 1) * 1000; c = 0; } }
    return t + c; };
  return b != null ? int(a) + '.' + [...b].map(ch => ZH_D[ch] ?? '').join('') : String(int(a));
}
const ZH_W = ['解除鎖定', '不收佣金', '目標盈利', '最低注碼', '清除全部', '投注額', '注碼', '投注', '佣金', '退款', '退出', '退賽', '扣減', '賠率', '排序', '鎖定', '複製', '刪除', '清除', '分享', '設定', '打開', '體育', '賽馬', '和局', '全部', '號', '行', '匹'];
function zhSeg(t) {
  if (!/[\u3400-\u9fff]/.test(t)) return t;
  t = t.replace(/[零一二兩三四五六七八九十百千]+(?:點[零一二三四五六七八九]+)?(?=號|号|行|匹|個|蚊|元|\s|$|[，。、,])|(?<=注碼|投注額|投注|盈利|佣金|扣減|賠率|至|以)[零一二兩三四五六七八九十百千]+(?:點[零一二三四五六七八九]+)?/g, zhNum)
    .replace(/(\d)點(\d)/g, '$1.$2').replace(/號馬/g, '號').replace(/不收佣金/g, '不 佣金').replace(/清除全部/g, '清除 全部');
  return t.replace(new RegExp(ZH_W.join('|'), 'g'), ' $& ').replace(/\s+/g, ' ').trim();
}
function parseVoice(text, o) {
  o = o || {};
  text = zhSeg(text);
  const F = vcRefs(text, (o.vol || S.vol) === 'sport'); text = F.s;  // 1.83 : « la deuxième ligne », « la dernière », « celui-là »
  const C = vcCmds(text, (o.vol || S.vol) === 'sport');  // 1.68 : commandes de toute l'appli
  const X = vcFix(C.rest); text = X.s;  // 1.83 : « enlève la décote du 7 », « décote 30 sur le 7 », « la cote du 3 à 5 »
  let fmt = o.fmt || S.oddsFmt, sport = (o.vol || S.vol) === 'sport';
  const T = vcTokens(text, o.lang || S.lang), used = new Array(T.length).fill(false), res = { rows: [], mode: null, total: null, target: null, comm: null, miss: [] };
  const isSkip = x => x && x.k === 'w' && vcIs(x.key, 'skip');
  const kw0 = (x, l) => x && x.k === 'w' && vcIs(x.key, l);
  const negW = z => z && (z.k === 'w' || z.k === 'sel') && vcIs(vcKey(z.w), 'neg');
  const isNeg = i => negW(T[i - 1]) || (isSkip(T[i - 1]) && negW(T[i - 2]));  // « sans décote », « pas de commission »
  /* nombre placé après le mot (« décote de 30 % », « commission 5 ») ou avant (« 30 % de décote ») ; marque les mots pris */
  const numNear = i => {
    let j = i + 1;
    while (T[j] && !used[j] && (isSkip(T[j]) || T[j].k === 'at' || T[j].k === 'sep')) j++;
    if (T[j] && T[j].k === 'num' && !used[j]) { for (let q = i; q <= j; q++) used[q] = true; if (T[j + 1] && T[j + 1].k === 'pct') used[j + 1] = true; return T[j].v; }
    j = i - 1;
    while (T[j] && !used[j] && isSkip(T[j])) j--;
    if (T[j] && T[j].k === 'pct') j--;
    if (T[j] && T[j].k === 'num' && !used[j]) { for (let q = j; q <= i; q++) used[q] = true; return T[j].v; }
    return null;
  };
  /* -2. actions et renommage (1.52, demande d'Arnaud : tout piloter à la voix) */
  res.acts = []; res.vol = null; res.ren = []; res.cmds = C.cmds;
  const mark = (a, b) => { for (let q = a; q <= b; q++) { T[q] = { k: 'cm', w: T[q].w }; used[q] = true; } };
  for (let i = 0; i < T.length; i++) {
    const x = T[i];
    if (x.k !== 'w') continue;
    let a = null;
    if (vcIs(x.key, 'act_share')) a = 'share'; else if (vcIs(x.key, 'act_set')) a = 'settings'; else if (vcIs(x.key, 'act_reload')) a = 'reload';
    const v = vcIs(x.key, 'vol_turf') ? 'turf' : vcIs(x.key, 'vol_sport') ? 'sport' : null;
    if (!a && !v) continue;
    if (a) { if (!res.acts.includes(a)) res.acts.push(a); } else res.vol = v;
    let b = i;  // « ouvre les réglages », « passe en paris sportifs », « partage les mises »
    const near = y => y && (y.k === 'w' || y.k === 'stake') && (isSkip(y) || VC_NEAR.includes(vcKey(y.w)));
    while (b > 0 && i - b < 3 && near(T[b - 1])) b--;
    let e = i;
    while (T[e + 1] && e - i < 3 && near(T[e + 1])) e++;
    mark(b, e);
  }
  if (res.vol) { const v = res.vol; sport = v === 'sport'; if (!o.fmt && S.vols && S.vols[v] && v !== S.vol) fmt = S.vols[v].oddsFmt || fmt; }
  /* référence d'une ligne : numéro (Turf) ; nom, ou « issue 2 » / « ligne 2 » (Sport) → [texte, fin] */
  const ref = j => {
    while (T[j] && (isSkip(T[j]) || T[j].k === 'sel')) j++;
    if (!T[j]) return null;
    if (!sport) return T[j].k === 'num' && T[j].int ? [String(T[j].v), j] : null;
    if (kw0(T[j], 'rowsw') || (T[j].k === 'w' && ['issue', 'resultat', 'equipe', 'team', 'outcome', 'option'].includes(T[j].key))) { if (T[j + 1] && T[j + 1].k === 'num' && T[j + 1].int) return ['#' + T[j + 1].v, j + 1]; }
    let k = j, nm = [];
    while (T[k] && (T[k].k === 'w' && !vcIs(T[k].key, 'ren_mid') && !vcIs(T[k].key, 'ren_link') && !isSkip(T[k]) || (T[k].k === 'num' && T[k].int) || T[k].k === 'dash')) { nm.push(T[k].k === 'dash' ? T[k].a + '-' + T[k].b : T[k].w); k++; }
    return nm.length ? [nm.join(' '), k - 1] : null;
  };
  const val = j => {
    while (T[j] && ((isSkip(T[j]) && (!sport || ['le', 'la', 'les', 'l', 'the', 'de', 'en', 'der', 'die', 'das', 'il', 'el'].includes(T[j].key))) || T[j].k === 'sel' || (T[j].k === 'at' && !sport))) j++;
    if (!T[j]) return null;
    if (!sport) return T[j].k === 'num' && T[j].int && T[j].v >= 1 && T[j].v <= 99 ? [String(T[j].v), j] : null;
    let k = j, nm = [];
    while (T[k] && (T[k].k === 'w' || (T[k].k === 'num' && T[k].int) || T[k].k === 'dash')) { nm.push(T[k]); k++; }
    while (nm.length && isSkip(nm[nm.length - 1])) { nm.pop(); k--; }  // « … et », « … the » en fin de nom
    return nm.length ? [nm.map(x => x.k === 'dash' ? x.a + '-' + x.b : x.w).join(' '), k - 1] : null;
  };
  for (let i = 0; i < T.length; i++) {
    if (used[i]) continue;
    let r = null, v = null, st = i;
    if (kw0(T[i], 'ren_pre')) {  // « renomme l'issue 1 en PSG », « change le 3 en 5 »
      r = ref(i + 1); if (!r) continue;
      let j = r[1] + 1;
      if (!(T[j] && ((T[j].k === 'w' && (vcIs(T[j].key, 'ren_link') || vcIs(T[j].key, 'ren_mid'))) || (T[j].k === 'at' && ['a', 'to'].includes(vcKey(T[j].w)) && sport)))) continue;
      v = val(j + 1);
    } else if (kw0(T[i], 'ren_mid')) {  // « le 3 devient le 5 », « l'issue 1 s'appelle PSG »
      let b = i - 1; while (b > 0 && T[b - 1] && !used[b - 1] && !(T[b - 1].k === 'sep') && b > i - 4) b--;
      for (let a = b; a < i; a++) { const rr = ref(a); if (rr && rr[1] === i - 1) { r = rr; st = a; break; } }
      if (!r) continue;
      v = val(i + 1);
    } else continue;
    if (!v || v[0] === r[0]) continue;
    res.ren.push({ from: r[0], to: v[0] });
    mark(st, v[1]); i = v[1];
  }
  /* -1. nombre de lignes (1.51, demande d'Arnaud) : « je veux 5 sélections » (5 lignes à l'écran), « ajoute 2 lignes », « une ligne de plus »,
     « enlève une ligne », « 2 lignes de moins » ; les mots pris deviennent « cm » pour ne pas être lus comme une cote ou un numéro */
  res.count = null;
  const one = x => x && ((x.k === 'w' && ['un', 'une', 'a', 'an', 'ein', 'eine', 'einen', 'uno', 'una', 'ett', 'ei', '一'].includes(x.key)) || (x.k === 'at' && ['a', 'an'].includes(vcKey(x.w))));
  for (let i = 0; i < T.length; i++) {
    const x = T[i]; let n = null;
    if (x.k === 'num' && x.int && x.v >= 1 && x.v <= 30) n = x.v; else if (one(x)) n = 1; else continue;
    let j = i + 1, op = 'set';
    if (kw0(T[j], 'rowfill')) { if (['more', 'extra', 'supplementaire', 'supplementaires', 'autre', 'autres', 'weitere', 'altre', 'altra', 'mas', 'fler', 'flere'].includes(T[j].key)) op = 'add'; j++; }
    if (!kw0(T[j], 'rowsw')) continue;
    const take = [i, ...Array.from({ length: j - i }, (_, q) => i + 1 + q)], seen = [];
    for (let b = i - 1; b >= Math.max(0, i - 3); b--) {
      const y = T[b];
      if (kw0(y, 'rowadd')) { op = 'add'; take.push(b, ...seen); break; }
      if (kw0(y, 'del')) { op = 'rm'; take.push(b, ...seen); break; }
      if (y.k === 'stake' && ['mets', 'mettre', 'met'].includes(vcKey(y.w))) { take.push(b, ...seen); seen.length = 0; continue; }  // « mets 5 lignes »
      if (y.k === 'at' || (y.k === 'w' && ['veux', 'voudrais', 'faut', 'want', 'need', 'passe', 'passer', 'affiche', 'show', 'give', 'donne', 'moi', 'me', 'mir', 'voglio', 'quiero', 'vill', 'onsker'].includes(y.key))) { take.push(b, ...seen); seen.length = 0; continue; }
      if (isSkip(y)) { seen.push(b); continue; }
      break;
    }
    let k = j + 1;
    if (kw0(T[k], 'rowfill') && vcKey(T[k].w) === 'more') { op = op === 'set' ? 'add' : op; take.push(k); }
    else {
      if (T[k] && T[k].k === 'w' && ['de', 'en'].includes(T[k].key)) k++;
      if (T[k] && T[k].k === 'w' && (vcIs(T[k].key, 'plus') || ['more', 'extra'].includes(T[k].key))) { if (op === 'set') op = 'add'; for (let q = j + 1; q <= k; q++) take.push(q); }
      else if (T[k] && T[k].k === 'w' && (vcIs(T[k].key, 'minus') || ['less', 'fewer', 'weniger'].includes(T[k].key))) { op = 'rm'; for (let q = j + 1; q <= k; q++) take.push(q); }
    }
    if (op === 'set' && one(x)) continue;  // « une sélection » seule ne fixe pas le nombre de lignes
    res.count = { op, n };
    take.forEach(q => { T[q] = { k: 'cm', w: T[q].w }; used[q] = true; });
  }
  /* 0. corrections (« finalement », « ajoute ») et effacement (« supprime le 5 », « efface toute la liste ») */
  res.edit = F.edit || X.edit; res.clear = false; res.del = []; res.lost = F.lost;
  const kw = (x, l) => x && x.k === 'w' && vcIs(x.key, l);
  for (let i = 0; i < T.length; i++) {
    if (kw(T[i], 'corr')) { used[i] = true; res.edit = true; continue; }
    if (!kw(T[i], 'del')) continue;
    { let j = i + 1; while (T[j] && isSkip(T[j])) j++;  // « enlève la commission », « retire la décote » : c'est « sans », pas « efface »
      if (T[j] && ['comm', 'cutk', 'refund'].includes(T[j].k)) { T[i] = { k: 'w', key: 'sans', w: 'sans' }; continue; } }
    used[i] = true;
    let j = i + 1;
    while (T[j] && (isSkip(T[j]) || kw(T[j], 'listw'))) j++;
    const listSaid = T.slice(i + 1, j).some(x => kw(x, 'listw'));
    if (listSaid || !T[j] || ['sep', 'stake', 'target', 'comm', 'cutk', 'refund'].includes(T[j].k) || kw(T[j], 'del') || kw(T[j], 'corr')) { for (let q = i + 1; q < j; q++) used[q] = true; res.clear = true; continue; }
    // ce qu'il faut supprimer : des numéros (Turf) ou des noms (Sport), séparés par « et »
    let k = i + 1, name = [];
    const flush = () => { if (name.length) { res.del.push(name.join(' ')); name = []; } };
    while (T[k]) {
      const x = T[k];
      if (isSkip(x) || x.k === 'sel' || (x.k === 'w' && vcIs(x.key, 'neg'))) { if (sport && isSkip(x)) flush(); used[k++] = true; continue; }
      if (!sport && x.k === 'num' && x.int) { res.del.push(String(x.v)); used[k++] = true; continue; }
      if (sport && (x.k === 'w' && !kw(x, 'del') && !kw(x, 'corr') || (x.k === 'num' && x.int) || x.k === 'dash')) { name.push(x.k === 'dash' ? x.a + '-' + x.b : x.w); used[k++] = true; continue; }
      break;
    }
    flush(); i = k - 1;
  }
  /* 1. remboursé, décote, commission : retenus avec leur place dans la phrase, pour les rattacher à la bonne sélection */
  const mods = [];
  for (let i = 0; i < T.length; i++) {
    const x = T[i];
    if (x.k === 'refund') { const neg = isNeg(i); used[i] = true; if (neg) { used[i - 1] = true; if (!negW(T[i - 1])) used[i - 2] = true; } T[i] = { k: 'mod', w: x.w }; mods.push({ at: i, refund: !neg }); }
    else if (x.k === 'cutk') {
      const neg = isNeg(i); let v = neg ? 0 : numNear(i);
      used[i] = true; if (neg) { used[i - 1] = true; if (!negW(T[i - 1])) used[i - 2] = true; }
      if (v == null) { res.miss.push(x.w); continue; }
      if (v >= 1) v = v / 100;
      v = Math.round(v * 10) / 10;
      if (v < 0 || v > 0.9) { res.miss.push(x.w); continue; }
      mods.push({ at: i, cut: v });
      T[i] = { k: 'mod', w: x.w };
    } else if (x.k === 'comm') {
      const neg = isNeg(i);
      if (neg) { used[i] = true; used[i - 1] = true; if (!negW(T[i - 1])) used[i - 2] = true; res.comm = { on: false }; continue; }
      if (T[i + 1] && T[i + 1].k === 'w' && vcIs(T[i + 1].key, 'off')) { used[i] = used[i + 1] = true; res.comm = { on: false }; continue; }
      const v = numNear(i); used[i] = true;
      res.comm = v == null ? { on: true } : v === 0 ? { on: false } : v > 0 && v < 100 ? { on: true, rate: v } : (res.miss.push(x.w), { on: true });
    }
  }
  // les mots pris par l'étape 1 deviennent transparents pour la suite (« mod » : remboursé et décote, rattachés à une sélection ; « cm » : le reste)
  for (let q = 0; q < T.length; q++) if (used[q] && T[q].k !== 'mod') T[q] = { k: 'cm', w: T[q].w };
  /* 2. mise fixe / gain visé, avec ou sans montant */
  const amt = (i, key) => {  // « mise 100 », « mise fixe de 100 € », « gain visé 50 »
    let j = i + 1;
    while (T[j] && !used[j] && (T[j].k === 'stake' || T[j].k === 'target' || T[j].k === 'cur' || T[j].k === 'at' || isSkip(T[j]))) j++;
    if (T[j] && T[j].k === 'num' && !used[j]) { res[key] = T[j].v; for (let q = i; q <= j; q++) used[q] = true; if (T[j + 1] && T[j + 1].k === 'cur') used[j + 1] = true; return true; }
    return false;
  };
  for (let i = 0; i < T.length; i++) {
    if (used[i]) continue;
    if (T[i].k === 'stake') { if (amt(i, 'total')) res.target = null; else { used[i] = true; let j = i + 1; while (isSkip(T[j]) && !used[j]) used[j++] = true; } res.mode = 'stake'; }
    else if (T[i].k === 'target') { if (amt(i, 'target')) res.total = null; else { used[i] = true; let j = i + 1; while (isSkip(T[j]) && !used[j]) used[j++] = true; } res.mode = 'target'; }
  }
  for (let i = 0; i < T.length; i++) {  // « … 100 euros » sans le mot « mise »
    if (!used[i] && T[i].k === 'num' && T[i + 1] && T[i + 1].k === 'cur' && res.total == null && res.target == null) { res.total = T[i].v; res.mode = res.mode || 'stake'; used[i] = used[i + 1] = true; }
  }
  /* 3. sélections */
  const push = (lab, x, from, to) => {
    const c = vcOdds(x, fmt);
    for (let q = from; q <= to; q++) used[q] = true;
    if (!c || !(c.v >= 1.01 && c.v <= 1000)) { res.miss.push(T.slice(from, to + 1).filter(z => z.k !== 'mod').map(z => z.w).join(' ')); return; }
    res.rows.push({ lab, odds: c.txt || oddsText(c.v, fmt), v: c.v, from, to });
  };
  const pushBare = (lab, from, to) => { for (let q = from; q <= to; q++) used[q] = true; res.rows.push({ lab, odds: '', v: null, from, to }); };
  const passMod = k => { while (T[k] && (T[k].k === 'mod' || T[k].k === 'cm' || T[k].k === 'at' || T[k].k === 'sel' || T[k].k === 'sep' || isSkip(T[k]))) k++; return k; };
  const hasMod = (a, b) => { for (let q = a; q < b; q++) if (T[q] && T[q].k === 'mod') return true; return false; };
  let name = [], nameFrom = -1;
  const cap = l => l ? l.charAt(0).toUpperCase() + l.slice(1) : '';
  const nmOf = a => { a = a.slice(); while (a.length > 1 && /^(?:est|is|ist|e|es|ar|er|sont|are|passe|devient|aussi|also|auch|anche|tambien|ocksa|ogsa)$/.test(vcKey(a[a.length - 1]))) a.pop(); return cap(a.join(' ')); };  // « PSG est remboursé » : le nom est PSG
  for (let i = 0; i < T.length; i++) {
    if (used[i]) {
      if (sport && name.length) {
        if (T[i].k === 'cm') continue;
        if (T[i].k === 'mod') { const k = passMod(i); if (vcOddsTok(T[k]) && !used[k]) continue; pushBare(nmOf(name), nameFrom, i); name = []; continue; }
        res.miss.push(name.join(' ')); name = [];
      }
      continue;
    }
    const x = T[i];
    if (x.k === 'sep' || x.k === 'cur' || x.k === 'pct' || (isSkip(x) && !(sport && name.length))) { used[i] = true; continue; }
    if (!sport) {
      // Turf : [numéro] N [à] cote, avec « remboursé » ou « décote 30 » avant ou après la cote
      let j = i;
      if (x.k === 'sel') j++;
      const n = T[j];
      if (n && n.k === 'num' && n.int && n.v >= 1 && n.v <= 99 && !used[j]) {
        let k = j + 1;
        while (T[k] && (T[k].k === 'at' || (T[k].k === 'sel' && k === j + 1 && /^[號号]$/.test(T[k].w)) || T[k].k === 'mod' || T[k].k === 'cm' || isSkip(T[k]))) k++;
        // « … remboursé, le 9 à 12 » : un nombre suivi de « à » et d'une cote est le numéro suivant, pas la cote de celui-ci
        let q = k + 1; while (T[q] && (isSkip(T[q]) || T[q].k === 'cm')) q++;
        const nextLab = T[k] && T[k].k === 'num' && T[k].int && T[q] && T[q].k === 'at' && vcOddsTok(T[q + 1]);
        // « le 3 décote 20 et le 7 décote 10 » : après « remboursé » ou « décote », « et le 7 » commence une autre sélection (1.83)
        const newSel = hasMod(j + 1, k) && T.slice(j + 1, k).some((z, q) => (z.k === 'w' && ['et', 'and', 'puis', 'then', 'und', 'e', 'y', 'och', 'og'].includes(z.key) && T.slice(j + 1, j + 1 + q).some(w => w.k === 'mod')));
        if (vcOddsTok(T[k]) && !used[k] && !nextLab && !newSel) { push(String(n.v), T[k], i, k); i = k; continue; }
        if (newSel) { pushBare(String(n.v), i, k - 1); i = k - 1; continue; }
        if (hasMod(j + 1, k) || (nextLab && hasMod(j + 1, k))) { pushBare(String(n.v), i, k - 1); i = k - 1; continue; }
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
      push(nmOf(name), x, name.length ? nameFrom : i, i);
      name = []; continue;
    }
    if (x.k === 'at') { used[i] = true; continue; }
    res.miss.push(x.w); used[i] = true;
  }
  if (name.length) res.miss.push(name.join(' '));
  if (sport) res.rows.forEach(r => { if (/^(nul|match nul|draw|x|n)$/i.test(r.lab)) r.lab = /^(draw|x)$/i.test(r.lab) && !(/^x$/i.test(r.lab) && S.lang === 'fr') ? 'Draw' : 'Nul'; });
  /* 4. chaque « remboursé » ou « décote » va à la sélection qui le contient, sinon à la précédente, sinon à la suivante */
  mods.forEach(m => {
    const r = res.rows.find(x => x.from <= m.at && m.at <= x.to) || res.rows.filter(x => x.to < m.at).pop() || res.rows.find(x => x.from > m.at);
    if (!r) { res.miss.push(T[m.at].w); return; }
    if ('refund' in m) r.refund = m.refund;
    if ('cut' in m) r.cut = m.cut;
  });
  res.rows.forEach(r => { delete r.from; delete r.to; });
  return res;
}
/* reconnaissance vocale du navigateur */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let vcRec = null, vcOn = false, vcRes = null, vcErr = '';
const VT = () => VC_TX[S.lang] || VC_TX.en;
/* 1.47 : fenêtre centrée, exemples courts en pastilles, aide repliée, bouton Annuler */
const VC_UI = {
  fr: { autoClr: 'Liste vidée. Dicte ton nouveau pari…', clrRow: 'Vider la ligne', clrOdds: 'Effacer la cote', swap: 'Échanger', move: 'Déplacer', top: 'en haut', bottom: 'en bas', noCut: 'Plus de décote', undo: 'Annuler la dernière correction', undoNone: 'Rien à annuler', undone: 'Dernière correction annulée', tapStop: '· Touche le micro pour arrêter.', clr: 'Effacer le texte', copy: 'Copier la mise', win: 'Gain selon le gagnant', noInst: 'Déjà installée, ou pas possible ici (PC)', kbd: 'Utilise le micro de ton clavier : touche le texte ci-dessous, puis 🎤 sur le clavier.', hintT: 'Pilote toute l’appli à la voix', hintS: 'Touche le micro et dis : ', reload: 'Actualiser', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' lignes' : ' ligne'), help: 'Que puis-je dire ?', cancel: 'Annuler', chips: ['remboursé', 'décote 30'] },
  en: { autoClr: 'List cleared. Say your next bet…', clrRow: 'Clear the row', clrOdds: 'Clear the odds', swap: 'Swap', move: 'Move', top: 'to the top', bottom: 'to the bottom', noCut: 'No more cuts', undo: 'Undo the last change', undoNone: 'Nothing to undo', undone: 'Last change undone', tapStop: '· Tap the mic to stop.', clr: 'Clear the text', copy: 'Copy the stake', win: 'Profit by winner', noInst: 'Already installed, or not possible here (computer)', kbd: 'Use your keyboard’s mic: tap the text below, then 🎤 on the keyboard.', hintT: 'Control the whole app by voice', hintS: 'Tap the mic and say: ', reload: 'Refresh', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' rows' : ' row'), help: 'What can I say?', cancel: 'Cancel', chips: ['refund', 'cut 30'] },
  de: { autoClr: 'Liste geleert. Sag deine nächste Wette…', clrRow: 'Zeile leeren', clrOdds: 'Quote löschen', swap: 'Tauschen', move: 'Verschieben', top: 'nach oben', bottom: 'nach unten', noCut: 'Keine Abzüge mehr', undo: 'Letzte Änderung rückgängig', undoNone: 'Nichts rückgängig zu machen', undone: 'Letzte Änderung rückgängig gemacht', tapStop: '· Tippe aufs Mikrofon zum Beenden.', clr: 'Text löschen', copy: 'Einsatz kopieren', win: 'Gewinn je Sieger', noInst: 'Schon installiert oder hier nicht möglich (PC)', kbd: 'Nutze das Mikrofon deiner Tastatur: Tippe auf den Text unten, dann auf 🎤.', hintT: 'Steuere die ganze App per Stimme', hintS: 'Tippe aufs Mikrofon und sag: ', reload: 'Aktualisieren', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' Zeilen' : ' Zeile'), help: 'Was kann ich sagen?', cancel: 'Abbrechen', chips: ['erstattet', 'Abzug 30'] },
  it: { autoClr: 'Lista svuotata. Detta la prossima scommessa…', clrRow: 'Svuota la riga', clrOdds: 'Cancella la quota', swap: 'Scambia', move: 'Sposta', top: 'in alto', bottom: 'in basso', noCut: 'Nessuna riduzione', undo: 'Annulla l’ultima modifica', undoNone: 'Niente da annullare', undone: 'Ultima modifica annullata', tapStop: '· Tocca il microfono per fermare.', clr: 'Cancella il testo', copy: 'Copia la puntata', win: 'Vincita per vincitore', noInst: 'Già installata o non possibile qui (PC)', kbd: 'Usa il microfono della tastiera: tocca il testo qui sotto, poi 🎤 sulla tastiera.', hintT: 'Comanda tutta l’app con la voce', hintS: 'Tocca il microfono e di’: ', reload: 'Aggiorna', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' righe' : ' riga'), help: 'Cosa posso dire?', cancel: 'Annulla', chips: ['rimborsato', 'riduzione 30'] },
  es: { autoClr: 'Lista vaciada. Dicta tu próxima apuesta…', clrRow: 'Vaciar la fila', clrOdds: 'Borrar la cuota', swap: 'Intercambiar', move: 'Mover', top: 'arriba', bottom: 'abajo', noCut: 'Sin descuentos', undo: 'Deshacer el último cambio', undoNone: 'Nada que deshacer', undone: 'Último cambio deshecho', tapStop: '· Toca el micrófono para parar.', clr: 'Borrar el texto', copy: 'Copiar la apuesta', win: 'Ganancia según el ganador', noInst: 'Ya instalada o no es posible aquí (PC)', kbd: 'Usa el micrófono del teclado: toca el texto de abajo y luego 🎤 en el teclado.', hintT: 'Controla toda la app con la voz', hintS: 'Toca el micrófono y di: ', reload: 'Actualizar', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' filas' : ' fila'), help: '¿Qué puedo decir?', cancel: 'Cancelar', chips: ['reembolsado', 'reducción 30'] },
  sv: { autoClr: 'Listan tömd. Säg ditt nästa spel…', clrRow: 'Töm raden', clrOdds: 'Radera oddset', swap: 'Byt plats', move: 'Flytta', top: 'överst', bottom: 'nederst', noCut: 'Inga avdrag', undo: 'Ångra senaste ändringen', undoNone: 'Inget att ångra', undone: 'Senaste ändringen ångrad', tapStop: '· Tryck på mikrofonen för att sluta.', clr: 'Rensa texten', copy: 'Kopiera insatsen', win: 'Vinst per vinnare', noInst: 'Redan installerad, eller inte möjligt här (dator)', kbd: 'Använd tangentbordets mikrofon: tryck på texten nedan och sedan på 🎤.', hintT: 'Styr hela appen med rösten', hintS: 'Tryck på mikrofonen och säg: ', reload: 'Uppdatera', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' rader' : ' rad'), help: 'Vad kan jag säga?', cancel: 'Avbryt', chips: ['återbetald', 'avdrag 30'] },
  nb: { autoClr: 'Listen er tømt. Si neste spill…', clrRow: 'Tøm raden', clrOdds: 'Slett oddsen', swap: 'Bytt plass', move: 'Flytt', top: 'øverst', bottom: 'nederst', noCut: 'Ingen fradrag', undo: 'Angre siste endring', undoNone: 'Ingenting å angre', undone: 'Siste endring angret', tapStop: '· Trykk på mikrofonen for å stoppe.', clr: 'Tøm teksten', copy: 'Kopier innsatsen', win: 'Gevinst per vinner', noInst: 'Allerede installert, eller ikke mulig her (PC)', kbd: 'Bruk mikrofonen på tastaturet: trykk på teksten under, så på 🎤.', hintT: 'Styr hele appen med stemmen', hintS: 'Trykk på mikrofonen og si: ', reload: 'Oppdater', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + (c.n > 1 ? ' rader' : ' rad'), help: 'Hva kan jeg si?', cancel: 'Avbryt', chips: ['refundert', 'fradrag 30'] },
  zh: { autoClr: '已清空清單。請說出下一注…', clrRow: '清空此行', clrOdds: '清除賠率', swap: '對調', move: '移動', top: '到頂部', bottom: '到底部', noCut: '取消所有扣減', undo: '復原上一次修改', undoNone: '沒有可復原的修改', undone: '已復原上一次修改', tapStop: '・按咪高峰停止。', clr: '清除文字', copy: '複製注碼', win: '按勝出者計盈利', noInst: '已安裝，或此裝置不支援（電腦）', kbd: '請用鍵盤的咪高峰：按下面的文字，再按鍵盤上的 🎤。', hintT: '用聲音操控整個應用程式', hintS: '按咪高峰，然後說：', reload: '重新整理', rows: c => (c.op === 'add' ? '+' : c.op === 'rm' ? '−' : '') + c.n + ' 行', help: '可以說甚麼？', cancel: '取消', chips: ['退款', '扣減 30'] }
};
const VU = () => VC_UI[S.lang] || VC_UI.en;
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
  $('vcSt').classList.toggle('on', vcOn);
}
/* 1.80 (choix d'Arnaud) : écoute continue. Le micro reste ouvert jusqu'au toucher sur le micro (ou 10 s sans parole) :
   une pause ne le coupe plus. Le navigateur arrête parfois l'écoute de lui-même (Android, silence) : on la relance aussitôt.
   Ce qui est dicté s'ajoute à l'endroit du curseur (ou à la fin), sans jamais effacer le texte déjà là. */
const VC_SILENCE = 10000;
let vcWant = false, vcBase = null, vcDone = '', vcSil = 0, vcFails = 0, vcCaret = null;
const vcJoin = (...p) => p.filter(x => x && x.trim()).map(x => x.trim()).join(' ');
function vcPut(live) {  // texte affiché = avant le curseur + dicté + après le curseur
  const ta = $('vcText'), mid = vcJoin(vcDone, live), v = vcJoin(vcBase.pre, mid);
  ta.value = vcJoin(v, vcBase.post); vcCaret = v.length;
  vcShow(); vcClrShow();
}
function vcSilence() { clearTimeout(vcSil); vcSil = setTimeout(() => { if (vcWant) { vcWant = false; vcStop(true); } }, VC_SILENCE); }
function vcStart() {
  const V = VT();
  if (!SR) { vcMsg(V.none, true); mz('dictee', { etape: 'echec', cause: 'non_disponible' }); return; }
  if (!navigator.onLine) { vcMsg(V.offline, true); return; }
  const ta = $('vcText'), v = ta.value, c = vcCaret == null || vcCaret > v.length ? v.length : vcCaret;
  vcBase = { pre: v.slice(0, c), post: v.slice(c) }; vcDone = ''; vcWant = true; vcFails = 0;
  vcListen(true);
}
function vcListen(first) {
  const V = VT();
  try { if (vcRec) { vcRec.onend = vcRec.onerror = vcRec.onresult = null; vcRec.abort(); } } catch (e) {}
  vcErr = '';
  const r = new SR(); vcRec = r;
  r.lang = vcLang(); r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
  /* 1.53 (sécurité iPhone, accord d'Arnaud) : si la dictée du navigateur ne démarre pas (souvent dans l'appli installée sur iPhone),
     on passe au micro du clavier : message, et le texte prend le focus pour ouvrir le clavier */
  let started = false, heard = false;
  const t0 = Date.now();
  let fin = [], from = 0;  // phrases finies de cette écoute ; from : résultats déjà vidés par « efface tout » (1.84) (Android répète la phrase en l'allongeant : on garde la plus longue)
  clearTimeout(vcWatch);
  if (first) vcWatch = setTimeout(() => { if (started || vcRec !== r) return; r.onerror = r.onend = r.onresult = null; vcRec = null; vcWant = false; try { r.abort(); } catch (e) {} vcKbd(); }, 3000);
  r.onstart = () => { started = true; clearTimeout(vcWatch); vcOn = true; vcPaintMic(); vcMsg(V.listen + ' ' + VU().tapStop); if (first) vcSilence(); };
  r.onresult = e => {
    heard = true; vcFails = 0; vcSilence();
    fin = []; let live = '';
    for (let i = from; i < e.results.length; i++) {
      const x = e.results[i], tx = (x[0].transcript || '').trim();
      if (!tx) continue;
      if (x.isFinal && !(x[0].confidence === 0 && i === e.results.length - 1)) {  // Android : confiance 0 = encore provisoire
        const k = vcKey(tx), l = fin.length ? vcKey(fin[fin.length - 1]) : null;
        if (l != null && k.startsWith(l)) fin[fin.length - 1] = tx; else if (l == null || !l.startsWith(k)) fin.push(tx);
      } else live = vcJoin(live, tx);
    }
    if (fin.length && vcClearOnly(fin[fin.length - 1])) {  // 1.84 (demande d'Arnaud) : « efface tout » vide la liste tout de suite, sans valider
      from = e.results.length; fin = []; vcDone = ''; vcBase = { pre: '', post: '' }; vcCaret = 0; vcAutoClear(); vcPut(''); return;
    }
    const f = fin.join(' ');
    if (live && f && vcKey(live).startsWith(vcKey(f))) live = live.slice(f.length);
    vcPut(vcJoin(f, live));
  };
  r.onerror = e => {
    vcErr = e.error;
    if (e.error === 'no-speech' || e.error === 'aborted') return;  // un silence : la relance s'en occupe (onend)
    vcWant = false; clearTimeout(vcWatch); clearTimeout(vcSil);
    mz('dictee', { etape: 'echec', cause: String(e.error || '?') });
    if (e.error === 'not-allowed' || e.error === 'network' || e.error === 'service-not-allowed' || e.error === 'audio-capture') { vcKbd(e.error === 'not-allowed' ? V.denied : e.error === 'network' ? V.offline : ''); return; }
    vcMsg(e.error === 'language-not-supported' ? V.none : V.fail, true);
  };
  r.onend = () => {
    if (vcRec !== r) return;
    vcDone = vcJoin(vcDone, fin.join(' '));  // ce qui est fini est gardé pour les relances
    vcRec = null;
    if (!heard && Date.now() - t0 < 1500) vcFails++;
    if (vcWant && vcFails < 4) { vcListen(false); return; }  // le navigateur a coupé de lui-même : on relance
    vcWant = false; clearTimeout(vcSil);
    vcOn = false; vcPaintMic(); vcPut('');
    if (!vcErr || vcErr === 'no-speech' || vcErr === 'aborted') vcMsg(vcDone || $('vcText').value.trim() ? V.again : V.silent, !vcDone && !$('vcText').value.trim());
  };
  try { r.start(); } catch (e) { clearTimeout(vcWatch); vcWant = false; if (first) vcKbd(); else { vcOn = false; vcPaintMic(); } }
}
let vcWatch = 0;
function vcKbd(first) {  // passer au micro du clavier
  mz('dictee', { etape: 'micro_du_clavier' });
  vcOn = false; vcPaintMic();
  vcMsg((first ? first + ' ' : '') + VU().kbd, !!first);
  $('vcSt').classList.add('kbd');
  try { const ta = $('vcText'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) {}
}
function vcStop(auto) { if (!auto) vcWant = false; clearTimeout(vcSil); try { if (vcRec) vcRec.stop(); else if (vcOn) { vcOn = false; vcPaintMic(); } } catch (e) {} }
/* croix pour vider le texte (1.79) */
function vcClrShow() { $('vcClr').hidden = !$('vcText').value; }
/* lignes déjà à l'écran visées par une phrase sans cote (« numéro 5 remboursé ») */
const vcFind = lab => { if (/^#\d+$/.test(lab)) { const i = +lab.slice(1) - 1; return i < S.rows.length ? i : -1; } const k = vcKey(String(lab).trim()); const i = S.rows.findIndex((r, i) => sp() ? vcKey((r.name || '').trim()) === k && k !== '' : String(label(r, i)) === String(lab));
  if (i >= 0 || !sp() || k.length < 2) return i;
  /* 1.84 : en Sport, « Toulon » trouve « Toulon gagne de plus de 12 » s'il est le seul nom qui contient ce mot */
  const re = new RegExp('(^|[^\\p{L}\\p{N}])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^\\p{L}\\p{N}])', 'u'), f = [];
  S.rows.forEach((r, q) => { if (re.test(vcKey((r.name || '').trim()))) f.push(q); });
  return f.length === 1 ? f[0] : -1; };
const vcRefTxt = lab => { const L = t(); if (/^#\d+$/.test(lab)) { const r = S.rows[+lab.slice(1) - 1]; return sp() ? (r && (r.name || '').trim()) || L.outcome + ' ' + lab.slice(1) : lab.slice(1); } return sp() ? lab : L.no + ' ' + lab; };  // 1.83 : « #2 » = 2e ligne
const vcNum = x => lc().dc === ',' ? String(x).replace('.', ',') : String(x);
const vcEmpty = r => !r.num && !r.name && !r.odds && !r.cut && !r.refund && !r.manual;
function vcShow() {
  const V = VT(), L = t(), txt = $('vcText').value;
  vcRes = txt.trim() ? parseVoice(txt) : { rows: [], mode: null, total: null, target: null, comm: null, miss: [], del: [], clear: false, edit: false, acts: [], ren: [], vol: null, cmds: [], lost: [] };
  if (vcRes.vol && vcRes.vol !== S.vol) vcRes = parseVoice(txt, { vol: vcRes.vol });
  { const f = (vcRes.cmds || []).find(c => c.k === 'fmt'); if (f && f.v !== S.oddsFmt) vcRes = parseVoice(txt, { vol: vcRes.vol || S.vol, fmt: f.v }); }  // « cotes anglaises, 3 à 5 contre 2 »  // « en paris sportifs : PSG 2,10… » se lit comme du Sport
  const R = vcRes, fresh = R.rows.some(r => r.odds) && !R.edit, lost = [];
  R.fresh = fresh;
  let h = R.rows.map(r => {
    const tags = (r.refund ? `<span class="tg">${esc(L.refund)}</span>` : '') + (r.cut > 0 && !r.refund ? `<span class="tg">${esc(L.cut + ' ' + cutTxt(r.cut))}</span>` : '') + (r.refund === false && !fresh ? `<span class="tg off">${esc(L.refund)}</span>` : '') + (r.cut === 0 && !fresh ? `<span class="tg off">${esc(L.cut)}</span>` : '');
    const ko = !fresh && !r.odds && (R.clear || vcFind(r.lab) < 0);
    if (ko) lost.push(vcRefTxt(r.lab));
    const odds = r.odds ? esc(r.odds) : '';
    if (sp()) return `<li${ko ? ' class="ko"' : ''}><span class="nm">${esc(/^#\d+$/.test(r.lab) ? vcRefTxt(r.lab) : r.lab || '?')}</span>${odds}${tags}</li>`;
    const [bg, fg] = r.lab ? clothOf(r.lab) : ['var(--line)', 'var(--ink)'];
    return `<li${ko ? ' class="ko"' : ''}><span class="no" style="background:${bg};color:${fg}">${esc(r.lab || '?')}</span>${odds}${tags}</li>`;
  }).join('');
  if (R.clear) h = `<li class="amt clr">${esc(L.cleared)}</li>` + h;
  let delOk = 0;
  R.del.forEach(d => { const ko = R.clear || vcFind(d) < 0; if (ko) lost.push(vcRefTxt(d)); else delOk++;
    h += sp() ? `<li class="del${ko ? ' ko' : ''}"><span class="nm">${esc(vcRefTxt(d))}</span></li>` : (() => { const [bg, fg] = clothOf(d); return `<li class="del${ko ? ' ko' : ''}"><span class="no" style="background:${bg};color:${fg}">${esc(d)}</span></li>`; })(); });
  if (R.vol && R.vol !== S.vol) h = `<li class="amt">${esc(R.vol === 'sport' ? L.volSport : L.volTurf)}</li>` + h;
  R.ren.forEach(x => { const from = /^#\d+$/.test(x.from) ? (sp() ? L.outcome + ' ' + x.from.slice(1) : x.from.slice(1)) : x.from, ko = R.vol === S.vol || !R.vol ? vcFind(x.from) < 0 : false;
    h += `<li class="amt${ko ? ' ko' : ''}">${esc((sp() || R.vol === 'sport' ? '' : L.no + ' ') + from + ' → ' + x.to)}</li>`; if (ko) lost.push(from); });
  if (R.count) h += `<li class="amt">${esc(VU().rows(R.count))}</li>`;
  R.acts.forEach(a => { h += `<li class="amt">${esc(a === 'share' ? L.shareBtn : a === 'settings' ? L.settings : VU().reload)}</li>`; });
  R.cmds.forEach(c => { const x = vcCmdLab(c); h += `<li class="amt${x.ko ? ' ko' : ''}">${esc(x.t)}</li>`; if (x.ko && x.n) lost.push(x.n); });
  (R.lost || []).forEach(x => lost.push(x));
  if (R.total != null) h += `<li class="amt">${esc(L.fixed)} ${esc(money(R.total))}</li>`;
  else if (R.target != null) h += `<li class="amt">${esc(L.target)} ${esc(money(R.target))}</li>`;
  else if (R.mode) h += `<li class="amt">${esc(R.mode === 'stake' ? L.fixed : L.target)}</li>`;
  if (R.comm) h += `<li class="amt">${esc(R.comm.on ? L.commission + (R.comm.rate != null ? ' ' + vcNum(R.comm.rate) + lc().pct : '') : V.noComm)}</li>`;
  $('vcList').innerHTML = h;
  const miss = R.miss.length ? V.miss(R.miss.join(' · ')) : '';
  $('vcMiss').hidden = !miss && !lost.length;
  $('vcMiss').textContent = [miss, lost.length ? V.notFound(lost.join(', ')) : ''].filter(Boolean).join(' — ');
  const n = R.rows.filter(r => r.odds).length;
  $('vcGo').textContent = fresh ? V.fill(R.rows.length) : V.apply;
  $('vcGo').disabled = !(fresh || R.clear || delOk || R.rows.some(r => r.odds || (!R.clear && vcFind(r.lab) >= 0)) || R.mode || R.total != null || R.target != null || R.comm || R.count || R.ren.length || R.acts.length || R.cmds.some(c => !vcCmdLab(c).ko) || (R.vol && R.vol !== S.vol));
}
let vcFrom = null;
function openVoice(e) {
  vcFrom = e && e.currentTarget && e.currentTarget.focus ? e.currentTarget : null;
  closeMenus(); closeWin();
  const V = VT();
  $('vcTitle').textContent = V.title; $('vcClose').setAttribute('aria-label', t().close || 'Close');
  $('vcText').placeholder = V.ph; $('vcText').value = ''; vcCaret = null; vcBase = null; vcDone = '';
  $('vcClr').setAttribute('aria-label', VU().clr); $('vcClr').hidden = true;
  const q = { fr: ['« ', ' »'], de: ['„', '“'], it: ['«', '»'], es: ['«', '»'], nb: ['«', '»'], sv: ['”', '”'], zh: ['「', '」'] }[S.lang] || ['“', '”'];
  const ex = V.ex[sp() ? 'sport' : 'turf'][S.oddsFmt], U = VU(), parts = ex.split(/,\s+|\s*，\s*/);
  $('vcEx').textContent = q[0] + ex + q[1];
  $('vcMore').textContent = V.more;
  $('vcChips').innerHTML = [parts[0], ...U.chips, parts[parts.length - 1]].map(c => `<span>${esc(q[0] + c + q[1])}</span>`).join('');
  $('vcHelp').textContent = U.help; $('vcHelp').setAttribute('aria-expanded', 'false'); $('vcHelpBox').hidden = true;
  $('vcCancel').textContent = U.cancel;
  vcShow(); vcPaintMic();
  $('scrim').hidden = false; $('voiceSheet').hidden = false;
  $('vcSt').classList.remove('kbd');
  if (SR && navigator.onLine) vcStart(); else vcKbd(SR ? V.offline : '');
}
function closeVoice() {
  if ($('voiceSheet').hidden) return;
  vcWant = false; clearTimeout(vcSil);
  try { if (vcRec) { vcRec.onend = vcRec.onerror = vcRec.onresult = null; vcRec.abort(); vcRec = null; } } catch (e) {}
  clearTimeout(vcWatch); vcOn = false; vcPaintMic(); $('voiceSheet').hidden = true; $('scrim').hidden = true;
  (vcFrom || $('voiceBtn')).focus({ preventScroll: true });
}
function vcFill() {
  if (!vcRes) return;
  mz('dictee', { etape: 'remplie', reconnaissance: SR ? vcLang() : 'clavier' });
  if (vcRes.cmds.some(c => c.k === 'undo')) { closeVoice(); vcUndo(); return; }  // 1.83 : « annule » défait la dernière correction dictée
  if (vcRes.vol && vcRes.vol !== S.vol) { setVol(vcRes.vol); vcRes = parseVoice($('vcText').value); }  // 1.52 : changer de volet d'abord
  if (vcRes.cmds.some(c => VC_SETS.includes(c.k))) { const fr = vcRes.fresh; vcRunSet(vcRes); vcRes = parseVoice($('vcText').value); vcRes.fresh = fr; }  // 1.68 : réglages avant les lignes
  const R = vcRes, before = JSON.stringify({ rows: S.rows, mode: S.mode, total: S.total, target: S.target, commOn: S.commOn, rate: S.rate }), vol = S.vol;
  const setMods = (row, r) => {
    if (r.refund != null) row.refund = r.refund;
    if (r.cut != null) { row.cut = r.cut > 0 ? r.cut.toFixed(1) : ''; row.showCut = false; }
    if (row.refund && row.manual) row.refund = false;  // une mise verrouillée ne peut pas être remboursée
  };
  let n = 0;
  if (R.clear) S.rows = freshRows();  // « efface toute la liste » : comme Vider (montants et réglages gardés)
  if (!sp()) S.rows.forEach((r, i) => { if (!r.num && !vcEmpty(r)) r.num = String(label(r, i)); });  // les numéros affichés restent les mêmes
  R.del.forEach(d => { const i = vcFind(d); if (i >= 0) { S.rows.splice(i, 1); n++; } });
  while (S.rows.length < 2) S.rows.push(newRow());
  if (R.fresh) {  // au moins une cote dite, sans « finalement » ni « ajoute » : nouvelle liste
    S.rows = R.rows.map(r => { const row = Object.assign(newRow(), sp() ? { name: r.lab } : { num: r.lab }, { odds: r.odds }); setMods(row, r); return row; });
    while (S.rows.length < 2) S.rows.push(newRow());
    n = R.rows.length;
  } else R.rows.forEach(r => {  // sinon : on modifie les lignes à l'écran, et une sélection nouvelle avec sa cote est ajoutée
    let i = r.lab !== '' ? vcFind(r.lab) : -1;
    if (i < 0 && r.odds) {
      i = S.rows.findIndex(vcEmpty);
      if (i < 0) { S.rows.push(newRow()); i = S.rows.length - 1; }
      if (sp()) S.rows[i].name = r.lab; else S.rows[i].num = r.lab || String(i + 1);
    }
    if (i < 0) return;
    if (r.odds) S.rows[i].odds = r.odds;
    setMods(S.rows[i], r); n++;
  });
  R.ren.forEach(x => { const i = vcFind(x.from); if (i < 0) return; if (sp()) S.rows[i].name = x.to; else S.rows[i].num = x.to; n++; });  // 1.52 : « le 3 devient le 5 », « renomme l'issue 1 en PSG »
  if (R.count) {  // 1.51 : nombre de lignes (« je veux 5 sélections », « ajoute 2 lignes », « enlève une ligne »)
    const c = R.count, len = S.rows.length;
    const want = Math.max(2, Math.min(30, c.op === 'set' ? c.n : c.op === 'add' ? len + c.n : len - c.n));
    const free = r => !r.odds && !r.cut && !r.refund && !r.manual && (!sp() || !r.name);
    while (S.rows.length < want) {
      const row = newRow();
      if (!sp() && S.rows.some(r => r.num)) { const taken = new Set(S.rows.map((r, i) => String(label(r, i)))); let k = 1; while (taken.has(String(k))) k++; row.num = String(k); }
      S.rows.push(row);
    }
    while (S.rows.length > want) { let i = -1; for (let q = S.rows.length - 1; q >= 0; q--) if (free(S.rows[q])) { i = q; break; } S.rows.splice(i >= 0 ? i : S.rows.length - 1, 1); }
    if (want !== len || R.fresh) n = Math.max(n, 1);
  }
  if (R.mode) S.mode = R.mode;
  if (R.total != null) { S.mode = 'stake'; S.total = vcNum(R.total); }
  if (R.target != null) { S.mode = 'target'; S.target = vcNum(R.target); }
  if (R.comm) { S.commOn = R.comm.on; if (R.comm.rate != null) S.rate = vcNum(R.comm.rate); }
  R.cmds.forEach(c => {  // 1.83 : vider, effacer la cote, échanger, déplacer, plus de décote, augmenter ou baisser un montant
    const v = c.v, i = v && v.lab != null ? vcFind(v.lab) : -1, r = S.rows[i];
    if (c.k === 'nocut') S.rows.forEach(x => { if (x.cut) { x.cut = ''; x.showCut = false; n++; } });
    else if ((c.k === 'clearodds' || c.k === 'clearrow') && r) { r.odds = ''; if (c.k === 'clearrow') Object.assign(r, { cut: '', showCut: false, refund: false, manual: false, manualStake: '', floor: false }); n++; }
    else if (c.k === 'swap') { const a = vcFind(v.a), b = vcFind(v.b); if (a >= 0 && b >= 0) { [S.rows[a], S.rows[b]] = [S.rows[b], S.rows[a]]; n++; } }
    else if (c.k === 'move' && r) { S.rows.splice(i, 1); if (v.to === 'top') S.rows.unshift(r); else { let j = -1; S.rows.forEach((x, q) => { if (!vcEmpty(x)) j = q; }); S.rows.splice(j + 1, 0, r); } n++; }
    else if (c.k === 'amt') { const x = vcAmtNew(v); if (x == null) return; if (v.f === 'stake') { S.mode = 'stake'; S.total = vcNum(x); } else { S.mode = 'target'; S.target = vcNum(x); } n++; }
  });
  { const lr = [...R.rows.map(x => x.lab), ...R.cmds.map(c => c.v && c.v.lab)].filter(Boolean).pop(); if (lr) vcLastRef = { vol: S.vol, lab: lr }; }
  closeVoice(); applyStatic(); renderRows(); update();
  const lk = vcRunLock(R);  // 1.68 : verrouiller / déverrouiller une mise (après le calcul, pour reprendre la mise affichée)
  R.cmds.filter(c => c.k === 'copy').slice(0, 1).forEach(c => { const i = vcFind(c.v.lab); if (i >= 0) copyStake(i); });  // tout de suite : le presse-papiers demande un toucher récent
  const changed = n || R.clear || R.del.length || R.mode || R.total != null || R.target != null || R.comm || R.count || lk;
  const later = R.cmds.filter(c => VC_LATER.includes(c.k) && !vcCmdLab(c).ko);
  if (R.cmds.some(c => c.k === 'install') && $('instBtn').hidden) setTimeout(() => toast(VU().noInst), changed ? 3200 : 60);
  if (R.acts.length || later.length) setTimeout(() => {
    if (R.acts.includes('reload')) { save(); location.reload(); return; }
    const srt = later.find(c => c.k === 'sort'); if (srt) sortRows(srt.v, vcSortLab(srt.v));
    const p = later.find(c => c.k !== 'sort' && (!['min', 'stats'].includes(c.k) || c.v === 'open'));
    if (p) vcOpenCmd(p);
    else if (R.acts.includes('settings')) openSheet(); else if (R.acts.includes('share')) openShare();
  }, changed ? 350 : 60);
  if (!changed) return;
  const back = vcLast = { vol, before };
  toast(R.fresh ? VT().filled(n) : R.clear && !n && !R.rows.length ? t().cleared : VT().apply + ' ✓', () => { if (S.vol !== vol) return; vcRestore(back); if (vcLast === back) vcLast = null; });
}
/* 1.84 (demande d'Arnaud) : dire « efface tout » pendant l'écoute vide la liste en arrière-plan et le texte, sans toucher « Appliquer » :
   on peut dicter le pari suivant aussitôt. Seulement à la voix (pas en tapant), seulement si la phrase ne dit rien d'autre ; « annule » la rétablit. */
function vcClearOnly(tx) {
  const R = parseVoice(tx);
  return R.clear && !R.rows.length && !R.del.length && !R.cmds.length && !R.acts.length && !R.ren.length && !R.count && !R.mode && R.total == null && R.target == null && !R.comm && !(R.vol && R.vol !== S.vol);
}
function vcAutoClear() {
  const before = JSON.stringify({ rows: S.rows, mode: S.mode, total: S.total, target: S.target, commOn: S.commOn, rate: S.rate }), back = vcLast = { vol: S.vol, before };
  S.rows = freshRows(); renderRows(); update();
  vcMsg(VU().autoClr);
  toast(t().cleared, () => { vcRestore(back); if (vcLast === back) vcLast = null; });
  mz('dictee', { etape: 'videe' });
}
/* 1.83 : « annule » (choix d'Arnaud : un seul pas) défait la dernière modification dictée, même fenêtre fermée, tant que l'appli reste ouverte */
let vcLast = null;
function vcRestore(L) {
  if (S.vol !== L.vol) setVol(L.vol);
  const b = JSON.parse(L.before); S.rows = b.rows.map(r => Object.assign(r, { id: ++uid })); S.mode = b.mode; S.total = b.total; S.target = b.target; S.commOn = b.commOn; S.rate = b.rate;
  applyStatic(); renderRows(); update();
}
function vcUndo() { const L = vcLast; if (!L) { toast(VU().undoNone); return; } vcLast = null; vcRestore(L); toast(VU().undone); }
function vcAmtNew(v) {  // nouveau montant de la mise totale ou du gain visé, ou null
  const b = parseFloat(String(v.f === 'stake' ? S.total : S.target).replace(',', '.'));
  if (isNaN(b) && v.op !== '+') return null;
  const x = v.op === '+' ? (b || 0) + v.n : v.op === '-' ? b - v.n : v.op === '*' ? b * v.n : b / v.n;
  return x > 0 ? Math.round(x * 100) / 100 : null;
}
/* 1.68 : libellé, réglages, verrou et ouvertures des commandes de toute l'appli (vcCmds) */
const VC_SETS = ['vols', 'theme', 'lang', 'cur', 'fmt', 'rnd', 'reg', 'min', 'stats'], VC_LATER = ['legal', 'rg', 'install', 'tour', 'win', 'sort', 'min', 'stats'];
const vcSortLab = k => { const L = t(); return k === 'odds' ? L.sOdds : k === 'stake' ? L.sStake : k === 'name' ? L.sName : L.sNum; };
const vcBtnTxt = (k, v) => { const b = document.querySelector(`[data-set="${k}"][data-val="${v}"]`); return b ? b.textContent.trim() : v; };
function vcCmdLab(c) {
  const L = t(), U = VU(), v = c.v;
  switch (c.k) {
    case 'legal': return { t: $('lgBtn').textContent.trim() };
    case 'stats': { const D = lgData(), G = D[S.lang] || D.en; return { t: G.stats + (v === 'open' ? '' : ' : ' + (v ? G.statsOn : G.statsOff)) }; }
    case 'rg': return { t: $('rgBtnT').textContent.trim() || '18+' };
    case 'install': return $('instBtn').hidden ? { t: U.noInst, ko: true } : { t: $('instBtnT').textContent.trim() };
    case 'tour': return { t: L.how };
    case 'win': return { t: U.win };
    case 'vols': { const f = v === 'swap' ? (firstVol() === 'sport' ? 'turf' : 'sport') : v.slice(2); return { t: L.vols + ' : ' + (f === 'sport' ? L.volSport : L.volTurf) }; }
    case 'theme': return { t: L.theme + ' : ' + L[v] };
    case 'lang': return { t: L.language + ' : ' + LANG_NAMES[v] };
    case 'cur': return { t: L.currency + ' : ' + vcBtnTxt('cur', v) };
    case 'fmt': return { t: $('shOdds').textContent.trim() + ' : ' + vcBtnTxt('oddsFmt', v) };
    case 'rnd': return { t: $('shRnd').textContent.trim() + ' : ' + vcBtnTxt('rnd', v) };
    case 'min': return { t: $('shMin').textContent.trim() + (v === 'open' ? '' : ' : ' + (v === '' ? '–' : money(+v))) };
    case 'reg': { const g = regOf(v); return { t: L.region + ' : ' + (g.name[S.lang] || g.name.en) }; }
    case 'sort': return { t: L.sortBy + ' ' + vcSortLab(v).toLowerCase() };
    case 'unlock': return { t: L.manualOff };
    case 'undo': return vcLast ? { t: U.undo } : { t: U.undoNone, ko: true };
    case 'nocut': return { t: U.noCut };
    case 'clearodds': case 'clearrow': { const n = vcRefTxt(v.lab); return { t: (c.k === 'clearrow' ? U.clrRow : U.clrOdds) + ' · ' + n, ko: vcFind(v.lab) < 0, n }; }
    case 'swap': { const a = vcRefTxt(v.a), b = vcRefTxt(v.b), ka = vcFind(v.a) < 0, kb = vcFind(v.b) < 0; return { t: U.swap + ' · ' + a + ' ⇄ ' + b, ko: ka || kb, n: [ka ? a : '', kb ? b : ''].filter(Boolean).join(', ') }; }
    case 'move': { const n = vcRefTxt(v.lab); return { t: U.move + ' · ' + n + ' ' + (v.to === 'top' ? '↑ ' + U.top : '↓ ' + U.bottom), ko: vcFind(v.lab) < 0, n }; }
    case 'amt': { const x = vcAmtNew(v), s = v.op === '+' ? '+ ' + money(v.n) : v.op === '-' ? '− ' + money(v.n) : (v.op === '*' ? '× ' : '÷ ') + v.n; return { t: (v.f === 'stake' ? L.fixed : L.target) + ' ' + s + (x != null ? ' → ' + money(x) : ''), ko: x == null }; }
    case 'copy': { const i = vcFind(v.lab), n = vcRefTxt(v.lab); return { t: U.copy + ' · ' + n, ko: i < 0, n }; }
    case 'lock': { const i = vcFind(v.lab), n = vcRefTxt(v.lab);
      return { t: L.manualOn + ' · ' + n + (v.amt != null ? ' : ' + money(v.amt) : ''), ko: i < 0, n }; }
  }
  return { t: c.k };
}
function vcRunSet(R) {
  const click = (k, v) => { const b = document.querySelector(`[data-set="${k}"][data-val="${v}"]`); if (b) b.click(); };
  R.cmds.forEach(c => {
    if (c.k === 'vols') { if (c.v === 'swap') swapVols(); else { S.vfirst = c.v.slice(2); applyStatic(); save(); } }
    else if (c.k === 'theme') click('theme', c.v);
    else if (c.k === 'cur') click('cur', c.v);
    else if (c.k === 'fmt') click('oddsFmt', c.v);
    else if (c.k === 'rnd') click('rnd', c.v);
    else if (c.k === 'lang') { if (c.v !== S.lang) { S.lang = c.v; renderAll(); } }
    else if (c.k === 'reg') { if (c.v !== S.reg || S.regAuto) setRegion(c.v); }
    else if (c.k === 'stats' && c.v !== 'open') { try { localStorage.setItem('wanaturf.stats', c.v ? '1' : '0'); } catch (e) {} }
    else if (c.k === 'min' && c.v !== 'open') { S.minStake = c.v === '' ? '' : vcNum(c.v); $('minStake').value = S.minStake; applyStatic(); update(); }
  });
}
function vcRunLock(R) {
  let k = 0;
  R.cmds.forEach(c => {
    if (c.k === 'unlock') { if (S.rows.some(x => x.manual)) k++; S.rows.forEach(x => { x.manual = false; x.floor = false; }); }
    if (c.k !== 'lock') return;
    const i = vcFind(c.v.lab), r = S.rows[i]; if (!r) return;
    const o = last && last.ok && last.rows[i] && last.rows[i].active ? last.rows[i].stake : null;
    S.rows.forEach(x => { x.manual = false; x.floor = false; });
    r.manual = true; r.refund = false; r.cut = ''; r.showCut = false;
    r.manualStake = c.v.amt != null ? vcNum(c.v.amt) : o !== null ? dec(o.toFixed(2)) : '';
    k++;
  });
  if (k) { renderRows(); update(); }
  return k;
}
function vcOpenCmd(c) {
  if (c.k === 'legal') openLG(null);
  else if (c.k === 'rg') openRG(null);
  else if (c.k === 'tour') openTour(null);
  else if (c.k === 'win') openWin();
  else if (c.k === 'install') doInstall('set');
  else if (c.k === 'min') { if (c.v === 'open') { openSheet(); setAcc('stk'); } }
  else if (c.k === 'stats') { if (c.v === 'open') { openLG(null); const x = $('lgStats'); if (x) x.scrollIntoView({ block: 'center' }); } }
}
$('voiceBtn').addEventListener('click', openVoice);
$('voiceTab').addEventListener('click', openVoice);
$('voiceFab').addEventListener('click', openVoice);  // 1.84 : petit micro flottant quand la barre du bas est cachée
$('vcCancel').addEventListener('click', closeVoice);
$('vcHelp').addEventListener('click', () => { const box = $('vcHelpBox'); box.hidden = !box.hidden; $('vcHelp').setAttribute('aria-expanded', String(!box.hidden)); });
$('vcClose').addEventListener('click', closeVoice);
$('vcMic').addEventListener('click', () => vcOn ? vcStop() : vcStart());
$('vcText').addEventListener('input', () => { const ta = $('vcText'); vcCaret = ta.selectionStart; if (vcBase) { vcBase = { pre: ta.value.slice(0, vcCaret), post: ta.value.slice(vcCaret) }; vcDone = ''; } vcShow(); vcClrShow(); });
['click', 'keyup', 'select', 'focus'].forEach(ev => $('vcText').addEventListener(ev, () => { const ta = $('vcText'); if (document.activeElement === ta) vcCaret = ta.selectionStart; }));
$('vcClr').addEventListener('click', () => { const ta = $('vcText'); ta.value = ''; vcCaret = 0; if (vcBase) { vcBase = { pre: '', post: '' }; vcDone = ''; } vcShow(); vcClrShow(); });
$('vcGo').addEventListener('click', vcFill);
$('scrim').addEventListener('click', closeVoice);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('voiceSheet').hidden) closeVoice(); });
/* 1.52 (choix d'Arnaud) : indice de la dictée aux 2 premiers lancements (téléphone), après l'indice des gestes :
   anneaux dorés autour du micro du bas et bulle « Pilote toute l'appli à la voix » ; un toucher l'arrête. Clé 'wanaturf.voicehint'. */
const VH_KEY = 'wanaturf.voicehint';
let vhRun = null;
function voiceHint() {
  let c = 2; try { c = +localStorage.getItem(VH_KEY) || 0; } catch (e) {}
  if (vhRun || c >= 2 || !narrow.matches || tourOn() || document.body.classList.contains('typing')) return;
  if (['sheet', 'voiceSheet', 'rgSheet', 'lgSheet', 'cutSheet', 'shareDlg', 'winDlg'].some(id => $(id) && !$(id).hidden)) return;
  try { localStorage.setItem(VH_KEY, String(c + 1)); } catch (e) {}
  document.body.classList.remove('navhide');
  const U = VU(), V = VT(), ex = V.ex[sp() ? 'sport' : 'turf'][S.oddsFmt].split(/,\s+|\s*，\s*/), q = { fr: ['« ', ' »'], de: ['„', '“'], it: ['«', '»'], es: ['«', '»'], nb: ['«', '»'], sv: ['”', '”'], zh: ['「', '」'] }[S.lang] || ['“', '”'];  // 1.69 : guillemets de chaque langue
  const b = document.createElement('div');
  b.className = 'vbub'; b.setAttribute('role', 'status');
  b.innerHTML = `<b>${ICON_MIC}${esc(U.hintT)}</b><small>${esc(U.hintS + q[0] + ex[0] + ', ' + ex[ex.length - 1] + q[1])}</small>`;
  document.body.appendChild(b); $('voiceTab').classList.add('vhint');
  vhRun = setTimeout(endVoiceHint, 4500);
}
function endVoiceHint() { if (!vhRun) return; clearTimeout(vhRun); vhRun = null; $('voiceTab').classList.remove('vhint'); document.querySelectorAll('.vbub').forEach(x => x.remove()); }
document.addEventListener('pointerdown', endVoiceHint, true);
window.__parseVoice = parseVoice;  // pour les tests

