/* Deuxième touche : séances guidées, horaire de la semaine, récupération. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, C = global.DT_CONTENT, h = A.h;
  const seance = id => C.SEANCES.filter(s => s.id === id)[0];
  const zoneTxt = z => C.ZONES[z].split(',')[0].toLowerCase();

  A.route('seances', function () {
    const today = S.today(), pl = S.plan(today), zones = pl.zones;
    const hist = S.db.seances.slice(-8).reverse();
    return h('div', { class: 'stack-l' },
      h('div', null, h('p', { class: 'hand' }, 'dix minutes bien faites'), h('h1', null, 'Séances'), h('p', { class: 'lede' }, 'De courtes séances à la maison, sans matériel. Avant chacune, tu devines combien de temps elle va prendre : c\'est un entraînement aussi.')),
      h('div', { class: 'stack' }, A.weekStrip(), h('div', { class: 'between' },
        h('p', { class: 'src' }, S.prochainTournoi(today) ? 'Prochain tournoi : ' + S.fmt(S.prochainTournoi(today)) : 'Aucun tournoi inscrit.'), h('a', { class: 'btn ghost sm', href: '#seances-horaire' }, 'Mon horaire'))),
      h('div', { class: 'card stack' }, h('h3', null, 'Proposé aujourd\'hui'), pl.note ? h('p', { class: 'note' + (zones.tete ? ' warn' : '') }, pl.note) : null,
        pl.items.map(it => { const s = seance(it[0]); return h('a', { class: 'tile', href: '#seance-' + s.id }, h('span', { class: 'n' }, s.min + '′'), h('h3', null, s.nom), h('p', null, it[1])); })),
      h('div', { class: 'stack' }, h('h2', null, 'Toutes les séances'),
        h('div', { class: 'grid g2w' }, C.SEANCES.map(s => { const retires = s.exos.filter(e => !S.exoPermis(e, zones)).length, der = S.dernier(s.id);
          return h('a', { class: 'tile', href: '#seance-' + s.id }, h('span', { class: 'n' }, s.min + '′'), h('h3', null, s.nom), h('p', null, s.quand),
            h('p', { class: 'src', style: 'margin-top:6px' }, (der ? 'Dernière fois : ' + S.fmt(der, true) : 'Pas encore faite') + (retires ? ' · ' + retires + ' exercice(s) retiré(s) aujourd\'hui' : ''))); }))),
      h('div', { class: 'card stack' }, h('h3', null, 'Récupérer, ça fait partie du plan'),
        A.ul(['Pas de renforcement deux jours de suite. Deux à trois fois par semaine suffisent.', 'Avant l\'effort, un échauffement qui bouge. Les étirements tenus viennent après.', 'Ton autre sport compte comme un entraînement.', 'Le lendemain d\'un tournoi : marche, eau, bon repas, souplesse. Pas de sauts.', 'De 8 à 10 heures de sommeil par nuit.', 'La première fois, montre tes exercices à ton entraîneur ou à ton enseignant d\'éducation physique.']),
        A.srcLine(['scpe-force', 'dir-24h', 'vc-matrice'])),
      hist.length ? h('div', { class: 'stack' }, h('h2', null, 'Dernières séances'), h('div', { class: 'scrollx' }, h('table', { class: 't' },
        h('thead', null, h('tr', null, h('th', null, 'Jour'), h('th', null, 'Séance'), h('th', { class: 'num' }, 'Prévu'), h('th', { class: 'num' }, 'Réel'), h('th', { class: 'num' }, 'Effort'))),
        h('tbody', null, hist.map(x => h('tr', null, h('td', null, S.fmt(x.d, true)), h('td', null, (seance(x.id) || {}).nom || x.id), h('td', { class: 'num' }, x.prevu ? x.prevu + ' min' : '·'), h('td', { class: 'num' }, x.reel + ' min'), h('td', { class: 'num' }, x.rpe ? x.rpe + '/10' : '·'))))))) : null);
  });

  A.route('seances-horaire', function () {
    const H = S.db.horaire, box = h('div', { class: 'stack-l' });
    const draw = () => {
      box.innerHTML = '';
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Ma semaine type'),
        [1, 2, 3, 4, 5, 6, 0].map(i => { const k = C.JOURS[i]; return h('div', { class: 'stack', style: 'margin-top:10px' }, h('p', { class: 'eyebrow' }, C.JOURS_LONG[i]),
          A.chips([['', 'Libre'], ['pratique', 'Pratique'], ['repos', 'Repos']], H.jours[k] || '', v => { if (v) H.jours[k] = v; else delete H.jours[k]; S.save(); })); })));
      const a = H.autre || { nom: '', jour: '', du: '', au: '' };
      const nom = h('input', { type: 'text', value: a.nom, maxlength: 24, placeholder: 'Ski, natation…' }), du = h('input', { type: 'date', value: a.du || '' }), au = h('input', { type: 'date', value: a.au || '' });
      const saveA = () => { if (!nom.value.trim() || !a.jour) { H.autre = null; } else H.autre = { nom: nom.value.trim(), jour: a.jour, du: du.value || '', au: au.value || '' }; S.save(); };
      [nom, du, au].forEach(x => x.addEventListener('change', saveA));
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Mon autre sport'), h('p', { class: 'muted' }, 'Ce jour-là, pas de renforcement en plus.'),
        h('label', { class: 'f' }, 'Lequel', nom), h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Quel jour'), A.chips([['', 'Aucun']].concat([1, 2, 3, 4, 5, 6, 0].map(i => [C.JOURS[i], C.JOURS_LONG[i].slice(0, 3)])), a.jour || '', v => { a.jour = v; saveA(); })),
        h('div', { class: 'grid g2' }, h('label', { class: 'f' }, 'Du', du), h('label', { class: 'f' }, 'Au', au))));
      const td = h('input', { type: 'date', min: S.addDays(S.today(), -1) });
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Mes tournois'),
        H.tournois.slice().sort().map(d => h('div', { class: 'between' }, h('span', null, C.JOURS_LONG[S.dow(d)] + ' ' + S.fmt(d)), h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { H.tournois = H.tournois.filter(x => x !== d); S.save(); draw(); } }, 'Retirer'))),
        H.tournois.length ? null : h('p', { class: 'muted' }, 'Aucun tournoi inscrit.'),
        h('div', { class: 'grid g2', style: 'align-items:end' }, h('label', { class: 'f' }, 'Date', td), h('button', { class: 'btn', type: 'button', onclick: () => { if (td.value && H.tournois.indexOf(td.value) < 0) { H.tournois.push(td.value); S.save(); draw(); } } }, 'Ajouter'))));
    };
    draw();
    return h('div', { class: 'stack runner' }, A.back('#seances', 'Séances'), h('div', null, h('p', { class: 'hand' }, 'pour que le plan te suive'), h('h1', null, 'Mon horaire')), box);
  });

  A.route('seance-*', function (id) {
    const s = seance(id); if (!s) { A.nav('seances'); return null; }
    const zones = S.zonesMenagees(), box = h('div', { class: 'stack' });
    const liste = s.exos.map(e => ({ id: e, ex: C.EXOS[e], ok: S.exoPermis(e, zones) })), faire = liste.filter(x => x.ok);
    const raison = x => { const z = (x.ex.z || []).filter(k => zones[k])[0]; return z ? 'on ménage ' + zoneTxt(z) : 'en pause'; };
    let prevu = null, t0 = 0, i = 0, timer = 0; const faits = [], sautes = [];
    A.onLeave(() => clearInterval(timer));
    const intro = () => {
      box.innerHTML = '';
      const go = h('button', { class: 'btn y wide', type: 'button', disabled: true, onclick: () => { A.Sound.ok(); t0 = Date.now(); i = 0; step(); } }, 'Commencer');
      box.appendChild(h('div', { class: 'card stack' }, h('p', null, s.pourquoi), A.srcLine(s.src)));
      if (['ctr', 'hau', 'sau', 'chv'].indexOf(s.id) >= 0 && !S.dernier(s.id)) box.appendChild(h('p', { class: 'note' }, 'Première fois ? Fais cette séance avec un adulte qui s\'y connaît, comme ton entraîneur ou ton enseignant d\'éducation physique, pour valider ta technique. Les guides canadiens demandent que le renforcement des jeunes soit encadré.'));
      if (zones.tete) { box.appendChild(h('p', { class: 'note warn' }, 'Coup à la tête en suivi : pas de séance tant qu\'un médecin n\'a pas donné son accord.')); box.appendChild(h('a', { class: 'btn ghost', href: '#moi-blessures' }, 'Voir les étapes')); return; }
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Au programme'),
        h('ol', null, liste.map(x => h('li', { style: x.ok ? '' : 'color:var(--muted);text-decoration:line-through' }, x.ex.nom + ', ' + x.ex.dose, x.ok ? null : h('span', { style: 'text-decoration:none;display:inline-block;margin-left:6px', class: 'tag r' }, raison(x))))),
        liste.some(x => x.ex.need) ? h('p', { class: 'src' }, 'Il te faut un ballon et un mur.') : null));
      if (!faire.length) { box.appendChild(h('p', { class: 'note' }, 'Avec ce que tu ménages aujourd\'hui, il ne reste rien à faire dans cette séance. Choisis-en une autre.')); return; }
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Ton estimation'), h('p', { class: 'muted' }, 'Combien de minutes penses-tu que ça va te prendre, du début à la fin ?'),
        A.chips([[5, '5'], [8, '8'], [10, '10'], [12, '12'], [15, '15'], [20, '20'], [0, 'Aucune idée']], null, v => { prevu = v || null; go.disabled = false; })));
      box.appendChild(go);
    };
    const step = () => {
      clearInterval(timer); box.innerHTML = '';
      if (i >= faire.length) return fin();
      const x = faire[i], ex = x.ex;
      const next = (skip) => { clearInterval(timer); (skip ? sautes : faits).push(x.id); i++; A.Sound.tick(); step(); };
      box.appendChild(h('div', { class: 'dots' }, faire.map((f, k) => h('i', { class: k < i ? (sautes.indexOf(f.id) >= 0 ? 'skip' : 'on') : '' }))));
      box.appendChild(h('div', null, h('p', { class: 'eyebrow' }, 'Exercice ' + (i + 1) + ' sur ' + faire.length), h('h2', { style: 'font-size:32px;margin-top:4px' }, ex.nom), h('p', { class: 'hand', style: 'margin-top:4px' }, ex.dose)));
      box.appendChild(h('div', { class: 'card' }, A.ul(ex.how)));
      if (ex.sec) {
        const R = 74, CIRC = 2 * Math.PI * R, fg = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), lab = h('span', null, String(ex.sec));
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 170 170'); svg.setAttribute('width', 170); svg.setAttribute('height', 170);
        const bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); [bg, fg].forEach((c, k) => { c.setAttribute('cx', 85); c.setAttribute('cy', 85); c.setAttribute('r', R); c.setAttribute('class', k ? 'fg' : 'bg'); svg.appendChild(c); });
        fg.setAttribute('stroke-dasharray', CIRC); fg.setAttribute('stroke-dashoffset', 0);
        const mid = h('p', { class: 'hand', style: 'text-align:center;min-height:24px' }), deux = / par /.test(ex.dose);
        let left = ex.sec, run = false, lastT = 0, midDone = false;
        const btn = h('button', { class: 'btn y wide', type: 'button' }, 'Partir le chrono');
        btn.addEventListener('click', () => { A.Sound.ok(); run = !run; lastT = Date.now(); btn.textContent = run ? 'Pause' : 'Reprendre'; });
        timer = setInterval(() => { if (!run) return; const n = Date.now(); left -= (n - lastT) / 1000; lastT = n;
          if (deux && !midDone && left <= ex.sec / 2) { midDone = true; mid.textContent = 'change de côté'; A.Sound.good(); }
          if (left <= 0) { left = 0; A.Sound.win(); next(false); return; }
          lab.textContent = String(Math.ceil(left)); fg.setAttribute('stroke-dashoffset', CIRC * (1 - left / ex.sec)); }, 200);
        box.appendChild(h('div', { class: 'ring' }, svg, lab)); box.appendChild(mid); box.appendChild(btn);
        box.appendChild(h('div', { class: 'grid g2' }, h('button', { class: 'btn ghost sm', type: 'button', onclick: () => next(false) }, 'C\'est fait'), h('button', { class: 'btn ghost sm', type: 'button', onclick: () => next(true) }, 'Passer')));
      } else {
        box.appendChild(h('button', { class: 'btn y wide', type: 'button', style: 'min-height:64px', onclick: () => next(false) }, 'C\'est fait'));
        box.appendChild(h('button', { class: 'btn ghost sm wide', type: 'button', onclick: () => next(true) }, 'Passer cet exercice'));
      }
      box.appendChild(h('p', { class: 'note' }, 'Si ça fait mal, tu arrêtes. Une gêne dans le muscle qui travaille, c\'est normal. Une douleur vive ou dans une articulation, non.'));
      global.scrollTo(0, 0);
    };
    const fin = () => {
      const reel = Math.max(1, Math.round((Date.now() - t0) / 60000)); let rpe = null;
      const ecart = prevu ? reel - prevu : null;
      box.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Séance terminée'),
        h('div', { class: 'grid g2' }, h('div', null, h('p', { class: 'eyebrow' }, 'Prévu'), h('p', { class: 'big' }, prevu ? prevu + ' min' : '·')), h('div', null, h('p', { class: 'eyebrow' }, 'Réel'), h('p', { class: 'big' }, reel + ' min'))),
        ecart === null ? null : h('p', null, Math.abs(ecart) <= 1 ? 'Estimation juste. C\'est exactement ça, bien prévoir son temps.' : ecart > 0 ? 'Ça a pris ' + ecart + ' min de plus que prévu. La prochaine fois, ajoute un peu de marge.' : 'Tu as fini ' + (-ecart) + ' min plus vite que prévu. Tu peux prévoir plus serré.'),
        h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Ton effort, de 1 (très facile) à 10 (maximal)'), A.scale(10, null, v => { rpe = v; })),
        h('button', { class: 'btn wide', type: 'button', onclick: () => {
          S.db.seances.push({ d: S.today(), id: s.id, prevu, reel, rpe, faits: faits.length, sautes: sautes.length }); S.save();
          if (faits.length) A.gain(30, 'seance-' + s.id, s.nom); A.nav('seances');
        } }, 'Enregistrer')));
      A.Sound.win();
    };
    intro();
    return h('div', { class: 'stack runner' }, A.back('#seances', 'Séances'), h('div', null, h('p', { class: 'hand' }, 'environ ' + s.min + ' minutes'), h('h1', null, s.nom)), box);
  });
})(window);
