/* 1.66 : section « Mesure d’audience » (Umami) et interrupteur « Statistiques anonymes » ; voir 17-mesure.js. */
/* 1.64 : « Mentions légales et confidentialité ». Lien discret sous le crédit : en bas des Réglages (téléphone) et dans le pied de page (PC),
   pour que les Réglages tiennent toujours sans défiler à 360 × 740.
   Textes en français et en anglais ; les autres langues affichent l'anglais en attendant une traduction relue.
   LEGAL_INFO : ce que l'éditeur choisit d'afficher. Un champ vide s'affiche « à compléter » (surligné) : à remplir avant la production.
   Tout est déclaré en fonctions (remontées en tête du bloc) car applyStatic() appelle lgText() avant que ce fichier soit lu. */
function legalInfo() {
  return {
    editor: '',       // vide = éditeur anonyme (particulier, identité donnée à l'hébergeur). Sinon : le nom à afficher.
    contact: 'contact@equilibet.com',  // adresse e-mail de contact (obligatoire pour exercer ses droits)
    updated: '2026-12-16'
  };
}
function lgData() {
  const CF = 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis · [cloudflare.com](https://www.cloudflare.com)';
  const CF_EN = 'Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, USA · [cloudflare.com](https://www.cloudflare.com)';
  return {
    fr: {
      t: 'Mentions légales et confidentialité', line: 'Mentions légales · Confidentialité', stats: 'Statistiques anonymes', statsOn: 'Activées', statsOff: 'Désactivées',
      todoEditor: '', todoContact: 'adresse e-mail de contact à compléter',
      anon: 'WanaCreations, éditeur particulier, à titre non professionnel. Conformément à l’article 1-1, II de la loi n° 2004-575 du 21 juin 2004 (LCEN), son identité a été communiquée à l’hébergeur.',
      named: n => `${n}, particulier, sous la signature WanaCreations.`,
      upd: d => `Dernière mise à jour : ${d}`,
      sec: [
        ['En bref', ['Equilibet est une calculatrice. Elle ne prend aucun pari, ne demande aucun compte, n’affiche aucune publicité et ne dépose aucun cookie. Tes listes et tes réglages restent sur ton appareil. Seules des statistiques anonymes d’utilisation sont envoyées, et tu peux les couper.']],
        ['Éditeur', ['{editor}', 'Contact : {contact}']],
        ['Hébergeur', [CF]],
        ['Ce que fait Equilibet', ['Equilibet calcule la répartition des mises entre plusieurs sélections (dutching). Elle ne prend aucun pari, ne gère aucun argent et n’est liée à aucun opérateur de paris.', 'Les résultats sont donnés à titre indicatif : vérifie tes mises chez ton opérateur avant de jouer. L’éditeur ne peut pas être tenu responsable d’une perte liée à l’usage de l’appli.', 'Les paris sont interdits aux mineurs. Jouer comporte des risques : endettement, dépendance… Besoin d’aide ? Ouvre « Jeu responsable » dans les Réglages.']],
        ['Ce qui reste sur ton appareil', ['Tes réglages (langue, monnaie, région, thème…), tes listes en cours et l’appli elle-même (pour marcher sans connexion) sont gardés dans le stockage de ton navigateur. Tes listes ne sont jamais envoyées. Seuls quelques réglages (volet, langue, région, monnaie, thème, format des cotes) figurent dans les statistiques anonymes décrites plus bas.', 'Ce stockage sert au fonctionnement de l’appli et à la mesure d’audience anonyme : il ne demande donc pas ton accord. Pour tout effacer, supprime les données du site dans ton navigateur, ou désinstalle l’appli.']],
        ['Hébergement', ['Comme pour tout site, l’hébergeur reçoit ton adresse IP pour t’envoyer les pages de l’appli. Il la traite selon sa propre politique : [cloudflare.com/privacypolicy](https://www.cloudflare.com/privacypolicy/). L’éditeur ne s’en sert pas pour t’identifier.']],
        ['Dictée vocale', ['Seulement si tu touches le micro : ton navigateur utilise son propre service de reconnaissance vocale, celui de Google (Chrome, Android) ou d’Apple (Safari, iPhone). Ta voix peut leur être envoyée pour être transcrite, selon leurs règles : [policies.google.com/privacy](https://policies.google.com/privacy) et [apple.com/legal/privacy](https://www.apple.com/legal/privacy/). Equilibet ne reçoit que le texte, qui reste sur ton appareil.']],
        ['Partage', ['L’image et le texte de tes mises sont fabriqués sur ton appareil. Ils ne partent que vers l’appli que tu choisis (messagerie, presse-papiers…).']],
        ['Mesure d’audience', [
          'Pour savoir quelles fonctions servent vraiment et repérer les bugs, Equilibet envoie des statistiques anonymes à Umami (Umami Software, Inc.), qui les héberge dans l’Union européenne : ouverture de l’appli, fonctions et réglages utilisés (volet, dictée, partage, installation…), erreurs de l’appli et durée de la visite.',
          'Ton adresse IP sert seulement à trouver ton pays : elle n’est pas conservée. Ton navigateur, ton système et la taille de ton écran servent à classer les visites. Aucun cookie et aucun identifiant : l’appli garde seulement, sur ton appareil, la date de ta première ouverture, pour savoir si tu es nouveau ou de retour. Seule une durée approximative est envoyée (par exemple « 8 à 30 jours »). Jamais tes cotes, tes montants, tes noms de sélections ni ce que tu dictes.',
          'Rien n’est envoyé sans connexion, ni si ton navigateur demande à ne pas être suivi. Les statistiques sont gardées 6 mois. Règles d’Umami : [umami.is/privacy](https://umami.is/privacy). Tu peux refuser à tout moment :',
          '{stats}']],
        ['Tes droits', ['L’éditeur ne garde aucune donnée qui permette de t’identifier. Tu peux tout de même écrire à l’adresse de contact pour toute question (règlement européen RGPD et loi Informatique et Libertés). Tu peux aussi saisir la CNIL : [cnil.fr](https://www.cnil.fr).']],
        ['Propriété intellectuelle', ['Le nom Equilibet, les logos Equilibet et WanaCreations, les textes, le graphisme et le code de l’appli appartiennent à l’éditeur. Toute reproduction sans accord est interdite. Les polices Barlow sont sous licence SIL Open Font License.']]
      ]
    },
    en: {
      t: 'Legal notice and privacy', line: 'Legal notice · Privacy', stats: 'Anonymous statistics', statsOn: 'On', statsOff: 'Off',
      todoEditor: '', todoContact: 'contact email to be added',
      anon: 'WanaCreations, a private individual publishing on a non-commercial basis. In accordance with article 1-1, II of French law no. 2004-575 of 21 June 2004 (LCEN), their identity has been provided to the host.',
      named: n => `${n}, a private individual, under the WanaCreations name.`,
      upd: d => `Last updated: ${d}`,
      sec: [
        ['In short', ['Equilibet is a calculator. It takes no bets, needs no account, shows no ads and sets no cookies. Your lists and settings stay on your device. Only anonymous usage statistics are sent, and you can turn them off.']],
        ['Publisher', ['{editor}', 'Contact: {contact}']],
        ['Host', [CF_EN]],
        ['What Equilibet does', ['Equilibet works out how to split your stakes across several selections (dutching). It takes no bets, handles no money and is not linked to any betting operator.', 'Results are for guidance only: check your stakes with your operator before you bet. The publisher cannot be held liable for any loss arising from use of the app.', 'Betting is for adults only and carries risks, including debt and addiction. Need help? Open “Responsible gambling” in Settings.']],
        ['What stays on your device', ['Your settings (language, currency, region, theme…), your current lists and the app itself (so it works offline) are kept in your browser’s storage. Your lists are never sent. Only a few settings (section, language, region, currency, theme, odds format) are included in the anonymous statistics described below.', 'This storage is only used to make the app work and for anonymous audience measurement, so it does not need your consent. To erase everything, clear this site’s data in your browser or uninstall the app.']],
        ['Hosting', ['As with any website, the host receives your IP address in order to send you the app’s pages. It handles it under its own policy: [cloudflare.com/privacypolicy](https://www.cloudflare.com/privacypolicy/). The publisher does not use it to identify you.']],
        ['Voice dictation', ['Only when you tap the microphone: your browser uses its own speech recognition service, from Google (Chrome, Android) or Apple (Safari, iPhone). Your voice may be sent to them to be transcribed, under their rules: [policies.google.com/privacy](https://policies.google.com/privacy) and [apple.com/legal/privacy](https://www.apple.com/legal/privacy/). Equilibet only receives the text, which stays on your device.']],
        ['Sharing', ['The image and text of your stakes are made on your device. They only go to the app you pick (messaging, clipboard…).']],
        ['Audience measurement', [
          'To see which features are really used and to spot bugs, Equilibet sends anonymous statistics to Umami (Umami Software, Inc.), which stores them in the European Union: app launches, features and settings used (section, dictation, sharing, installation…), app errors and visit length.',
          'Your IP address is only used to find your country and is not kept. Your browser, system and screen size are used to group visits. No cookies and no identifier: the app only keeps, on your device, the date you first opened it, to tell whether you are new or returning. Only an approximate length of time is sent (for example “8 to 30 days”). Never your odds, amounts, selection names or what you dictate.',
          'Nothing is sent while you are offline, or if your browser asks not to be tracked. Statistics are kept for 6 months. Umami’s policy: [umami.is/privacy](https://umami.is/privacy). You can opt out at any time:',
          '{stats}']],
        ['Your rights', ['The publisher keeps no data that could identify you. You can still write to the contact address with any question (EU General Data Protection Regulation). You can also contact your data protection authority, in France the CNIL: [cnil.fr](https://www.cnil.fr).']],
        ['Intellectual property', ['The Equilibet name, the Equilibet and WanaCreations logos, and the app’s text, design and code belong to the publisher. Any reproduction without permission is prohibited. The Barlow fonts are under the SIL Open Font License.']]
      ]
    }
  };
}
/* texte avec liens [libellé](https://…) et repères {editor} {contact} → nœuds DOM (jamais d'innerHTML) */
function lgPara(txt, L, I) {
  if (txt === '{stats}') return lgStats(L);
  const p = document.createElement('p');
  const todo = s => Object.assign(document.createElement('mark'), { className: 'lg-todo', textContent: s });
  txt.split(/(\[[^\]]+\]\(https:\/\/[^)]+\)|\{editor\}|\{contact\})/).forEach(bit => {
    if (!bit) return;
    const m = bit.match(/^\[([^\]]+)\]\((https:\/\/[^)]+)\)$/);
    if (m) p.append(Object.assign(document.createElement('a'), { href: m[2], target: '_blank', rel: 'noopener', textContent: m[1] }));
    else if (bit === '{editor}') p.append(I.editor ? L.named(I.editor) : L.anon);
    else if (bit === '{contact}') { if (I.contact) p.append(Object.assign(document.createElement('a'), { href: 'mailto:' + I.contact, textContent: I.contact })); else p.append(todo(L.todoContact)); }
    else p.append(bit);
  });
  return p;
}
function lgText() {
  const D = lgData(), L = D[S.lang] || D.en, I = legalInfo(), body = $('lgBody');
  $('lgTitle').textContent = L.t; $('lgBtn').textContent = $('lgLine').textContent = L.line;
  $('lgClose').setAttribute('aria-label', t().close);
  body.lang = D[S.lang] ? '' : 'en';
  body.textContent = '';
  L.sec.forEach(([h, ps]) => {
    body.append(Object.assign(document.createElement('h3'), { textContent: h }));
    ps.forEach(x => body.append(lgPara(x, L, I)));
  });
  const [y, mo, d] = I.updated.split('-');
  body.append(Object.assign(document.createElement('p'), { className: 'lg-upd', textContent: L.upd(new Date(+y, mo - 1, +d).toLocaleDateString(lc().html || 'fr', { day: 'numeric', month: 'long', year: 'numeric' })) }));
}
/* 1.66 : interrupteur « Statistiques anonymes » (droit d'opposition) : wanaturf.stats = '0' (refusé) ou '1' (accepté) */
function lgStats(L) {
  const row = document.createElement('div'); row.className = 'lg-stats';
  const on = mzPref(), txt = document.createElement('span');
  txt.append(Object.assign(document.createElement('b'), { textContent: L.stats }), Object.assign(document.createElement('small'), { textContent: on ? L.statsOn : L.statsOff }));
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.id = 'lgStats';
  b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', L.stats);
  b.append(document.createElement('span')); b.firstChild.append(document.createElement('i'));
  b.addEventListener('click', () => {
    const v = !mzPref(); try { localStorage.setItem('wanaturf.stats', v ? '1' : '0'); } catch (e) {}
    b.setAttribute('aria-pressed', String(v)); txt.lastChild.textContent = v ? L.statsOn : L.statsOff;
  });
  row.append(txt, b);
  return row;
}
/* ouverture et fermeture : même logique que « Jeu responsable » (depuis les Réglages, la fenêtre les remplace) */
let lgFrom = null, lgScrim = false, lgUnder = false;
function openLG(from) {
  closeMenus(); lgFrom = from; lgScrim = $('scrim').hidden; lgUnder = !$('sheet').hidden;
  if (lgUnder) $('sheet').hidden = true;
  $('scrim').hidden = false; $('lgSheet').hidden = false; $('lgSheet').scrollTop = 0; $('lgClose').focus({ preventScroll: true });
}
function closeLG(all) {
  if ($('lgSheet').hidden) return false;
  $('lgSheet').hidden = true;
  if (lgUnder && !all) $('sheet').hidden = false;
  else if (lgScrim || lgUnder) $('scrim').hidden = true;
  lgUnder = false;
  if (lgFrom && lgFrom.offsetParent) lgFrom.focus({ preventScroll: true });
  return true;
}
$('lgBtn').addEventListener('click', () => openLG($('lgBtn')));
$('lgLine').addEventListener('click', () => openLG($('lgLine')));
$('lgClose').addEventListener('click', () => closeLG());
$('scrim').addEventListener('click', () => { if (!$('lgSheet').hidden) closeLG(true); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('lgSheet').hidden) { e.stopImmediatePropagation(); closeLG(); } }, true);
