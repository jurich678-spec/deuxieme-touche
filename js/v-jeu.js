/* Deuxième touche : le jeu (règles, ligue, rotation, tactiques, quiz). */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, C = global.DT_CONTENT, h = A.h;
  const NS = 'http://www.w3.org/2000/svg';
  const PAGES = [['jeu-choix', 'Le bon choix'], ['jeu-deux', 'À deux'], ['jeu-regles', 'Règles'], ['jeu-ligue', 'Ta ligue'], ['jeu-rotation', 'Rotation'], ['jeu-tactiques', 'Tactiques'], ['jeu-quiz', 'Quiz']];
  const sub = cur => h('nav', { class: 'subnav', 'aria-label': 'Le jeu' }, PAGES.map(p => h('a', { class: 'chip', href: '#' + p[0], 'aria-pressed': String(p[0] === cur), style: 'text-decoration:none;color:inherit' + (p[0] === cur ? ';color:var(--paper)' : '') }, p[1])));
  const head = (cur, hand, titre, lede) => h('div', { class: 'stack' }, sub(cur), h('div', null, h('p', { class: 'hand' }, hand), h('h1', null, titre), lede ? h('p', { class: 'lede' }, lede) : null));
  const bloc = r => h('div', { class: 'card stack' }, h('h3', null, r.titre), A.ul(r.points), r.plus ? h('p', { class: 'note' }, r.plus) : null, A.srcLine(r.src));

  function svgEl(n, a, txt) { const e = document.createElementNS(NS, n); Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); if (txt !== undefined) e.textContent = txt; return e; }
  /* Demi-terrain vu de haut : filet en haut, 9 m sur 9 m. */
  function court(players, opt) {
    opt = opt || {}; const U = 34, P = 14, W = 9 * U + 2 * P, H = 9 * U + 2 * P + 8;
    const svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': opt.label || 'Schéma du terrain' });
    const X = x => P + x * U, Y = y => P + 8 + y * U;
    svg.appendChild(svgEl('rect', { x: X(0), y: Y(0), width: 9 * U, height: 9 * U, fill: '#2b6a86', stroke: '#f2f4f8', 'stroke-width': 2.5 }));
    svg.appendChild(svgEl('line', { x1: X(0), x2: X(9), y1: Y(3), y2: Y(3), stroke: '#f2f4f8', 'stroke-width': 1.6, 'stroke-dasharray': opt.dash ? '5 5' : '' }));
    svg.appendChild(svgEl('line', { x1: X(-0.25), x2: X(9.25), y1: Y(0), y2: Y(0), stroke: '#fff', 'stroke-width': 5 }));
    svg.appendChild(svgEl('text', { x: X(4.5), y: Y(0) - 7, 'text-anchor': 'middle', fill: '#cbd5ea', 'font-size': 11, 'font-family': 'Barlow, sans-serif', 'letter-spacing': 2 }, 'FILET'));
    (opt.zones || []).forEach(z => { svg.appendChild(svgEl('text', { x: X(z[0]), y: Y(z[1]), 'text-anchor': 'start', fill: 'rgba(255,255,255,.3)', 'font-size': 30, 'font-weight': 700, 'font-family': 'Barlow Condensed, sans-serif' }, z[2])); });
    const nodes = players.map(p => {
      const g = svgEl('g', { style: 'transition:transform .6s cubic-bezier(.3,1.2,.4,1)', transform: 'translate(' + X(p.x) + ',' + Y(p.y) + ')' });
      g.appendChild(svgEl('circle', { r: 16, fill: p.hl ? '#f5c518' : p.dim ? '#5c7386' : '#f2f4f8', stroke: '#101a2e', 'stroke-width': 2 }));
      g.appendChild(svgEl('text', { y: 5, 'text-anchor': 'middle', fill: '#101a2e', 'font-size': p.label.length > 2 ? 11.5 : 15, 'font-weight': 700, 'font-family': 'Barlow Condensed, sans-serif' }, p.label));
      svg.appendChild(g); return g;
    });
    svg.move = (i, x, y) => nodes[i].setAttribute('transform', 'translate(' + X(x) + ',' + Y(y) + ')');
    return svg;
  }

  A.route('jeu', function () { return h('div', { class: 'stack-l' },
    h('div', null, h('p', { class: 'hand' }, 'comprendre pour mieux jouer'), h('h1', null, 'Le jeu')),
    h('div', { class: 'grid g2w' },
      h('a', { class: 'tile', href: '#jeu-choix' }, h('span', { class: 'tag y' }, 'Jouer'), h('h3', { style: 'margin-top:8px' }, 'Le bon choix'), h('p', null, 'Quoi faire, à quel moment, et où envoyer le ballon.')),
      h('a', { class: 'tile', href: '#jeu-deux' }, h('h3', null, 'Pratique à deux'), h('p', null, 'Vos automatismes : passeuse et centrale, contre, service, après un raté.')),
      h('a', { class: 'tile', href: '#jeu-regles' }, h('span', { class: 'n' }, C.REGLES.length), h('h3', null, 'Règles'), h('p', null, 'Points, touches, filet, service, joueuses arrière.')),
      h('a', { class: 'tile', href: '#jeu-ligue' }, h('h3', null, 'Ta ligue'), h('p', null, 'Ce qui change en benjamin au RSEQ.')),
      h('a', { class: 'tile', href: '#jeu-rotation' }, h('h3', null, 'Rotation'), h('p', null, 'Fais tourner l\'équipe et vois ce que tu as le droit de faire à chaque poste.')),
      h('a', { class: 'tile', href: '#jeu-tactiques' }, h('span', { class: 'n' }, C.TACTIQUES.length), h('h3', null, 'Tactiques'), h('p', null, 'Ton rôle de passeuse, la réception, la défense, le service.')),
      h('a', { class: 'tile', href: '#jeu-quiz' }, h('span', { class: 'n' }, C.QUIZ.length), h('h3', null, 'Quiz'), h('p', null, 'Cinq questions à la fois. Des points à chaque bonne réponse.')))); });

  A.route('jeu-regles', () => h('div', { class: 'stack-l' }, head('jeu-regles', 'l\'essentiel', 'Règles', 'Les règles officielles 2025-2028, en mots simples. Ton arbitre a toujours le dernier mot.'), h('div', { class: 'grid g2w' }, C.REGLES.map(bloc))));
  A.route('jeu-ligue', () => h('div', { class: 'stack-l' }, head('jeu-ligue', 'benjamine', 'Ta ligue'), bloc(C.LIGUE), h('p', { class: 'note warn' }, C.LIGUE.note),
    h('a', { class: 'btn ghost sm', href: '#moi-carnet' }, 'Noter une question pour mon entraîneur')));

  A.route('jeu-rotation', function () {
    const POS = { 1: [7.5, 7.2], 6: [4.5, 7.6], 5: [1.5, 7.2], 4: [1.5, 1.6], 3: [4.5, 1.3], 2: [7.5, 1.6] }, NEXT = { 1: 6, 6: 5, 5: 4, 4: 3, 3: 2, 2: 1 };
    const noms = ['Toi', 'B', 'C', 'D', 'E', 'F'], at = [1, 6, 5, 4, 3, 2];
    const svg = court(noms.map((n, i) => ({ x: POS[at[i]][0], y: POS[at[i]][1], label: n, hl: i === 0 })), { zones: [[0.25, 2.75, '4'], [3.25, 2.75, '3'], [6.25, 2.75, '2'], [0.25, 8.75, '5'], [3.25, 8.75, '6'], [6.25, 8.75, '1']], label: 'Les six postes et la rotation' });
    const txt = h('div', { class: 'card stack' }); let tours = 0;
    const draw = () => {
      const p = at[0], avant = p === 2 || p === 3 || p === 4; txt.innerHTML = '';
      txt.appendChild(h('div', { class: 'between' }, h('h3', null, 'Tu es au poste ' + p), h('span', { class: 'tag ' + (avant ? 'g' : '') }, avant ? 'Joueuse avant' : 'Joueuse arrière')));
      txt.appendChild(A.ul(p === 1 ? ['C\'est toi qui sers.', 'Joueuse arrière : tu ne peux pas contrer.', 'Tu peux attaquer seulement en sautant derrière la ligne de 3 mètres.']
        : avant ? ['Tu peux contrer et attaquer au filet.', 'Comme passeuse avant, une deuxième touche envoyée de l\'autre côté est permise.']
          : ['Joueuse arrière : tu ne peux pas contrer.', 'Dans la zone avant, tu ne peux pas envoyer de l\'autre côté un ballon qui est entièrement plus haut que le filet.', 'Tu peux attaquer en sautant derrière la ligne de 3 mètres.']));
      txt.appendChild(A.srcLine(['fivb-regles']));
    };
    const turn = () => { for (let i = 0; i < 6; i++) { at[i] = NEXT[at[i]]; svg.move(i, POS[at[i]][0], POS[at[i]][1]); } A.Sound.tick(); tours++; draw(); if (tours === 6) A.gain(5, 'rotation', 'tour complet'); };
    draw();
    return h('div', { class: 'stack-l' }, head('jeu-rotation', 'on tourne', 'Rotation', 'Chaque fois que ton équipe récupère le service, tout le monde avance d\'un poste dans le sens des aiguilles d\'une montre.'),
      h('div', { class: 'player' }, h('div', { class: 'stack' }, h('div', { class: 'court' }, svg), h('button', { class: 'btn y wide', type: 'button', onclick: turn }, 'On récupère le service : on tourne')),
        h('div', { class: 'stack' }, txt, h('p', { class: 'note' }, 'Au moment du service adverse, ton équipe doit respecter cet ordre. Dès que le ballon est frappé, tu peux courir vers ta place de passeuse.'))));
  });

  A.route('jeu-tactiques', function () {
    const W5 = [{ x: 6.3, y: 0.7, label: 'Toi', hl: true }, { x: 1.5, y: 4.2, label: 'R' }, { x: 4.5, y: 4.4, label: 'R' }, { x: 7.5, y: 4.2, label: 'R' }, { x: 3.0, y: 6.9, label: 'R' }, { x: 6.0, y: 6.9, label: 'R' }];
    const U4 = [{ x: 6.3, y: 0.7, label: 'Toi', hl: true }, { x: 3.6, y: 1.2, label: 'A', dim: true }, { x: 1.4, y: 4.8, label: 'R' }, { x: 7.6, y: 4.8, label: 'R' }, { x: 3.2, y: 7.0, label: 'R' }, { x: 5.8, y: 7.0, label: 'R' }];
    const D6a = [{ x: 6.0, y: 0.55, label: 'C' }, { x: 7.1, y: 0.55, label: 'C' }, { x: 2.4, y: 2.9, label: 'D' }, { x: 5.6, y: 3.4, label: '6', hl: true }, { x: 1.6, y: 7.0, label: 'D' }, { x: 7.6, y: 6.6, label: 'D' }];
    const D6r = [{ x: 6.0, y: 0.55, label: 'C' }, { x: 7.1, y: 0.55, label: 'C' }, { x: 2.4, y: 2.9, label: 'D' }, { x: 4.6, y: 8.1, label: '6', hl: true }, { x: 1.3, y: 5.6, label: 'D' }, { x: 7.9, y: 5.4, label: 'D' }];
    const fig = (svg, cap) => h('figure', { style: 'margin:0' }, h('div', { class: 'court' }, svg), h('figcaption', { class: 'src', style: 'margin-top:6px' }, cap));
    const extra = { reception: h('div', { class: 'grid g2' }, fig(court(W5, { label: 'Réception en W' }), 'En W, à cinq. R : réceptionneuse.'), fig(court(U4, { label: 'Réception en U' }), 'En U, à quatre. A : attaquante qui ne reçoit pas.')),
      defense: h('div', { class: 'grid g2' }, fig(court(D6a, { label: 'Défense 6 avancé' }), '6 avancé. C : contre, D : défenseuse.'), fig(court(D6r, { label: 'Défense 6 reculé' }), '6 reculé.')) };
    return h('div', { class: 'stack-l' }, head('jeu-tactiques', 'penser le jeu', 'Tactiques', 'Ce qui est au programme à 13-14 ans selon Volleyball Canada, plus quelques repères généraux d\'entraîneurs.'),
      h('div', { class: 'grid g2w' }, C.TACTIQUES.map(t => { const b = bloc(t); if (extra[t.id]) { b.insertBefore(extra[t.id], b.children[2]); b.insertBefore(h('p', { class: 'src' }, 'Schémas d\'exemple : ton entraîneur place l\'équipe à sa façon.'), b.children[3]); } return b; })));
  });

  A.route('jeu-quiz', function () {
    const N = 5, pool = C.QUIZ.map((q, i) => i).sort((a, b) => (S.db.quiz.ok[a] ? 1 : 0) - (S.db.quiz.ok[b] ? 1 : 0) || Math.random() - 0.5).slice(0, N).sort(() => Math.random() - 0.5);
    let k = 0, bon = 0; const box = h('div', { class: 'card quiz stack' });
    const dots = h('div', { class: 'dots' }, pool.map(() => h('i')));
    const show = () => {
      box.innerHTML = '';
      if (k >= N) { S.db.quiz.n++; S.save(); box.appendChild(h('h3', null, 'Terminé')); box.appendChild(h('p', { class: 'big' }, bon + ' sur ' + N)); box.appendChild(h('p', { class: 'muted' }, bon === N ? 'Sans faute.' : bon >= 3 ? 'Solide. Les questions ratées reviendront.' : 'Va relire les règles, puis reviens : les questions ratées reviendront.'));
        box.appendChild(h('div', { class: 'grid g2' }, h('button', { class: 'btn y', type: 'button', onclick: () => A.go() }, 'Encore cinq'), h('a', { class: 'btn ghost', href: '#jeu-regles' }, 'Relire les règles'))); if (bon === N) A.Sound.win(); return; }
      const i = pool[k], q = C.QUIZ[i]; let done = false;
      box.appendChild(h('p', { class: 'eyebrow' }, 'Question ' + (k + 1) + ' sur ' + N)); box.appendChild(h('h3', { style: 'text-transform:none;font-size:22px;line-height:1.2' }, q.q));
      const fb = h('div', { class: 'stack' });
      q.r.forEach((r, j) => { const b = h('button', { class: 'ans', type: 'button' }, r); b.addEventListener('click', () => {
        if (done) return; done = true; const ok = j === q.ok; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) A.$$('.ans', box)[q.ok].classList.add('right');
        dots.children[k].className = ok ? 'on' : 'skip';
        if (ok) { bon++; A.Sound.good(); S.db.quiz.ok[i] = 1; S.save(); A.gain(5, 'quiz-' + i, 'bonne réponse'); } else { A.Sound.bad(); delete S.db.quiz.ok[i]; S.save(); }
        fb.appendChild(h('p', null, (ok ? 'Oui. ' : 'Pas tout à fait. ') + q.pourquoi)); fb.appendChild(A.srcLine(q.src));
        fb.appendChild(h('button', { class: 'btn wide', type: 'button', onclick: () => { k++; show(); } }, k === N - 1 ? 'Voir mon résultat' : 'Suivante'));
      }); box.appendChild(b); });
      box.appendChild(fb);
    };
    show();
    const su = Object.keys(S.db.quiz.ok).length;
    return h('div', { class: 'stack-l runner' }, head('jeu-quiz', 'cinq questions', 'Quiz', 'Tu en maîtrises ' + su + ' sur ' + C.QUIZ.length + '.'), dots, box);
  });
})(window);
