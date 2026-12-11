/* Langue de l'interface : français ou anglais.
   Choix enregistré, sinon langue du navigateur. Les contenus (leçons, innovations…) ont leur version française
   dans js/coeur/1x-fr-*.js ; les libellés de l'interface sont traduits ici, à l'affichage. */
(function () {
  var saved = null;
  try { saved = localStorage.getItem('ardoise.langue'); } catch (e) { /* stockage indisponible */ }
  var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
  var lang = saved === 'fr' || saved === 'en' ? saved : /^fr/i.test(nav) ? 'fr' : 'en';
  window.ARDOISE.lang = lang;
  window.ARDOISE.tr = function (en, fr) { return lang === 'fr' ? fr : en; };
  document.documentElement.lang = lang;
  window.ARDOISE.setLang = function (l) { try { localStorage.setItem('ardoise.langue', l); } catch (e) { /* ignoré */ } location.reload(); };
})();
