/* Deuxième touche : Moi (évaluation, progrès, santé, blessures, nutrition, carnet, réglages, sources). */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, C = global.DT_CONTENT, T = global.DT_TECH, h = A.h;
  const NIV = ['Pas encore', 'Parfois', 'Souvent', 'Presque toujours'];
  const TESTS = [
    { id: 'saut', nom: 'Saut vertical', unite: 'cm', max: 120, how: 'Debout près d\'un mur, bras levé : marque la hauteur de tes doigts. Saute et touche le plus haut possible. Note la différence en centimètres. Atterris sur deux pieds, genoux pliés. Garde le meilleur de 3 essais.' },
    { id: 'longueur', nom: 'Saut en longueur sans élan', unite: 'cm', max: 320, how: 'Pieds derrière une ligne, saute vers l\'avant à deux pieds. Mesure de la ligne à tes talons. Garde le meilleur de 3 essais.' },
    { id: 'eqG', nom: 'Équilibre, jambe gauche, yeux fermés', unite: 's', max: 60, how: 'Près d\'un mur, mains sur les hanches, lève le pied droit et ferme les yeux. Arrête le chrono dès que tu poses le pied ou que tu ouvres les yeux. Maximum 60 secondes.' },
    { id: 'eqD', nom: 'Équilibre, jambe droite, yeux fermés', unite: 's', max: 60, how: 'Même test, sur la jambe droite. Maximum 60 secondes.' },
    { id: 'planche', nom: 'Planche sur les avant-bras', unite: 's', max: 120, how: 'En appui sur les avant-bras et les orteils, corps droit comme une planche. Arrête dès que tes hanches tombent ou montent. Maximum 120 secondes.' },
    { id: 'touches', nom: 'Touches au mur en 30 secondes', unite: 'fois', max: 90, how: 'À un mètre du mur, compte tes touches propres en 30 secondes. Si le ballon tombe, tu continues à compter où tu étais rendue.' }
  ];
  const page = (retour, hand, titre, lede) => [A.back(retour ? '#' + retour : '#moi', retour ? 'Retour' : 'Moi'), h('div', null, h('p', { class: 'hand' }, hand), h('h1', null, titre), lede ? h('p', { class: 'lede' }, lede) : null)];
  const evalsOf = def => S.db.evals.map(e => [e.d, S.noteTech(def, e.a || {})]).filter(x => x[1] !== null);

  A.route('moi', function () {
    const p = S.db.profil, bl = S.blessuresActives().length;
    const tile = (href, t, d, n) => h('a', { class: 'tile', href: '#' + href }, n ? h('span', { class: 'n' }, n) : null, h('h3', null, t), h('p', null, d));
    return h('div', { class: 'stack-l' },
      h('div', null, h('p', { class: 'hand' }, p.poste === 'partout' ? 'joueuse' : p.poste), h('h1', null, p.prenom)),
      h('div', { class: 'grid g2w' },
        tile('moi-avatar', 'Ma joueuse', 'Look, maillot, ballon, terrain.'),
        tile('moi-evaluation', 'M\'évaluer', 'Une fois par mois : tes sept gestes et tes tests.', S.db.evals.length || ''),
        tile('moi-progres', 'Mes progrès', 'Tes forces, ce qu\'il faut travailler, tes gains.'),
        tile('moi-video', 'Analyse vidéo', 'Filme ton geste, mesure tes angles, compare.'),
        tile('moi-photos', 'Mes photos', 'Range-les par geste et compare tes progrès.'),
        tile('moi-sante', 'Santé', 'Bilan du jour, sommeil, croissance.'),
        tile('moi-blessures', 'Blessures', 'Noter, savoir quoi faire, revenir par étapes.', bl || ''),
        tile('moi-nutrition', 'Nutrition', 'Quoi manger et boire, et quand. Plan de tournoi.'),
        tile('moi-athlete', 'Meilleure athlète', 'Six repères pour progresser sans te blesser.'),
        tile('moi-carnet', 'Carnet de questions', 'Pour papa, ton entraîneur, ou une conversation à deux avec Claude.', S.db.questions.filter(q => !q.fait).length || ''),
        tile('moi-reglages', 'Réglages et sauvegarde', 'Main forte, sons, thème, copie de tes données.'),
        tile('moi-sources', 'Sources', 'D\'où vient chaque information.', Object.keys(C.SOURCES).length)));
  });

  /* ---------- Évaluation ---------- */
  A.route('moi-evaluation', function () {
    const br = S.db.brouillon || (S.db.brouillon = { a: {}, tests: {} });
    const last = S.db.evals[S.db.evals.length - 1], msg = h('p', { class: 'bad', role: 'alert' });
    const keep = () => S.save();
    const blocs = T.list.map((def, k) => {
      const count = h('span', { class: 'src' });
      const upd = () => { const n = def.eval.filter(e => br.a[e[0]] !== undefined).length; count.textContent = n + ' sur ' + def.eval.length; };
      upd();
      return h('details', { class: 'd', open: k === 0 }, h('summary', null, h('span', null, def.nom), count),
        h('div', { class: 'stack' }, def.eval.map(e => h('div', { class: 'stack', style: 'padding:6px 0' },
          h('p', null, e[1], ' ', h('a', { class: 'src', href: '#tech-' + def.id }, 'revoir')),
          A.scale(4, br.a[e[0]], v => { br.a[e[0]] = v; upd(); keep(); }, NIV)))));
    });
    const tests = TESTS.map(t => { const inp = h('input', { type: 'number', inputmode: 'decimal', min: 0, max: t.max, value: br.tests[t.id] === undefined ? '' : br.tests[t.id], placeholder: t.unite });
      inp.addEventListener('input', () => { if (inp.value === '') delete br.tests[t.id]; else br.tests[t.id] = Number(inp.value); keep(); });
      return h('div', { class: 'stack' }, h('label', { class: 'f' }, t.nom + ' (' + t.unite + ')', inp), h('details', { class: 'src' }, h('summary', null, 'Comment faire'), h('p', { style: 'margin-top:4px' }, t.how))); });
    const save = () => {
      const done = T.list.filter(def => S.noteTech(def, br.a) !== null);
      if (!done.length) { msg.textContent = 'Réponds à toutes les phrases d\'au moins un geste avant d\'enregistrer.'; return; }
      const tt = {}; for (const t of TESTS) { const v = br.tests[t.id]; if (v === undefined || v === null) continue; if (!(v >= 0 && v <= t.max)) { msg.textContent = t.nom + ' : entre une valeur entre 0 et ' + t.max + '.'; return; } tt[t.id] = v; }
      const a = {}; done.forEach(def => def.eval.forEach(e => { a[e[0]] = br.a[e[0]]; }));
      const rec = { d: S.today(), ts: Date.now(), a, tests: tt }, same = last && last.d === rec.d;
      if (same) S.db.evals[S.db.evals.length - 1] = rec; else S.db.evals.push(rec);
      S.db.brouillon = { a: {}, tests: {} }; S.save(); A.gain(40, 'eval', 'évaluation'); A.nav('moi-progres');
    };
    return h('div', { class: 'stack-l runner' }, page(null, 'sois honnête, c\'est pour toi', 'M\'évaluer', 'Une fois par mois. Pense à tes dernières pratiques et réponds pour chaque geste. Tu peux en faire un seul ou les sept.' + (last ? ' Dernière évaluation : ' + S.fmt(last.d) + '.' : '')),
      h('div', { class: 'card' }, blocs),
      h('div', { class: 'card stack' }, h('h3', null, 'Tests à la maison'), h('p', { class: 'muted' }, 'Facultatifs. Échauffe-toi avant. Saute le test si une blessure est en suivi.'), tests, h('p', { class: 'src' }, 'Ces tests servent à te comparer à toi-même d\'un mois à l\'autre. Ce ne sont pas des normes.')),
      msg, h('button', { class: 'btn y wide', type: 'button', onclick: save }, 'Enregistrer mon évaluation'));
  });

  /* ---------- Progrès ---------- */
  A.route('moi-progres', function () {
    const E = S.db.evals, out = h('div', { class: 'stack-l' });
    const mois = S.today().slice(0, 7), nSe = S.db.seances.filter(s => s.d.slice(0, 7) === mois).length;
    out.appendChild(h('div', { class: 'grid g2 g4' }, [['Évaluations', E.length], ['Séances ce mois-ci', nSe], ['Série', S.serie() + ' j'], ['Points', S.db.xp]].map(x => h('div', { class: 'card' }, h('p', { class: 'eyebrow' }, x[0]), h('p', { class: 'big' }, String(x[1]))))));
    if (!E.length) { out.appendChild(h('div', { class: 'empty' }, h('p', null, 'Fais ta première évaluation pour voir tes forces et ce qu\'il faut travailler.'), h('a', { class: 'btn y', style: 'margin-top:12px', href: '#moi-evaluation' }, 'M\'évaluer'))); }
    else {
      const lastE = E[E.length - 1], series = [], rows = [];
      T.list.forEach((def, k) => { const pts = evalsOf(def); if (!pts.length) return; series.push({ nom: def.nom, color: A.COLORS[k % A.COLORS.length], pts });
        const cur = pts[pts.length - 1][1], prem = pts[0][1], prec = pts.length > 1 ? pts[pts.length - 2][1] : null;
        const faibles = def.eval.filter(e => lastE.a[e[0]] !== undefined && lastE.a[e[0]] <= 1);
        const possible = S.noteTech(def, lastE.a) === null ? null : Math.min(100, cur + Math.round(faibles.length / (def.eval.length * 3) * 100));
        rows.push({ def, cur, prem, prec, n: pts.length, faibles, possible }); });
      out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes gestes dans le temps'), A.lineChart(series, { min: 0, max: 100, unit: ' %', label: 'Note de chaque geste à chaque évaluation' }),
        h('div', { class: 'legend' }, series.map(s => h('span', null, h('i', { style: 'background:' + s.color }), s.nom)))));
      out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes gains'), h('div', { class: 'scrollx' }, h('table', { class: 't' },
        h('thead', null, h('tr', null, h('th', null, 'Geste'), h('th', { class: 'num' }, 'Maintenant'), h('th', { class: 'num' }, 'Depuis la dernière'), h('th', { class: 'num' }, 'Depuis le début'))),
        h('tbody', null, rows.map(r => { const d1 = r.prec === null ? null : r.cur - r.prec, d0 = r.n > 1 ? r.cur - r.prem : null, f = d => d === null ? '·' : (d > 0 ? '+' : '') + d;
          return h('tr', null, h('td', null, r.def.nom), h('td', { class: 'num' }, r.cur + ' %'), h('td', { class: 'num ' + (d1 > 0 ? 'ok' : d1 < 0 ? 'bad' : '') }, f(d1)), h('td', { class: 'num ' + (d0 > 0 ? 'ok' : d0 < 0 ? 'bad' : '') }, f(d0))); })))),
        h('p', { class: 'src' }, 'Première évaluation : ' + S.fmt(E[0].d) + '. Dernière : ' + S.fmt(lastE.d) + '.')));
      const forces = [], travail = [];
      T.list.forEach(def => def.eval.forEach(e => { const v = lastE.a[e[0]]; if (v === 3) forces.push([def, e]); else if (v !== undefined && v <= 1) travail.push([def, e, v]); }));
      travail.sort((a, b) => a[2] - b[2]);
      out.appendChild(h('div', { class: 'grid g2w' },
        h('div', { class: 'card stack' }, h('h3', null, 'Tes forces'), forces.length ? A.ul(forces.slice(0, 6).map(x => h('span', null, h('span', { class: 'tag g' }, x[0].nom), ' ', x[1][1]))) : h('p', { class: 'muted' }, 'Aucune phrase à « Presque toujours » pour l\'instant. Ça viendra.')),
        h('div', { class: 'card stack' }, h('h3', null, 'À travailler'), travail.length ? A.ul(travail.slice(0, 6).map(x => h('span', null, h('a', { class: 'tag r', href: '#tech-' + x[0].id, style: 'text-decoration:none' }, x[0].nom), ' ', x[1][1]))) : h('p', { class: 'muted' }, 'Rien sous « Souvent ». Vise maintenant « Presque toujours » partout.'),
          travail.length ? h('p', { class: 'src' }, 'Touche le nom du geste pour revoir l\'étape en 3D.') : null)));
      const gp = rows.filter(r => r.faibles.length && r.possible !== null);
      if (gp.length) out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Gain possible'), A.ul(gp.map(r => r.def.nom + ' : si tu montes d\'un cran tes ' + r.faibles.length + ' point(s) les plus faibles, tu passes de ' + r.cur + ' % à ' + r.possible + ' %.')), h('p', { class: 'src' }, 'Calcul de l\'appli à partir de tes propres réponses.')));
      const tt = TESTS.map(t => ({ t, pts: E.filter(e => e.tests && e.tests[t.id] !== undefined).map(e => [e.d, e.tests[t.id]]) })).filter(x => x.pts.length);
      if (tt.length) out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes tests'), h('div', { class: 'scrollx' }, h('table', { class: 't' },
        h('thead', null, h('tr', null, h('th', null, 'Test'), h('th', { class: 'num' }, 'Premier'), h('th', { class: 'num' }, 'Dernier'), h('th', { class: 'num' }, 'Écart'))),
        h('tbody', null, tt.map(x => { const a = x.pts[0][1], b = x.pts[x.pts.length - 1][1], d = Math.round((b - a) * 10) / 10; return h('tr', null, h('td', null, x.t.nom), h('td', { class: 'num' }, a + ' ' + x.t.unite), h('td', { class: 'num' }, b + ' ' + x.t.unite), h('td', { class: 'num ' + (d > 0 ? 'ok' : d < 0 ? 'bad' : '') }, x.pts.length > 1 ? (d > 0 ? '+' : '') + d : '·')); }))))));
    }
    const est = S.db.seances.filter(s => s.prevu);
    if (est.length) { const err = Math.round(est.slice(-6).reduce((a, s) => a + Math.abs(s.reel - s.prevu), 0) / Math.min(6, est.length) * 10) / 10;
      out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Prévoir ton temps'), h('p', null, 'Sur tes ' + Math.min(6, est.length) + ' dernières séances, tu te trompes de ', h('b', null, err + ' min'), ' en moyenne.'),
        est.length > 1 ? A.lineChart([{ color: A.COLORS[0], pts: est.slice(-12).map(x => [x.d, x.prevu]) }, { color: A.COLORS[1], pts: est.slice(-12).map(x => [x.d, x.reel]) }], { unit: ' min', label: 'Temps prévu et temps réel' }) : null,
        h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:' + A.COLORS[0] }), 'Prévu'), h('span', null, h('i', { style: 'background:' + A.COLORS[1] }), 'Réel')))); }
    if (S.db.videos.length) out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes analyses vidéo'), h('div', { class: 'scrollx' }, h('table', { class: 't' }, h('thead', null, h('tr', null, h('th', null, 'Jour'), h('th', null, 'Geste'), h('th', { class: 'num' }, 'Repères réussis'))),
      h('tbody', null, S.db.videos.slice(-8).reverse().map(v => h('tr', null, h('td', null, S.fmt(v.d, true)), h('td', null, v.nom), h('td', { class: 'num' }, v.ok + ' sur ' + v.n))))))));
    const dk = Object.keys(S.db.defi);
    if (dk.length) out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes records au défi du contact'), A.ul(dk.map(k => (T.list.filter(d => d.id === k)[0] || { nom: k }).nom + ' : ' + S.db.defi[k] + ' ms d\'écart'))));
    return h('div', { class: 'stack-l' }, page(null, 'mois après mois', 'Mes progrès'), out);
  });

  /* ---------- Santé ---------- */
  A.route('moi-sante', function () {
    const today = S.today(), box = h('div', { class: 'stack-l' });
    const draw = () => {
      box.innerHTML = '';
      const d = S.db.checkins.filter(c => c.d === today)[0];
      if (!d) { const v = { sommeil: null, energie: null, courb: null, douleur: '', note: '' }, msg = h('p', { class: 'bad', role: 'alert' }), note = h('textarea', { maxlength: 300 });
        box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Ton bilan du jour'),
          h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Heures de sommeil cette nuit'), A.chips([[6, '6 ou moins'], [7, '7'], [8, '8'], [9, '9'], [10, '10 ou plus']], null, x => { v.sommeil = x; })),
          h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Ton énergie, de 1 (à plat) à 5 (en feu)'), A.scale(5, null, x => { v.energie = x; })),
          h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Tes courbatures, de 1 (aucune) à 5 (partout)'), A.scale(5, null, x => { v.courb = x; })),
          h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'As-tu mal quelque part ?'), A.chips([['', 'Non']].concat(Object.keys(C.ZONES).filter(z => z !== 'autre').map(z => [z, C.ZONES[z].split(',')[0]])), '', x => { v.douleur = x; })),
          h('label', { class: 'f' }, 'Une note pour toi (facultatif)', note), msg,
          h('button', { class: 'btn wide', type: 'button', onclick: () => { if (v.sommeil === null || v.energie === null) { msg.textContent = 'Choisis tes heures de sommeil et ton énergie.'; return; }
            S.db.checkins.push({ d: today, sommeil: v.sommeil, energie: v.energie, courb: v.courb, douleur: v.douleur || null, note: note.value.trim() || undefined }); S.save(); A.gain(10, 'bilan', 'bilan du jour'); draw(); } }, 'Enregistrer')));
      } else box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Bilan d\'aujourd\'hui'), h('p', null, 'Sommeil : ' + (d.sommeil <= 6 ? '6 h ou moins' : d.sommeil >= 10 ? '10 h ou plus' : d.sommeil + ' h') + ' · Énergie : ' + d.energie + ' sur 5' + (d.courb ? ' · Courbatures : ' + d.courb + ' sur 5' : '') + (d.douleur ? ' · Douleur : ' + C.ZONES[d.douleur].split(',')[0].toLowerCase() : '')),
        d.douleur ? h('a', { class: 'btn ghost sm', href: '#moi-blessures' }, 'Noter dans Blessures') : null));
      const ci = S.db.checkins.slice(-21);
      if (ci.length > 1) box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Sommeil et énergie'), A.lineChart([{ color: A.COLORS[0], pts: ci.map(c => [c.d, c.sommeil]) }], { min: 5, max: 11, unit: ' h', h: 120, label: 'Heures de sommeil' }),
        A.lineChart([{ color: A.COLORS[1], pts: ci.map(c => [c.d, c.energie]) }], { min: 1, max: 5, h: 110, label: 'Énergie' }),
        h('div', { class: 'legend' }, h('span', null, h('i', { style: 'background:' + A.COLORS[0] }), 'Sommeil'), h('span', null, h('i', { style: 'background:' + A.COLORS[1] }), 'Énergie'))));
      const lever = h('input', { type: 'time', value: '06:30' }), res = h('p', { class: 'big', style: 'font-size:26px' });
      const calc = () => { const p = lever.value.split(':').map(Number); if (p.length < 2 || isNaN(p[0])) return; const f = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); }; const w = p[0] * 60 + p[1]; res.textContent = 'Couche-toi entre ' + f(w - 600) + ' et ' + f(w - 480); };
      lever.addEventListener('input', calc); calc();
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'À quelle heure te coucher'), h('label', { class: 'f', style: 'max-width:180px' }, 'Je me lève à', lever), res, A.ul(C.SOMMEIL.points), A.srcLine(C.SOMMEIL.src)));
      const cm = h('input', { type: 'number', inputmode: 'decimal', min: 100, max: 220, placeholder: 'cm' }), tl = S.db.taille;
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Ta croissance'),
        h('p', { class: 'muted' }, 'Note ta taille tous les deux ou trois mois. Quand tu grandis vite, tes muscles et tes tendons deviennent plus tendus : c\'est le moment de soigner ta souplesse.'),
        tl.length > 1 ? A.lineChart([{ color: A.COLORS[3], pts: tl.map(x => [x.d, x.cm]) }], { unit: ' cm', h: 120, label: 'Taille' }) : tl.length ? h('p', null, tl[0].cm + ' cm le ' + S.fmt(tl[0].d)) : null,
        h('div', { class: 'grid g2', style: 'align-items:end' }, h('label', { class: 'f' }, 'Ma taille aujourd\'hui (cm)', cm), h('button', { class: 'btn', type: 'button', onclick: () => { const v = Number(cm.value); if (!(v >= 100 && v <= 220)) return; S.db.taille = tl.filter(x => x.d !== today).concat([{ d: today, cm: v }]); S.save(); draw(); } }, 'Noter')),
        h('p', { class: 'src' }, 'Cette appli ne suit pas le poids : à ton âge, ce n\'est pas un repère utile pour progresser.'), A.srcLine(['vc-matrice'])));
      box.appendChild(h('div', { class: 'grid g2' }, h('a', { class: 'btn ghost', href: '#moi-blessures' }, 'Blessures'), h('a', { class: 'btn ghost', href: '#moi-nutrition' }, 'Nutrition')));
    };
    draw();
    return h('div', { class: 'stack-l runner' }, page(null, 'comment tu vas', 'Santé', 'Une minute par jour. Ton bilan adapte les séances proposées.'), box);
  });

  /* ---------- Blessures ---------- */
  A.route('moi-blessures', function () {
    const box = h('div', { class: 'stack-l' });
    const fiche = (b) => { const f = C.BLESSURES[b.zone] || C.BLESSURES.autre;
      const steps = h('ol', { class: 'timeline' }, f.retour.map((t, i) => { const cb = h('input', { type: 'checkbox', checked: (b.etape || 0) > i, 'aria-label': 'Étape ' + (i + 1) + ' franchie' });
        cb.addEventListener('change', () => { b.etape = cb.checked ? i + 1 : i; S.save(); draw(); }); return h('li', null, h('label', { style: 'display:flex;gap:10px;align-items:flex-start' }, cb, h('span', null, t))); }));
      return h('div', { class: 'card stack' },
        h('div', { class: 'between' }, h('h3', null, C.ZONES[b.zone].split(',')[0] + (b.cote ? ', côté ' + b.cote : '')), h('span', { class: 'tag r' }, 'depuis le ' + S.fmt(b.d, true))),
        b.comment ? h('p', { class: 'muted' }, b.comment) : null,
        f.urgent ? h('p', { class: 'note warn' }, 'Un coup à la tête, c\'est sérieux même si tu te sens bien. ' + f.note) : null,
        h('details', { class: 'd', open: !b.vu }, h('summary', null, 'Tout de suite'), h('div', null, A.ul(f.tout))),
        h('details', { class: 'd', open: !b.vu }, h('summary', null, f.urgent ? 'Urgence, un adulte appelle le 911 ou va à l\'urgence si' : 'Montre-la à un professionnel si'), h('div', null, A.ul(f.voir))),
        h('details', { class: 'd', open: !!b.vu }, h('summary', null, 'Le retour, par étapes'), h('div', null, steps)),
        f.urgent ? null : h('p', { class: 'note' }, f.note), A.srcLine(f.src),
        h('label', { style: 'display:flex;gap:10px;align-items:center' }, (() => { const cb = h('input', { type: 'checkbox', checked: !!b.vu }); cb.addEventListener('change', () => { b.vu = cb.checked; S.save(); draw(); }); return cb; })(), h('span', null, 'Un professionnel de la santé l\'a examinée')),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { if (b.zone === 'tete' && !b.vu) { A.toast('Pour la tête, il faut l\'accord d\'un médecin avant de fermer le suivi.', 4200); return; } b.clos = S.today(); S.save(); draw(); A.toast('Suivi fermé. Garde l\'équilibre et les sauts dans ta semaine.'); } }, 'C\'est guéri, fermer le suivi'));
    };
    const form = () => { const v = { zone: '', cote: '', d: S.today() }, how = h('textarea', { maxlength: 300, placeholder: 'Exemple : ballon reçu sur le bout du doigt en réception.' }), date = h('input', { type: 'date', value: v.d, max: S.today() }), msg = h('p', { class: 'bad', role: 'alert' });
      return h('div', { class: 'card stack' }, h('h3', null, 'Noter une blessure'),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Où'), A.chips(Object.keys(C.ZONES).map(z => [z, C.ZONES[z]]), null, x => { v.zone = x; })),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Côté'), A.chips([['', 'Aucun'], ['gauche', 'Gauche'], ['droit', 'Droit']], '', x => { v.cote = x; })),
        h('label', { class: 'f' }, 'Quand', date), h('label', { class: 'f' }, 'Comment c\'est arrivé', how), msg,
        h('button', { class: 'btn wide', type: 'button', onclick: () => { if (!v.zone) { msg.textContent = 'Choisis où tu as mal.'; return; } S.db.blessures.push({ id: Date.now(), zone: v.zone, cote: v.cote || '', d: date.value || S.today(), comment: how.value.trim(), etape: 0, vu: false, clos: null }); S.save(); draw(); global.scrollTo(0, 0); } }, 'Enregistrer')); };
    const draw = () => { box.innerHTML = ''; const act = S.blessuresActives(), old = S.db.blessures.filter(b => b.clos);
      box.appendChild(h('p', { class: 'note warn' }, 'Urgence : 911. Pour un conseil santé à toute heure : Info-Santé, 811. Cette appli note et rappelle. Elle ne pose pas de diagnostic et ne décide pas de ton retour au jeu : ça, c\'est avec un professionnel, papa et ton entraîneur.'));
      act.forEach(b => box.appendChild(fiche(b)));
      if (!act.length) box.appendChild(h('div', { class: 'empty' }, 'Aucune blessure en suivi.'));
      box.appendChild(form());
      if (old.length) box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Historique'), h('table', { class: 't' }, h('tbody', null, old.slice().reverse().map(b => h('tr', null, h('td', null, C.ZONES[b.zone].split(',')[0] + (b.cote ? ', côté ' + b.cote : '')), h('td', null, S.fmt(b.d, true) + ' au ' + S.fmt(b.clos, true)), h('td', null, b.comment || ''))))),
        h('p', { class: 'src' }, 'Une blessure qui revient au même endroit mérite d\'être montrée à un professionnel.'))); };
    draw();
    return h('div', { class: 'stack-l runner' }, page(null, 'on prend ça au sérieux', 'Blessures', 'Tant qu\'une blessure est en suivi, les séances retirent d\'elles-mêmes les exercices qui sollicitent cette zone.'), box);
  });

  /* ---------- Nutrition ---------- */
  A.route('moi-nutrition', function () {
    const N = C.NUTRITION, heure = h('input', { type: 'time', value: '09:00' }), tl = h('ol', { class: 'timeline' });
    const f = m => { m = ((m % 1440) + 1440) % 1440; return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
    const plan = () => { const p = heure.value.split(':').map(Number); if (p.length < 2 || isNaN(p[0])) return; const t = p[0] * 60 + p[1], tot = t < 540; tl.innerHTML = '';
      const add = (quand, quoi) => tl.appendChild(h('li', null, h('b', null, quand), quoi));
      add('La veille', 'Un souper normal, ta gourde prête, et au lit assez tôt pour tes 8 à 10 heures.');
      if (!tot) add('Au plus tard à ' + f(t - 180), 'Repas complet : glucides, protéines, un peu de gras. Pas trop de fibres, rien de gras ou de frit.');
      add('Entre ' + f(t - 180) + ' et ' + f(t - 120), '400 à 600 mL d\'eau.');
      if (tot) add('Entre ' + f(t - 120) + ' et ' + f(t - 60), 'Match très tôt : une collation seulement. Un fruit, un bol de céréales avec du lait ou un smoothie. Le déjeuner complet viendra après.');
      if (!tot) add('Entre ' + f(t - 120) + ' et ' + f(t - 60), 'Si tu as faim : un fruit, des céréales avec du lait, un smoothie.');
      add('Pendant chaque match', '150 à 300 mL d\'eau toutes les 15 à 20 minutes. Bois aux temps morts et entre les manches.');
      add('Entre deux matchs', 'Une barre de fruits ou une barre granola, de l\'eau. Si la pause est longue, une vraie collation avec des glucides et des protéines.');
      add('Dans les 30 minutes après ton dernier match', 'Collation de récupération : yogourt et fruit, ou fruit et fromage.');
      add('Une à deux heures plus tard', 'Un vrai repas, avec des glucides et des protéines.' + (tot ? ' C\'est ton déjeuner complet si tu n\'as pris qu\'une collation ce matin.' : ''));
      add('Toute la journée', 'Rien de nouveau : seulement des aliments que tu connais.'); };
    heure.addEventListener('input', plan); plan();
    return h('div', { class: 'stack-l' }, page(null, 'du carburant, pas un régime', 'Nutrition', 'Ce que la Société canadienne de pédiatrie recommande aux jeunes athlètes, en mots simples.'),
      h('div', { class: 'player' },
        h('div', { class: 'card stack' }, h('div', { class: 'between' }, h('h3', null, 'Ton plan de tournoi')), h('label', { class: 'f', style: 'max-width:200px' }, 'Heure de ton premier match', heure), tl, A.srcLine(N.src)),
        h('div', { class: 'stack' },
          h('div', { class: 'card stack' }, h('h3', null, 'Dans ton assiette'), N.carburant.map(c => h('p', null, h('b', null, c.nom + '. '), c.role + ' ', h('span', { class: 'muted' }, c.ou)))),
          h('div', { class: 'card stack' }, h('h3', null, 'Trois nutriments à surveiller'), N.cles.map(c => h('p', null, h('b', null, c.nom + ' : '), c.combien + '. ' + c.role + ' ', h('span', { class: 'muted' }, c.ou)))),
          h('div', { class: 'card stack' }, h('h3', null, 'Boire'), A.ul(N.eau)),
          h('div', { class: 'card stack' }, h('h3', null, 'Avant et après l\'effort'), A.ul(N.quand)),
          h('div', { class: 'card stack' }, h('h3', null, 'Idées de collations'), A.ul(N.idees)),
          h('div', { class: 'card stack' }, h('h3', null, 'Manger assez'), A.ul(N.assez), h('p', { class: 'note' }, N.non), A.srcLine(N.src)))));
  });

  A.route('moi-athlete', () => h('div', { class: 'stack-l' }, page(null, 'sans te blesser', 'Meilleure athlète', 'Six repères tirés des guides canadiens pour les jeunes sportifs.'),
    h('div', { class: 'grid g2w' }, C.ATHLETE.map((a, i) => h('div', { class: 'tile' }, h('span', { class: 'n' }, i + 1), h('h3', null, a.t), h('p', null, a.d), A.srcLine(a.src)))),
    h('div', { class: 'grid g2' }, h('a', { class: 'btn y', href: '#seances' }, 'Mes séances'), h('a', { class: 'btn ghost', href: '#moi-sante' }, 'Sommeil'))));

  /* ---------- Carnet de questions ---------- */
  A.route('moi-carnet', function () {
    const list = h('div', { class: 'stack' }), inp = h('textarea', { maxlength: 400, placeholder: 'Écris ta question comme elle te vient.' }), out = h('textarea', { readonly: true, style: 'min-height:200px;font-size:14px' });
    const resume = () => { const p = S.db.profil, E = S.db.evals, L = [];
      L.push('Contexte pour discuter volleyball avec ma fille. Poste : ' + p.poste + '. Main forte : ' + p.main + '. Catégorie benjamine (RSEQ).');
      if (E.length) { const e = E[E.length - 1], notes = T.list.map(d => [d, S.noteTech(d, e.a)]).filter(x => x[1] !== null); L.push('Dernière autoévaluation (' + S.fmt(e.d) + ') : ' + notes.map(x => x[0].nom + ' ' + x[1] + ' %').join(', ') + '.');
        const w = []; T.list.forEach(d => d.eval.forEach(x => { if (e.a[x[0]] !== undefined && e.a[x[0]] <= 1) w.push(d.nom + ' : ' + x[1]); })); if (w.length) L.push('Points qu\'elle juge à travailler : ' + w.slice(0, 6).join(' ; ') + '.'); }
      const b = S.blessuresActives(); if (b.length) L.push('Blessures en suivi : ' + b.map(x => C.ZONES[x.zone].split(',')[0].toLowerCase() + (x.cote ? ', côté ' + x.cote : '') + ' depuis le ' + S.fmt(x.d)).join(' ; ') + '.');
      const q = S.db.questions.filter(x => !x.fait); L.push(q.length ? 'Ses questions :\n' + q.map((x, i) => (i + 1) + '. ' + x.txt).join('\n') : 'Pas de question notée pour l\'instant.');
      L.push('Réponds en mots simples, pour une adolescente, et dis quand il vaut mieux demander à son entraîneur ou à un professionnel de la santé.'); out.value = L.join('\n\n'); };
    const draw = () => { list.innerHTML = ''; const Q = S.db.questions;
      if (!Q.length) list.appendChild(h('div', { class: 'empty' }, 'Aucune question pour l\'instant.'));
      Q.slice().reverse().forEach(q => list.appendChild(h('div', { class: 'card between' }, h('label', { style: 'display:flex;gap:10px;align-items:flex-start;flex:1' }, (() => { const cb = h('input', { type: 'checkbox', checked: !!q.fait }); cb.addEventListener('change', () => { q.fait = cb.checked; S.save(); draw(); }); return cb; })(), h('span', { style: q.fait ? 'text-decoration:line-through;color:var(--muted)' : '' }, q.txt, h('span', { class: 'src', style: 'display:block' }, S.fmt(q.d, true)))),
        h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': 'Supprimer la question', onclick: () => { S.db.questions = S.db.questions.filter(x => x !== q); S.save(); draw(); } }, 'Retirer')))); resume(); };
    draw();
    return h('div', { class: 'stack-l runner' }, page(null, 'aucune question n\'est niaiseuse', 'Carnet de questions', 'Note tes questions quand elles te viennent. Tu les poseras à papa, à ton entraîneur, ou dans une conversation avec Claude, à deux avec papa.'),
      h('div', { class: 'card stack' }, h('label', { class: 'f' }, 'Ma question', inp), h('button', { class: 'btn wide', type: 'button', onclick: () => { const t = inp.value.trim(); if (!t) return; S.db.questions.push({ d: S.today(), txt: t, fait: false }); S.save(); inp.value = ''; A.gain(3, 'question', 'question notée'); draw(); } }, 'Ajouter')),
      list,
      h('div', { class: 'card stack' }, h('h3', null, 'Résumé pour papa'), h('p', { class: 'muted' }, 'Claude est réservé aux 18 ans et plus : c\'est papa qui ouvre la conversation, et vous la faites ensemble. Ce résumé lui évite de tout réexpliquer. Il ne contient pas ton nom.'), out,
        h('button', { class: 'btn ghost', type: 'button', onclick: () => { out.select(); A.copy(out.value).then(ok => A.toast(ok ? 'Résumé copié.' : 'Sélectionne le texte et copie-le à la main.')); } }, 'Copier le résumé')));
  });

  /* ---------- Réglages et sauvegarde ---------- */
  A.route('moi-reglages', function () {
    const p = S.db.profil, name = h('input', { type: 'text', maxlength: 20, value: p.prenom }), dump = h('textarea', { readonly: true, style: 'font-size:12px' }), paste = h('textarea', { placeholder: 'Colle ici une sauvegarde' }), msg = h('p', { role: 'status' });
    name.addEventListener('change', () => { if (name.value.trim()) { p.prenom = name.value.trim(); S.save(); } });
    let arm = false; const del = h('button', { class: 'btn ghost sm', type: 'button' }, 'Tout effacer');
    del.addEventListener('click', () => { if (!arm) { arm = true; del.textContent = 'Touche encore pour confirmer : tout sera effacé'; del.style.color = 'var(--ant)'; return; } S.reset(); if (global.DT_PHOTOS) global.DT_PHOTOS.wipe(); A.Host.thumbs = {}; A.nav('bienvenue'); });
    return h('div', { class: 'stack-l runner' }, page(null, 'à ta main', 'Réglages'),
      h('div', { class: 'card stack' }, h('h3', null, 'Moi'), h('label', { class: 'f' }, 'Prénom', name),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Main forte'), A.chips([['droite', 'Droite'], ['gauche', 'Gauche']], p.main, v => { p.main = v; S.save(); A.Host.thumbs = {}; })),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Poste'), A.chips([['passeuse', 'Passeuse'], ['attaquante', 'Attaquante'], ['centrale', 'Centrale'], ['partout', 'Un peu partout']], p.poste, v => { p.poste = v; S.save(); }))),
      h('div', { class: 'card stack' }, h('h3', null, 'Appli'),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Sons'), A.chips([[true, 'Activés'], [false, 'Coupés']], !!S.db.opt.son, v => { S.db.opt.son = v; S.save(); })),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Thème'), A.chips([['auto', 'Comme l\'appareil'], ['light', 'Clair'], ['dark', 'Sombre']], S.db.opt.theme, v => { S.db.opt.theme = v; S.save(); A.applyTheme(); }))),
      h('div', { class: 'card stack' }, h('h3', null, 'Sauvegarde'), h('p', { class: 'muted' }, 'Tes données vivent dans ce navigateur seulement. Fais une copie de temps en temps, et pour passer d\'un appareil à l\'autre.'),
        h('div', { class: 'grid g2' },
          h('button', { class: 'btn', type: 'button', onclick: () => { dump.value = S.exportText(); dump.hidden = false; dump.select(); A.copy(dump.value).then(ok => { msg.textContent = ok ? 'Sauvegarde copiée. Colle-la dans une note ou un courriel à toi-même.' : 'Sélectionne le texte ci-dessous et copie-le.'; }); } }, 'Copier'),
          h('button', { class: 'btn ghost', type: 'button', onclick: () => { try { const a = h('a', { href: URL.createObjectURL(new Blob([S.exportText()], { type: 'application/json' })), download: 'deuxieme-touche-' + S.today() + '.json' }); document.body.appendChild(a); a.click(); a.remove(); msg.textContent = 'Si rien ne se télécharge ici, utilise Copier.'; } catch (e) { msg.textContent = 'Téléchargement impossible ici : utilise Copier.'; } } }, 'Fichier')),
        (dump.hidden = true, dump), h('label', { class: 'f' }, 'Restaurer', paste),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { try { S.importText(paste.value.trim()); A.applyTheme(); A.Host.thumbs = {}; A.refreshTop(); msg.textContent = 'Sauvegarde restaurée.'; msg.className = 'ok'; } catch (e) { msg.textContent = 'Ce texte n\'est pas une sauvegarde de Deuxième touche.'; msg.className = 'bad'; } } }, 'Restaurer cette sauvegarde'), msg),
      h('div', { class: 'card stack' }, h('h3', null, 'Repartir à zéro'), del));
  });

  A.route('moi-sources', function () {
    const S0 = C.SOURCES;
    return h('div', { class: 'stack-l' }, page(null, 'on ne l\'invente pas', 'Sources', 'Chaque information de l\'appli vient d\'un de ces documents, consultés le ' + S.fmt(C.VU) + '. Les textes sont reformulés en mots simples.'),
      h('div', { class: 'grid g2w' }, Object.keys(S0).map(k => { const s = S0[k]; return h('div', { class: 'card stack' }, h('p', { class: 'eyebrow' }, s.org), h('h3', { style: 'text-transform:none;font-size:18px;line-height:1.2' }, s.titre), h('p', { class: 'muted' }, s.sert),
        s.url ? h('p', { class: 'src' }, h('a', { href: s.url, target: '_blank', rel: 'noopener' }, 'Ouvrir le document'), ' · consulté le ' + S.fmt(s.vu)) : null); })),
      h('p', { class: 'note' }, 'La joueuse en 3D est une illustration faite à la main à partir de ces fiches. Elle montre l\'idée du geste, pas une mesure exacte. En cas de doute, ton entraîneur a raison.'));
  });

  A.TESTS = TESTS;
})(window);
