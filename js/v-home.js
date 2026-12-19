/* Deuxième touche : bienvenue, accueil du jour, joueuse à personnaliser. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, C = global.DT_CONTENT, T = global.DT_TECH, h = A.h;
  const TYPE_TXT = { tournoi: 'Jour de tournoi', recup: 'Lendemain de tournoi', pratique: 'Jour de pratique', sport: 'Jour de ton autre sport', repos: 'Jour de repos', maison: 'Séance à la maison', libre: 'Journée libre' };
  const seance = id => C.SEANCES.filter(s => s.id === id)[0];

  /* ---------- Bienvenue ---------- */
  A.route('bienvenue', function () {
    const d = { prenom: '', main: 'droite', poste: 'passeuse', jours: {} };
    const name = h('input', { type: 'text', maxlength: 20, autocomplete: 'off', placeholder: 'Ton prénom' });
    const msg = h('p', { class: 'bad', role: 'alert' });
    const start = () => {
      d.prenom = name.value.trim(); if (!d.prenom) { msg.textContent = 'Écris ton prénom pour commencer.'; name.focus(); return; }
      S.db.profil = { prenom: d.prenom, main: d.main, poste: d.poste, cree: S.today() };
      Object.keys(d.jours).forEach(k => { if (d.jours[k]) S.db.horaire.jours[k] = 'pratique'; });
      if (!S.db.look) S.db.look = {};
      S.save(); A.nav('moi-avatar');
    };
    const restore = h('details', { class: 'd' }, h('summary', null, 'J\'ai déjà une sauvegarde'),
      h('div', { class: 'stack' }, h('label', { class: 'f' }, 'Colle ta sauvegarde ici', h('textarea', { id: 'restoreTxt' })),
        h('button', { class: 'btn ghost sm', type: 'button', onclick: () => { try { S.importText(A.$('#restoreTxt').value.trim()); A.applyTheme(); A.toast('Sauvegarde retrouvée.'); A.nav('accueil'); } catch (e) { msg.textContent = 'Ce texte n\'est pas une sauvegarde de Deuxième touche.'; } } }, 'Restaurer')));
    return h('div', { class: 'welcome stack-l' },
      h('div', null, h('p', { class: 'hand' }, 'ton carnet de volley'), h('h1', null, 'On commence')),
      h('p', { class: 'lede' }, 'Quatre petites questions, puis tu crées ta joueuse. Tes réponses restent dans cet appareil.'),
      h('label', { class: 'f' }, 'Comment tu t\'appelles ?', name),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Ta main forte'), A.chips([['droite', 'Droite'], ['gauche', 'Gauche']], d.main, v => { d.main = v; })),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Ton poste'), A.chips([['passeuse', 'Passeuse'], ['attaquante', 'Attaquante'], ['centrale', 'Centrale'], ['partout', 'Un peu partout']], d.poste, v => { d.poste = v; })),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Tes jours de pratique'), A.chips([1, 2, 3, 4, 5, 6, 0].map(i => [C.JOURS[i], C.JOURS_LONG[i].slice(0, 3)]), null, (v, on) => { d.jours[v] = on; }, { multi: true })),
      msg, h('button', { class: 'btn y wide', type: 'button', onclick: start }, 'Créer ma joueuse'), restore);
  });

  /* ---------- Joueuse ---------- */
  const PAL = {
    peau: ['#f6d3bd', '#e3ac82', '#c98d62', '#a36a43', '#7a4a2c', '#553220'],
    cheveux: ['#1c1512', '#3b2a22', '#6b4226', '#a5673f', '#d6a55c', '#ecd9a0', '#b5332c', '#6a3fd1', '#1f8a8a', '#e85fa8'],
    maillot: ['#f5c518', '#e23b3b', '#1f6fd1', '#19a974', '#7a4fd0', '#ff7a1a', '#e85fa8', '#111827', '#f4f1ea'],
    short: ['#1b2748', '#111111', '#8a1f1f', '#0f5c4a', '#4a4f5c', '#f4f1ea'],
    genoux: ['#f4f1ea', '#111111', '#f5c518', '#e23b3b'],
    souliers: ['#f6f6f2', '#111111', '#f5c518', '#e23b3b', '#1f6fd1', '#e85fa8'],
    accent: ['#ff4a3a', '#111111', '#f4f1ea', '#1f6fd1', '#f5c518', '#19a974']
  };
  const TITRE = { peau: 'Peau', cheveux: 'Cheveux', maillot: 'Maillot', short: 'Short', genoux: 'Genouillères', souliers: 'Souliers', accent: 'Bandeau et rayures' };
  const BALLCOL = global.DT.BALLS, THEME = global.DT.THEMES;
  A.route('moi-avatar', function () {
    const look = Object.assign({}, global.DT.DEFAULT_LOOK, S.db.look || {});
    const premier = !S.db.look || !S.db.look._vu;
    const slot = h('div');
    const set = (k, v) => { look[k] = v; S.db.look = Object.assign({}, look, { _vu: 1 }); S.save(); A.Host.thumbs = {}; if (A.Host.stage) A.Host.stage.setLook(look); };
    const swRow = (k) => {
      const row = h('div', { class: 'swatches', role: 'group', 'aria-label': TITRE[k] });
      PAL[k].forEach(c => { const b = h('button', { class: 'sw', type: 'button', style: 'background:' + c, 'aria-pressed': String(look[k] === c), 'aria-label': TITRE[k] + ' ' + c });
        b.addEventListener('click', () => { A.$$('.sw', row).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); A.Sound.tick(); set(k, c); }); row.appendChild(b); });
      if (k === 'peau') { const lv = S.DEBLOC.peau.bois, okk = S.debloque('peau', 'bois');
        const b = h('button', { class: 'sw' + (okk ? '' : ' lock'), type: 'button', style: 'background:repeating-linear-gradient(60deg,#c79a63,#c79a63 5px,#b5854f 5px,#b5854f 9px)', 'aria-pressed': String(look.peau === 'bois'), 'aria-label': 'Mannequin de bois' + (okk ? '' : ', niveau ' + lv), 'data-lv': 'N' + lv });
        b.addEventListener('click', () => { if (!okk) { A.toast('Se débloque au niveau ' + lv + ' : ' + S.nomNiveau(lv) + '.'); return; } A.$$('.sw', row).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); set('peau', 'bois'); }); row.appendChild(b); }
      return h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, TITRE[k]), row);
    };
    const lockRow = (genre, titre, keys) => {
      const row = h('div', { class: 'row', role: 'group', 'aria-label': titre });
      keys.forEach(k => { const lv = S.DEBLOC[genre][k] || 1, okk = S.debloque(genre, k);
        const b = h('button', { class: 'chip' + (okk ? '' : ' lock'), type: 'button', 'aria-pressed': String(look[genre] === k) }, S.NOMS[genre][k] + (okk ? '' : ' · niveau ' + lv));
        b.addEventListener('click', () => { if (!okk) { A.toast('Se débloque au niveau ' + lv + ' : ' + S.nomNiveau(lv) + '.'); return; } A.$$('.chip', row).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); A.Sound.tick(); set(genre, k); }); row.appendChild(b); });
      return h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, titre), row);
    };
    const num = h('input', { type: 'number', min: 0, max: 99, inputmode: 'numeric', value: look.numero });
    num.addEventListener('input', () => { const v = Math.max(0, Math.min(99, parseInt(num.value, 10) || 0)); set('numero', v); });
    const opts = h('div', { class: 'stack-l' },
      swRow('peau'), swRow('cheveux'),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Coiffure'), A.chips([['queue', 'Queue de cheval'], ['tresse', 'Tresse'], ['chignon', 'Chignon'], ['court', 'Courts']], look.coiffure, v => set('coiffure', v))),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Bandeau'), A.chips([[true, 'Avec'], [false, 'Sans']], !!look.bandeau, v => set('bandeau', v))),
      swRow('maillot'), h('label', { class: 'f', style: 'max-width:140px' }, 'Numéro', num),
      swRow('short'), swRow('genoux'), swRow('souliers'), swRow('accent'),
      lockRow('ballon', 'Ballon', Object.keys(BALLCOL)), lockRow('terrain', 'Terrain', Object.keys(THEME)),
      h('p', { class: 'note' }, 'Les ballons et les terrains se débloquent quand tu montes de niveau. Tu gagnes des points en regardant les techniques, en faisant tes séances, le quiz, ton bilan et tes évaluations.'));
    const node = h('div', { class: 'stack' },
      premier ? null : A.back('#moi', 'Moi'),
      h('div', null, h('p', { class: 'hand' }, premier ? 'étape 2 sur 2' : 'à ton image'), h('h1', null, 'Ta joueuse')),
      h('div', { class: 'player' }, h('div', { class: 'stagecol' }, slot,
        h('a', { class: 'btn y wide', style: 'margin-top:8px', href: '#accueil', onclick: () => { S.db.look = Object.assign({}, look, { _vu: 1 }); S.save(); } }, premier ? 'C\'est moi, on y va' : 'Terminé')), opts));
    const st = A.Host.mount(slot, T.repos, { tick(dt, s) { s.t = (s.t + dt) % s.clip.dur; s.dirty = true; } });
    if (st) { st.showPath = false; st.showMarks = false; A.Host.extras.appendChild(h('div', { class: 'hint' }, 'glisse pour tourner autour')); st.onChange = () => { const x = A.$('.hint', A.Host.extras); if (x) x.remove(); }; }
    return node;
  });

  /* ---------- Accueil ---------- */
  function weekStrip() {
    const w = h('div', { class: 'week', role: 'list', 'aria-label': 'Ta semaine' });
    S.semaine().forEach(j => { const t = j.type === 'libre' ? '' : (TYPE_TXT[j.type] || '').replace('Jour de ', '').replace('Lendemain de tournoi', 'récup.').replace('ton autre sport', 'sport').replace('Séance à la maison', 'maison');
      w.appendChild(h('div', { class: j.type + (j.auj ? ' auj' : '') + (j.fait ? ' fait' : ''), role: 'listitem', 'aria-label': C.JOURS_LONG[S.dow(j.d)] + ', ' + (TYPE_TXT[j.type] || '') + (j.fait ? ', séance faite' : '') },
        h('b', null, C.JOURS[S.dow(j.d)]), h('small', null, t || '·'), h('i'))); });
    return w;
  }
  function checkinCard(done) {
    const today = S.today(), deja = S.db.checkins.filter(c => c.d === today)[0];
    if (deja) return null;
    const v = { sommeil: null, energie: null, douleur: '' };
    const msg = h('p', { class: 'bad', role: 'alert' });
    return h('div', { class: 'card stack' },
      h('div', { class: 'between' }, h('h3', null, 'Ton bilan du jour'), h('span', { class: 'tag y' }, '+10')),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Heures de sommeil cette nuit'), A.chips([[6, '6 ou moins'], [7, '7'], [8, '8'], [9, '9'], [10, '10 ou plus']], null, x => { v.sommeil = x; })),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Ton énergie, de 1 (à plat) à 5 (en feu)'), A.scale(5, null, x => { v.energie = x; })),
      h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'As-tu mal quelque part ?'), A.chips([['', 'Non']].concat(Object.keys(C.ZONES).filter(z => z !== 'autre').map(z => [z, C.ZONES[z].split(',')[0]])), '', x => { v.douleur = x; })),
      msg,
      h('button', { class: 'btn wide', type: 'button', onclick: () => {
        if (v.sommeil === null || v.energie === null) { msg.textContent = 'Choisis tes heures de sommeil et ton énergie.'; return; }
        S.db.checkins.push({ d: today, sommeil: v.sommeil, energie: v.energie, douleur: v.douleur || null }); S.save(); A.gain(10, 'bilan', 'bilan du jour'); done(v);
      } }, 'Enregistrer'));
  }
  function quizDuJour() {
    const day = Math.floor(S.parse(S.today()).getTime() / 864e5), i = day % C.QUIZ.length, q = C.QUIZ[i];
    const box = h('div', { class: 'card quiz stack' }, h('div', { class: 'between' }, h('h3', null, 'Question du jour'), h('span', { class: 'tag y' }, '+5')), h('p', null, q.q));
    const fb = h('p', { class: 'muted' });
    q.r.forEach((r, k) => { const b = h('button', { class: 'ans', type: 'button' }, r);
      b.addEventListener('click', () => { if (box.dataset.done) return; box.dataset.done = 1; const ok = k === q.ok; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) A.$$('.ans', box)[q.ok].classList.add('right');
        fb.textContent = (ok ? 'Oui. ' : 'Pas tout à fait. ') + q.pourquoi; if (ok) { A.Sound.good(); S.db.quiz.ok[i] = 1; S.save(); A.gain(5, 'qdj', 'bonne réponse'); } else A.Sound.bad(); });
      box.appendChild(b); });
    box.appendChild(fb); box.appendChild(h('a', { href: '#jeu-quiz', class: 'src' }, 'Faire le quiz complet'));
    return box;
  }
  A.weekStrip = weekStrip; A.TYPE_TXT = TYPE_TXT;
  A.route('accueil', function () {
    const p = S.db.profil, today = S.today(), slot = h('div');
    const planBox = h('div');
    const drawPlan = () => {
      const pl = S.plan(today); planBox.innerHTML = '';
      const tn = S.prochainTournoi(today), dans = tn ? Math.round((S.parse(tn) - S.parse(today)) / 864e5) : null;
      planBox.appendChild(h('div', { class: 'card stack' },
        h('div', { class: 'between' }, h('h3', null, TYPE_TXT[pl.type] || 'Aujourd\'hui'), dans !== null && dans > 0 ? h('span', { class: 'tag r' }, 'Tournoi dans ' + dans + ' j') : null),
        pl.note ? h('p', { class: 'note' + (pl.zones.tete ? ' warn' : '') }, pl.note) : null,
        pl.items.map(it => { const s = seance(it[0]); return h('a', { class: 'tile', href: '#seance-' + s.id }, h('span', { class: 'n' }, s.min + '′'), h('h3', null, s.nom), h('p', null, it[1])); }),
        Object.keys(pl.zones).length && !pl.zones.tete ? h('p', { class: 'src' }, 'Séances adaptées : on ménage ' + Object.keys(pl.zones).map(z => C.ZONES[z].split(',')[0].toLowerCase()).join(', ') + '.') : null,
        pl.type === 'tournoi' ? h('a', { class: 'btn ghost sm', href: '#moi-nutrition' }, 'Mon plan de repas du tournoi') : null));
    };
    drawPlan();
    const ciSlot = h('div'); const ci = checkinCard(v => {
      ciSlot.innerHTML = ''; const tips = [];
      if (v.sommeil < 8) tips.push('Entre 14 et 17 ans, on vise de 8 à 10 heures de sommeil.');
      if (v.energie <= 2) tips.push('Énergie basse : aujourd\'hui, on reste léger.');
      if (v.douleur === 'tete') tips.push('Mal à la tête après un coup ? Va voir la fiche Tête dans Blessures, et parles-en à un adulte.');
      else if (v.douleur) tips.push('Douleur notée : les exercices qui sollicitent cette zone sont retirés aujourd\'hui. Si ça dure, note-le dans Blessures.');
      ciSlot.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Bilan noté'), tips.length ? A.ul(tips) : h('p', { class: 'muted' }, 'Tout est beau. Bonne journée.'), v.douleur ? h('a', { class: 'btn ghost sm', href: '#moi-blessures' }, 'Ouvrir Blessures') : null));
      drawPlan();
    });
    if (ci) ciSlot.appendChild(ci);
    const bl = S.blessuresActives();
    const vues = S.db.tech, tdj = T.list.slice().sort((a, b) => (vues[a.id] || 0) - (vues[b.id] || 0))[0];
    const thumbUrl = A.Host.thumb(tdj, tdj.ball.tc, tdj.defaultView);
    const q = h('input', { type: 'search', placeholder: 'Cherche dans ton carnet : rotation, collation, cheville…', 'aria-label': 'Chercher dans le carnet' });
    const res = h('div', { class: 'results' });
    q.addEventListener('input', () => { res.innerHTML = ''; const v = q.value.trim(); if (v.length < 3) return; const r = A.search(v);
      if (!r.length) { res.appendChild(h('p', { class: 'muted', style: 'padding:10px 0' }, 'Rien trouvé. Note ta question dans ton carnet : tu la poseras à papa ou à ton entraîneur.')); res.appendChild(h('a', { href: '#moi-carnet' }, h('b', null, 'Ouvrir mon carnet de questions'))); return; }
      r.forEach(it => res.appendChild(h('a', { href: '#' + it.href }, h('b', null, it.t), h('span', null, it.ou + ' · ' + it.txt.slice(0, 90) + (it.txt.length > 90 ? '…' : ''))))); });
    const nxt = S.prochain(), xp = S.db.xp, n = S.niveau(), serie = S.serie();
    const node = h('div', { class: 'stack-l' },
      h('div', { class: 'hero' },
        h('div', { class: 'stack' }, slot),
        h('div', { class: 'stack' },
          h('div', null, h('p', { class: 'hand' }, C.JOURS_LONG[S.dow(today)].toLowerCase() + ' ' + S.fmt(today, true)), h('h1', null, 'Salut, ' + p.prenom)),
          h('div', { class: 'card stack' },
            h('div', { class: 'between' }, h('div', null, h('p', { class: 'eyebrow' }, 'Niveau ' + n), h('p', { class: 'big' }, S.nomNiveau(n))), h('div', { style: 'text-align:right' }, h('p', { class: 'eyebrow' }, 'Série'), h('p', { class: 'big' }, serie + (serie > 1 ? ' jours' : ' jour')))),
            h('div', { class: 'bar' }, h('b', { style: 'width:' + (n >= S.NIVEAUX.length ? 100 : Math.round(xp % S.PAS / S.PAS * 100)) + '%' })),
            h('p', { class: 'src' }, xp + ' points' + (nxt ? ' · encore ' + ((nxt.niv - 1) * S.PAS - xp) + ' pour débloquer ' + nxt.nom : ' · tout est débloqué'))),
          weekStrip())),
      bl.length ? h('div', { class: 'card stack' }, h('h3', null, 'En suivi'), bl.map(b => h('p', null, h('span', { class: 'tag r' }, C.ZONES[b.zone].split(',')[0]), ' depuis le ' + S.fmt(b.d, true) + (b.vu ? '' : ' · pas encore montrée à un professionnel'))), h('a', { class: 'btn ghost sm', href: '#moi-blessures' }, 'Voir les étapes')) : null,
      h('div', { class: 'grid g2w' }, planBox, ciSlot),
      h('div', { class: 'grid g2w' },
        h('a', { class: 'tcard', href: '#tech-' + tdj.id, style: 'aspect-ratio:16/10' }, thumbUrl ? h('img', { src: thumbUrl, alt: '' }) : null, h('span', { class: 'tag' }, 'À revoir'), h('div', null, h('h3', null, tdj.nom), h('p', null, tdj.resume))),
        quizDuJour()),
      h('div', { class: 'stack' }, h('h3', null, 'Une question ?'), h('div', { class: 'search' }, q), res),
      S.kept ? null : h('p', { class: 'note warn' }, 'Ce navigateur ne garde pas tes données. Fais une copie dans Moi, Sauvegarde.'));
    const st = A.Host.mount(slot, T.repos, { tick(dt, s) { s.t = (s.t + dt) % s.clip.dur; s.dirty = true; } });
    if (st) { st.showPath = false; st.showMarks = false; A.Host.extras.appendChild(h('div', { class: 'hud' }, h('span', null, p.prenom), h('a', { href: '#moi-avatar', style: 'pointer-events:auto;color:#fff;font:700 18px var(--hand);text-transform:none' }, 'changer mon look'))); }
    return node;
  });
})(window);
