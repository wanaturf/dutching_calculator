/* install on phone (Netlify build only) */
const PWA = /*@@PWA@@*/false;
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
// Appli installée sur téléphone : verrouille le portrait là où le système l'accepte (Android). Ailleurs (iPhone), le message « Tourne ton téléphone » prend le relais.
try { if (standalone && Math.min(screen.width, screen.height) < 600 && screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (e) {}
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isIPad = /ipad/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isPhone = isIOS || /android/i.test(navigator.userAgent) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
/* Inciter à installer l'appli (1.57, maquette validée par Arnaud) : téléphone et tablette, dans le navigateur seulement (jamais sur PC,
   jamais une fois installée). Fenêtre centrée après le 1er calcul, pas au démarrage. Android (Chrome) : « Installer » ouvre la fenêtre
   d'installation du navigateur ; iPhone : un guide en 3 étapes. Fermée : revient 3 jours après, puis 7 jours ; après 3 refus elle ne revient
   plus d'elle-même. L'entrée « Installer l'appli » des Réglages reste tant que l'appli n'est pas installée.
   Mémoire : wanaturf.install = { n: refus, t: date du dernier } (ancienne valeur = une date seule, comptée comme 1 refus). */
const SHARE_IC = '<svg width="18" height="20" viewBox="0 0 24 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 12v10h14V12"/></svg>';
const PLUS_IC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
const MENU_IC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const MORE_IC = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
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
  sv: { t: 'Installera Equilibet', subA: 'Gratis, utan Play Butik.', subI: 'Gratis, utan App Store.', b1: 'Helskärm, utan webbläsarens adressfält', b2: 'Fungerar även offline', b3: 'En ikon på hemskärmen', go: 'Installera', later: 'Inte nu',
    li: 'Installera appen', liS: 'Helskärm, även offline', gI: d => 'Installera på ' + d, gA: 'Installera Equilibet', gSub: 'Gratis, med 3 tryck.',
    i1: s => 'Tryck på ' + s + ' Dela, längst ner i Safari', i1b: 'eller ”···” och sedan Dela', i2: 'Skrolla ner och tryck på:', iRow: 'Lägg till på hemskärmen', i3: 'Tryck på ”Lägg till” uppe till höger',
    a1: d => 'Öppna webbläsarens meny ' + d, a1b: 'uppe till höger i Chrome', a2: 'Tryck på:', aRow: 'Installera app', a2b: 'eller ”Lägg till på startskärmen”', a3: 'Bekräfta med ”Installera”',
    end: 'Öppna sedan Equilibet från ikonen.', ok: 'Jag förstår', close: 'Stäng' },
  nb: { t: 'Installer Equilibet', subA: 'Gratis, uten Play Butikk.', subI: 'Gratis, uten App Store.', b1: 'Fullskjerm, uten nettleserlinjen', b2: 'Fungerer også uten nett', b3: 'Et ikon på startskjermen', go: 'Installer', later: 'Ikke nå',
    li: 'Installer appen', liS: 'Fullskjerm, også uten nett', gI: d => 'Installer på ' + d, gA: 'Installer Equilibet', gSub: 'Gratis, med 3 trykk.',
    i1: s => 'Trykk på ' + s + ' Del, nederst i Safari', i1b: 'eller «···» og så Del', i2: 'Rull ned og trykk på:', iRow: 'Legg til på Hjem-skjerm', i3: 'Trykk på «Legg til» øverst til høyre',
    a1: d => 'Åpne nettlesermenyen ' + d, a1b: 'øverst til høyre i Chrome', a2: 'Trykk på:', aRow: 'Installer appen', a2b: 'eller «Legg til på startskjermen»', a3: 'Bekreft med «Installer»',
    end: 'Åpne så Equilibet fra ikonet.', ok: 'Forstått', close: 'Lukk' },
  zh: { t: '安裝 Equilibet', subA: '免費，無需經 Play 商店。', subI: '免費，無需經 App Store。', b1: '全螢幕，沒有瀏覽器列', b2: '離線亦可使用', b3: '主畫面上的圖示', go: '安裝', later: '稍後',
    li: '安裝 App', liS: '全螢幕，離線亦可使用', gI: d => '在 ' + d + ' 上安裝', gA: '安裝 Equilibet', gSub: '免費，3 個步驟。',
    i1: s => '按 Safari 底部的 ' + s + '「分享」', i1b: '或「···」再按「分享」', i2: '向下捲動，然後按：', iRow: '加至主畫面', i3: '按右上角的「新增」',
    a1: d => '打開瀏覽器選單 ' + d, a1b: 'Chrome 右上角', a2: '按：', aRow: '安裝應用程式', a2b: '或「加至主畫面」', a3: '按「安裝」確認',
    end: '之後從圖示開啟 Equilibet。', ok: '明白', close: '關閉' }
};
const IT = () => INST_TX[S.lang] || INST_TX.en;
/* 1.59 : guide adapté à chaque navigateur, et fenêtre « Ouvre Equilibet dans Safari / Chrome » pour les navigateurs intégrés
   (Instagram, Facebook, TikTok…) et inconnus, qui ne peuvent pas installer. Les libellés des menus peuvent varier selon la version. */
const INST2_TX = {
  fr: { menu: (i, w) => 'Touche le menu ' + i + ' ' + w, share: (i, w) => 'Touche ' + i + ' Partager, ' + w, menuShare: i => 'Touche le menu ' + i + ', puis Partager',
    wTR: 'en haut à droite', wBR: 'en bas à droite', wB: 'en bas', wBar: 'dans la barre d’adresse', wTB: 'en haut ou en bas, selon ta barre',
    rInstall: 'Installer l’appli', rHome: 'Ajouter à l’écran d’accueil', rPageTo: 'Ajouter la page à', rPhone: 'Ajouter au téléphone', thenHome: 'puis « Écran d’accueil »', orR: x => 'ou « ' + x + ' »', confAdd: 'Confirme avec « Ajouter »',
    oT: b => 'Ouvre Equilibet dans ' + b, oSubIn: a => 'Le navigateur intégré à ' + a + ' ne permet pas d’installer l’appli.', thisApp: 'cette appli', oSubUnk: 'Ce navigateur ne permet pas d’installer l’appli.',
    o1: i => 'Touche ' + i + ' en haut à droite', o2: 'Puis touche :', oRow: b => 'Ouvrir dans ' + b, o2b: 'ou « Ouvrir dans le navigateur »', o3: b => 'Dans ' + b + ', installe Equilibet',
    u1: 'Copie le lien avec le bouton ci-dessous', u2: b => 'Ouvre ' + b + ' et colle-le dans la barre d’adresse', oOpen: b => 'Ouvrir dans ' + b, oCopy: 'Copier le lien', oCopied: 'Lien copié ✓' },
  en: { menu: (i, w) => 'Tap the menu ' + i + ' ' + w, share: (i, w) => 'Tap ' + i + ' Share, ' + w, menuShare: i => 'Tap the menu ' + i + ', then Share',
    wTR: 'top right', wBR: 'bottom right', wB: 'at the bottom', wBar: 'in the address bar', wTB: 'top or bottom, depending on your toolbar',
    rInstall: 'Install app', rHome: 'Add to Home screen', rPageTo: 'Add page to', rPhone: 'Add to phone', thenHome: 'then “Home screen”', orR: x => 'or “' + x + '”', confAdd: 'Confirm with “Add”',
    oT: b => 'Open Equilibet in ' + b, oSubIn: a => 'The browser built into ' + a + ' can’t install the app.', thisApp: 'this app', oSubUnk: 'This browser can’t install the app.',
    o1: i => 'Tap ' + i + ' top right', o2: 'Then tap:', oRow: b => 'Open in ' + b, o2b: 'or “Open in browser”', o3: b => 'In ' + b + ', install Equilibet',
    u1: 'Copy the link with the button below', u2: b => 'Open ' + b + ' and paste it in the address bar', oOpen: b => 'Open in ' + b, oCopy: 'Copy link', oCopied: 'Link copied ✓' },
  de: { menu: (i, w) => 'Tippe auf das Menü ' + i + ' ' + w, share: (i, w) => 'Tippe auf ' + i + ' Teilen, ' + w, menuShare: i => 'Tippe auf das Menü ' + i + ', dann auf Teilen',
    wTR: 'oben rechts', wBR: 'unten rechts', wB: 'unten', wBar: 'in der Adressleiste', wTB: 'oben oder unten, je nach Leiste',
    rInstall: 'App installieren', rHome: 'Zum Startbildschirm hinzufügen', rPageTo: 'Seite hinzufügen zu', rPhone: 'Zum Telefon hinzufügen', thenHome: 'dann „Startbildschirm“', orR: x => 'oder „' + x + '“', confAdd: 'Mit „Hinzufügen“ bestätigen',
    oT: b => 'Equilibet in ' + b + ' öffnen', oSubIn: a => 'Der Browser in ' + a + ' kann die App nicht installieren.', thisApp: 'dieser App', oSubUnk: 'Dieser Browser kann die App nicht installieren.',
    o1: i => 'Tippe oben rechts auf ' + i, o2: 'Dann tippe auf:', oRow: b => 'In ' + b + ' öffnen', o2b: 'oder „Im Browser öffnen“', o3: b => 'Installiere Equilibet in ' + b,
    u1: 'Kopiere den Link mit dem Button unten', u2: b => 'Öffne ' + b + ' und füge ihn in die Adressleiste ein', oOpen: b => 'In ' + b + ' öffnen', oCopy: 'Link kopieren', oCopied: 'Link kopiert ✓' },
  es: { menu: (i, w) => 'Toca el menú ' + i + ' ' + w, share: (i, w) => 'Toca ' + i + ' Compartir, ' + w, menuShare: i => 'Toca el menú ' + i + ' y luego Compartir',
    wTR: 'arriba a la derecha', wBR: 'abajo a la derecha', wB: 'abajo', wBar: 'en la barra de direcciones', wTB: 'arriba o abajo, según tu barra',
    rInstall: 'Instalar aplicación', rHome: 'Añadir a pantalla de inicio', rPageTo: 'Añadir página a', rPhone: 'Añadir al teléfono', thenHome: 'y luego «Pantalla de inicio»', orR: x => 'o «' + x + '»', confAdd: 'Confirma con «Añadir»',
    oT: b => 'Abre Equilibet en ' + b, oSubIn: a => 'El navegador integrado en ' + a + ' no permite instalar la app.', thisApp: 'esta app', oSubUnk: 'Este navegador no permite instalar la app.',
    o1: i => 'Toca ' + i + ' arriba a la derecha', o2: 'Luego toca:', oRow: b => 'Abrir en ' + b, o2b: 'o «Abrir en el navegador»', o3: b => 'En ' + b + ', instala Equilibet',
    u1: 'Copia el enlace con el botón de abajo', u2: b => 'Abre ' + b + ' y pégalo en la barra de direcciones', oOpen: b => 'Abrir en ' + b, oCopy: 'Copiar enlace', oCopied: 'Enlace copiado ✓' },
  it: { menu: (i, w) => 'Tocca il menu ' + i + ' ' + w, share: (i, w) => 'Tocca ' + i + ' Condividi, ' + w, menuShare: i => 'Tocca il menu ' + i + ', poi Condividi',
    wTR: 'in alto a destra', wBR: 'in basso a destra', wB: 'in basso', wBar: 'nella barra degli indirizzi', wTB: 'in alto o in basso, secondo la barra',
    rInstall: 'Installa app', rHome: 'Aggiungi a schermata Home', rPageTo: 'Aggiungi pagina a', rPhone: 'Aggiungi al telefono', thenHome: 'poi «Schermata Home»', orR: x => 'o «' + x + '»', confAdd: 'Conferma con «Aggiungi»',
    oT: b => 'Apri Equilibet in ' + b, oSubIn: a => 'Il browser integrato in ' + a + ' non può installare l’app.', thisApp: 'questa app', oSubUnk: 'Questo browser non può installare l’app.',
    o1: i => 'Tocca ' + i + ' in alto a destra', o2: 'Poi tocca:', oRow: b => 'Apri in ' + b, o2b: 'o «Apri nel browser»', o3: b => 'In ' + b + ', installa Equilibet',
    u1: 'Copia il link con il pulsante qui sotto', u2: b => 'Apri ' + b + ' e incollalo nella barra degli indirizzi', oOpen: b => 'Apri in ' + b, oCopy: 'Copia link', oCopied: 'Link copiato ✓' },
  sv: { menu: (i, w) => 'Tryck på menyn ' + i + ' ' + w, share: (i, w) => 'Tryck på ' + i + ' Dela, ' + w, menuShare: i => 'Tryck på menyn ' + i + ' och sedan Dela',
    wTR: 'uppe till höger', wBR: 'nere till höger', wB: 'längst ner', wBar: 'i adressfältet', wTB: 'uppe eller nere, beroende på fältet',
    rInstall: 'Installera app', rHome: 'Lägg till på startskärmen', rPageTo: 'Lägg till sida i', rPhone: 'Lägg till i telefonen', thenHome: 'sedan ”Startskärm”', orR: x => 'eller ”' + x + '”', confAdd: 'Bekräfta med ”Lägg till”',
    oT: b => 'Öppna Equilibet i ' + b, oSubIn: a => 'Webbläsaren i ' + a + ' kan inte installera appen.', thisApp: 'den här appen', oSubUnk: 'Den här webbläsaren kan inte installera appen.',
    o1: i => 'Tryck på ' + i + ' uppe till höger', o2: 'Tryck sedan på:', oRow: b => 'Öppna i ' + b, o2b: 'eller ”Öppna i webbläsare”', o3: b => 'Installera Equilibet i ' + b,
    u1: 'Kopiera länken med knappen nedan', u2: b => 'Öppna ' + b + ' och klistra in den i adressfältet', oOpen: b => 'Öppna i ' + b, oCopy: 'Kopiera länk', oCopied: 'Länken kopierad ✓' },
  nb: { menu: (i, w) => 'Trykk på menyen ' + i + ' ' + w, share: (i, w) => 'Trykk på ' + i + ' Del, ' + w, menuShare: i => 'Trykk på menyen ' + i + ' og så Del',
    wTR: 'øverst til høyre', wBR: 'nederst til høyre', wB: 'nederst', wBar: 'i adressefeltet', wTB: 'øverst eller nederst, avhengig av linjen',
    rInstall: 'Installer appen', rHome: 'Legg til på startskjermen', rPageTo: 'Legg til side på', rPhone: 'Legg til på telefonen', thenHome: 'så «Startskjerm»', orR: x => 'eller «' + x + '»', confAdd: 'Bekreft med «Legg til»',
    oT: b => 'Åpne Equilibet i ' + b, oSubIn: a => 'Nettleseren i ' + a + ' kan ikke installere appen.', thisApp: 'denne appen', oSubUnk: 'Denne nettleseren kan ikke installere appen.',
    o1: i => 'Trykk på ' + i + ' øverst til høyre', o2: 'Trykk så på:', oRow: b => 'Åpne i ' + b, o2b: 'eller «Åpne i nettleser»', o3: b => 'Installer Equilibet i ' + b,
    u1: 'Kopier lenken med knappen under', u2: b => 'Åpne ' + b + ' og lim den inn i adressefeltet', oOpen: b => 'Åpne i ' + b, oCopy: 'Kopier lenke', oCopied: 'Lenke kopiert ✓' },
  zh: { menu: (i, w) => '按' + w + '的選單 ' + i, share: (i, w) => '按' + w + '的 ' + i + '「分享」', menuShare: i => '按選單 ' + i + '，再按「分享」',
    wTR: '右上角', wBR: '右下角', wB: '底部', wBar: '網址列', wTB: '頂部或底部（視乎工具列）',
    rInstall: '安裝應用程式', rHome: '加至主畫面', rPageTo: '新增頁面至', rPhone: '新增至手機', thenHome: '再選「主畫面」', orR: x => '或「' + x + '」', confAdd: '按「新增」確認',
    oT: b => '用 ' + b + ' 開啟 Equilibet', oSubIn: a => a + ' 內置的瀏覽器無法安裝此 App。', thisApp: '此 App', oSubUnk: '此瀏覽器無法安裝此 App。',
    o1: i => '按右上角的 ' + i, o2: '然後按：', oRow: b => '在 ' + b + ' 中開啟', o2b: '或「在瀏覽器中開啟」', o3: b => '在 ' + b + ' 中安裝 Equilibet',
    u1: '用下面的按鈕複製連結', u2: b => '開啟 ' + b + '，貼到網址列', oOpen: b => '在 ' + b + ' 中開啟', oCopy: '複製連結', oCopied: '已複製連結 ✓' }
};
const I2 = () => INST2_TX[S.lang] || INST2_TX.en;
/* Navigateur : intégré (in-app) d'abord, puis iPhone (tous WebKit), puis Android. Brave sur iPhone se présente comme Safari. */
const UAS = navigator.userAgent;
const BR = (() => {
  const apps = [[/Instagram/i, 'Instagram'], [/FBAN\/Messenger|MessengerForiOS|Orca-Android/i, 'Messenger'], [/FBAN|FBAV|FB_IAB|FBIOS/i, 'Facebook'], [/musical_ly|Bytedance|TikTok/i, 'TikTok'],
    [/Snapchat/i, 'Snapchat'], [/LinkedInApp/i, 'LinkedIn'], [/Twitter/i, 'X'], [/Pinterest/i, 'Pinterest'], [/\bLine\//i, 'LINE'], [/ GSA\//, 'Google'], [/MicroMessenger/i, 'WeChat']];
  for (const [re, name] of apps) if (re.test(UAS)) return { k: 'inapp', app: name };
  if (isIOS) {
    if (/CriOS/.test(UAS)) return { k: 'chrome-ios' };
    if (/EdgiOS/.test(UAS)) return { k: 'edge-ios' };
    if (/FxiOS/.test(UAS)) return { k: 'firefox-ios' };
    if (/OPiOS|OPT\/|DuckDuckGo|Ddg\/|YaBrowser/.test(UAS)) return { k: 'unknown' };
    if (/Safari\//.test(UAS) && /Version\//.test(UAS)) return { k: 'safari' };
    return { k: 'inapp', app: '' };  // WebKit sans « Safari » : vue web d'une appli
  }
  if (/; wv\)/.test(UAS)) return { k: 'inapp', app: '' };  // vue web Android
  if (/SamsungBrowser/.test(UAS)) return { k: 'samsung' };
  if (/Firefox\//.test(UAS)) return { k: 'firefox' };
  if (/EdgA\//.test(UAS)) return { k: 'edge' };
  if (/OPR\/|OPX\/|Opera/.test(UAS)) return { k: 'opera' };
  if (navigator.brave) return { k: 'brave' };
  if (/MiuiBrowser|YaBrowser|UCBrowser|HuaweiBrowser|HeyTapBrowser|VivoBrowser|DuckDuckGo/.test(UAS)) return { k: 'unknown' };
  if (/Chrome\//.test(UAS)) return { k: 'chrome' };
  return { k: 'unknown' };
})();
const BR_OPEN = BR.k === 'inapp' || BR.k === 'unknown';    // il faut d'abord ouvrir Safari ou Chrome
const BR_CHROMIUM = /^(chrome|samsung|edge|opera|brave)$/.test(BR.k);  // fenêtre automatique seulement si le navigateur propose l'installation
const homeBrowser = () => isIOS ? 'Safari' : 'Chrome';
const pageUrl = () => location.origin + location.pathname;
function openOutside() {
  const u = location.host + location.pathname;
  if (isIOS) location.href = 'x-safari-https://' + u;
  else location.href = 'intent://' + u + '#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=' + encodeURIComponent(pageUrl()) + ';end';
}
async function copyLink() {
  const u = pageUrl(); let ok = false;
  try { await navigator.clipboard.writeText(u); ok = true; } catch (e) {
    try { const ta = document.createElement('textarea'); ta.value = u; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e2) {}
  }
  if (ok) { const b = $('idCopy'); b.textContent = I2().oCopied; b.classList.add('ok'); setTimeout(() => { b.textContent = I2().oCopy; b.classList.remove('ok'); }, 2500); }
}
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
  $('instBtnT').textContent = L.li; $('instBtnS').textContent = BR_OPEN ? I2().oT(homeBrowser()) : L.liS;
  if (!$('instDlg').hidden) fillDlg();
  $('instBtn').hidden = !canOffer || installed;
  if (!$('instGuide').hidden) fillGuide();
}
const gStep = (n, main, sub, row) => '<li><span class="ig-n">' + n + '</span><div><p>' + main + '</p>' + (row ? '<div class="ig-row"><span>' + esc(row[0]) + '</span>' + (row[1] || '') + '</div>' : '') + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div></li>';
const gIc = h => '<span class="ig-ic">' + h + '</span>';
function fillGuide() {
  const L = IT(), M = I2(), dev = isIPad ? 'iPad' : 'iPhone', k = BR.k;
  $('igTitle').textContent = isIOS ? L.gI(dev) : L.gA; $('igSub').textContent = L.gSub; $('igOk').textContent = L.ok;
  let h;
  if (isIOS) {
    const s1 = k === 'chrome-ios' ? gStep(1, M.share(gIc(SHARE_IC), M.wBar), L.i1b)
      : k === 'edge-ios' ? gStep(1, M.menuShare(gIc(MORE_IC)), M.wB)
      : k === 'firefox-ios' ? gStep(1, M.menuShare(gIc(MENU_IC)), M.wBR)
      : gStep(1, L.i1(gIc(SHARE_IC)), L.i1b);
    h = s1 + gStep(2, esc(L.i2), '', [L.iRow, PLUS_IC]) + gStep(3, esc(L.i3), L.end);
  } else {
    const G = {  // [icône du menu, où, ligne à toucher, petite ligne, confirmation]
      samsung: [MENU_IC, M.wBR, M.rPageTo, M.thenHome, M.confAdd],
      firefox: [DOTS_IC, M.wTB, M.rHome, M.orR(M.rInstall), M.confAdd],
      edge: [MORE_IC, M.wB, M.rPhone, M.orR(M.rHome), L.a3],
      opera: [DOTS_IC, M.wTR, M.rHome, '', M.confAdd],
      brave: [DOTS_IC, M.wTB, M.rInstall, M.orR(M.rHome), L.a3]
    }[k] || [DOTS_IC, M.wTR, M.rInstall, M.orR(M.rHome), L.a3];
    h = gStep(1, M.menu(gIc(G[0]), esc(G[1])), '') + gStep(2, esc(L.a2), G[3], [G[2], '']) + gStep(3, esc(G[4]), L.end);
  }
  $('igSteps').innerHTML = h;
}
/* Fenêtre : « install » (avantages + Installer) ou « open » (navigateur intégré ou inconnu : ouvrir dans Safari / Chrome, copier le lien) */
let dlgMode = 'install', dlgFrom = null;
function fillDlg() {
  const L = IT(), M = I2(), b = homeBrowser(), open = dlgMode === 'open';
  $('idList').hidden = open; $('idSteps').hidden = !open; $('idCopy').hidden = !open;
  if (!open) { $('idTitle').textContent = L.t; $('idSub').textContent = isIOS ? L.subI : L.subA; $('idGo').textContent = L.go; return; }
  $('idTitle').textContent = M.oT(b);
  $('idSub').textContent = BR.k === 'inapp' ? M.oSubIn(BR.app || M.thisApp) : M.oSubUnk;
  $('idSteps').innerHTML = BR.k === 'inapp'
    ? gStep(1, M.o1(gIc(isIOS ? MORE_IC : DOTS_IC)), '') + gStep(2, esc(M.o2), M.o2b, [M.oRow(b), '']) + gStep(3, esc(M.o3(b)), '')
    : gStep(1, esc(M.u1), '') + gStep(2, esc(M.u2(b)), '') + gStep(3, esc(M.o3(b)), '');
  $('idGo').textContent = M.oOpen(b); $('idCopy').textContent = M.oCopy; $('idCopy').classList.remove('ok');
}
let instFrom = null;
function openInvite(from) { closeMenus(); dlgFrom = from || null; dlgMode = BR_OPEN ? 'open' : 'install'; installText(); fillDlg(); $('sheet').hidden = true; $('scrim').hidden = false; $('instDlg').hidden = false; $('idGo').focus({ preventScroll: true }); }
function closeInvite(refused) {
  if ($('instDlg').hidden) return; $('instDlg').hidden = true;
  if (dlgFrom === 'set') { dlgFrom = null; $('sheet').hidden = false; return; }  // ouverte depuis les Réglages : on y revient, sans compter de refus
  if (refused) instRefused(); if ($('instGuide').hidden && $('sheet').hidden) $('scrim').hidden = true;
}
function openGuide(from) { instFrom = from || null; fillGuide(); $('sheet').hidden = true; $('scrim').hidden = false; $('instGuide').hidden = false; $('igOk').focus({ preventScroll: true }); }
function closeGuide() { if ($('instGuide').hidden) return; $('instGuide').hidden = true; if (instFrom === 'set') $('sheet').hidden = false; else $('scrim').hidden = true; instFrom = null; }
async function doInstall(from) {
  if (deferredPrompt) {
    const p = deferredPrompt; deferredPrompt = null; closeInvite(false);
    p.prompt();  // fenêtre d'installation du navigateur
    let ok = false; try { ok = (await p.userChoice).outcome === 'accepted'; } catch (e) {}
    mz('installation', { etape: ok ? 'acceptee' : 'refusee', depuis: from || '' });
    if (ok) { installed = true; installText(); } else if (from !== 'set') instRefused();
    return;
  }
  if (BR_OPEN) { if (from === 'set') openInvite('set'); else fillDlg(); return; }
  closeInvite(false); openGuide(from);
}
/* « 1er calcul » : au moins 2 mises calculées. La fenêtre attend 2,5 s, et attend encore tant qu'une saisie, un panneau ou la présentation est ouvert. */
function inviteReady() {
  if (!canOffer || installed || invited || (BR_CHROMIUM && !deferredPrompt) || !instDue()) return false;  // Chrome & co sans proposition d'installation : peut-être déjà installée, on ne dérange pas
  return !!(last && last.ok && last.rows.filter(o => o.active && o.stake > 0).length >= 2);
}
function inviteTry() {
  inviteTimer = null;
  if (!inviteReady()) return;
  const a = document.activeElement, busy = !$('scrim').hidden || (typeof tourOn === 'function' && tourOn()) || (a && a.matches && a.matches('input,textarea')) || document.visibilityState !== 'visible' || ($('splash') && $('splash').isConnected);
  if (busy) { inviteTimer = setTimeout(inviteTry, 3000); return; }
  invited = true; openInvite(); mz('installation', { etape: 'fenetre_affichee', navigateur: BR_OPEN ? 'integre' : 'ok' });
}
if (canOffer) setInterval(() => { if (!inviteTimer && inviteReady()) inviteTimer = setTimeout(inviteTry, 2500); }, 1000);
if (PWA && window.self === window.top) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
  if (canOffer) {
    window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
    window.addEventListener('appinstalled', () => { mz('installation', { etape: 'installee' }); installed = true; deferredPrompt = null; closeInvite(false); closeGuide(); installText(); });
  }
}
$('idGo').addEventListener('click', () => { if (dlgMode === 'open') openOutside(); else doInstall('dlg'); });
$('idCopy').addEventListener('click', copyLink);
$('idLater').addEventListener('click', () => closeInvite(true));
$('idClose').addEventListener('click', () => closeInvite(true));
$('instBtn').addEventListener('click', () => doInstall('set'));
$('igOk').addEventListener('click', closeGuide);
$('igClose').addEventListener('click', closeGuide);
$('scrim').addEventListener('click', () => { if (!$('instDlg').hidden && dlgFrom === 'set') { dlgFrom = null; $('instDlg').hidden = true; $('scrim').hidden = true; return; } closeInvite(true); if (!$('instGuide').hidden) { instFrom = null; closeGuide(); } });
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
