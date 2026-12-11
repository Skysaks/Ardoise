/* Role and tactical innovations: each one moves players of a system, and the structural model measures what changes.
   Coordinates as in F: x 0 (own goal) to 100 (opponent's goal), y 0 (left touchline) to 100; [role, defX, defY, attX, attY]. */
var INNOV = (function () {
  var COL = { att: [3, 4], def: [1, 2] };
  var clamp = function (v) { return Math.max(3, Math.min(97, v)); };
  function idx(P, roles, side, ph) {
    var c = COL[ph || 'att'][1], out = [];
    P.forEach(function (r, i) {
      if (roles.indexOf(r[0]) < 0) return;
      if (side === 'L' && r[c] > 50) return;
      if (side === 'R' && r[c] < 50) return;
      out.push(i);
    });
    return out.sort(function (a, b) { return P[a][c] - P[b][c]; });
  }
  var one = function (P, roles, side, ph) { var l = idx(P, roles, side, ph); return l.length ? l[0] : -1; };
  function put(P, i, ph, x, y) { var c = COL[ph]; P[i][c[0]] = clamp(x); P[i][c[1]] = clamp(y); }
  var cbs = function (P) { return idx(P, ['CB']); };
  var back4 = function (P) { return cbs(P).length === 2 && one(P, ['LB']) >= 0 && one(P, ['RB']) >= 0; };
  var back3 = function (P) { return cbs(P).length === 3 && one(P, ['LWB']) >= 0 && one(P, ['RWB']) >= 0; };
  var outfield = function (P) { return P.map(function (r, i) { return i; }).filter(function (i) { return P[i][0] !== 'GK'; }); };

  var CAT = { role: 'Roles', buildup: 'Build-up', attack: 'Attack and rest defence', press: 'Out of possession' };

  var L = [
    { k: 'ifb', cat: 'role', ph: 'att', n: 'Inverted full-back', tag: 'The left-back steps inside, next to the pivot.',
      apply: function (P) { if (!back4(P)) return 'needs a back four'; put(P, one(P, ['LB']), 'att', 46, 38); },
      gain: 'A fourth player in central midfield, and a screen against counters through the middle.',
      cost: 'The left flank loses its width: the winger must hold the touchline alone, and a quick switch can find space behind the full-back’s starting position.',
      profile: 'A full-back who receives on the half-turn under pressure and passes forward; often a converted midfielder.',
      cue: 'Step inside when the centre-back has the ball and the winger is wide; step back out the moment the ball is lost on that side.',
      train: 'Positional game where the full-back starts wide and earns a point for every pass received in the zone beside the pivot.',
      answer: 'Press his starting zone, send a winger in behind him, or put a forward on the pivot pair.',
      seen: 'Pep Guardiola’s Bayern from 2013 (Philipp Lahm, David Alaba), then Manchester City.' },

    { k: 'hybrid', cat: 'role', ph: 'att', n: 'Centre-back into midfield', tag: 'A centre-back steps up beside the pivot; the full-backs form a back three.',
      apply: function (P) {
        if (!back4(P)) return 'needs a back four';
        var c = cbs(P); put(P, c[1], 'att', 44, 58); put(P, c[0], 'att', 24, 50);
        put(P, one(P, ['LB']), 'att', 26, 22); put(P, one(P, ['RB']), 'att', 26, 78);
        if (one(P, ['DM']) >= 0) idx(P, ['CM']).forEach(function (i) { put(P, i, 'att', 62, P[i][4] < 50 ? 34 : 66); });
      },
      gain: 'A box of four in midfield (a 3-2-2-3 or 3-2-4-1 shape) and a back three already in place against counters.',
      cost: 'The stepping centre-back leaves the last line; full-backs must defend as wide centre-backs across a large width.',
      profile: 'A centre-back with a midfielder’s passing range and recovery pace; full-backs at ease in a back three.',
      cue: 'Step up when the ball is on the far side or with the goalkeeper; drop back on every loss.',
      train: '7 v 7 + 3 build-up game: the centre-back scores a bonus point each time he receives between the lines and plays forward.',
      answer: 'A front three pressing the back three man for man, and a 10 assigned to the stepping defender.',
      seen: 'Manchester City’s 2022–23 treble season, with John Stones.' },

    { k: 'f9', cat: 'role', ph: 'att', n: 'False 9', tag: 'The centre-forward drops into midfield.',
      apply: function (P) { var s = idx(P, ['ST', 'CF']); if (s.length !== 1) return 'needs a single centre-forward'; put(P, s[0], 'att', 66, P[s[0]][4]); },
      gain: 'A spare man in midfield, and their centre-backs must choose between following the 9 and holding the line.',
      cost: 'Nobody in the box: wingers or midfielders must attack the space the 9 leaves, or possession goes nowhere.',
      profile: 'A creator first: close control, passing in tight spaces, goals from late arrivals.',
      cue: 'Wingers run in behind the moment a centre-back follows the 9 out of the line.',
      train: 'Third-man combinations: 9 drops, lays off to a midfielder, who finds the winger running into the space.',
      answer: 'Centre-backs hold their line and a holding midfielder picks up the 9; defend the box and wait.',
      seen: 'Nándor Hidegkuti for Hungary at Wembley in 1953; Lionel Messi for Pep Guardiola’s Barcelona from 2009.' },

    { k: 'inside', cat: 'role', ph: 'att', n: 'Inside forwards', tag: 'Wingers move into the half-spaces; full-backs overlap outside.',
      apply: function (P) {
        var lw = one(P, ['LW', 'LM'], 'L'), rw = one(P, ['RW', 'RM'], 'R');
        if (lw < 0 || rw < 0) return 'needs two wide forwards or wide midfielders';
        put(P, lw, 'att', P[lw][3] + 2, 32); put(P, rw, 'att', P[rw][3] + 2, 68);
        var lf = one(P, ['LB', 'LWB'], 'L'), rf = one(P, ['RB', 'RWB'], 'R');
        if (lf >= 0) put(P, lf, 'att', 76, 6); if (rf >= 0) put(P, rf, 'att', 76, 94);
      },
      gain: 'Wide forwards attack the half-spaces and shoot on their stronger foot; full-backs provide the width.',
      cost: 'Width now depends on the full-backs: when they arrive late, the attack narrows; space opens behind them on the counter.',
      profile: 'Wingers playing on the opposite foot who finish; full-backs with the engine to overlap all match.',
      cue: 'The full-back goes outside only once the winger has drawn the opposing full-back inside.',
      train: '2 v 2 + overlapping full-back on the flank, finishing on goal; a goal after an inside dribble counts double.',
      answer: 'Defend narrow and let them cross: a block that guards the half-spaces concedes few clear chances.',
      seen: 'Bayern Munich with Arjen Robben and Franck Ribéry in the 2010s.' },

    { k: 'mezzala', cat: 'role', ph: 'att', n: 'Mezzala', tag: 'A central midfielder drifts towards the left touchline.',
      apply: function (P) { var m = one(P, ['CM', 'AM'], 'L'); if (m < 0) return 'needs a left-sided central midfielder'; put(P, m, 'att', 66, 20); },
      gain: 'A 3 v 2 on the flank with full-back and winger, and runs into the channel the opposing full-back cannot cover alone.',
      cost: 'The centre loses a player; if the ball is lost wide, the pivot is exposed.',
      profile: 'A running midfielder who dribbles, crosses and arrives in the box.',
      cue: 'Go wide only when the winger has moved inside, so the two never share a lane.',
      train: 'Flank-overload game 3 v 2 into a cross or cut-back, then defend the counter 2 v 3.',
      answer: 'Double up with full-back and wide midfielder and keep the ball on the flank.',
      seen: 'The Italian “half-winger”, a long-standing role in three-man midfields.' },

    { k: 'raum', cat: 'role', ph: 'att', n: 'Space interpreter', tag: 'The right-sided attacker leaves the touchline for the box.',
      apply: function (P) { var w = one(P, ['RW', 'RM', 'AM'], 'R'); if (w < 0) return 'needs a right-sided attacker'; put(P, w, 'att', 85, 62); },
      gain: 'An extra body between the centre-backs and at the far post, where markers rarely look.',
      cost: 'The right flank needs another source of width; the player contributes little to build-up.',
      profile: 'An attacker with timing and anticipation more than pace or dribbling.',
      cue: 'Arrive late, from the blind side of the far centre-back.',
      train: 'Crossing and cut-back finishing with a coach calling the far-post runner.',
      answer: 'Zonal marking of the six-yard box and a midfielder who tracks the runner.',
      seen: 'Thomas Müller, who described himself as a “Raumdeuter”, an interpreter of space.' },

    { k: 'salida', cat: 'buildup', ph: 'att', n: 'Pivot drops between centre-backs', tag: 'The pivot drops, the centre-backs split, the full-backs push high.',
      apply: function (P) {
        if (!back4(P)) return 'needs a back four';
        var d = one(P, ['DM']); if (d < 0) return 'needs a holding midfielder';
        var c = cbs(P); put(P, d, 'att', 22, 50); put(P, c[0], 'att', 26, 22); put(P, c[1], 'att', 26, 78);
        var lb = one(P, ['LB']), rb = one(P, ['RB']); put(P, lb, 'att', Math.max(64, P[lb][3]), 6); put(P, rb, 'att', Math.max(64, P[rb][3]), 94);
      },
      gain: 'A back three in build-up against a two-man press: three against two beats the first line, and the full-backs pin the opponent’s wingers.',
      cost: 'The middle third loses its pivot: an intercepted pass leaves space in front of the defence.',
      profile: 'A deep playmaker (regista) who reads the press and plays forward with both feet.',
      cue: 'Drop only against two forwards; against one, stay in midfield and let the centre-backs split.',
      train: 'Build-up 4 + GK v 2 + 3: score by passing into a target midfielder beyond the first line.',
      answer: 'Press with three forwards to match the back three, or let them have it and mark the midfield.',
      seen: 'Ricardo La Volpe’s Mexico, hence “salida lavolpiana”; Sergio Busquets at Barcelona.' },

    { k: 'gk', cat: 'buildup', ph: 'att', n: 'Goalkeeper as extra player', tag: 'The goalkeeper steps out of goal and joins the build-up.',
      apply: function (P) { put(P, one(P, ['GK']), 'att', 13, 50); },
      gain: 'The goalkeeper becomes the free man: one more player than their press can mark.',
      cost: 'A lost ball near the box becomes a shot on an empty goal.',
      profile: 'A goalkeeper who passes with both feet, reads pressure and sweeps behind a high line.',
      cue: 'Join in only when their forwards have committed to the centre-backs.',
      train: 'Rondo 6 v 3 with the goalkeeper as a fixed player; pressers win a point by forcing a long ball.',
      answer: 'Screen the passing lane from goalkeeper to pivot, or sit in a mid-block and refuse to press.',
      seen: 'Manuel Neuer at the 2014 World Cup; Ederson at Manchester City.' },

    { k: 'bait', cat: 'buildup', ph: 'att', n: 'Baiting the press', tag: 'Build very deep to draw their press forward.',
      apply: function (P) {
        if (!back4(P)) return 'needs a back four';
        var c = cbs(P), d = one(P, ['DM', 'CM']);
        put(P, one(P, ['GK']), 'att', 11, 50); put(P, c[0], 'att', 14, 30); put(P, c[1], 'att', 14, 70);
        if (d >= 0) put(P, d, 'att', 24, 50);
        put(P, one(P, ['LB']), 'att', 30, 8); put(P, one(P, ['RB']), 'att', 30, 92);
      },
      gain: 'Their press is drawn forward; once the first line is beaten, their midfield and defence must cover a huge space.',
      cost: 'Mistakes happen next to your own goal; every player at the back needs technical security.',
      profile: 'Composed centre-backs and a pivot who turns under pressure.',
      cue: 'Keep the ball until two pressers commit, then play through or over them.',
      train: 'Goal-kick game 6 + GK v 5: score through gates on the halfway line within 15 seconds of the first press.',
      answer: 'Do not press: sit in a mid-block and there is nothing to bait.',
      seen: 'Roberto De Zerbi’s Brighton in 2022–23.' },

    { k: 'b32', cat: 'buildup', ph: 'att', n: '3 + 2 build-up base', tag: 'The right-back tucks into a back three; two midfielders screen.',
      apply: function (P) {
        if (!back4(P)) return 'needs a back four';
        put(P, one(P, ['RB']), 'att', 26, 78); put(P, one(P, ['LB']), 'att', 70, 6);
        var m = idx(P, ['DM', 'CM']).slice(0, 2);
        if (m.length < 2) return 'needs two central midfielders';
        put(P, m[0], 'att', 40, 42); put(P, m[1], 'att', 40, 58);
      },
      gain: 'A stable base of three plus two: two passing lines through the first press and cover against counters.',
      cost: 'One full-back stays home, so one flank loses an attacker; fewer runners ahead of the ball.',
      profile: 'A defensive full-back who can play as a wide centre-back.',
      cue: 'The tucked full-back holds the line beside the centre-backs; the other provides the width.',
      train: '11 v 11 phase play: back three plus double pivot against a front three; switch flanks within five passes.',
      answer: 'Press 3 v 3 at the back and leave the double pivot to your midfield.',
      seen: 'Arsenal’s lopsided build-up in 2022–23, with Ben White tucking in.' },

    { k: 'rest', cat: 'attack', ph: 'att', n: 'Rest defence 2 + 3', tag: 'Two centre-backs and a screen of three stay behind the ball.',
      apply: function (P) {
        if (!back4(P)) return 'needs a back four';
        var c = cbs(P); put(P, c[0], 'att', 32, 36); put(P, c[1], 'att', 32, 64);
        put(P, one(P, ['LB']), 'att', 46, 30); put(P, one(P, ['RB']), 'att', 46, 70);
        var d = one(P, ['DM']); if (d >= 0) put(P, d, 'att', 46, 50);
      },
      gain: 'Counters are stopped at the source and the team can counter-press the moment it loses the ball.',
      cost: 'Fewer bodies in the final third: the attack relies on five players and fast circulation.',
      profile: 'Full-backs and pivot who read danger early and win duels going forward.',
      cue: 'Before every forward pass, count: two plus three behind the ball?',
      train: 'Rest-defence game 7 v 4 + 4: on a loss, win the ball back within five seconds or the opponent scores a point.',
      answer: 'Leave two forwards high to pin the rest defence and go long early.',
      seen: 'A pillar of Pep Guardiola’s teams; Jürgen Klopp’s counter-pressing (gegenpressing) rests on the same idea.' },

    { k: 'oi', cat: 'attack', ph: 'att', n: 'Overload to isolate', tag: 'Crowd the left flank; leave one winger alone on the right.',
      apply: function (P) {
        var w = one(P, ['RW', 'RM', 'RWB'], 'R'); if (w < 0) return 'needs a right-sided wide player';
        outfield(P).forEach(function (i) { if (i !== w) put(P, i, 'att', P[i][3], P[i][4] - 12); });
        put(P, w, 'att', 82, 95);
      },
      gain: 'Four or five players on one flank pull the block across; the far-side winger gets a 1 v 1 with space.',
      cost: 'The structure is lopsided: a loss on the crowded side can be countered through the empty half.',
      profile: 'An isolated winger who beats a man; passers who switch play in one ball.',
      cue: 'Switch only after their block has slid across: one touch, then go.',
      train: '8 v 8 on a wide pitch: a goal scored within three passes of a switch counts double.',
      answer: 'A block that refuses to slide and keeps its far full-back tight to the winger.',
      seen: 'A principle of Johan Cruyff’s Barcelona carried on by Pep Guardiola.' },

    { k: 'cutback', cat: 'attack', ph: 'att', n: 'Half-space runs for cut-backs', tag: 'Two midfielders run between full-back and centre-back.',
      apply: function (P) {
        var m = idx(P, ['CM', 'AM']); if (m.length < 2) return 'needs two central or attacking midfielders';
        var l = m.filter(function (i) { return P[i][4] < 50; })[0], r = m.filter(function (i) { return P[i][4] >= 50; })[0];
        if (l == null || r == null) return 'needs a midfielder on each side';
        put(P, l, 'att', 84, 30); put(P, r, 'att', 84, 70);
      },
      gain: 'Runners attack the channel between full-back and centre-back, the route to cut-backs towards the penalty spot.',
      cost: 'Midfield empties behind the runners: the rest defence must hold on its own.',
      profile: 'Box-to-box midfielders with timing and stamina.',
      cue: 'Run when the winger receives facing the full-back, not before.',
      train: 'Cut-back patterns: overlap or underlap into the half-space, pass back to the penalty spot, rotate runners.',
      answer: 'Defensive midfielders track the runners into the box; full-backs stay close to the centre-backs.',
      seen: 'A signature move of Manchester City and Liverpool in the late 2010s.' },

    { k: 'five', cat: 'attack', ph: 'att', n: 'Five on the last line', tag: 'Wing-backs become wingers; two midfielders move up into the half-spaces.',
      apply: function (P) {
        if (!back3(P)) return 'needs a back three with wing-backs';
        put(P, one(P, ['LWB']), 'att', 82, 5); put(P, one(P, ['RWB']), 'att', 82, 95);
        var m = idx(P, ['CM', 'AM']); if (m.length < 2) return 'needs two central midfielders';
        var l = m.filter(function (i) { return P[i][4] < 50; })[0], r = m.filter(function (i) { return P[i][4] >= 50; })[0];
        if (l != null) put(P, l, 'att', 74, 34); if (r != null) put(P, r, 'att', 74, 66);
      },
      gain: 'Five players occupy all five lanes of the final line: a back four cannot mark them all.',
      cost: 'Only three or four players remain behind the ball; the wing-backs have a long way back.',
      profile: 'Wing-backs with winger skills and stamina; centre-backs comfortable defending wide spaces.',
      cue: 'Every lane occupied, no two players in the same lane.',
      train: '5 v 4 + GK attacking game across five marked lanes; a goal from a switch of lane counts double.',
      answer: 'Defend with a back five, or press the back three before the ball reaches the front line.',
      seen: 'Antonio Conte’s Chelsea (2016–17) and Inter (2020–21).' },

    { k: 'manpress', cat: 'press', ph: 'def', n: 'High man-oriented press', tag: 'The whole team jumps forward to mark a man each.',
      apply: function (P) { var up = { CB: 12, CH: 12, LB: 14, RB: 14, LWB: 14, RWB: 14, DM: 16, CM: 18 }; outfield(P).forEach(function (i) { var r = P[i][0]; put(P, i, 'def', P[i][1] + (up[r] || 23), P[i][2]); }); },
      gain: 'Every passing option is marked: their build-up turns into long balls, and regains happen near their goal.',
      cost: 'Duels all over the pitch: one lost duel and a runner is in behind with no cover.',
      profile: 'Athletic defenders who win duels in space; relentless forwards.',
      cue: 'Know your man before the goal kick; the trigger is the first pass.',
      train: 'Man-to-man 8 v 8 in a wide area: a regain within ten seconds of the trigger scores a point.',
      answer: 'Long balls over the press and runners who drag markers out of position.',
      seen: 'Marcelo Bielsa’s teams; Gian Piero Gasperini’s Atalanta, Europa League winners in 2024.' },

    { k: 'midblock', cat: 'press', ph: 'def', n: 'Compact mid-block', tag: 'Two narrow lines between 25 and 50 metres from goal.',
      apply: function (P) {
        outfield(P).forEach(function (i) { var r = P[i], x = r[0] === 'CB' ? 26 : ['LB', 'RB', 'LWB', 'RWB'].indexOf(r[0]) >= 0 ? 27 : ['ST', 'CF', 'AM'].indexOf(r[0]) >= 0 ? 48 : 38; put(P, i, 'def', x, 50 + (r[2] - 50) * 0.72); });
      },
      gain: 'Central lanes are closed; the opponent is pushed wide, where the touchline helps.',
      cost: 'Territory is conceded and so are crosses and set pieces; the team must defend for long spells.',
      profile: 'Disciplined midfielders who shuffle all match; a dominant aerial back line.',
      cue: 'The ball moves, the block moves: everyone slides together, distances unchanged.',
      train: '11 v 11 shadow play: the block slides to coach’s signals, then live 8 v 6 with crosses.',
      answer: 'Quick switches and runs from deep, or patience until a gap opens between the lines.',
      seen: 'Diego Simeone’s Atlético Madrid, LaLiga champions in 2014 and 2021.' },

    { k: 'lowblock', cat: 'press', ph: 'def', n: 'Low block', tag: 'The block retreats to the edge of its own box.',
      apply: function (P) { outfield(P).forEach(function (i) { put(P, i, 'def', Math.max(8, P[i][1] - 9), 50 + (P[i][2] - 50) * 0.8); }); },
      gain: 'Space behind the defence disappears and the box is crowded.',
      cost: 'Constant pressure, few counters, and set pieces conceded; one error is often decisive.',
      profile: 'Concentration over ninety minutes; forwards who hold the ball up alone.',
      cue: 'Protect the box first, then the edge of the box; clear wide, never through the middle.',
      train: 'Defending crosses 8 v 6; the far-side winger tracks into the box on every cross.',
      answer: 'Set pieces, shots from distance, and players who receive between the lines and turn.',
      seen: 'Otto Rehhagel’s Greece, champions of Europe in 2004.' },

    { k: 'trap', cat: 'press', ph: 'def', n: 'Touchline trap', tag: 'The block shifts towards the ball side and squeezes the flank.',
      apply: function (P) { outfield(P).forEach(function (i) { put(P, i, 'def', P[i][1] + 4, P[i][2] - 12); }); },
      gain: 'The touchline acts as an extra defender: the opponent’s full-back has no forward pass.',
      cost: 'The far side is empty: a quick switch beats the whole block.',
      profile: 'A far-side winger and full-back who read the switch.',
      cue: 'Trigger on the pass to the full-back; the nearest midfielder blocks the inside pass.',
      train: 'Pressing-trigger game 6 v 6 + GKs: a regain within five seconds of the trap counts double.',
      answer: 'Switch play early, or bounce passes off a midfielder dropping inside.',
      seen: 'Arrigo Sacchi’s Milan in the late 1980s moved up and across as one unit.' }
  ];
  var BY = {}; L.forEach(function (m) { BY[m.k] = m; });

  function build(A, keys) {
    var P = A.p.map(function (r) { return r.slice(); }), notes = [], touched = {};
    (keys || []).forEach(function (k) {
      var m = BY[k]; if (!m) return;
      var before = P.map(function (r) { return r.slice(); }), why = m.apply(P);
      if (why) { P = before; notes.push({ k: k, ok: false, why: why }); return; }
      var clash = [];
      P.forEach(function (r, i) { if (r.join() !== before[i].join()) { if (touched[i] && touched[i] !== k) clash.push(touched[i]); touched[i] = k; } });
      notes.push({ k: k, ok: true, clash: clash.filter(function (c, n, a) { return a.indexOf(c) === n; }) });
    });
    return { A: { k: A.k, n: A.n, p: P }, notes: notes };
  }
  function applicable(A, k) { var P = A.p.map(function (r) { return r.slice(); }); var why = BY[k].apply(P); return why || ''; }

  // Figures the structural model gives for one phase; used to show before / after.
  function metrics(A, B, ph) {
    var a = E.analyse(A, B, ph), us = a.us.filter(function (p) { return !p.deep; }), out = [];
    var third = function (i, f) { return a.z.filter(function (z) { return z.i === i && (!f || f(z)); }).reduce(function (s, z) { return [s[0] + z.u, s[1] + z.t]; }, [0, 0]); };
    if (ph === 'att') {
      out.push({ k: 'build', l: 'Build-up third', v: third(0), fmt: 'vs' });
      out.push({ k: 'mid', l: 'Central midfield', v: third(1, function (z) { return z.j >= 1 && z.j <= 3; }), fmt: 'vs' });
      out.push({ k: 'final', l: 'Final third', v: third(2), fmt: 'vs' });
      out.push({ k: 'lanes', l: 'Lanes held in the final third', v: [new Set(us.filter(function (p) { return p.x >= 66.67; }).map(function (p) { return p.y < 20 ? 0 : p.y < 37 ? 1 : p.y < 63 ? 2 : p.y < 80 ? 3 : 4; })).size, 5], fmt: 'of' });
      out.push({ k: 'box', l: 'Players in the box', v: [us.filter(function (p) { return p.x >= 83 && p.y > 21 && p.y < 79; }).length], fmt: 'n' });
      out.push({ k: 'rest', l: 'Behind the ball (own half)', v: [us.filter(function (p) { return p.x < 50; }).length], fmt: 'n' });
    } else {
      out.push({ k: 'press', l: 'Their build-up third', v: third(2), fmt: 'vs' });
      out.push({ k: 'mid', l: 'Central midfield', v: third(1, function (z) { return z.j >= 1 && z.j <= 3; }), fmt: 'vs' });
      out.push({ k: 'box', l: 'Your defensive third', v: third(0), fmt: 'vs' });
      var xs = us.map(function (p) { return p.x; }), ys = us.map(function (p) { return p.y; });
      out.push({ k: 'height', l: 'Block height (m from own goal)', v: [Math.round(xs.reduce(function (s, x) { return s + x; }, 0) / xs.length * 1.05)], fmt: 'n' });
      out.push({ k: 'width', l: 'Block width (m)', v: [Math.round((Math.max.apply(null, ys) - Math.min.apply(null, ys)) * 0.68)], fmt: 'n' });
    }
    // Proximity, not counts: a zone is yours when your nearest outfield player is at least 2 m closer to its centre than theirs.
    var first = 0;
    a.z.forEach(function (z) {
      var cx = (E.ZX[z.i] + E.ZX[z.i + 1]) / 2, cy = (E.ZY[z.j] + E.ZY[z.j + 1]) / 2;
      var near = function (L) { return Math.min.apply(null, L.filter(function (p) { return !p.deep && p.role !== 'GK'; }).map(function (p) { return Math.hypot((p.x - cx) * 1.05, (p.y - cy) * 0.68); })); };
      if (near(a.us) + 2 < near(a.th)) first++;
    });
    out.push({ k: 'first', l: 'Zones you reach first', v: [first, 15], fmt: 'of' });
    out.push({ k: 'score', l: 'Zone balance score', v: [Math.round(E.phaseScore(a) * 100) / 100], fmt: 'n' });
    return out;
  }

  // Small horizontal pitch: zone shading of the result, ghosts and arrows for players who moved.
  var uid = 0;
  function svg(A, B, ph, o) {
    o = o || {}; var id = 'iv' + (++uid), a = E.analyse(A, B, ph), g = o.ghost ? E.analyse(o.ghost, B, ph) : null;
    var X = function (x) { return (x * 1.05).toFixed(1); }, Y = function (y) { return (y * 0.68).toFixed(1); }, s = '';
    s += '<svg viewBox="-2 -2 109 72" class="mini3" role="img" aria-label="' + (o.label || 'Pitch') + '"><defs><marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ffd84d"/></marker></defs>';
    s += '<rect x="-2" y="-2" width="109" height="72" rx="3" fill="#1b6e41"/>';
    a.z.forEach(function (z) { var d = z.su - z.st, al = Math.min(0.42, Math.abs(d) * 0.3); if (al < 0.04) return; s += '<rect x="' + X(E.ZX[z.i]) + '" y="' + Y(E.ZY[z.j]) + '" width="' + ((E.ZX[z.i + 1] - E.ZX[z.i]) * 1.05).toFixed(1) + '" height="' + ((E.ZY[z.j + 1] - E.ZY[z.j]) * 0.68).toFixed(1) + '" fill="' + (d > 0 ? 'rgba(255,255,255,' + al + ')' : 'rgba(70,110,240,' + (al * 1.4).toFixed(2) + ')') + '"/>'; });
    s += '<g fill="none" stroke="rgba(255,255,255,.75)" stroke-width=".5"><rect x="0" y="0" width="105" height="68"/><line x1="52.5" y1="0" x2="52.5" y2="68"/><circle cx="52.5" cy="34" r="9.15"/><rect x="0" y="13.84" width="16.5" height="40.32"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/></g>';
    a.th.forEach(function (p) { s += '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="2.2" fill="#2a52c9" stroke="#fff" stroke-width=".4"/>'; });
    if (g) a.us.forEach(function (p, i) { var q = g.us[i]; if (Math.hypot(p.x - q.x, p.y - q.y) < 2) return; s += '<circle cx="' + X(q.x) + '" cy="' + Y(q.y) + '" r="2.2" fill="none" stroke="#ffd84d" stroke-width=".5" stroke-dasharray="1 .8"/><line x1="' + X(q.x) + '" y1="' + Y(q.y) + '" x2="' + X(p.x) + '" y2="' + Y(p.y) + '" stroke="#ffd84d" stroke-width=".7" marker-end="url(#' + id + ')"/>'; });
    a.us.forEach(function (p, i) { var mv = g && Math.hypot(p.x - g.us[i].x, p.y - g.us[i].y) >= 2; s += '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="2.4" fill="' + (mv ? '#ffd84d' : '#fff') + '" stroke="#0d4a2e" stroke-width=".4"/>'; if (o.labels !== false) s += '<text x="' + X(p.x) + '" y="' + (Y(p.y) - 3.2) + '" text-anchor="middle" font-size="2.6" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width=".5" paint-order="stroke" font-family="IBM Plex Mono,monospace">' + p.role + '</text>'; });
    return s + '</svg>';
  }
  return { list: L, by: BY, cat: CAT, build: build, applicable: applicable, metrics: metrics, svg: svg };
})();
