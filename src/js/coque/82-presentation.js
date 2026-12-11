/* Mode présentation : la causerie d'avant-match en plein écran, construite à partir du tableau tactique,
   du plan de match et du dernier match tagué dans le carnet. Flèches, espace, glisser ou clic pour avancer. */
(function () {
  var tr = ARDOISE.tr, esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var dlg = document.createElement('dialog'); dlg.id = 'present'; dlg.className = 'pres'; dlg.setAttribute('aria-label', tr('Team talk', 'Causerie'));
  dlg.innerHTML = '<div class="pr-stage" id="pr-stage"></div><div class="pr-bar"><span class="pr-dots" id="pr-dots"></span><span class="pr-n" id="pr-n"></span><button type="button" class="pr-b" id="pr-prev" aria-label="' + tr('Previous slide', 'Diapositive précédente') + '">‹</button><button type="button" class="pr-b" id="pr-next" aria-label="' + tr('Next slide', 'Diapositive suivante') + '">›</button><button type="button" class="pr-b" id="pr-fs" aria-label="' + tr('Full screen', 'Plein écran') + '">⛶</button><button type="button" class="pr-b" id="pr-x" aria-label="' + tr('Close', 'Fermer') + '">✕</button></div>';
  document.body.appendChild(dlg);
  var stage = dlg.querySelector('#pr-stage'), slides = [], at = 0;

  function bullets(list, max) { return '<ul>' + list.slice(0, max || 4).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function zones(ls) { return ls.slice(0, 4).map(function (l) { return '<li class="' + (l.u > l.t ? 'up' : l.u < l.t ? 'dn' : '') + '"><b>' + esc(l.lab) + '</b><span class="pr-v">' + l.u + ' v ' + l.t + '</span><em>' + esc(l.txt) + '</em></li>'; }).join(''); }

  function build() {
    var S = [], c = ARDOISE.coach && ARDOISE.coach(), nb = ARDOISE.notebook && ARDOISE.notebook();
    var date = new Date().toLocaleDateString(ARDOISE.lang === 'fr' ? 'fr-FR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    if (c) {
      S.push('<div class="pr-cover"><span class="pr-k">' + esc(tr('Team talk', 'Causerie d’avant-match')) + ' · ' + esc(date) + '</span><h1>' + esc(c.A.n) + ' <i>v</i> ' + esc(c.B.n) + '</h1><p>' + esc(tr('Goal: ', 'Objectif : ') + c.amb) + '</p><p class="pr-m">' + esc(tr('They play with ', 'Ils jouent avec ') + c.sty) + '</p></div>');
      ['att', 'def'].forEach(function (ph) {
        S.push('<div class="pr-split"><div><span class="pr-k">' + esc(ph === 'att' ? tr('With the ball', 'Avec le ballon') : tr('Without the ball', 'Sans le ballon')) + '</span><h2>' + esc(tr('Where the numbers are', 'Où sont les nombres')) + '</h2><ol class="pr-z">' + zones(c[ph]) + '</ol></div><div class="pr-pitch">' + INNOV.svg(c.A, c.B, ph, { label: c.A.n + ' v ' + c.B.n }) + '<p class="pr-m">' + esc(tr('White zones: we have the numbers. Blue: they do.', 'Zones blanches : on a le nombre. Bleues : eux.')) + '</p></div></div>');
      });
      var doc = c.doc, h = doc ? doc.querySelectorAll('h4') : [];
      Array.prototype.forEach.call(h, function (x) {
        var ul = x.nextElementSibling; if (!ul || ul.tagName !== 'UL') return;
        var li = Array.prototype.map.call(ul.querySelectorAll('li'), function (l) { return esc(l.textContent); });
        if (li.length) S.push('<div class="pr-list"><span class="pr-k">' + esc(tr('Game plan', 'Plan de match')) + '</span><h2>' + esc(x.textContent) + '</h2>' + bullets(li, 4) + '</div>');
      });
    }
    if (nb) {
      S.push('<div class="pr-list"><span class="pr-k">' + esc(tr('Last match', 'Dernier match')) + (nb.demo ? ' · ' + esc(tr('demo data', 'données de démo')) : '') + '</span><h2>' + esc(nb.us) + ' ' + nb.score[0] + '–' + nb.score[1] + ' ' + esc(nb.th) + '</h2>' + (nb.advice.length ? bullets(nb.advice.map(esc), 3) : '<p class="pr-m">' + esc(tr('No clear pattern was tagged.', 'Aucune tendance nette n’a été taguée.')) + '</p>') + '</div>');
    }
    if (c) {
      var best = c.att.slice(1).filter(function (l) { return l.u > l.t; }).sort(function (a, b) { return (b.u - b.t) - (a.u - a.t); })[0];
      S.push('<div class="pr-cover pr-end"><span class="pr-k">' + esc(tr('One thing to remember', 'Une seule chose à retenir')) + '</span><h1>' + (best ? esc(best.lab) + ' <i>' + best.u + ' v ' + best.t + '</i>' : esc(tr('Win your duels', 'Gagne tes duels'))) + '</h1><p>' + esc(best ? best.txt : tr('No zone gives you a structural edge: the match is decided player against player.', 'Aucune zone ne te donne d’avantage structurel : le match se joue joueur contre joueur.')) + '</p></div>');
    }
    return S;
  }
  function show(i) {
    at = Math.max(0, Math.min(slides.length - 1, i));
    stage.innerHTML = '<section class="pr-slide">' + slides[at] + '</section>';
    dlg.querySelector('#pr-n').textContent = (at + 1) + ' / ' + slides.length;
    dlg.querySelector('#pr-dots').innerHTML = slides.map(function (_, k) { return '<i' + (k === at ? ' class="on"' : '') + '></i>'; }).join('');
    dlg.querySelector('#pr-prev').disabled = at === 0; dlg.querySelector('#pr-next').disabled = at === slides.length - 1;
  }
  function open() {
    slides = build();
    if (!slides.length) { slides = ['<div class="pr-cover"><h1>' + esc(tr('Nothing to present yet', 'Rien à présenter pour l’instant')) + '</h1><p>' + esc(tr('Set up the two systems in Tactics or tag a match in the Notebook.', 'Choisis les deux systèmes dans Tactique ou tague un match dans le Carnet.')) + '</p></div>']; }
    try { dlg.showModal(); } catch (e) { dlg.setAttribute('open', ''); }
    show(0);
    try { dlg.querySelector('#pr-next').focus(); } catch (e) { /* rien */ }
  }
  function close() { try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* rien */ } try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } }
  dlg.querySelector('#pr-prev').addEventListener('click', function () { show(at - 1); });
  dlg.querySelector('#pr-next').addEventListener('click', function () { show(at + 1); });
  dlg.querySelector('#pr-x').addEventListener('click', close);
  dlg.querySelector('#pr-fs').addEventListener('click', function () { try { if (document.fullscreenElement) document.exitFullscreen(); else dlg.requestFullscreen(); } catch (e) { /* non pris en charge */ } });
  stage.addEventListener('click', function (e) { if (e.target.closest('a,button')) return; var r = stage.getBoundingClientRect(); show(e.clientX < r.left + r.width / 3 ? at - 1 : at + 1); });
  document.addEventListener('keydown', function (e) {
    if (!dlg.open) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') { e.preventDefault(); show(at + 1); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); show(at - 1); }
    else if (e.key === 'Home') show(0); else if (e.key === 'End') show(slides.length - 1);
  });
  var x0 = null; stage.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) { if (x0 == null) return; var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 50) show(d < 0 ? at + 1 : at - 1); });
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-present]'); if (b) { e.preventDefault(); open(); } });
  ARDOISE.present = open;
})();
