/* ---------- présentation du dutching (1.11) ----------
   Ouverte d'elle-même au tout premier lancement (aucun réglage enregistré), une seule fois ; relançable par « Comment ça marche ? ».
   Exemple : 100 répartis sur 3 sélections, chacune rapporte 200. Affichage seul (montants écrits ici, pas de calcul). */
const TOUR_TX = {
  en: { vc: 'Or just say it all to the mic', skip: 'Skip', next: 'Next', go: 'Let’s go!', tryEx: 'Try the example', dlg: 'How dutching works',
    t1: s => s ? 'Can’t pick just one result?' : 'Can’t pick just one horse?',
    p1: s => `<b>Dutching</b> means backing <b>several at once</b>, splitting your stake so you win <b>the same amount</b> ${s ? 'whatever the result' : 'whichever one wins'}.`,
    k1: 'Equilibet does the maths for you.',
    t2: m => `An example with ${m}`, h2: s => s ? 'Tap a score to make it happen' : 'Tap a horse to make it win',
    odds: 'Odds', stake: 'Stake', ifWin: s => s ? 'If it’s the score' : 'If it wins', calcAt: (st, o, r) => `${st} at ${o} returns ${r}`,
    r2: s => s ? 'Whatever the score' : 'Whichever horse wins', back: 'back', gain: 'profit',
    t3: 'One of them has to win', ok3: (s, l) => s ? `The match ends ${l}` : `No. ${l} wins`, ko3: s => s ? 'Another score' : 'Another horse wins',
    p3: s => `The more ${s ? 'scores' : 'horses'} you back, the better your chances, but the smaller your profit.`,
    cov: c => `Here, ${c} of the chances are covered. The app shows it above your selections.`,
    t4: 'Your turn', s1: s => s ? 'Enter the odds of each score' : 'Enter each horse’s odds', s2: 'Choose your total stake', s2b: 'or the profit you want',
    s3: 'Place the stakes shown', s3b: 'Tap a stake to copy it', tot: 'Total stake', or: ' or ',
    whoN: ns => joinWith(ns.map(x => 'No. ' + x), ' or '), loaded: 'Example loaded' },
  fr: { vc: 'Ou dicte tout au micro', skip: 'Passer', next: 'Suivant', go: 'C’est parti !', tryEx: 'Essayer avec l’exemple', dlg: 'Le dutching, comment ça marche',
    t1: s => s ? 'Tu hésites entre plusieurs résultats ?' : 'Tu hésites entre plusieurs chevaux ?',
    p1: s => `Le <b>dutching</b>, c’est les jouer <b>tous ensemble</b>, en répartissant ta mise pour gagner <b>la même somme</b>, quel que soit ${s ? 'le résultat' : 'celui qui gagne'}.`,
    k1: 'Equilibet fait le calcul à ta place.',
    t2: m => `Un exemple avec ${m}`, h2: s => s ? 'Touche un score pour le faire gagner' : 'Touche un cheval pour le faire gagner',
    odds: 'Cote', stake: 'Mise', ifWin: s => s ? 'Si c’est le score' : 'S’il gagne', calcAt: (st, o, r) => `${st} à ${o} rapportent ${r}`,
    r2: s => s ? 'Quel que soit le score' : 'Quel que soit le gagnant', back: 'de retour', gain: 'de gain',
    t3: 'Il faut que l’un d’eux gagne', ok3: (s, l) => s ? `Le match finit ${l}` : `${l} gagne`, ko3: s => s ? 'Un autre score' : 'Un autre cheval gagne',
    p3: s => `Plus tu joues de ${s ? 'scores' : 'chevaux'}, plus tu as de chances de gagner, mais plus ton gain est petit.`,
    cov: c => `Ici, ${c} des chances sont couvertes. L’appli te l’indique au-dessus de tes sélections.`,
    t4: 'À toi de jouer', s1: s => s ? 'Saisis la cote de chaque score' : 'Saisis la cote de chaque cheval', s2: 'Choisis ta mise totale', s2b: 'ou le gain que tu vises',
    s3: 'Joue les mises affichées', s3b: 'Touche une mise pour la copier', tot: 'Mise totale', or: ' ou ',
    whoN: ns => { const l = joinWith(ns.map(x => 'le n°' + x), ' ou '); return l.charAt(0).toUpperCase() + l.slice(1); }, loaded: 'Exemple chargé' },
  de: { vc: 'Oder sag einfach alles ins Mikrofon', skip: 'Überspringen', next: 'Weiter', go: 'Los geht’s!', tryEx: 'Mit dem Beispiel testen', dlg: 'So funktioniert Dutching',
    t1: s => s ? 'Du kannst dich nicht für ein Ergebnis entscheiden?' : 'Du kannst dich nicht für ein Pferd entscheiden?',
    p1: s => `Beim <b>Dutching</b> setzt du auf <b>mehrere gleichzeitig</b> und verteilst deinen Einsatz so, dass du <b>denselben Betrag</b> gewinnst, ${s ? 'egal wie es ausgeht' : 'egal wer gewinnt'}.`,
    k1: 'Equilibet rechnet für dich.',
    t2: m => `Ein Beispiel mit ${m}`, h2: s => s ? 'Tippe auf ein Ergebnis, um es eintreten zu lassen' : 'Tippe auf ein Pferd, um es gewinnen zu lassen',
    odds: 'Quote', stake: 'Einsatz', ifWin: s => s ? 'Bei diesem Ergebnis' : 'Wenn es gewinnt', calcAt: (st, o, r) => `${st} zu ${o} bringen ${r}`,
    r2: s => s ? 'Egal welches Ergebnis' : 'Egal welches Pferd gewinnt', back: 'Auszahlung', gain: 'Gewinn',
    t3: 'Einer von ihnen muss gewinnen', ok3: (s, l) => s ? `Das Spiel endet ${l}` : `${l} gewinnt`, ko3: s => s ? 'Ein anderes Ergebnis' : 'Ein anderes Pferd gewinnt',
    p3: s => `Je mehr ${s ? 'Ergebnisse' : 'Pferde'} du spielst, desto höher deine Chancen, aber desto kleiner dein Gewinn.`,
    cov: c => `Hier sind ${c} der Chancen abgedeckt. Die App zeigt es über deiner Auswahl an.`,
    t4: 'Jetzt bist du dran', s1: s => s ? 'Gib die Quote jedes Ergebnisses ein' : 'Gib die Quote jedes Pferdes ein', s2: 'Wähle deinen Gesamteinsatz', s2b: 'oder den gewünschten Gewinn',
    s3: 'Setze die angezeigten Einsätze', s3b: 'Tippe auf einen Einsatz, um ihn zu kopieren', tot: 'Gesamteinsatz', or: ' oder ',
    whoN: ns => joinWith(ns.map(x => 'Nr. ' + x), ' oder '), loaded: 'Beispiel geladen' },
  it: { vc: 'Oppure detta tutto al microfono', skip: 'Salta', next: 'Avanti', go: 'Iniziamo!', tryEx: 'Prova con l’esempio', dlg: 'Come funziona il dutching',
    t1: s => s ? 'Indeciso tra più risultati?' : 'Indeciso tra più cavalli?',
    p1: s => `Il <b>dutching</b> consiste nel puntare su <b>più selezioni insieme</b>, dividendo la puntata per vincere <b>la stessa somma</b>, ${s ? 'qualunque sia il risultato' : 'chiunque vinca'}.`,
    k1: 'Equilibet fa i calcoli per te.',
    t2: m => `Un esempio con ${m}`, h2: s => s ? 'Tocca un risultato per farlo uscire' : 'Tocca un cavallo per farlo vincere',
    odds: 'Quota', stake: 'Puntata', ifWin: s => s ? 'Se esce questo' : 'Se vince', calcAt: (st, o, r) => `${st} a ${o} rendono ${r}`,
    r2: s => s ? 'Qualunque sia il risultato' : 'Chiunque vinca', back: 'di vincita', gain: 'di guadagno',
    t3: 'Uno di loro deve vincere', ok3: (s, l) => s ? `La partita finisce ${l}` : `Vince ${l}`, ko3: s => s ? 'Un altro risultato' : 'Vince un altro cavallo',
    p3: s => `Più ${s ? 'risultati' : 'cavalli'} giochi, più hai probabilità di vincere, ma minore è il guadagno.`,
    cov: c => `Qui è coperto il ${c} delle probabilità. L’app lo mostra sopra le tue selezioni.`,
    t4: 'Tocca a te', s1: s => s ? 'Inserisci la quota di ogni risultato' : 'Inserisci la quota di ogni cavallo', s2: 'Scegli la puntata totale', s2b: 'o il guadagno che vuoi',
    s3: 'Gioca le puntate indicate', s3b: 'Tocca una puntata per copiarla', tot: 'Puntata totale', or: ' o ',
    whoN: ns => joinWith(ns.map(x => 'il n. ' + x), ' o '), loaded: 'Esempio caricato' },
  es: { vc: 'O díctalo todo al micrófono', skip: 'Saltar', next: 'Siguiente', go: '¡Vamos!', tryEx: 'Probar con el ejemplo', dlg: 'Cómo funciona el dutching',
    t1: s => s ? '¿Dudas entre varios resultados?' : '¿Dudas entre varios caballos?',
    p1: s => `El <b>dutching</b> consiste en apostar a <b>varias selecciones a la vez</b>, repartiendo tu apuesta para ganar <b>lo mismo</b>, ${s ? 'sea cual sea el resultado' : 'gane quien gane'}.`,
    k1: 'Equilibet hace las cuentas por ti.',
    t2: m => `Un ejemplo con ${m}`, h2: s => s ? 'Toca un marcador para que salga' : 'Toca un caballo para que gane',
    odds: 'Cuota', stake: 'Apuesta', ifWin: s => s ? 'Si sale este' : 'Si gana', calcAt: (st, o, r) => `${st} a ${o} devuelven ${r}`,
    r2: s => s ? 'Sea cual sea el marcador' : 'Gane el caballo que gane', back: 'de retorno', gain: 'de ganancia',
    t3: 'Uno de ellos tiene que ganar', ok3: (s, l) => s ? `El partido acaba ${l}` : `Gana ${l}`, ko3: s => s ? 'Otro marcador' : 'Gana otro caballo',
    p3: s => `Cuantos más ${s ? 'marcadores' : 'caballos'} juegues, más posibilidades tienes de ganar, pero menor es tu ganancia.`,
    cov: c => `Aquí está cubierto el ${c} de las probabilidades. La app lo indica encima de tus selecciones.`,
    t4: 'Te toca', s1: s => s ? 'Escribe la cuota de cada marcador' : 'Escribe la cuota de cada caballo', s2: 'Elige tu apuesta total', s2b: 'o la ganancia que buscas',
    s3: 'Haz las apuestas indicadas', s3b: 'Toca una apuesta para copiarla', tot: 'Apuesta total', or: ' o ',
    whoN: ns => joinWith(ns.map(x => 'el n.º ' + x), ' o '), loaded: 'Ejemplo cargado' },
  sv: { vc: 'Eller säg allt i mikrofonen', skip: 'Hoppa över', next: 'Nästa', go: 'Nu kör vi!', tryEx: 'Prova med exemplet', dlg: 'Så fungerar dutching',
    t1: s => s ? 'Kan du inte välja ett enda resultat?' : 'Kan du inte välja en enda häst?',
    p1: s => `<b>Dutching</b> betyder att spela på <b>flera samtidigt</b> och fördela insatsen så att du vinner <b>samma belopp</b> ${s ? 'oavsett resultat' : 'oavsett vem som vinner'}.`,
    k1: 'Equilibet räknar åt dig.',
    t2: m => `Ett exempel med ${m}`, h2: s => s ? 'Tryck på ett resultat för att det ska inträffa' : 'Tryck på en häst för att den ska vinna',
    odds: 'Odds', stake: 'Insats', ifWin: s => s ? 'Om det blir så' : 'Om den vinner', calcAt: (st, o, r) => `${st} på ${o} ger ${r}`,
    r2: s => s ? 'Oavsett resultat' : 'Oavsett vilken häst som vinner', back: 'tillbaka', gain: 'vinst',
    t3: 'En av dem måste vinna', ok3: (s, l) => s ? `Matchen slutar ${l}` : `${l} vinner`, ko3: s => s ? 'Ett annat resultat' : 'En annan häst vinner',
    p3: s => `Ju fler ${s ? 'resultat' : 'hästar'} du spelar, desto större chans att vinna, men desto mindre vinst.`,
    cov: c => `Här är ${c} av chanserna täckta. Appen visar det ovanför dina val.`,
    t4: 'Din tur', s1: s => s ? 'Skriv in oddset för varje resultat' : 'Skriv in oddset för varje häst', s2: 'Välj din totala insats', s2b: 'eller vinsten du vill ha',
    s3: 'Spela insatserna som visas', s3b: 'Tryck på en insats för att kopiera den', tot: 'Total insats', or: ' eller ',
    whoN: ns => joinWith(ns.map((x, i) => (i ? 'nr ' : 'Nr ') + x), ' eller '), loaded: 'Exempel laddat' },
  nb: { vc: 'Eller si alt i mikrofonen', skip: 'Hopp over', next: 'Neste', go: 'Sett i gang!', tryEx: 'Prøv med eksempelet', dlg: 'Slik fungerer dutching',
    t1: s => s ? 'Klarer du ikke å velge ett resultat?' : 'Klarer du ikke å velge én hest?',
    p1: s => `<b>Dutching</b> betyr å spille på <b>flere samtidig</b> og fordele innsatsen slik at du vinner <b>det samme beløpet</b> ${s ? 'uansett resultat' : 'uansett hvem som vinner'}.`,
    k1: 'Equilibet regner for deg.',
    t2: m => `Et eksempel med ${m}`, h2: s => s ? 'Trykk på et resultat for å la det skje' : 'Trykk på en hest for å la den vinne',
    odds: 'Odds', stake: 'Innsats', ifWin: s => s ? 'Hvis det blir slik' : 'Hvis den vinner', calcAt: (st, o, r) => `${st} på ${o} gir ${r}`,
    r2: s => s ? 'Uansett resultat' : 'Uansett hvilken hest som vinner', back: 'tilbake', gain: 'gevinst',
    t3: 'En av dem må vinne', ok3: (s, l) => s ? `Kampen ender ${l}` : `${l} vinner`, ko3: s => s ? 'Et annet resultat' : 'En annen hest vinner',
    p3: s => `Jo flere ${s ? 'resultater' : 'hester'} du spiller, jo større sjanse har du, men jo mindre blir gevinsten.`,
    cov: c => `Her er ${c} av sjansene dekket. Appen viser det over valgene dine.`,
    t4: 'Din tur', s1: s => s ? 'Skriv inn oddsen for hvert resultat' : 'Skriv inn oddsen for hver hest', s2: 'Velg total innsats', s2b: 'eller gevinsten du vil ha',
    s3: 'Spill innsatsene som vises', s3b: 'Trykk på en innsats for å kopiere den', tot: 'Total innsats', or: ' eller ',
    whoN: ns => joinWith(ns.map((x, i) => (i ? 'nr. ' : 'Nr. ') + x), ' eller '), loaded: 'Eksempel lastet inn' },
  zh: { vc: '或者直接對咪高峰說出全部', skip: '略過', next: '下一步', go: '開始吧！', tryEx: '用例子試試', dlg: '分注投注如何運作',
    t1: s => s ? '難以只選一個賽果？' : '難以只選一匹馬？',
    p1: s => `<b>分注投注（Dutching）</b>就是<b>同時投注多個選項</b>，按比例分配注碼，${s ? '無論賽果如何' : '無論哪匹馬勝出'}，都贏得<b>相同金額</b>。`,
    k1: 'Equilibet 替你計算。',
    t2: m => `以 ${m} 為例`, h2: s => s ? '按一個比分，看看它出現時的結果' : '按一匹馬，看看它勝出時的結果',
    odds: '賠率', stake: '注碼', ifWin: s => s ? '如賽果為此' : '如勝出', calcAt: (st, o, r) => `${st} 以 ${o} 計，派彩 ${r}`,
    r2: s => s ? '無論比分如何' : '無論哪匹馬勝出', back: '派彩', gain: '盈利',
    t3: '其中一個必須勝出', ok3: (s, l) => s ? `比賽以 ${l} 完場` : `${l} 勝出`, ko3: s => s ? '其他比分' : '其他馬匹勝出',
    p3: s => `投注的${s ? '比分' : '馬匹'}越多，勝出機會越大，但盈利越少。`,
    cov: c => `這裏已覆蓋 ${c} 的勝出機會。程式會在選項上方顯示。`,
    t4: '輪到你了', s1: s => s ? '輸入每個比分的賠率' : '輸入每匹馬的賠率', s2: '選擇總注碼', s2b: '或你想要的盈利',
    s3: '按顯示的注碼投注', s3b: '按一下注碼即可複製', tot: '總注碼', or: ' 或 ',
    whoN: ns => joinZh(ns.map(x => x + '號')), loaded: '已載入例子' }
};
const TOUR_KEY = 'wanaturf.tour';
const TOUR_PICKS = { turf: [['3', 4, 50], ['7', 5, 40], ['11', 20, 10]], sport: [['1-0', 5, 40], ['2-1', 5, 40], ['2-0', 10, 20]] };
const TI_CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6L9 17l-5-5"/></svg>';
const TI_X = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const TI_CUP = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/></svg>';
const TI_COPY = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>';
let tourStep = 0, tourPick = 1, tourBack = false, tourFrom = null;
const tourOn = () => !$('tour').hidden;
const tMoney = (x, signed) => money(x, signed).replace(/[.,]00(?!\d)/, '');
const tOdds = v => oddsText(v, S.oddsFmt);
const tSel = a => {
  if (sp()) return `<span class="tr-score">${esc(a)}</span>`;
  const [bg, fg] = clothOf(a);
  return `<span class="tr-pill" style="background:${bg};color:${fg}">${esc(a)}</span>`;
};
function renderTour() {
  const L = TOUR_TX[S.lang], s = sp(), P = TOUR_PICKS[S.vol], n = tourStep;
  const body = $('tourBody');
  let h = '';
  if (n === 0) {
    h = `<svg class="tr-emb" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><g stroke-width="14"><path d="M50 14A36 36 0 0 1 84.6 40.1"/><path d="M85.8 46A36 36 0 0 1 33 81.7" opacity=".75"/><path d="M28 79A36 36 0 0 1 44 14.5" opacity=".5"/></g><g stroke-linecap="round" stroke-linejoin="round"><path d="M50 37L45 55H55Z" fill="currentColor" stroke-width="2"/><path stroke-width="5.5" d="M33.4 33.2L66.6 40.8"/><path stroke-width="2.2" d="M27.4 43.2L33.4 33.2L39.4 43.2M60.6 50.8L66.6 40.8L72.6 50.8"/><path stroke-width="3.2" d="M26.9 43.2H39.9A6.5 6.5 0 0 1 26.9 43.2Z"/><path fill="currentColor" stroke="none" d="M60.1 50.8H73.1A6.5 6.5 0 0 1 60.1 50.8Z"/><path stroke-width="6.5" d="M43 59H57M43 66.5H57"/></g></g></svg>`
      + `<h2 id="tourTitle">${L.t1(s)}</h2><div class="tr-chips">${P.map(([a, o]) => `<div class="tr-chip">${tSel(a)}<b>${tOdds(o)}</b><span class="tr-ck">${TI_CHECK}</span></div>`).join('')}</div>`
      + `<p class="tr-lead">${L.p1(s)}</p><p class="tr-kick">${L.k1}</p>`;
  } else if (n === 1) {
    const [, o, st] = P[tourPick];
    const calc = DECIMAL_FMT(S.oddsFmt) ? `${tMoney(st)} × ${tOdds(o)} = ${tMoney(200)}` : L.calcAt(tMoney(st), tOdds(o), tMoney(200));
    h = `<h2 id="tourTitle">${L.t2(tMoney(100))}</h2><p class="tr-hint">${L.h2(s)}</p><div class="tr-list">`
      + P.map(([a, o, st], i) => `<button type="button" class="tr-row" data-pick="${i}" aria-pressed="${i === tourPick}"><span class="tr-cup">${TI_CUP}</span>${tSel(a)}<span><small>${L.odds}</small><b>${tOdds(o)}</b></span><span><small>${L.stake}</small><b class="g">${tMoney(st)}</b></span><span class="e"><small>${L.ifWin(s)}</small><b>${tMoney(200)}</b></span></button>`).join('')
      + `</div><p class="tr-calc" aria-live="polite">${calc}</p><div class="tr-res"><small>${L.r2(s)}</small><div><b>${tMoney(200)}</b> ${L.back}</div><div class="pos"><b>${tMoney(100, true)}</b> ${L.gain}</div></div>`;
  } else if (n === 2) {
    const names = P.map(p => p[0]), who = s ? joinWith(names, L.or) : L.whoN(names);
    h = `<h2 id="tourTitle">${L.t3}</h2>`
      + `<div class="tr-out ok"><span class="tr-ic">${TI_CHECK}</span><div><p>${esc(L.ok3(s, who))}</p><b>${tMoney(100, true)}</b></div></div>`
      + `<div class="tr-out ko"><span class="tr-ic">${TI_X}</span><div><p>${L.ko3(s)}</p><b>${tMoney(-100)}</b></div></div>`
      + `<p class="tr-lead">${L.p3(s)}</p><div class="tr-bar"><i style="width:50%"></i></div><p class="tr-cov">${L.cov(t().pct(dec('50')))}</p>`;
  } else {
    h = `<h2 id="tourTitle">${L.t4}</h2>`
      + `<div class="tr-st"><span class="tr-n">1</span><div><p>${L.s1(s)}</p><div class="tr-mini" aria-hidden="true"><span class="tr-mb">−</span><span class="tr-mo">${tOdds(5)}</span><span class="tr-mb">+</span></div></div></div>`
      + `<div class="tr-st"><span class="tr-n">2</span><div><p>${L.s2}</p><small>${L.s2b}</small><div class="tr-mini" aria-hidden="true"><span class="tr-tot">${L.tot}<b>${tMoney(100)}</b></span></div></div></div>`
      + `<div class="tr-st"><span class="tr-n">3</span><div><p>${L.s3}</p><small>${L.s3b}</small><div class="tr-mini" aria-hidden="true"><span class="tr-cp">${TI_COPY}${tMoney(40)}</span></div></div></div>`
      + `<p class="tr-vc"><span class="tr-vci" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></span>${L.vc}</p>`;
  }
  body.innerHTML = h;
  body.classList.toggle('back', tourBack);
  body.style.animation = 'none'; void body.offsetWidth; body.style.animation = '';
  body.scrollTop = 0;
  $('tourDots').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i === n));
  $('tourSkip').textContent = L.skip; $('tourSkip').hidden = n === 3;
  $('tourFoot').innerHTML = n < 3 ? `<button type="button" class="tr-go" data-tour="next">${L.next}</button>`
    : `<button type="button" class="tr-alt" data-tour="try">${L.tryEx}</button><button type="button" class="tr-go" data-tour="done">${L.go}</button>`;
  $('tourCard').setAttribute('aria-label', L.dlg);
}
function tourGo(n) { if (n < 0 || n > 3 || n === tourStep) return; tourBack = n < tourStep; tourStep = n; renderTour(); $('tourCard').focus({ preventScroll: true }); }
function openTour(from) {
  closeMenus(); closeWin();
  if (!$('sheet').hidden) closeSheet();
  tourFrom = from || null; tourStep = 0; tourPick = 1; tourBack = false;
  $('tour').hidden = false; document.documentElement.classList.add('touring');
  renderTour();
  $('tourCard').focus({ preventScroll: true });
}
function closeTour() {
  if (!tourOn()) return;
  mz('presentation', { etape: tourStep >= 3 ? 'terminee' : 'passee', ecran: String(tourStep + 1), essai: tourTried ? 'oui' : 'non' });
  tourTried = false;
  $('tour').hidden = true; document.documentElement.classList.remove('touring');
  try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) {}
  if (tourFrom) tourFrom.focus({ preventScroll: true });
  else setTimeout(() => swipeHint() || voiceHint(), 900);  // premier lancement : l'indice des gestes vient après la présentation
}
/* « Essayer avec l'exemple » : remplit la liste du volet affiché (100 en mise fixe, sans commission), avec « Annuler » pendant 3 s */
let tourTried = false;
function tourTry() {
  tourTried = true;
  const before = JSON.stringify({ rows: S.rows, mode: S.mode, total: S.total, commOn: S.commOn }), vol = S.vol;
  S.rows = TOUR_PICKS[S.vol].map(([a, o]) => Object.assign(newRow(), sp() ? { name: a } : { num: a }, { odds: tOdds(o) }));
  S.mode = 'stake'; S.total = '100'; S.commOn = false;
  closeTour(); window.scrollTo(0, 0);
  applyStatic(); renderRows(); update();
  toast(TOUR_TX[S.lang].loaded, () => { if (S.vol !== vol) return; const b = JSON.parse(before); S.rows = b.rows.map(r => Object.assign(r, { id: ++uid })); S.mode = b.mode; S.total = b.total; S.commOn = b.commOn; applyStatic(); renderRows(); update(); });
}
$('tour').addEventListener('click', e => {
  const r = e.target.closest('[data-pick]');
  if (r) { tourPick = +r.dataset.pick; tourBack = false; const y = $('tourBody').scrollTop; renderTour(); $('tourBody').style.animation = 'none'; $('tourBody').scrollTop = y; const f = $('tourBody').querySelector(`[data-pick="${tourPick}"]`); if (f) f.focus({ preventScroll: true }); return; }
  const b = e.target.closest('[data-tour]');
  if (b) { const a = b.dataset.tour; if (a === 'next') tourGo(tourStep + 1); else if (a === 'try') tourTry(); else closeTour(); return; }
  if (e.target === $('tour')) closeTour();  // PC : clic à côté de la fenêtre
});
$('tourSkip').addEventListener('click', closeTour);
/* 1.39 : fenêtre « Jeu responsable » (depuis la ligne 18+ du bas ou les Réglages) */
/* 1.48 : ouverte depuis les Réglages, la fenêtre les remplace (ils sont masqués, puis reviennent à la fermeture) au lieu de s'empiler dessus */
let rgFrom = null, rgScrim = false, rgUnder = false;
function openRG(from) { closeMenus(); rgFrom = from; rgScrim = $('scrim').hidden; rgUnder = !$('sheet').hidden; if (rgUnder) $('sheet').hidden = true; $('scrim').hidden = false; $('rgSheet').hidden = false; $('rgClose').focus({ preventScroll: true }); }
function closeRG(all) {
  if ($('rgSheet').hidden) return false;
  $('rgSheet').hidden = true;
  if (rgUnder && !all) $('sheet').hidden = false;  // retour aux Réglages
  else if (rgScrim || rgUnder) $('scrim').hidden = true;
  rgUnder = false;
  if (rgFrom && rgFrom.offsetParent) rgFrom.focus({ preventScroll: true });
  return true;
}
$('rgLine').addEventListener('click', () => openRG($('rgLine')));
$('rgHead').addEventListener('click', () => openRG($('rgHead')));
$('rgBtn').addEventListener('click', () => openRG($('rgBtn')));
$('rgClose').addEventListener('click', () => closeRG());
$('scrim').addEventListener('click', () => { if (!$('rgSheet').hidden) closeRG(true); });  // toucher à côté ferme tout
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('rgSheet').hidden) { e.stopImmediatePropagation(); closeRG(); } }, true);
$('howBtn').addEventListener('click', () => openTour(window.matchMedia('(min-width:1024px)').matches ? $('prefBtn') : $('gear')));
document.addEventListener('keydown', e => {
  if (!tourOn()) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); closeTour(); }
  else if (e.key === 'ArrowRight') tourGo(tourStep + 1);
  else if (e.key === 'ArrowLeft') tourGo(tourStep - 1);
  else if (e.key === 'Tab') { const f = [...$('tourCard').querySelectorAll('button')].filter(x => !x.hidden && x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
}, true);
/* glisser du doigt : vers la gauche = écran suivant, vers la droite = précédent */
let tourX = null;
$('tour').addEventListener('touchstart', e => { const p = e.touches[0]; tourX = e.touches.length === 1 ? { x: p.clientX, y: p.clientY } : null; }, { passive: true });
$('tour').addEventListener('touchend', e => {
  if (!tourX) return; const p = e.changedTouches[0], dx = p.clientX - tourX.x, dy = p.clientY - tourX.y; tourX = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) tourGo(tourStep + (dx < 0 ? 1 : -1));
}, { passive: true });
if (TOUR_NEW) openTour();
