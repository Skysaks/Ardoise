/* Langue de l'interface : choix enregistré, sinon langue du navigateur. Le choix fait dans l'onglet passe aussi
   par window.name, lu sans attendre : l'enregistrement local peut ne pas être encore écrit au rechargement. */
(function () {
  var saved = null, tab = null;
  try { saved = localStorage.getItem('ardoise.langue'); } catch (e) { /* stockage indisponible */ }
  try { var m = /^ardoise-lang:(fr|en)$/.exec(window.name || ''); if (m) tab = m[1]; } catch (e) { /* rien */ }
  var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  var lang = tab || (saved === 'fr' || saved === 'en' ? saved : /^fr/i.test(nav) ? 'fr' : 'en');
  if (tab && tab !== saved) { try { localStorage.setItem('ardoise.langue', tab); } catch (e) { /* rien */ } }
  window.ARDOISE.lang = lang;
  window.ARDOISE.tr = function (en, fr) { return lang === 'fr' ? fr : en; };
  document.documentElement.lang = lang;
  window.ARDOISE.setLang = function (l) {
    try { localStorage.setItem('ardoise.langue', l); } catch (e) { /* rien */ }
    try { window.name = 'ardoise-lang:' + l; } catch (e) { /* rien */ }
    location.reload();
  };
})();
