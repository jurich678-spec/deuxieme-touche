/* Deuxième touche : techniques en 3D, lecteur étape par étape, défi du contact. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, T = global.DT_TECH, h = A.h;
  const VIEW_NAMES = { trois: '3/4', face: 'Face', profil: 'Profil', dos: 'Dos', dessus: 'Dessus', mains: 'Mains' };
  const byId = id => T.list.filter(d => d.id === id)[0];
  const FORCE = { attaque: 1, service: 0.9, contre: 0.8 };
  const DEFI_VUE = { manchette: 'dos', defense: 'dos', contre: 'profil' };
  function lastScore(def) { for (let i = S.db.evals.length - 1; i >= 0; i--) { const v = S.noteTech(def, S.db.evals[i].a || {}); if (v !== null) return v; } return null; }

  A.route('techniques', function () {
    const grid = h('div', { class: 'techgrid' }), timers = [];
    T.list.forEach((def, i) => {
      const img = h('img', { alt: '' }), sc = lastScore(def);
      grid.appendChild(h('a', { class: 'tcard', href: '#tech-' + def.id }, img, def.groupe === 'base' ? h('span', { class: 'tag' }, 'Base') : null, sc !== null ? h('span', { class: 'pct' }, sc + ' %') : null, h('div', null, h('h3', null, def.nom), h('p', null, def.sous))));
      timers.push(setTimeout(() => { const u = A.Host.thumb(def, def.ball.tc, def.defaultView); if (u) img.src = u; }, 30 + i * 40));
    });
    A.onLeave(() => timers.forEach(clearTimeout));
    return h('div', { class: 'stack-l' },
      h('div', null, h('p', { class: 'hand' }, 'c\'est ta joueuse qui montre'), h('h1', null, 'Techniques'),
        h('p', { class: 'lede' }, 'Sept gestes à regarder sous tous les angles, au ralenti, étape par étape. Les points clés viennent des fiches de Volleyball Canada.')),
      grid,
      h('p', { class: 'note' }, 'Les fiches décrivent une droitière. Si tu es gauchère, le service et l\'attaque sont inversés pour toi. Tu peux changer ta main forte dans Moi, Réglages.'));
  });

  A.route('tech-*', function (id) {
    const def = byId(id); if (!def) { A.nav('techniques'); return null; }
    const st8 = { playing: false, speed: 1, slow: true, step: 0, ended: false };
    const slot = h('div'), hits = def.ball.hits || [def.ball.tc];
    const playBtn = h('button', { class: 'play', type: 'button', 'aria-label': 'Lecture', html: A.ICON.play });
    const scrub = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Avancer dans le geste' });
    const stepBtns = h('div', { class: 'steps', role: 'tablist', 'aria-label': 'Étapes' });
    const stepCard = h('div', { class: 'card stepcard stack' });
    let stage = null;
    const setPlaying = (on) => { st8.playing = on; playBtn.innerHTML = on ? A.ICON.pause : st8.ended ? A.ICON.replay : A.ICON.play; playBtn.setAttribute('aria-label', on ? 'Pause' : 'Lecture'); if (on && stage) stage.setLabels([]); };
    const drawStep = (i, seek) => {
      st8.step = i; const s = def.steps[i];
      A.$$('button', stepBtns).forEach((b, k) => b.setAttribute('aria-current', String(k === i)));
      const cur = A.$$('button', stepBtns)[i]; if (cur && cur.scrollIntoView && seek) { try { cur.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* rien */ } }
      stepCard.innerHTML = '';
      stepCard.appendChild(h('h3', null, h('i', null, String(i + 1)), s.titre)); stepCard.appendChild(A.ul(s.points));
      stepCard.appendChild(h('div', { class: 'between' },
        h('button', { class: 'btn ghost sm', type: 'button', disabled: i === 0, onclick: () => drawStep(i - 1, true) }, 'Précédente'),
        h('span', { class: 'src' }, (i + 1) + ' sur ' + def.steps.length),
        h('button', { class: 'btn sm', type: 'button', disabled: i === def.steps.length - 1, onclick: () => drawStep(i + 1, true) }, 'Suivante')));
      if (seek && stage) { st8.ended = false; setPlaying(false); stage.t = s.t; stage.setView(s.vue); stage.setLabels(s.labels); syncViews(s.vue); scrub.value = Math.round(s.t / def.dur * 1000); stage.dirty = true; }
    };
    def.steps.forEach((s, i) => stepBtns.appendChild(h('button', { type: 'button', role: 'tab', 'aria-label': 'Étape ' + (i + 1) + ' : ' + s.titre, onclick: () => { A.Sound.tick(); drawStep(i, true); } }, String(i + 1))));
    const viewRow = A.chips(Object.keys(def.views).map(k => [k, VIEW_NAMES[k] || k]), def.defaultView || 'trois', v => { if (stage) stage.setView(v); }, { label: 'Angle de vue', cls: 'scroll' });
    const syncViews = name => A.$$('.chip', viewRow).forEach((c, k) => c.setAttribute('aria-pressed', String(Object.keys(def.views)[k] === name)));
    playBtn.addEventListener('click', () => { if (!stage) return; A.Sound.ok(); if (!st8.playing && (st8.ended || stage.t >= def.dur - 0.01)) { stage.t = 0; st8.ended = false; } setPlaying(!st8.playing); });
    scrub.addEventListener('input', () => { if (!stage) return; st8.ended = false; setPlaying(false); stage.t = scrub.value / 1000 * def.dur; let i = 0; def.steps.forEach((s, k) => { if (stage.t >= s.t - 0.04) i = k; }); if (i !== st8.step) drawStep(i, false); stage.setLabels(def.steps[i].labels); stage.dirty = true; });
    const ctrl = {
      tick(dt, s) {
        if (!st8.playing) return;
        let k = st8.speed;
        if (st8.slow) { const d = Math.min.apply(null, hits.map(x => Math.abs(s.t - x))); if (d < 0.17) k *= 0.16 + 0.84 * Math.pow(d / 0.17, 1.6); }
        const prev = s.t; s.t += dt * k;
        hits.forEach(x => { if (prev < x && s.t >= x) A.Sound.hit(FORCE[def.id] || 0.5); });
        if (s.t >= def.dur) { s.t = def.dur; st8.ended = true; setPlaying(false); S.db.tech[def.id] = (S.db.tech[def.id] || 0) + 1; S.save(); A.gain(10, 'tech-' + def.id, def.nom + ' revue'); }
        let i = 0; def.steps.forEach((p, q) => { if (s.t >= p.t - 0.04) i = q; }); if (i !== st8.step) drawStep(i, false);
        scrub.value = Math.round(s.t / def.dur * 1000); s.dirty = true;
      }
    };
    const node = h('div', { class: 'stack' },
      A.back('#techniques', 'Techniques'),
      h('div', null, h('p', { class: 'hand' }, def.sous.toLowerCase()), h('h1', null, def.nom), h('p', { class: 'lede' }, def.resume)),
      h('div', { class: 'player' },
        h('div', { class: 'stagecol' }, slot, h('div', { class: 'transport' }, playBtn, scrub)),
        h('div', { class: 'stack' }, stepBtns, stepCard,
          h('div', { class: 'card stack' },
            h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Angle'), viewRow),
            h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Vitesse'), A.chips([[1, 'Réelle'], [0.5, '½'], [0.25, '¼']], 1, v => { st8.speed = v; }, { label: 'Vitesse', cls: 'scroll' })),
            h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, 'Afficher'), A.chips([['slow', 'Ralenti au contact'], ['path', 'Trajectoire'], ['marks', 'Repères'], ['ghost', 'Fantômes']], null, (k, on) => {
              if (k === 'slow') st8.slow = on; if (!stage) return;
              if (k === 'path') stage.showPath = on; if (k === 'marks') { stage.showMarks = on; } if (k === 'ghost') stage.setGhosts(on); stage.dirty = true;
            }, { multi: true, label: 'Affichage', cls: 'toggles scroll' }))),
          h('div', { class: 'card stack' }, h('h3', null, 'À surveiller'), A.ul(def.surveille)),
          h('div', { class: 'grid g2' }, h('a', { class: 'btn y', href: '#defi-' + def.id }, 'Défi du contact'), h('a', { class: 'btn ghost', href: '#moi-evaluation' }, 'M\'évaluer')),
          h('a', { class: 'btn ghost sm', href: '#moi-video' }, 'Comparer avec ma vidéo'),
          A.srcLine(def.src))));
    A.$$('.toggles .chip', node).forEach((c, i) => { if (i < 3) c.setAttribute('aria-pressed', 'true'); });
    stage = A.Host.mount(slot, def, ctrl);
    if (stage) {
      A.Host.extras.appendChild(h('div', { class: 'hint' }, 'glisse pour tourner, pince pour zoomer'));
      stage.onChange = kind => { if (kind === 'cam') { A.$$('.chip', viewRow).forEach(c => c.setAttribute('aria-pressed', 'false')); const x = A.$('.hint', A.Host.extras); if (x) x.remove(); } };
    }
    drawStep(0, true);
    return node;
  });

  /* ---------- Défi du contact : lire le ballon et toucher au bon moment ---------- */
  A.route('defi-*', function (id) {
    const def = byId(id); if (!def) { A.nav('techniques'); return null; }
    const slot = h('div'), tc = def.ball.tc, ESSAIS = 5;
    const speeds = [1, 0.8, 1.2, 0.65, 1.35].sort(() => Math.random() - 0.5);
    const res = []; let phase = 'attente', k = 1, wait = 0, stage = null;
    const hud = h('span', null, 'Essai 1 sur ' + ESSAIS), best = S.db.defi[def.id];
    const flash = h('div', { class: 'flash' });
    const btn = h('button', { class: 'btn y wide', type: 'button', style: 'min-height:74px;font-size:26px' }, 'Prête');
    const out = h('div');
    const show = (big, small, good) => { flash.innerHTML = ''; flash.appendChild(document.createTextNode(big)); if (small) flash.appendChild(h('small', null, small)); flash.style.color = good ? '#f5c518' : '#fff'; flash.classList.add('on'); };
    const launch = () => { flash.classList.remove('on'); k = speeds[res.length]; stage.t = Math.max(0, tc - 1.5); phase = 'vol'; btn.textContent = 'Maintenant'; hud.textContent = 'Essai ' + (res.length + 1) + ' sur ' + ESSAIS; };
    const finish = () => {
      phase = 'fini'; btn.hidden = true; const ok = res.filter(x => x !== null), moy = ok.length ? Math.round(ok.reduce((a, b) => a + Math.abs(b), 0) / ok.length) : null;
      const pts = moy === null ? 2 : ok.length === ESSAIS && moy < 90 ? 15 : moy < 170 ? 10 : 5;
      if (moy !== null && ok.length === ESSAIS && (best === undefined || moy < best)) { S.db.defi[def.id] = moy; S.save(); }
      A.gain(pts, 'defi-' + def.id, 'défi du contact');
      out.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Résultat'),
        h('p', { class: 'big' }, moy === null ? 'Aucun contact' : moy + ' ms d\'écart'),
        h('p', { class: 'muted' }, moy === null ? 'Regarde le ballon jusqu\'au bout et touche au moment où il arrive.' : ok.length < ESSAIS ? (ESSAIS - ok.length) + ' ballon(s) raté(s). Ton écart moyen compte sur les autres.' : moy < 90 ? 'Tu lis très bien le ballon.' : moy < 170 ? 'Bon œil. Essaie de descendre sous 90 ms.' : 'Suis le ballon des yeux dès qu\'il part, pas seulement à la fin.'),
        h('table', { class: 't' }, h('tbody', null, res.map((r, i) => h('tr', null, h('td', null, 'Essai ' + (i + 1)), h('td', { class: 'num' }, r === null ? 'raté' : Math.abs(r) + ' ms ' + (r < 0 ? 'trop tôt' : 'trop tard')))))),
        h('div', { class: 'grid g2' }, h('button', { class: 'btn y', type: 'button', onclick: () => A.go() }, 'Rejouer'), h('a', { class: 'btn ghost', href: '#tech-' + def.id }, 'Revoir le geste'))));
    };
    const tap = () => {
      A.Sound.ok();
      if (phase === 'attente') { launch(); return; }
      if (phase !== 'vol') return;
      const ms = Math.round((stage.t - tc) / k * 1000); res.push(ms); phase = 'pause'; wait = 1.25; const a = Math.abs(ms);
      if (a < 60) { A.Sound.good(); show('Parfait', a + ' ms', true); } else if (a < 150) { A.Sound.good(); show('Bien', a + ' ms ' + (ms < 0 ? 'trop tôt' : 'trop tard'), true); } else { A.Sound.bad(); show(ms < 0 ? 'Trop tôt' : 'Trop tard', a + ' ms'); }
    };
    btn.addEventListener('click', tap);
    const key = e => { if (e.code === 'Space') { e.preventDefault(); tap(); } }; document.addEventListener('keydown', key); A.onLeave(() => document.removeEventListener('keydown', key));
    const ctrl = { tick(dt, s) {
      if (phase === 'vol' || phase === 'pause') { const prev = s.t; s.t = Math.min(def.dur, s.t + dt * k); if (prev < tc && s.t >= tc) A.Sound.hit(FORCE[def.id] || 0.5); s.dirty = true; }
      if (phase === 'vol' && s.t > tc + 0.4 * k) { res.push(null); phase = 'pause'; wait = 1.1; A.Sound.bad(); show('Raté', 'le ballon est passé'); }
      if (phase === 'pause') { wait -= dt; if (wait <= 0) { if (res.length >= ESSAIS) finish(); else launch(); } }
    } };
    const node = h('div', { class: 'stack runner' },
      A.back('#tech-' + def.id, def.nom),
      h('div', null, h('p', { class: 'hand' }, 'lis le ballon'), h('h1', null, 'Défi du contact')),
      h('p', { class: 'lede' }, 'Cinq ballons, à des vitesses différentes. Touche le bouton au moment exact où ta joueuse touche le ballon.' + (best !== undefined ? ' Ton record : ' + best + ' ms.' : '')),
      slot, btn, out);
    stage = A.Host.mount(slot, def, ctrl);
    if (stage) { stage.showPath = false; stage.showMarks = false; stage.setView(DEFI_VUE[def.id] || def.defaultView || 'trois', true); stage.t = Math.max(0, tc - 1.5); A.Host.extras.appendChild(h('div', { class: 'hud' }, hud, h('span', null, def.nom))); A.Host.extras.appendChild(flash); }
    else btn.disabled = true;
    return node;
  });
})(window);
