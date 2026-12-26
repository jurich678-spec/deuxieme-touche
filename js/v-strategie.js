/* Deuxième touche : le bon choix (jeu de stratégie), la pratique à deux, mes photos.
   Aucun nom ni aucune photo dans ce code : le prénom de l'amie et les images restent sur l'appareil. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, h = A.h;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.keys(a || {}).forEach(k => e.setAttribute(k, a[k])); if (txt !== undefined) e.textContent = txt; return e; };
  const amie = () => (S.db.amie || '').trim();
  const nomAmie = () => amie() || 'ton amie';
  const initiale = () => amie() ? amie().charAt(0).toUpperCase() : 'A';
  const Nom = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* ---------- Terrain complet vu de haut : adversaires en haut, ton équipe en bas. x 0..9, y 0..18, filet à y = 9. ---------- */
  function terrain(sc) {
    const U = 30, P = 16, W = 9 * U + 2 * P, H = 17.4 * U + 2 * P;
    const svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Terrain : ' + sc.titre, class: 'terrain' });
    const X = x => P + x * U, Y = y => P + (y - 0.3) * U;
    svg.appendChild(el('rect', { x: X(0), y: Y(0.3), width: 9 * U, height: 8.7 * U, fill: '#7d4a3a' }));
    svg.appendChild(el('rect', { x: X(0), y: Y(9), width: 9 * U, height: 8.7 * U, fill: '#2b6a86' }));
    svg.appendChild(el('rect', { x: X(0), y: Y(0.3), width: 9 * U, height: 17.4 * U, fill: 'none', stroke: '#f2f4f8', 'stroke-width': 2.5 }));
    [6, 12].forEach(y => svg.appendChild(el('line', { x1: X(0), x2: X(9), y1: Y(y), y2: Y(y), stroke: '#f2f4f8', 'stroke-width': 1.4 })));
    svg.appendChild(el('line', { x1: X(-0.4), x2: X(9.4), y1: Y(9), y2: Y(9), stroke: '#fff', 'stroke-width': 6 }));
    svg.appendChild(el('text', { x: X(9) - 4, y: Y(1), 'text-anchor': 'end', fill: 'rgba(255,255,255,.55)', 'font-size': 12, 'font-family': 'Barlow, sans-serif', 'letter-spacing': 2 }, 'ADVERSAIRES'));
    const joueur = (x, y, txt, fill, ink, r) => { const g = el('g', { transform: 'translate(' + X(x) + ',' + Y(y) + ')' }); g.appendChild(el('circle', { r: r || 14, fill, stroke: '#101a2e', 'stroke-width': 2 })); if (txt) g.appendChild(el('text', { y: 4.5, 'text-anchor': 'middle', fill: ink || '#101a2e', 'font-size': txt.length > 2 ? 11 : 14, 'font-weight': 700, 'font-family': 'Barlow Condensed, sans-serif' }, txt)); svg.appendChild(g); return g; };
    (sc.eux || []).forEach(p => joueur(p[0], p[1], p[2] || '', '#e4a08f', '#3a1208', 13));
    (sc.nous || []).forEach(p => { const moi = p[2] === 'toi', am = p[2] === 'amie'; joueur(p[0], p[1], moi ? 'Toi' : am ? initiale() : (p[2] || ''), moi ? '#f5c518' : am ? '#8fe3b5' : '#f2f4f8', null, moi ? 16 : 14); });
    const trail = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 2, 'stroke-dasharray': '3 6', opacity: 0.75 }); svg.appendChild(trail);
    const zones = el('g'); svg.appendChild(zones);
    const ball = el('g'); ball.appendChild(el('circle', { r: 8, fill: '#fff', stroke: '#101a2e', 'stroke-width': 2 })); ball.appendChild(el('path', { d: 'M-7 -2 Q0 4 7 -2 M-2 -7 Q-4 0 1 8', fill: 'none', stroke: '#f5a300', 'stroke-width': 2 })); svg.appendChild(ball);
    let anim = 0; const pose = (x, y, k) => ball.setAttribute('transform', 'translate(' + X(x) + ',' + Y(y) + ') scale(' + (k || 1) + ')');
    svg.fly = (from, to, ms, haut) => new Promise(res => {
      global.cancelAnimationFrame(anim); const t0 = global.performance.now(); trail.setAttribute('d', 'M' + X(from[0]) + ' ' + Y(from[1]) + ' L' + X(to[0]) + ' ' + Y(to[1]));
      const step = now => { const t = Math.max(0, Math.min(1, (now - t0) / ms)); pose(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, 1 + (haut === undefined ? 0.9 : haut) * Math.sin(Math.PI * t)); if (t < 1) anim = global.requestAnimationFrame(step); else res(); };
      anim = global.requestAnimationFrame(step);
    });
    svg.stop = () => global.cancelAnimationFrame(anim);
    svg.zones = (liste, on) => { zones.innerHTML = ''; (liste || []).forEach((z, i) => { const g = el('g', { class: 'zone', tabindex: 0, role: 'button', 'aria-label': 'Zone ' + 'ABC'[i] + ' : ' + z.t, transform: 'translate(' + X(z.x) + ',' + Y(z.y) + ')' }); g.appendChild(el('circle', { r: 21, fill: 'rgba(245,197,24,.28)', stroke: '#f5c518', 'stroke-width': 2.5, 'stroke-dasharray': '5 4' })); g.appendChild(el('text', { y: 7, 'text-anchor': 'middle', fill: '#fff', 'font-size': 21, 'font-weight': 700, 'font-family': 'Barlow Condensed, sans-serif' }, 'ABC'[i])); g.addEventListener('click', () => on(i)); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); on(i); } }); zones.appendChild(g); }); };
    pose(sc.balle[0][0], sc.balle[0][1]);
    return svg;
  }

  /* ---------- Les situations ---------- */
  const EUX_W = [[1.6, 7.6], [1.5, 4.2], [4.5, 4.4], [7.5, 4.2], [3, 1.8], [6, 1.8]];
  const SITUATIONS = [
    { id: 'feinte', titre: 'La feinte de la passeuse', tag: 'Attaque', defi: 'touche', src: ['fivb-regles', 'vc-finesse'],
      texte: () => 'Tu es passeuse à l\'avant. La réception est parfaite, près du filet. Les adversaires reculent et attendent ta passe. Il y a un trou juste derrière leur filet.',
      nous: [[5.8, 9.7, 'toi'], [1.6, 11], [4, 12.6], [2, 15], [4.5, 16], [7, 15]], eux: [[1.3, 6.9], [2.6, 8.2], [1.5, 3.2], [3.2, 1.8], [6, 2], [8, 4]], balle: [[4.5, 14], [5.8, 9.7]],
      etapes: [
        { q: 'Que fais-tu avec ce ballon ?', o: ['Je l\'envoie de l\'autre côté, en douceur, à la deuxième touche', 'Je fais ma passe comme d\'habitude, sans regarder en face', 'Je le frappe de toutes mes forces vers le fond'], ok: 0, oui: 'Comme passeuse à l\'avant, tu as le droit. Elles ne l\'attendent pas.', non: 'Regarde d\'abord en face : le trou est là, et personne ne t\'attend.' },
        { q: 'À quel moment et de quelle façon ?', o: ['Très tôt, les mains en bas, pour qu\'elles voient venir', 'En haut, mains placées comme pour passer, et je pousse au dernier instant', 'Quand le ballon est rendu à la hauteur de ma taille'], ok: 1, oui: 'Tes mains disent « passe » jusqu\'à la dernière seconde. C\'est ça, la surprise.', non: 'Plus tu es haute et plus tu attends, moins elles ont le temps de réagir.' },
        { q: 'Où l\'envoies-tu ? Touche une zone.', zones: [{ x: 4.6, y: 7.7, t: 'court, au milieu' }, { x: 1.4, y: 7.0, t: 'court, sur la joueuse de gauche' }, { x: 3.2, y: 1.9, t: 'au fond, sur une défenseuse' }], ok: 0, oui: 'Dans le trou, près du filet.', non: 'Il y a quelqu\'un là. Cherche l\'endroit vide.' }] },
    { id: 'smash', titre: 'La surprise : on te passe, tu smashes', tag: 'Attaque', defi: 'attaque', src: ['vc-attaque', 'fivb-regles'],
      texte: () => 'Tu es à l\'avant, à gauche (poste 4). ' + Nom(nomAmie()) + ' prend la deuxième touche et te monte un ballon haut. En face, on te voit comme « juste une passeuse » : aucun contre devant toi et leur défense est avancée.',
      nous: [[1.6, 11.6, 'toi'], [5.6, 10, 'amie'], [3.5, 12.8], [2, 15.5], [5, 16], [7.5, 14.5]], eux: [[6.5, 8.3], [4.6, 8.3], [2.2, 5.6], [4.5, 5.2], [6.8, 5.6], [5, 3.6]], balle: [[5.6, 10], [1.5, 9.9]],
      etapes: [
        { q: 'Quand pars-tu pour ton élan ?', o: ['Avant même que la passe parte, en courant droit au filet', 'Quand la passe est partie et que je vois où elle va : gauche, droite, gauche', 'Quand le ballon est rendu à hauteur de ma tête'], ok: 1, oui: 'Tu lis la passe, puis tu accélères. Pied gauche, grand pas du droit, le gauche se pose devant (droitière).', non: 'Trop tôt, tu te retrouves sous le ballon. Trop tard, tu n\'as plus le temps de sauter.' },
        { q: 'Où touches-tu le ballon ?', o: ['Au-dessus de la tête, un peu derrière', 'Au plus haut, bras tendu, devant mon épaule qui frappe', 'À la hauteur des yeux, bras plié'], ok: 1, oui: 'Haut et devant : c\'est là que tu vois le terrain d\'en face et que ton bras a le plus d\'allonge.', non: 'Pense « haut et devant » : bras tendu, ballon devant l\'épaule.' },
        { q: 'Leur défense est avancée. Où frappes-tu ?', zones: [{ x: 7.6, y: 1.6, t: 'au fond, coin opposé' }, { x: 4.5, y: 5.4, t: 'sur la défenseuse du milieu' }, { x: 1.6, y: 8.5, t: 'collé au filet devant toi' }], ok: 0, oui: 'En diagonale au fond : le plus long chemin, donc le plus de terrain pour que ton ballon tombe dedans.', non: 'Elles sont avancées : le fond est libre, et la diagonale te donne de la marge.' }] },
    { id: 'contre', titre: 'Cette fois, le contre est là', tag: 'Attaque', defi: 'attaque', src: ['vc-finesse'],
      texte: () => 'Même combinaison, mais elles ont compris : deux joueuses sautent au contre devant toi, et leurs défenseuses sont restées loin au fond.',
      nous: [[1.6, 10.3, 'toi'], [5.6, 10, 'amie'], [3.5, 12.8], [2, 15.5], [5, 16], [7.5, 14.5]], eux: [[1.2, 8.3], [2.4, 8.3], [1.5, 1.5], [4.5, 1.2], [7.5, 2.2], [8, 7]], balle: [[5.6, 10], [1.6, 9.9]],
      etapes: [
        { q: 'Que choisis-tu ?', o: ['Je frappe fort, droit dans le contre', 'Une balle placée, plus lente, par-dessus le contre', 'Je laisse tomber le ballon'], ok: 1, oui: 'Une attaque précise et plus lente marque autant qu\'un gros smash. Et tu gardes le même élan jusqu\'au bout.', non: 'Deux paires de mains t\'attendent : passe par-dessus plutôt qu\'à travers.' },
        { q: 'Où la déposes-tu ?', zones: [{ x: 2.6, y: 6.2, t: 'juste derrière le contre' }, { x: 4.5, y: 1.3, t: 'au fond, sur une défenseuse' }, { x: 1.8, y: 8.4, t: 'sur les mains du contre' }], ok: 0, oui: 'Juste derrière le contre : les défenseuses du fond sont trop loin.', non: 'Cherche l\'espace entre le contre et les défenseuses.' }] },
    { id: 'reception', titre: 'Le service arrive sur toi', tag: 'Manchette', defi: 'manchette', src: ['vc-manchette', 'vc-rtouche'],
      texte: () => 'Tu es à l\'arrière (poste 5). Le service vient vers toi. ' + Nom(nomAmie()) + ' est à la passe, près du filet.',
      nous: [[1.8, 14.6, 'toi'], [6, 9.8, 'amie'], [1.8, 11.4], [4.5, 12.8], [5.5, 15.8], [7.6, 13.6]], eux: [[6.5, 1], [2, 7.5], [4.5, 7.5], [7, 7.5], [2.5, 4], [6, 4]], balle: [[6.5, 1], [1.8, 14.4]],
      etapes: [
        { q: 'Comment le reçois-tu ?', o: ['En touche, les mains au front', 'En manchette, bras tendus déjà formés, derrière le ballon', 'D\'une main, pour aller plus vite'], ok: 1, oui: 'Et chez les 16 ans et moins, la réception de service en touche est interdite.', non: 'Sur un service : manchette, les deux bras, corps derrière le ballon.' },
        { q: 'À quel moment ?', o: ['Je cours encore quand je touche le ballon', 'Je suis arrêtée et placée, le contact est devant moi, entre taille et genoux', 'J\'attends qu\'il soit presque au sol'], ok: 1, oui: 'Tu te déplaces d\'abord, tu te poses, puis tu joues.', non: 'Arrive avant le ballon, arrête-toi, et joue-le devant toi.' },
        { q: 'Où l\'envoies-tu ? Touche une zone de ton côté.', zones: [{ x: 5.8, y: 10, t: 'à la passeuse, haut, près du filet' }, { x: 4.5, y: 13, t: 'au milieu du terrain, bas' }, { x: 1.5, y: 8.4, t: 'directement chez les adversaires' }], ok: 0, oui: 'Haut et vers la passeuse : elle a le temps de choisir son attaquante.', non: 'La cible de la réception, c\'est la passeuse, près du filet.' }] },
    { id: 'loin', titre: 'La réception est mauvaise', tag: 'Passe', defi: 'touche', src: ['vc-matrice-lecture', 'general'],
      texte: () => 'Tu es passeuse. La réception part loin du filet, à gauche. Tu cours dessous et tu arrives de justesse.',
      nous: [[3.2, 13.6, 'toi'], [1.4, 10.8, 'amie'], [4.5, 10.3], [7.6, 10.8], [1.6, 15.8], [6.5, 15.5]], eux: [[2, 8.2], [4.5, 8.2], [7, 8.2], [2, 3], [4.5, 2], [7, 3]], balle: [[5, 16], [3.2, 13.6]],
      etapes: [
        { q: 'Quelle passe choisis-tu ?', o: ['Une passe rapide et basse au centre', 'Une passe haute et simple vers l\'aile', 'Une feinte de l\'autre côté'], ok: 1, oui: 'Haute, elle laisse à ton attaquante le temps de se placer.', non: 'Quand tu es mal prise, joue simple et haut.' },
        { q: 'Vers qui ?', zones: [{ x: 1.3, y: 10, t: 'à l\'aile gauche, près du filet' }, { x: 7.8, y: 9.3, t: 'loin à droite, collé au filet' }, { x: 4.5, y: 8.5, t: 'sur la ligne du filet, au centre' }], ok: 0, oui: 'Le chemin le plus court et le plus sûr vers une attaquante.', non: 'Trop long ou trop serré : tu risques la faute.' }] },
    { id: 'elan', titre: 'Ballon facile en face', tag: 'Se préparer', src: ['vc-attaque', 'general'],
      texte: () => 'Tu es à l\'avant. Les adversaires ne peuvent pas attaquer : elles vont renvoyer un ballon mou. ' + Nom(nomAmie()) + ' fera la passe.',
      nous: [[2, 9.8, 'toi'], [5.6, 10.2, 'amie'], [7.8, 10.8], [2, 14.5], [4.5, 15.8], [7, 14.5]], eux: [[5, 4], [2, 7.5], [7, 7.5], [2.5, 3], [7, 2.5], [4.5, 1.2]], balle: [[5, 4], [5, 13]],
      etapes: [
        { q: 'Que fais-tu tout de suite ?', o: ['Je reste au filet à regarder', 'Je recule vers la ligne des 3 mètres pour avoir mon élan', 'Je cours chercher le ballon à l\'arrière'], ok: 1, oui: 'Sans recul, pas d\'élan. Et sans élan, pas de saut.', non: 'Ton saut se prépare avant la passe : recule.' },
        { q: 'Et tu dis quoi ?', o: ['Rien, pour garder la surprise', 'J\'appelle mon attaque, fort et tôt, à ma passeuse', 'J\'attends qu\'on me demande'], ok: 1, oui: 'Si ta passeuse ne sait pas que tu es prête, elle ne te passera pas. Ose.', non: 'Demande le ballon. C\'est comme ça qu\'on devient une fonceuse.' }] },
    { id: 'arriere', titre: 'Joueuse arrière : attention', tag: 'Règle', src: ['fivb-regles'],
      texte: () => 'Tu es à l\'arrière, mais tu es rendue devant la ligne des 3 mètres. Le ballon est haut, complètement au-dessus du filet. Il te tente.',
      nous: [[4.8, 10.4, 'toi'], [2, 10], [7.5, 10], [2, 14.5], [4.5, 15.8], [7, 14.5]], eux: [[2, 8.2], [7, 8.2], [4.5, 6.5], [2, 3], [4.5, 2], [7, 3]], balle: [[4.8, 13], [4.8, 10.2]],
      etapes: [
        { q: 'As-tu le droit de le smasher de l\'autre côté d\'ici ?', o: ['Oui, un ballon haut se smashe toujours', 'Non, c\'est une faute pour une joueuse arrière', 'Oui, si je saute très haut'], ok: 1, oui: 'D\'ici, une joueuse arrière ne peut pas envoyer de l\'autre côté un ballon entièrement plus haut que le filet.', non: 'À l\'arrière et dans la zone avant, c\'est interdit quand le ballon est entièrement au-dessus du filet.' },
        { q: 'Comment faire pour avoir le droit d\'attaquer ?', o: ['Prendre mon élan et sauter de derrière la ligne des 3 mètres', 'Toucher le filet en premier', 'Demander à l\'arbitre'], ok: 0, oui: 'Si ton saut part de derrière la ligne, tu peux attaquer.', non: 'Le point de départ du saut doit être derrière la ligne des 3 mètres.' }] },
    { id: 'service-trou', titre: 'Sers avec une idée', tag: 'Service', defi: 'service', src: ['vc-matrice', 'general'],
      texte: () => 'C\'est ton service. Les réceptionneuses sont en W. Décide avant le coup de sifflet.',
      nous: [[7.5, 17.2, 'toi'], [2, 10], [4.5, 10], [7, 10], [2, 14], [4.5, 14.5]], eux: EUX_W, balle: [[7.5, 16.6], [7.5, 17.2]],
      etapes: [
        { q: 'Quand choisis-tu ta cible ?', o: ['Pendant que le ballon est dans les airs', 'Avant de me lancer le ballon', 'Je ne choisis pas, je vise le terrain'], ok: 1, oui: 'Tu regardes, tu décides, tu respires, tu sers.', non: 'Une fois le ballon lancé, tes yeux sont sur lui.' },
        { q: 'Où sers-tu ? Touche une zone.', zones: [{ x: 3, y: 3.2, t: 'entre deux réceptionneuses' }, { x: 4.5, y: 4.4, t: 'droit sur la réceptionneuse du milieu' }, { x: 4.5, y: 8.5, t: 'collé au filet' }], ok: 0, oui: 'Entre deux joueuses : elles doivent décider qui le prend.', non: 'Vise l\'espace qui les fait hésiter, pas les bras qui attendent.' }] },
    { id: 'service-court', titre: 'Elles sont reculées', tag: 'Service', defi: 'service', src: ['vc-matrice', 'general'],
      texte: () => 'C\'est encore ton service. Cette fois, leurs réceptionneuses sont toutes reculées près de la ligne de fond.',
      nous: [[7.5, 17.2, 'toi'], [2, 10], [4.5, 10], [7, 10], [2, 14], [4.5, 14.5]], eux: [[2, 8.2], [1.5, 2], [4.5, 1.6], [7.5, 2], [3, 1], [6, 1]], balle: [[7.5, 16.6], [7.5, 17.2]],
      etapes: [
        { q: 'Où sers-tu ?', zones: [{ x: 5.8, y: 6.2, t: 'court, devant elles' }, { x: 4.5, y: 1.5, t: 'au fond, où elles sont' }, { x: 8.7, y: 0.6, t: 'dans le coin, sur la ligne' }], ok: 0, oui: 'Court : elles doivent courir vers l\'avant.', non: 'Elles sont au fond : l\'avant est libre, et viser la ligne laisse peu de marge.' }] },
    { id: 'troisieme', titre: 'Troisième touche, mal placée', tag: 'Décider', src: ['vc-finesse', 'general'],
      texte: () => 'C\'est la troisième touche. Le ballon est loin du filet, derrière toi. Tu ne peux pas prendre ton élan.',
      nous: [[4, 14, 'toi'], [6, 10.3, 'amie'], [1.8, 10.3], [2, 16], [5.5, 16], [7.8, 14]], eux: [[2, 8.3], [4.5, 8.3], [7, 8.3], [2.5, 5], [5, 5], [7.5, 5]], balle: [[4.5, 11], [4, 14.3]],
      etapes: [
        { q: 'Que fais-tu ?', o: ['Je tente le gros smash quand même', 'Je le renvoie haut et loin, avec contrôle', 'Je le laisse à quelqu\'un d\'autre'], ok: 1, oui: 'Un ballon bien placé garde ton équipe en vie. Attaquer fort, c\'est pour les bons ballons.', non: 'La troisième touche doit passer. Et il n\'y en aura pas de quatrième.' },
        { q: 'Vers où ?', zones: [{ x: 1.4, y: 1.3, t: 'loin au fond, dans un coin' }, { x: 4.5, y: 8.3, t: 'sur les joueuses au filet' }, { x: 5, y: 5, t: 'au milieu, sur une joueuse' }], ok: 0, oui: 'Loin du filet, elles auront de la difficulté à préparer leur attaque.', non: 'Ne leur donne pas un ballon facile près du filet.' }] }
  ];

  function sousNav(cur) {
    const P = [['jeu-choix', 'Le bon choix'], ['jeu-deux', 'À deux'], ['jeu-rotation', 'Rotation'], ['jeu-tactiques', 'Tactiques'], ['jeu-regles', 'Règles'], ['jeu-quiz', 'Quiz']];
    return h('nav', { class: 'subnav', 'aria-label': 'Le jeu' }, P.map(p => h('a', { class: 'chip', href: '#' + p[0], 'aria-pressed': String(p[0] === cur), style: 'text-decoration:none;color:inherit' + (p[0] === cur ? ';color:var(--paper)' : '') }, p[1])));
  }

  A.route('jeu-choix', function () {
    const fait = S.db.choix || (S.db.choix = {});
    const liste = h('div', { class: 'grid g2w' }, SITUATIONS.map((s, i) => h('a', { class: 'tile', href: '#choix-' + s.id }, h('span', { class: 'n' }, i + 1), h('span', { class: 'tag' + (fait[s.id] ? ' g' : '') }, fait[s.id] ? 'Réussi du premier coup' : s.tag), h('h3', { style: 'margin-top:8px' }, s.titre))));
    const n = SITUATIONS.filter(s => fait[s.id]).length;
    return h('div', { class: 'stack-l' }, h('div', { class: 'stack' }, sousNav('jeu-choix'), h('div', null, h('p', { class: 'hand' }, 'tu lis le terrain, tu décides'), h('h1', null, 'Le bon choix'), h('p', { class: 'lede' }, 'Des situations de match : quoi faire, à quel moment, et où envoyer le ballon. ' + n + ' sur ' + SITUATIONS.length + ' réussies du premier coup.'))), liste,
      h('p', { class: 'note' }, 'Ce sont des repères pour réfléchir. Sur le terrain, le système de ton entraîneur passe avant.'));
  });

  A.route('choix-*', function (id) {
    const i = SITUATIONS.findIndex(s => s.id === id); if (i < 0) { A.nav('jeu-choix'); return null; }
    const sc = SITUATIONS[i], svg = terrain(sc), box = h('div', { class: 'card quiz stack' });
    let k = 0, parfait = true, alive = true;
    A.onLeave(() => { alive = false; svg.stop(); });
    const jouer = () => { A.Sound.tick(); svg.fly(sc.balle[0], sc.balle[1], 1500); };
    const etape = () => {
      box.innerHTML = ''; svg.zones(null);
      if (k >= sc.etapes.length) { fin(); return; }
      const e = sc.etapes[k]; let clos = false; const fb = h('div', { class: 'stack', 'aria-live': 'polite' }), btns = [];
      box.appendChild(h('p', { class: 'eyebrow' }, 'Décision ' + (k + 1) + ' sur ' + sc.etapes.length));
      box.appendChild(h('h3', { style: 'text-transform:none;font-size:21px;line-height:1.2' }, e.q));
      const choisir = j => {
        if (clos || !alive) return;
        fb.innerHTML = '';
        if (j !== e.ok) { parfait = false; A.Sound.bad(); if (btns[j]) btns[j].classList.add('wrong'); fb.appendChild(h('p', null, 'Pas tout à fait. ' + e.non)); return; }
        clos = true; A.Sound.good(); if (btns[j]) btns[j].classList.add('right'); fb.appendChild(h('p', null, 'Oui. ' + e.oui));
        if (e.zones) { A.Sound.hit(0.8); svg.fly(sc.balle[1], [e.zones[j].x, e.zones[j].y], 850, 0.6); }
        fb.appendChild(h('button', { class: 'btn y wide', type: 'button', onclick: () => { k++; etape(); } }, k === sc.etapes.length - 1 ? 'Terminer' : 'Suivante'));
      };
      /* Ordre mélangé à chaque fois : la bonne réponse n'est jamais à la même place. */
      const ordre = (e.zones || e.o).map((x, j) => j);
      for (let m = ordre.length - 1; m > 0; m--) { const r = Math.floor(Math.random() * (m + 1)), t = ordre[m]; ordre[m] = ordre[r]; ordre[r] = t; }
      ordre.forEach((j, pos) => { const b = h('button', { class: 'ans', type: 'button', 'data-ok': j === e.ok ? '1' : null, onclick: () => choisir(j) }, e.zones ? 'ABC'[pos] + ' : ' + e.zones[j].t : e.o[j]); btns[j] = b; box.appendChild(b); });
      if (e.zones) svg.zones(ordre.map(j => e.zones[j]), pos => choisir(ordre[pos]));
      box.appendChild(fb);
    };
    const fin = () => {
      if (parfait) { S.db.choix = S.db.choix || {}; S.db.choix[sc.id] = 1; S.save(); A.Sound.win(); }
      A.gain(parfait ? 15 : 8, 'choix-' + sc.id, sc.titre);
      const suivant = SITUATIONS[(i + 1) % SITUATIONS.length];
      box.appendChild(h('h3', null, parfait ? 'Sans faute' : 'Bien joué'));
      box.appendChild(h('p', { class: 'muted' }, parfait ? 'Tu as bien lu la situation.' : 'Rejoue-la pour la réussir du premier coup.'));
      box.appendChild(h('a', { class: 'btn y wide', href: '#choix-' + suivant.id }, 'Situation suivante'));
      if (sc.defi) box.appendChild(h('a', { class: 'btn ghost wide', href: '#defi-' + sc.defi }, 'Pratiquer le moment du contact en 3D'));
      box.appendChild(h('button', { class: 'btn ghost wide', type: 'button', onclick: () => A.go() }, 'Rejouer'));
    };
    etape(); global.setTimeout(() => { if (alive) jouer(); }, 350);
    return h('div', { class: 'stack' },
      A.back('#jeu-choix', 'Le bon choix'),
      h('div', null, h('p', { class: 'hand' }, sc.tag.toLowerCase()), h('h1', null, sc.titre), h('p', { class: 'lede' }, sc.texte())),
      h('div', { class: 'player' },
        h('div', { class: 'stack' }, svg, h('div', { class: 'legende' }, h('span', { class: 'p toi' }, 'toi'), h('span', { class: 'p am' }, nomAmie()), h('span', { class: 'p nous' }, 'ton équipe'), h('span', { class: 'p eux' }, 'adversaires')), h('button', { class: 'btn ghost sm wide', type: 'button', onclick: jouer }, 'Revoir le ballon')),
        h('div', { class: 'stack' }, box, A.srcLine(sc.src))));
  });

  /* ---------- Pratique à deux ---------- */
  /* besoin : zones du corps qui doivent être en forme pour faire l'exercice. */
  const EXERCICES = [
    { id: 'manchette', titre: 'Reçois et place', besoin: ['main', 'poignet', 'epaule'], unite: 'ballons dans la cible, sur 10',
      but: 'Une réception haute qui arrive à la passeuse.', sc: { titre: 'Reçois et place', nous: [[2.5, 14.5, 'toi'], [6, 10, 'amie']], eux: [], balle: [[6, 10], [2.5, 14.5]] },
      pas: a => [a + ' lance le ballon par en dessous vers toi.', 'Tu le renvoies en manchette, haut, vers elle.', 'La cible : elle n\'a pas à faire plus d\'un pas.', 'Après 10, changez de rôle.'] },
    { id: 'elan', titre: 'L\'élan sans ballon', besoin: ['cheville', 'genou', 'dos'], unite: 'élans propres, sur 10',
      but: 'Gauche, droite, gauche, et retomber sur deux pieds (droitière).', sc: { titre: 'L\'élan', nous: [[2, 12.2, 'toi'], [2, 9.8]], eux: [], balle: [[2, 12.2], [2, 9.8]] },
      pas: a => ['Pars à la ligne des 3 mètres.', 'Pas gauche, grand pas droit, le gauche se pose devant.', 'Tes deux bras montent, puis tu retombes en douceur sur deux pieds.', a + ' regarde tes pieds et te dit ce qu\'elle voit. Puis inversez.'] },
    { id: 'frappe', titre: 'La frappe sans saut', besoin: ['main', 'poignet', 'epaule'], unite: 'frappes dans la cible, sur 10',
      but: 'Toucher le ballon haut, devant l\'épaule.', sc: { titre: 'La frappe', nous: [[2, 11.8, 'toi'], [5.5, 9.9, 'amie']], eux: [], balle: [[2, 11.8], [7.5, 3]] },
      pas: a => ['Debout, lance-toi le ballon devant ton épaule.', 'Frappe par-dessus la corde, bras tendu, vers une cible.', a + ' te dit si le contact était haut et devant.', 'Commence doucement : la précision avant la force.'] },
    { id: 'smash', titre: 'Elle passe, tu smashes', besoin: ['main', 'poignet', 'epaule', 'cheville', 'genou', 'dos'], unite: 'attaques dans le terrain, sur 10',
      but: 'La combinaison surprise : ton élan après sa passe.', sc: { titre: 'Elle passe, tu smashes', nous: [[1.6, 12, 'toi'], [5.6, 10, 'amie']], eux: [], balle: [[5.6, 10], [1.6, 9.9]] },
      pas: a => [a + ' se place près du filet, au centre droit.', 'Elle te monte un ballon haut vers la gauche.', 'Tu attends que la passe parte, puis tu prends ton élan.', 'Au début, attrape le ballon au plus haut point. Quand c\'est facile, frappe-le.'] },
    { id: 'inverse', titre: 'Tu passes, elle smashe', besoin: ['main', 'poignet'], unite: 'passes frappables, sur 10',
      but: 'Une passe haute, toujours au même endroit.', sc: { titre: 'Tu passes, elle smashe', nous: [[5.6, 10, 'toi'], [1.6, 12, 'amie']], eux: [], balle: [[5.6, 10], [1.6, 9.9]] },
      pas: a => ['Tu es à la passe, ' + a + ' à l\'aile.', 'Envoie-toi le ballon ou fais-le lancer, puis passe haut à gauche.', 'La cible : elle le touche sans ajuster son élan.', 'Pendant ses élans, regarde ses pieds et encourage-la.'] },
    { id: 'choix', titre: 'Smash ou balle placée', besoin: ['main', 'poignet', 'epaule', 'cheville', 'genou', 'dos'], unite: 'bons choix, sur 10',
      but: 'Décider au dernier moment, comme en match.', sc: { titre: 'Smash ou balle placée', nous: [[1.6, 12, 'toi'], [5.6, 10, 'amie']], eux: [[2, 8.2, '?'], [6.5, 2.5]], balle: [[5.6, 10], [1.6, 9.9]] },
      pas: a => [a + ' te passe le ballon, puis elle lève les bras… ou pas.', 'Bras levés : c\'est le contre, tu places le ballon derrière.', 'Bras baissés : tu frappes loin au fond.', 'Puis inversez les rôles.'] }
  ];
  /* Nos automatismes : des habitudes communes, qui reviennent en match sans y penser.
     « equipe » dit à quoi elles servent quand les deux ne sont pas sur le terrain en même temps. */
  const AUTOMATISMES = [
    { id: 'a-appel', titre: '« J\'ai ! » avant le ballon', besoin: ['main', 'poignet', 'epaule'], unite: 'ballons appelés à voix haute, sur 10',
      but: 'Une seule le réclame, tôt et fort. L\'autre se place pour la suite.', equipe: 'Ça sert avec toutes tes coéquipières.', src: ['fivb-mhp', 'general'],
      sc: { titre: 'Qui prend le ballon', nous: [[3, 13.5, 'toi'], [6, 13.5, 'amie']], eux: [[4.5, 4]], balle: [[4.5, 4], [4.6, 13]] },
      pas: a => ['Une troisième personne lance entre vous deux, de plus en plus vite. Sans troisième personne : côte à côte, renvoyez le ballon sur un mur.', 'Celle qui le prend crie « j\'ai ! » avant de le toucher.', 'Si la passeuse prend le premier ballon, c\'est l\'autre qui fait la passe.', 'Sans appel clair, le ballon ne compte pas.'] },
    { id: 'a-centre', titre: 'La balle au centre', besoin: ['main', 'poignet', 'epaule'], unite: 'balles jouables en haut pour la centrale, sur 10',
      but: 'Votre connexion : la centrale appelle, la passeuse monte une balle haute.', equipe: 'Pour les manches où vous êtes ensemble.', src: ['usav-habitudes', 'berg', 'general'],
      sc: { titre: 'La balle au centre', nous: [[5.8, 9.9, 'toi'], [4.3, 12.4, 'amie']], eux: [], balle: [[5.8, 9.9], [4.5, 10]] },
      pas: a => [a + ' part de la ligne des 3 mètres et crie « centre ! ».', 'Avant de passer, regarde où elle est et si elle est à temps.', 'Monte une balle haute, à environ un pas de la corde.', 'D\'abord elle l\'attrape le plus haut possible, bras tendu ; ensuite elle la pousse, puis elle la frappe.', 'Dans le doute, plus haut : une balle haute se joue encore, une balle trop basse finit dans le filet.'] },
    { id: 'a-contre', titre: 'Le contre à deux', besoin: ['cheville', 'genou', 'epaule', 'dos'], unite: 'contres fermés sans vous toucher, sur 10',
      but: 'La passeuse à droite, la centrale vient fermer à côté d\'elle.', equipe: 'Quand vous êtes au filet ensemble. Retomber chacune à sa place vaut avec n\'importe qui.', src: ['usav-habitudes', 'fivb-chevilles', 'general'],
      sc: { titre: 'Le contre à deux', nous: [[7.4, 9.7, 'toi'], [4.6, 9.7, 'amie']], eux: [[7, 7.9]], balle: [[7, 6], [7.1, 8.9]] },
      pas: a => ['Tu te places devant l\'attaquante imaginaire. ' + a + ' part du centre.', 'D\'abord sans sauter : elle vient en pas chassés ou croisés et s\'arrête à côté de toi, sans te toucher.', 'Quand c\'est précis, un petit saut ensemble, les mains devant vous, sans pencher vers l\'autre.', 'Chacune retombe sur ses deux pieds, à sa place : les entorses au filet arrivent surtout quand on retombe sur le pied d\'une autre.'] },
    { id: 'a-service', titre: 'Son service, ta réception', besoin: ['main', 'poignet', 'epaule'], unite: 'bons échanges : service dans la cible et réception haute, sur 10',
      but: 'L\'une travaille un service bas et précis, l\'autre sa manchette. Puis on inverse.', equipe: 'Chacune progresse, même pour des manches différentes.', src: ['zetou', 'vc-service', 'vc-manchette', 'general'],
      sc: { titre: 'Service et réception', nous: [[2.2, 1.3, 'amie'], [5.8, 14, 'toi']], eux: [], balle: [[2.2, 1.3], [5.8, 14]] },
      pas: a => [a + ' choisit sa cible, dit ses trois mots, puis sert.', 'La serveuse vise d\'abord dedans, ensuite plus bas. Plus vite seulement quand celle qui reçoit est à l\'aise.', 'En manchette : mains jointes, les deux pouces côte à côte pointés vers le sol.', 'Après 10 services, changez de rôle.'] },
    { id: 'a-reaction', titre: 'Prêtes, puis miroir', besoin: ['cheville', 'genou'], unite: 'gestes copiés sans retard, sur 10',
      but: 'La même position prête avant chaque point, et des pieds qui partent vite.', equipe: 'La position prête se prend à chaque point, avec n\'importe qui.', src: ['usav-habitudes', 'mancini', 'general'],
      sc: { titre: 'Miroir', nous: [[4.5, 13.6, 'toi'], [4.5, 11.4, 'amie']], eux: [], balle: [[4.5, 11.4], [4.5, 13.6]] },
      pas: a => ['Face à face, à deux mètres. Position prête : genoux pliés, sur l\'avant des pieds, yeux sur l\'autre.', a + ' mène : un pas ou un geste (manchette, touche, contre), et tu copies tout de suite.', 'Après 30 secondes, inversez.', 'Ou bien : côte à côte devant la tablette, faites « Réflexes à l\'écran » en essayant de partir en même temps.'] },
    { id: 'a-apres', titre: 'Après un raté : « prochain ! »', besoin: [], unite: 'ratés suivis du geste, sur 10',
      but: 'Le même petit geste à chaque erreur, la tienne ou la sienne.', equipe: 'Propose-le à toute l\'équipe.', src: ['usav-mental', 'vc-personne', 'contact'],
      sc: null,
      pas: () => ['Tapez-vous dans la main, surtout après un raté.', 'Une longue expiration.', 'Dites « prochain ! » et reprenez la position prête.', 'Pas de reproche : on parle seulement du prochain ballon.', 'Choisissez ensemble votre geste et votre mot, et gardez-les.'] }
  ];

  const ZONE_MOT = { main: 'à la main ou à un doigt', poignet: 'au poignet', epaule: 'à l\'épaule', cheville: 'à la cheville', genou: 'au genou', dos: 'au dos', tete: 'à la tête' };
  const gene = (ex, z) => z.tete ? 'tete' : ex.besoin.filter(k => z[k])[0];
  const BONNES = 3; /* journées à 8 sur 10 ou plus pour dire qu'un réflexe est acquis */
  let onglet = 'auto';

  A.route('jeu-deux', function () {
    const champ = h('input', { type: 'text', maxlength: 24, value: amie(), placeholder: 'Son prénom', autocomplete: 'off' });
    champ.addEventListener('change', () => { S.db.amie = champ.value.trim(); S.save(); A.go(); });
    const z = S.zonesMenagees(), a = nomAmie();
    const log = S.db.deux || (S.db.deux = []);
    const corps = h('div', { class: 'stack-l' });
    let vivants = [];
    const arreter = () => { vivants.forEach(v => { v.svg.stop(); global.clearTimeout(v.timer); }); vivants = []; };
    A.onLeave(arreter);

    const carte = (ex, i) => {
      const bloque = gene(ex, z), dern = log.filter(x => x.id === ex.id).slice(-1)[0], auto = ex.id.indexOf('a-') === 0;
      const acquis = () => new Set(log.filter(x => x.id === ex.id && x.n >= 8).map(x => x.d)).size;
      const etatTxt = () => acquis() >= BONNES ? 'Réflexe acquis' : acquis() + '/' + BONNES + ' journées';
      const jauge = auto ? h('span', { class: 'tag' + (acquis() >= BONNES ? ' g' : '') }, etatTxt()) : null;
      let svg = null, rejouer = null;
      if (ex.sc) {
        svg = terrain(ex.sc); rejouer = () => svg.fly(ex.sc.balle[0], ex.sc.balle[1], 1500);
        vivants.push({ svg, timer: global.setTimeout(rejouer, 500 + i * 120) });
      }
      let score = dern ? dern.n : 7;
      const val = h('b', { class: 'big' }, String(score));
      const bouge = d => { score = Math.max(0, Math.min(10, score + d)); val.textContent = String(score); A.Sound.tick(); };
      const info = h('p', { class: 'src' }, dern ? 'Dernière fois : ' + dern.n + ' sur 10, le ' + S.fmt(dern.d, true) : 'Pas encore noté.');
      const noter = () => {
        log.push({ d: S.today(), id: ex.id, n: score }); if (log.length > 400) log.shift(); S.save(); info.textContent = 'Noté : ' + score + ' sur 10.';
        if (jauge) { jauge.textContent = etatTxt(); jauge.className = 'tag' + (acquis() >= BONNES ? ' g' : ''); }
        A.gain(10, 'deux-' + ex.id, ex.titre);
      };
      const pas = h('ul', null, ex.pas(a).map((t, k) => h('li', null, k === 0 ? Nom(t) : t)));
      return h('div', { class: 'card stack' },
        h('div', { class: 'between' }, h('h3', null, (i + 1) + '. ' + ex.titre), bloque ? h('span', { class: 'tag r' }, 'À éviter') : jauge),
        h('p', { class: 'muted' }, ex.but),
        ex.equipe ? h('p', { class: 'src' }, ex.equipe) : null,
        bloque ? h('p', { class: 'note warn' }, 'Tu as noté une gêne ' + ZONE_MOT[bloque] + '. Laisse cet exercice de côté tant que ça fait mal, et parles-en à un adulte.') : null,
        h('details', { class: 'd' }, h('summary', null, 'Comment le faire'), h('div', { class: 'stack' }, svg, svg ? h('button', { class: 'btn ghost sm', type: 'button', onclick: rejouer }, 'Revoir le ballon') : null, pas, ex.src ? A.srcLine(ex.src) : null)),
        bloque ? null : h('div', { class: 'stack' }, h('p', { class: 'eyebrow' }, ex.unite),
          h('div', { class: 'row' }, h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': 'Un de moins', onclick: () => bouge(-1) }, '−'), val, h('button', { class: 'btn ghost sm', type: 'button', 'aria-label': 'Un de plus', onclick: () => bouge(1) }, '+'),
            h('button', { class: 'btn sm', type: 'button', onclick: noter }, 'Noter')), info));
    };

    /* Ce que chacune veut travailler : écrit par elles, gardé sur cet appareil seulement. */
    const forces = () => {
      const duo = S.db.duo || (S.db.duo = { moi: {}, amie: {} });
      const colonne = (qui, titre, libelles) => h('div', { class: 'card stack' }, h('h3', null, titre), libelles.map(l => {
        const t = h('textarea', { maxlength: 140, rows: 2, placeholder: l[2] }, (duo[qui] || {})[l[0]] || '');
        t.addEventListener('change', () => { (duo[qui] || (duo[qui] = {}))[l[0]] = t.value.trim(); S.save(); });
        return h('label', { class: 'f' }, l[1], t);
      }));
      return h('div', { class: 'stack' },
        h('p', { class: 'muted' }, 'Chacune écrit sa colonne. Se connaître et dire à l\'autre ce qui aide, c\'est la base d\'un bon duo. Relisez-les avant de pratiquer.'),
        h('div', { class: 'grid g2w' },
          colonne('moi', 'Moi', [['force', 'Ma force', 'Ex. : mes passes'], ['travail', 'Ce que je travaille', 'Ex. : ma réception'], ['aide', 'Quand je rate, aide-moi en…', 'Ex. : me dire « prochain »']]),
          colonne('amie', Nom(a), [['force', 'Sa force', 'Elle l\'écrit elle-même'], ['travail', 'Ce qu\'elle travaille', 'Elle l\'écrit elle-même'], ['aide', 'Quand elle rate, elle aime que tu…', 'Elle l\'écrit elle-même']])),
        h('p', { class: 'src' }, 'Ces réponses restent sur cet appareil.'),
        A.srcLine(['fivb-mhp']));
    };

    const montage = () => h('div', { class: 'card stack' }, h('h3', null, 'Le montage'), A.ul(['Un gymnase, ou un endroit assez haut et dégagé.', 'Une corde ou un élastique entre deux supports solides, à 2,15 m (filet benjamin).', 'Une marque au sol à 3 mètres de la corde : le départ de ton élan.', 'Un cerceau ou un chandail par terre comme cible.']),
      h('p', { class: 'note warn' }, 'Avant : échauffement, surtout chevilles, épaules et doigts. Peu de sauts, bien faits : on arrête quand la technique se dégrade ou si quelque chose fait mal.'),
      h('a', { class: 'btn y', href: '#seance-ech' }, 'Faire l\'échauffement'));

    const dessiner = () => {
      arreter(); corps.innerHTML = '';
      const ajoute = x => corps.appendChild(x);
      if (onglet === 'forces') { ajoute(forces()); return; }
      if (onglet === 'auto') {
        ajoute(h('p', { class: 'muted' }, 'Six habitudes à deux. Choisissez-en deux ou trois par pratique, toujours faites pareil. Quand vous avez 8 sur 10 ou plus à trois journées différentes, c\'est acquis.'));
        ajoute(h('div', { class: 'grid g2w' }, AUTOMATISMES.map(carte)));
      } else {
        ajoute(h('p', { class: 'muted' }, 'De la réception jusqu\'à l\'attaque surprise. Faites-les dans l\'ordre, environ 30 minutes.'));
        ajoute(h('div', { class: 'grid g2w' }, EXERCICES.map(carte)));
        ajoute(h('p', { class: 'note' }, 'Être passeuse ne t\'empêche pas d\'attaquer quand tu es à l\'avant. Dis à ton entraîneur que tu travailles ton attaque : c\'est lui qui choisit les combinaisons en match.'));
        ajoute(A.srcLine(['vc-attaque', 'vc-manchette', 'vc-finesse']));
      }
      ajoute(montage());
    };
    dessiner();

    return h('div', { class: 'stack-l' },
      h('div', { class: 'stack' }, sousNav('jeu-deux'), h('div', null, h('p', { class: 'hand' }, 'l\'une aide l\'autre'), h('h1', null, 'Pratique à deux'), h('p', { class: 'lede' }, 'Des réflexes communs qui reviennent en match, et les bases de la combinaison passeuse et attaquante.'))),
      h('div', { class: 'card stack' }, h('label', { class: 'f' }, 'Avec qui pratiques-tu ?', champ), h('p', { class: 'src' }, 'Le prénom reste sur cet appareil.')),
      A.chips([['auto', 'Nos automatismes'], ['bases', 'Les bases'], ['forces', 'Nos forces']], onglet, v => { onglet = v; dessiner(); }),
      corps);
  });

  /* ---------- Mes photos : gardées dans l'appareil (IndexedDB), jamais envoyées ---------- */
  const CATS = [['service', 'Service'], ['manchette', 'Manchette'], ['passe', 'Passe'], ['attaque', 'Attaque'], ['autre', 'Autre']];
  const REGARDE = {
    service: ['Pied opposé à ton bras qui frappe devant.', 'Lancer court et devant toi.', 'Bras tendu au contact, poids vers l\'avant.'],
    manchette: ['Genoux pliés, pieds plus larges que les épaules.', 'Mains libres devant toi (pas sur les genoux) quand le service part.', 'Bras tendus, contact sur les avant-bras, devant le corps.'],
    passe: ['Pieds sous le ballon, corps vers la cible.', 'Mains au-dessus du front.', 'Bras et jambes poussent en même temps.'],
    attaque: ['Deux bras qui montent pour le saut.', 'Contact haut et devant l\'épaule.', 'Retombée sur deux pieds, genoux souples.'],
    autre: ['Qu\'est-ce que tu faisais bien ici ?', 'Qu\'est-ce que tu changerais ?']
  };
  const DB = {
    db: null,
    open() { if (this.db) return Promise.resolve(this.db); return new Promise((res, rej) => { if (!global.indexedDB) { rej(new Error('indisponible')); return; } const q = global.indexedDB.open('deuxieme-touche-photos', 1); q.onupgradeneeded = () => q.result.createObjectStore('p', { keyPath: 'id' }); q.onsuccess = () => { this.db = q.result; this.db.onversionchange = () => { this.db.close(); this.db = null; }; res(this.db); }; q.onerror = () => rej(q.error); }); },
    tx(mode, fn) { return this.open().then(db => new Promise((res, rej) => { const t = db.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = () => res(r && r.result); t.onerror = t.onabort = () => rej(t.error); })); },
    all() { return this.tx('readonly', s => s.getAll()); }, put(o) { return this.tx('readwrite', s => s.put(o)); }, del(id) { return this.tx('readwrite', s => s.delete(id)); },
    wipe() { if (this.db) { this.db.close(); this.db = null; } try { global.indexedDB.deleteDatabase('deuxieme-touche-photos'); } catch (e) { /* rien */ } }
  };
  global.DT_PHOTOS = DB;
  /* Date tirée du nom du fichier (20260118_103512.jpg), sinon date du fichier. */
  function dateDe(f) { const m = String(f.name).match(/(20\d\d)[-_]?(0[1-9]|1[0-2])[-_]?([0-2]\d|3[01])/); return m ? m[1] + '-' + m[2] + '-' + m[3] : S.iso(new Date(f.lastModified || Date.now())); }
  function reduire(file) {
    return new Promise((res, rej) => {
      const url = global.URL.createObjectURL(file), img = new global.Image();
      img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); global.URL.revokeObjectURL(url); c.toBlob(b => b ? res(b) : rej(new Error('image')), 'image/jpeg', 0.85); };
      img.onerror = () => { global.URL.revokeObjectURL(url); rej(new Error('image')); };
      img.src = url;
    });
  }

  A.route('moi-photos', function () {
    let cat = 'service', filtre = 'tout', photos = [], choisies = [], alive = true; const urls = [];
    const libere = () => { urls.splice(0).forEach(u => global.URL.revokeObjectURL(u)); };
    A.onLeave(() => { alive = false; libere(); });
    const status = h('p', { class: 'src', role: 'status' }), galerie = h('div', { class: 'photogrid' }), compare = h('div'), detail = h('div');
    const input = h('input', { type: 'file', accept: 'image/*', multiple: true });
    const nomCat = c => CATS.filter(x => x[0] === c)[0][1];
    const url = p => { const u = global.URL.createObjectURL(p.blob); urls.push(u); return u; };
    const dessine = () => {
      libere(); galerie.innerHTML = ''; compare.innerHTML = ''; detail.innerHTML = '';
      const vis = photos.filter(p => filtre === 'tout' || p.cat === filtre).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0);
      if (!vis.length) galerie.appendChild(h('p', { class: 'empty' }, photos.length ? 'Aucune photo dans cette catégorie.' : 'Aucune photo pour l\'instant.'));
      vis.forEach(p => { const b = h('button', { type: 'button', class: 'photo', 'aria-pressed': String(choisies.indexOf(p.id) >= 0), 'aria-label': nomCat(p.cat) + ', ' + S.fmt(p.d) }, h('img', { src: url(p), alt: '' }), h('span', null, nomCat(p.cat) + ' · ' + S.fmt(p.d)));
        b.addEventListener('click', () => { const i = choisies.indexOf(p.id); if (i >= 0) choisies.splice(i, 1); else { choisies.push(p.id); if (choisies.length > 2) choisies.shift(); } A.Sound.tick(); dessine(); }); galerie.appendChild(b); });
      const sel = choisies.map(id => photos.filter(p => p.id === id)[0]).filter(Boolean).sort((a, b) => a.d < b.d ? -1 : 1);
      if (!sel.length) return;
      compare.appendChild(h('div', { class: 'card stack' }, h('h3', null, sel.length === 2 ? 'Avant et après' : 'Ta photo'),
        h('div', { class: sel.length === 2 ? 'grid g2' : 'grid' }, sel.map(p => h('figure', { style: 'margin:0' }, h('img', { class: 'grande', src: url(p), alt: '' }), h('figcaption', { class: 'src' }, S.fmt(p.d)),
          h('button', { class: 'btn y sm', type: 'button', onclick: () => { A.aAnalyser = { blob: p.blob, cat: p.cat }; A.nav('moi-video'); } }, 'Analyser ma position')))),
        h('p', { class: 'eyebrow' }, 'Regarde'), A.ul(REGARDE[sel[sel.length - 1].cat]),
        sel.length === 1 ? h('p', { class: 'src' }, 'Touche une deuxième photo pour les comparer.') : null,
        (() => { let arme = false; const b = h('button', { class: 'btn ghost sm', type: 'button' }, sel.length === 2 ? 'Retirer ces deux photos' : 'Retirer cette photo'); b.addEventListener('click', () => { if (!arme) { arme = true; b.textContent = 'Toucher encore pour retirer'; return; } Promise.all(sel.map(p => DB.del(p.id))).then(() => { photos = photos.filter(p => choisies.indexOf(p.id) < 0); choisies = []; dessine(); }); }); return b; })()));
    };
    input.addEventListener('change', () => {
      const fs = Array.from(input.files || []); if (!fs.length) return;
      let ok = 0, rate = 0; status.textContent = 'Ajout en cours…';
      fs.reduce((chaine, f, i) => chaine.then(() => reduire(f).then(blob => { const o = { id: Date.now() + '-' + i + '-' + Math.random().toString(36).slice(2, 6), cat, d: dateDe(f), blob }; return DB.put(o).then(() => { photos.push(o); ok++; }); }).catch(() => { rate++; })), Promise.resolve())
        .then(() => { if (!alive) return; status.textContent = ok + ' photo(s) ajoutée(s)' + (rate ? ', ' + rate + ' illisible(s) ou espace insuffisant' : '') + '.'; input.value = ''; dessine(); if (ok) A.gain(5, 'photos', 'photos ajoutées'); });
    });
    DB.all().then(r => { if (!alive) return; photos = r || []; dessine(); }).catch(() => { status.textContent = 'Cet appareil ne permet pas de garder des photos ici. Ouvre l\'appli installée sur ta tablette.'; input.disabled = true; });
    return h('div', { class: 'stack-l' },
      h('div', { class: 'stack' }, A.back('#moi', 'Moi'), h('div', null, h('p', { class: 'hand' }, 'regarde ton chemin'), h('h1', null, 'Mes photos'), h('p', { class: 'lede' }, 'Range tes photos par geste et compare-les d\'une année à l\'autre.'))),
      h('div', { class: 'card stack' }, h('p', { class: 'eyebrow' }, '1. Quel geste ?'), A.chips(CATS, cat, c => { cat = c; }, { label: 'Geste à ajouter' }), h('p', { class: 'eyebrow' }, '2. Choisis les photos'), h('label', { class: 'f' }, 'Depuis ton appareil', input), status, h('p', { class: 'src' }, 'Les photos restent sur cet appareil : rien n\'est envoyé sur Internet. Elles ne sont pas dans la copie de sauvegarde.')),
      h('div', { class: 'stack' }, A.chips([['tout', 'Tout']].concat(CATS), filtre, c => { filtre = c; dessine(); }, { label: 'Filtrer', cls: 'scroll' }), compare, detail, galerie));
  });
})(window);
