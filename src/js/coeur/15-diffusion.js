/* Diffusion : formats et règles de chaque plateforme, zones masquées par leur interface, et rédaction
   des textes de publication à partir d'un même contenu. Aucune dépendance au DOM : testé dans Node.
   Limites relevées le 11 décembre 2026 (aides des plateformes et outils de publication) ; elles changent,
   l'outil les affiche comme repères, pas comme vérités. */
const DIFF = (function () {
  // Formats internes du studio : P 1080×1350, S 1080×1080, V 1080×1920, L 1920×1080.
  // Zones masquées approximatives sur 1080×1920 (varient selon l'appareil et la longueur de la légende).
  const SAFE = {
    tiktok: { t: 160, b: 480, l: 60, r: 140 },
    reel: { t: 220, b: 420, l: 60, r: 120 },
    story: { t: 250, b: 300, l: 60, r: 60 },
    short: { t: 180, b: 400, l: 60, r: 140 },
    none: { t: 0, b: 0, l: 0, r: 0 }
  };
  const P = [
    { k: 'ig', n: 'Instagram', cap: 2200, vis: 125, tags: [0, 5, 10], fmts: [
      { k: 'post', f: 'P', n: ['Post 4:5', 'Post 4:5'], max: 20, grid: true },
      { k: 'reel', f: 'V', n: ['Reel 9:16', 'Reel 9:16'], safe: 'reel', video: 90 },
      { k: 'story', f: 'V', n: ['Story 9:16', 'Story 9:16'], safe: 'story', video: 60 },
      { k: 'sq', f: 'S', n: ['Square 1:1', 'Carré 1:1'], max: 20 }] },
    { k: 'tt', n: 'TikTok', cap: 2200, vis: 100, tags: [0, 4, 6], fmts: [
      { k: 'video', f: 'V', n: ['Video 9:16', 'Vidéo 9:16'], safe: 'tiktok', video: 600 },
      { k: 'photo', f: 'V', n: ['Photo carousel 9:16', 'Carrousel photo 9:16'], safe: 'tiktok', max: 35 }] },
    { k: 'yt', n: 'YouTube', cap: 5000, vis: 100, title: 100, tags: [0, 3, 5], fmts: [
      { k: 'short', f: 'V', n: ['Short 9:16', 'Short 9:16'], safe: 'short', video: 180 },
      { k: 'thumb', f: 'L', n: ['Thumbnail 1280×720', 'Miniature 1280×720'], out: [1280, 720], stamp: true },
      { k: 'video', f: 'L', n: ['Video 16:9', 'Vidéo 16:9'], video: 3600 },
      { k: 'post', f: 'S', n: ['Community post 1:1', 'Post communauté 1:1'] }] },
    { k: 'x', n: 'X', cap: 280, vis: 280, tags: [0, 1, 2], fmts: [
      { k: 'img', f: 'L', n: ['Image 16:9', 'Image 16:9'], out: [1600, 900], max: 4 },
      { k: 'sq', f: 'S', n: ['Square 1:1', 'Carré 1:1'], max: 4 }] },
    { k: 'li', n: 'LinkedIn', cap: 3000, vis: 210, tags: [0, 3, 5], fmts: [
      { k: 'doc', f: 'P', n: ['Document (PDF) 4:5', 'Document (PDF) 4:5'], pdf: true, max: 300 },
      { k: 'img', f: 'P', n: ['Image 4:5', 'Image 4:5'] },
      { k: 'sq', f: 'S', n: ['Square 1:1', 'Carré 1:1'] }] },
    { k: 'th', n: 'Threads', cap: 500, vis: 500, tags: [0, 1, 1], fmts: [{ k: 'post', f: 'P', n: ['Post 4:5', 'Post 4:5'], max: 20 }] },
    { k: 'bs', n: 'Bluesky', cap: 300, vis: 300, tags: [0, 2, 3], fmts: [{ k: 'img', f: 'L', n: ['Image 16:9', 'Image 16:9'], out: [1600, 900], max: 4 }] },
    { k: 'fb', n: 'Facebook', cap: 63206, vis: 125, tags: [0, 2, 3], fmts: [
      { k: 'post', f: 'P', n: ['Post 4:5', 'Post 4:5'] },
      { k: 'reel', f: 'V', n: ['Reel 9:16', 'Reel 9:16'], safe: 'reel', video: 90 }] },
    { k: 'nl', n: 'Newsletter', cap: 0, vis: 0, tags: [0, 0, 0], fmts: [{ k: 'head', f: 'L', n: ['Header 16:9', 'Bandeau 16:9'] }] }
  ];
  const BY = {}; P.forEach(p => { BY[p.k] = p; });
  const fr = o => o.lang === 'fr';
  const T = (o, en, f) => fr(o) ? f : en;

  /* ---------- découpage du texte d'origine ---------- */
  const CTA0 = /^(save it|save this|tell us|answer in the comments|coaches:|enregistre|enregistrez|dites-nous|dis-nous|répondez|réponds|coachs :|entraîneurs :)/i;
  function parse(ig) {
    const parts = String(ig || '').split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
    let tags = [];
    if (parts.length && /^#/.test(parts[parts.length - 1])) tags = parts.pop().split(/\s+/).filter(t => /^#\S/.test(t));
    let cta = '';
    if (parts.length > 1 && CTA0.test(parts[parts.length - 1])) cta = parts.pop();
    let q = '';
    for (let i = parts.length - 1; i > 0; i--) { if (/\?\s*$/.test(parts[i]) && parts[i].length < 200) { q = parts.splice(i, 1)[0]; break; } }
    if (!cta && parts.length > 1 && CTA0.test(parts[parts.length - 1])) cta = parts.pop();
    const head = parts.shift() || '';
    return { head, body: parts, q, cta, tags };
  }
  const words = s => String(s).trim().split(/\s+/).filter(Boolean).length;
  const len = s => Array.from(String(s)).length;
  function cut(s, n) { s = String(s); if (len(s) <= n) return s; const a = Array.from(s).slice(0, Math.max(1, n - 1)).join(''); const i = a.lastIndexOf(' '); return (i > n * .6 ? a.slice(0, i) : a).replace(/[\s,;:.—-]+$/, '') + '…'; }
  const sentences = s => String(s).replace(/\n+/g, ' \n ').split(/(?<=[.!?…])\s+(?=[A-ZÀ-Ý0-9«"“(])|\s\n\s/).map(x => x.trim()).filter(Boolean);
  const first = s => sentences(s)[0] || '';

  /* ---------- hashtags ---------- */
  const POOL = {
    en: { data: ['#Football', '#FootballAnalytics', '#Soccer', '#FootballData', '#Predictions'], tactics: ['#Football', '#Tactics', '#FootballTactics', '#Coaching', '#Soccer'], learn: ['#Football', '#Coaching', '#FootballTactics', '#FootballHistory', '#Soccer'] },
    fr: { data: ['#Football', '#Foot', '#DataFoot', '#AnalyseFoot', '#Pronostics'], tactics: ['#Football', '#Tactique', '#AnalyseTactique', '#Coaching', '#Foot'], learn: ['#Football', '#Coaching', '#Tactique', '#HistoireDuFoot', '#Foot'] }
  };
  function hashtags(brief, plat, o) {
    const mode = o.tags == null ? 1 : o.tags, n = (BY[plat] || BY.ig).tags[mode] || 0;
    if (!n) return [];
    const custom = String(o.customTags || '').split(/[\s,]+/).filter(Boolean).map(t => '#' + t.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '')).filter(t => t.length > 1);
    const pool = POOL[fr(o) ? 'fr' : 'en'][brief.kind || 'data'] || [];
    const all = [...custom, ...(brief.tags || []), ...pool], seen = new Set(), out = [];
    all.forEach(t => { const k = t.toLowerCase(); if (!seen.has(k) && t.length > 1) { seen.add(k); out.push(t); } });
    return out.slice(0, n);
  }

  /* ---------- emoji, ton, appel à l'action ---------- */
  const EMO = { data: '📊', tactics: '🧠', learn: '📚', quiz: '❓', history: '📜', training: '🏃' };
  const NUM = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
  function emojify(t, o) { if ((o.emoji || 0) < 2) return t; return t.replace(/^(\d{1,2})\. /gm, (m, d) => (NUM[+d - 1] || m) + ' '); }
  function ctaText(o, plat, brief) {
    const h = o.handle || o.brand || '', tu = o.tu !== false;
    const P2 = {
      follow: T(o, `Follow ${h} for more breakdowns like this.`, tu ? `Abonne-toi à ${h} pour d'autres analyses comme celle-ci.` : `Abonnez-vous à ${h} pour d'autres analyses comme celle-ci.`),
      comment: T(o, 'Tell me in the comments.', tu ? 'Dis-le-moi en commentaire.' : 'Dites-le-moi en commentaire.'),
      save: T(o, 'Save it for later.', tu ? 'Enregistre-le pour plus tard.' : 'Enregistrez-le pour plus tard.'),
      share: T(o, 'Send it to a teammate who needs it.', tu ? "Envoie-le à un coéquipier qui en a besoin." : "Envoyez-le à un coéquipier qui en a besoin."),
      link: T(o, 'Full analysis: link in bio.', "L'analyse complète : lien en bio."),
      sub: T(o, `Subscribe for a new breakdown every week.`, tu ? 'Abonne-toi pour une nouvelle analyse chaque semaine.' : 'Abonnez-vous pour une nouvelle analyse chaque semaine.')
    };
    if (o.cta === 'none') return '';
    if (o.cta === 'custom') return String(o.ctaText || '').trim();
    if (o.cta && P2[o.cta]) return P2[o.cta];
    // automatique : selon la plateforme
    if (plat === 'yt') return P2.sub;
    if (plat === 'li') return '';
    if (plat === 'x' || plat === 'th' || plat === 'bs') return '';
    return brief.cta || P2.save;
  }
  function hookOf(brief, o) { return String(o.hook || (brief.hooks && brief.hooks[o.hookIdx || 0]) || brief.p.head).trim(); }
  function deco(t, brief, o) { return (o.emoji || 0) >= 1 ? (EMO[brief.kind] || '⚽') + ' ' + t : t; }
  function energise(t, o) { return o.tone === 'fan' ? t.replace(/\.$/, fr(o) ? ' !' : '!') : t; }

  /* ---------- un fil (X, Threads, Bluesky) ---------- */
  function thread(parts, max) {
    const out = [], room = max - 6;
    let cur = '';
    const push = () => { if (cur.trim()) out.push(cur.trim()); cur = ''; };
    parts.filter(Boolean).forEach((p, pi) => {
      String(p).split('\n').filter(Boolean).forEach((line, li) => {
        const atoms = len(line) > room ? sentences(line) : [line];
        atoms.forEach((a, ai) => {
          a = len(a) > room ? cut(a, room) : a;
          const sep = !cur ? '' : (li === 0 && ai === 0) ? '\n\n' : /^(\d+\.|\d️⃣|[-•→])/.test(a) ? '\n' : ' ';
          const nx = cur + sep + a;
          if (len(nx) > room) { push(); cur = a; } else cur = nx;
        });
      });
    });
    push();
    return out.length > 1 ? out.map((t, i) => `${t} ${i + 1}/${out.length}`) : out;
  }

  // Assemble des paragraphes ; si la limite est dépassée, seul le paragraphe souple (bi) est raccourci.
  function fitJoin(arr, bi, cap) {
    const parts = arr.map(x => x || '');
    const join = a => a.filter(Boolean).join('\n\n');
    if (!cap || len(join(parts)) <= cap) return join(parts);
    const rest = len(join(parts.map((x, i) => i === bi ? '' : x))) + 2;
    parts[bi] = rest + 20 < cap ? cut(parts[bi], cap - rest) : '';
    const out = join(parts);
    return len(out) <= cap ? out : cut(out, cap);
  }

  /* ---------- rédaction par plateforme ---------- */
  function compose(src, plat, o) {
    o = o || {};
    const brief = Object.assign({ kind: 'data', hooks: [], tags: [] }, src);
    brief.p = parse(brief.ig);
    brief.tags = brief.p.tags.concat(src.tags || []);
    if (src.cta) brief.cta = src.cta; else brief.cta = brief.p.cta;
    const pf = BY[plat] || BY.ig, tone = o.tone || 'neutral', tags = hashtags(brief, plat, o);
    const hook = energise(hookOf(brief, o), o), q = brief.p.q, sig = String(o.signature || '').trim();
    let body = brief.p.body.slice();
    if (tone === 'punchy') body = body.length ? [first(body[0])] : [];
    if (tone === 'pedago' && body.length) body = [T(o, 'In short: ', 'En clair : ') + first(body[0]), ...body.slice(1)];
    const method = (tone === 'expert' || tone === 'pedago') && brief.src ? T(o, 'Method: ', 'Méthode : ') + brief.src : '';
    const cta = ctaText(o, plat, brief), F = [];
    const field = (k, label, text, limit, extra) => { text = String(text || '').replace(/\n{3,}/g, '\n\n').trim(); F.push(Object.assign({ k, label, text, limit: limit || 0, n: len(text), over: limit ? len(text) > limit : false }, extra || {})); };
    const tagLine = tags.join(' ');
    const lead = deco(hook, brief, o);
    const bodyT = emojify(body.join('\n\n'), o);
    const tail = [q, cta, sig].filter(Boolean).join('\n\n');
    const alt = cut(String(brief.alt || `${hook} ${brief.p.body[0] || ''}`).replace(/\s*\n+\s*/g, ' · '), 1000);
    if (plat === 'ig' || plat === 'fb') {
      const caption = fitJoin([lead, bodyT, method, tail, o.tagsInComment && plat === 'ig' ? '' : tagLine], 1, pf.cap);
      field('caption', T(o, 'Caption', 'Légende'), caption, pf.cap, { vis: pf.vis });
      if (o.tagsInComment && plat === 'ig' && tagLine) field('comment', T(o, 'First comment (hashtags)', 'Premier commentaire (hashtags)'), tagLine, 2200);
      field('alt', T(o, 'Alt text', 'Texte alternatif'), alt, 1000);
    } else if (plat === 'tt') {
      const short = body.length ? cut(first(body[0]), 150) : '';
      field('caption', T(o, 'TikTok caption', 'Légende TikTok'), fitJoin([lead, short, q, cta, tagLine], 1, pf.cap), pf.cap, { vis: pf.vis });
      field('screen', T(o, 'On-screen text (first 2 seconds)', 'Texte à l’écran (2 premières secondes)'), cut(hook, 70), 70);
      field('script', T(o, 'Voiceover script, timed', 'Script de voix off, minuté'), script(brief, o, hook, cta));
    } else if (plat === 'yt') {
      field('title', T(o, 'Title', 'Titre'), cut(hook.replace(/\s*[.!]$/, ''), 100), 100, { vis: 70 });
      const desc = fitJoin([hook, brief.nl || bodyT, method, o.link ? '🔗 ' + o.link : '', o.chapters ? o.chapters : '', cta, sig, tags.slice(0, 3).join(' ')], 1, pf.cap);
      field('desc', T(o, 'Description', 'Description'), desc, pf.cap, { vis: pf.vis });
      const kw = [...new Set(tags.map(t => t.replace(/^#/, '').replace(/([a-zà-ÿ])([A-ZÀ-Ý])/g, '$1 $2')).concat(brief.keys || []))];
      let tl = ''; kw.forEach(k => { const nx = tl ? tl + ', ' + k : k; if (len(nx) <= 500) tl = nx; });
      field('tags', T(o, 'Tags (comma-separated)', 'Tags (séparés par des virgules)'), tl, 500);
      field('script', T(o, 'Short script, timed', 'Script du Short, minuté'), script(brief, o, hook, cta));
    } else if (plat === 'x' || plat === 'th' || plat === 'bs') {
      const one = [deco(energise(brief.x || hook, o), brief, o), tags.join(' ')].filter(Boolean).join(' ');
      field('post', T(o, 'Post', 'Post'), len(one) > pf.cap ? cut(deco(energise(brief.x || hook, o), brief, o), pf.cap) : one, pf.cap);
      const th = thread([lead, ...body.map(b => emojify(b, o)), method, q, cta].filter(Boolean), pf.cap);
      if (th.length > 1) field('thread', T(o, `Thread (${th.length} posts)`, `Fil (${th.length} posts)`), th.join('\n\n———\n\n'), 0, { parts: th });
      if (plat === 'x' && brief.poll) field('poll', T(o, 'Poll (4 options max, 25 characters each)', 'Sondage (4 options, 25 caractères chacune)'), [cut(brief.poll.q, 280), ...brief.poll.o.slice(0, 4).map(x => '• ' + cut(x, 25))].join('\n'), 0);
      field('alt', T(o, 'Image description', 'Description de l’image'), alt, 1000);
    } else if (plat === 'li') {
      const li = fitJoin([hook, bodyT.replace(/^(\d+)\. /gm, '$1) '), method, q || T(o, 'What do you think?', "Qu'en pensez-vous ?"), cta, sig, tags.join(' ')], 1, pf.cap);
      field('post', T(o, 'LinkedIn post', 'Post LinkedIn'), li, pf.cap, { vis: pf.vis });
      field('doc', T(o, 'Document title (PDF)', 'Titre du document (PDF)'), cut(hook, 58), 58);
    } else if (plat === 'nl') {
      field('subject', T(o, 'Email subject', 'Objet de l’e-mail'), cut(hook, 60), 60);
      field('text', T(o, 'Newsletter paragraph', 'Paragraphe de newsletter'), [brief.nl || bodyT, method, sig].filter(Boolean).join('\n\n'));
    }
    if (brief.poll && (plat === 'ig' || plat === 'fb')) field('poll', T(o, 'Story poll sticker (up to 4 options)', 'Sticker sondage en story (4 options max)'), [brief.poll.q, ...brief.poll.o.slice(0, 4)].join('\n'), 0);
    return F;
  }

  /* ---------- script minuté ---------- */
  function script(brief, o, hook, cta) {
    const rate = fr(o) ? 2.6 : 2.5; // mots par seconde, débit parlé rapide
    const beats = [hook].concat(brief.script ? String(brief.script).split(/\n\s*\n/) : brief.p.body.flatMap(sentences).slice(0, 6)).concat(brief.p.q ? [brief.p.q] : []).concat(cta ? [cta] : []);
    let t = 0;
    const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
    const out = beats.filter(Boolean).map((b, i) => { const d = Math.max(2, words(b) / rate), a = t; t += d; return `[${mm(a)}–${mm(t)}] ${i === 0 ? T(o, 'HOOK: ', 'ACCROCHE : ') : ''}${b.replace(/^Slide \d+\.\s*|^Diapo \d+\.\s*|^Step \d+\.\s*|^Étape \d+\.\s*/, '')}`; });
    return out.join('\n') + `\n\n${T(o, 'Estimated length: ', 'Durée estimée : ')}${mm(t)}`;
  }

  /* ---------- chapitres YouTube (au moins 3, le premier à 0:00, 10 s minimum chacun) ---------- */
  function chapters(titles, secs, o) {
    if (!titles || titles.length < 3 || secs < 10) return '';
    const mm = s => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
    return T(o || {}, 'Chapters', 'Chapitres') + '\n' + titles.map((t, i) => `${mm(i * secs)} ${t}`).join('\n');
  }

  /* ---------- PDF minimal : une image JPEG par page (carrousel LinkedIn) ---------- */
  function pdf(pages) {
    const enc = s => new TextEncoder().encode(s), chunks = [], offs = [];
    let size = 0;
    const put = b => { const u = typeof b === 'string' ? enc(b) : b; chunks.push(u); size += u.length; };
    const obj = (id, body) => { offs[id] = size; put(`${id} 0 obj\n`); body.forEach(put); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    const n = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, ['<< /Type /Catalog /Pages 2 0 R >>']);
    obj(2, [`<< /Type /Pages /Count ${n} /Kids [${kids}] >>`]);
    pages.forEach((p, i) => {
      const pid = 3 + i * 3, cid = pid + 1, iid = pid + 2, w = p.w, h = p.h, cs = `q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`;
      obj(pid, [`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 ${iid} 0 R >> >> /Contents ${cid} 0 R >>`]);
      obj(cid, [`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`]);
      obj(iid, [`<< /Type /XObject /Subtype /Image /Width ${p.pw || w} /Height ${p.ph || h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpeg.length} >>\nstream\n`, p.jpeg, '\nendstream']);
    });
    const xref = size, total = 3 + n * 3;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let i = 1; i < total; i++) x += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
    put(x + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    const out = new Uint8Array(size); let k = 0; chunks.forEach(c => { out.set(c, k); k += c.length; });
    return out;
  }

  function fmtOf(plat, fk) { const p = BY[plat] || BY.ig; return p.fmts.find(f => f.k === fk) || p.fmts[0]; }
  return { P, BY, SAFE, parse, compose, thread, hashtags, chapters, pdf, cut, len, fmtOf, script, cta: (o, plat) => ctaText(o, plat, {}) };
})();
