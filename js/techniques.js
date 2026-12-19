/* Deuxième touche : les techniques.
   Points techniques reformulés à partir des fiches d'habiletés de Volleyball Canada (voir Sources).
   Les images clés pilotent la joueuse 3D : positions en mètres, angles en degrés.
   Repère : la joueuse regarde vers +Z ; sa gauche est +X, sa droite est -X. Les fiches décrivent une droitière. */
(function (global) {
  'use strict';
  const VIEWS = (o) => Object.assign({
    trois: { theta: 38, phi: 76, radius: 3.9 }, face: { theta: 0, phi: 82, radius: 3.8 },
    profil: { theta: -90, phi: 84, radius: 3.8 }, dos: { theta: 180, phi: 78, radius: 4.0 }, dessus: { theta: 180, phi: 10, radius: 4.4 }
  }, o || {});

  /* ------------------------------------------------------------------ MANCHETTE */
  const manchette = {
    id: 'manchette', nom: 'Manchette', sous: 'Réception de service', groupe: 'base',
    resume: 'Tu reçois le service sur tes avant-bras et tu envoies le ballon haut vers ta passeuse.',
    src: 'vc-manchette', dur: 2.1, focusY: 0.9, arrow: true,
    court: { c: [0, 4.4], ax: 'x', h: 2.15 },
    ball: { tc: 0.96, tr: 0.96, hits: [0.96], path: [{ t: -0.24, p: [0.3, 2.05, 13.0] }, { t: 0.96, a: 'plat' }, { t: 2.31, p: [-1.85, 2.25, 3.4] }] },
    views: VIEWS({ mains: { theta: 52, phi: 60, radius: 1.45, focus: 'hands' } }),
    keys: [
      { t: 0, pel: [0, 0.70, -0.10], rot: [0, 8, 0], sp: [22, 0, 0], shrug: 0, prot: 0, fL: [0.26, 0, 8, 0, 0], fR: [-0.26, 0, -8, 0, 0], H: { m: 'free', w: [0.20, -0.18, 0.43], shape: 'relax' } },
      { t: 0.28, pel: [0, 0.70, -0.10] },
      { t: 0.34, pel: [-0.05, 0.705, -0.10], fR: [-0.38, 0.01, -8, 0, 0.04] },
      { t: 0.40, pel: [-0.12, 0.70, -0.10], fR: [-0.50, 0.02, -8, 0, 0] },
      { t: 0.46, pel: [-0.18, 0.705, -0.09], fL: [0.14, 0, 8, 0, 0.035] },
      { t: 0.52, pel: [-0.24, 0.70, -0.09], fL: [0.02, 0, 8, 0, 0] },
      { t: 0.58, pel: [-0.30, 0.705, -0.08], fR: [-0.61, 0.06, -8, 0, 0.04] },
      { t: 0.64, pel: [-0.36, 0.70, -0.07], fR: [-0.71, 0.10, -8, 0, 0] },
      { t: 0.70, pel: [-0.41, 0.70, -0.06], fL: [-0.09, -0.02, 8, 0, 0.035], H: { m: 'free', w: [0.14, -0.22, 0.42], shape: 'relax' } },
      { t: 0.76, pel: [-0.45, 0.69, -0.06], fL: [-0.19, -0.04, 8, 0, 0], prot: 0.02, H: { m: 'free', w: [0.07, -0.27, 0.42], shape: 'relax' } },
      { t: 0.86, pel: [-0.45, 0.68, -0.06], sp: [22, -4, 0], prot: 0.05, H: { m: 'plat', pitch: 46, yaw: -6 } },
      { t: 0.96, pel: [-0.45, 0.71, -0.03], sp: [20, -6, 0], shrug: 0.025, fL: [-0.19, -0.04, 8, 8, 0], fR: [-0.71, 0.10, -8, 8, 0], H: { m: 'plat', pitch: 38, yaw: -9 } },
      { t: 1.12, pel: [-0.45, 0.75, 0.0], shrug: 0.03, fL: [-0.19, -0.04, 8, 14, 0], fR: [-0.71, 0.10, -8, 14, 0], H: { m: 'plat', pitch: 31, yaw: -10 } },
      { t: 1.5, pel: [-0.45, 0.72, -0.07], sp: [22, 0, 0], shrug: 0, prot: 0, fL: [-0.19, -0.04, 8, 0, 0], fR: [-0.71, 0.10, -8, 0, 0], H: { m: 'free', w: [0.20, -0.18, 0.43], shape: 'relax' } },
      { t: 2.1, pel: [-0.45, 0.72, -0.07] }
    ],
    steps: [
      { t: 0.12, titre: 'Position de base', vue: 'trois',
        points: ['Pieds un peu plus larges que tes épaules.', 'Genoux pliés, tronc légèrement penché vers l\'avant.', 'Bras détendus devant toi, décollés du corps.', 'Épaules face à la serveuse.'],
        labels: [{ a: 'knL', txt: 'genoux pliés' }, { a: 'wrR', txt: 'bras devant, détendus' }] },
      { t: 0.55, titre: 'Lis le service, puis déplace-toi', vue: 'face',
        points: ['Regarde la serveuse et trouve vite où va le ballon.', 'Déplace-toi pour te placer derrière le ballon.', 'Pendant le déplacement, ton corps reste à la même hauteur : tu ne montes pas, tu ne descends pas.', 'Termine avec le pied le plus proche de ta cible devant l\'autre.'],
        labels: [{ a: 'head', txt: 'tête à la même hauteur' }, { a: 'hipC', txt: 'derrière le ballon', dy: 40 }] },
      { t: 0.86, titre: 'Forme ton plateau', vue: 'mains',
        points: ['Bras tendus, épaules détendues.', 'Tes épaules sont tournées vers ta cible.', 'L\'angle de ton plateau est crucial.'],
        labels: [{ a: 'platform', txt: 'angle du plateau' }, { a: 'elL', txt: 'bras tendus' }] },
      { t: 0.96, titre: 'Contact', vue: 'profil',
        points: ['Le ballon touche tes deux avant-bras, juste au-dessus des poignets.', 'Ton tronc penche un peu vers ta cible.', 'Ton poids passe sur la plante de tes pieds.', 'Tes bras montent un peu vers le haut et l\'avant : tes épaules se soulèvent vers tes oreilles.'],
        labels: [{ a: 'platform', txt: 'au-dessus des poignets' }, { a: 'shR', txt: 'épaules qui montent' }] },
      { t: 1.14, titre: 'Accompagne le ballon', vue: 'trois',
        points: ['Tes bras et ton corps suivent le ballon vers la cible.', 'Sur un service très rapide, ce geste peut ne pas se produire.'],
        labels: [{ a: 'handsMid', txt: 'vers la cible' }, { a: 'target', txt: 'ta passeuse' }] }
    ],
    surveille: ['Coudes pliés au contact, au lieu des bras tendus.', 'Contact sur les mains ou les poignets, au lieu des avant-bras.', 'Jambes raides, au lieu des genoux pliés.', 'Monter ou descendre pendant le déplacement.'],
    eval: [
      ['m1', 'Je suis prête avant le service : genoux pliés, bras devant moi.', 0], ['m2', 'Je trouve vite où va le ballon.', 1],
      ['m3', 'Je me place derrière le ballon avant de le toucher.', 1], ['m4', 'Je me déplace sans monter ni descendre.', 1],
      ['m5', 'Mes bras sont tendus et mes épaules restent détendues.', 2], ['m6', 'Je touche le ballon sur les avant-bras, juste au-dessus des poignets.', 3],
      ['m7', 'J\'oriente mon plateau vers ma cible.', 3], ['m8', 'Mon ballon arrive haut et près de la passeuse.', 4]
    ]
  };

  /* ------------------------------------------------------------------ TOUCHE */
  const toucheKeysDebut = [
    { t: 0, pel: [0, 0.79, -0.45], rot: [22, 4, 0], sp: [8, 6, 0], shrug: 0, fL: [0.14, -0.50, 25, 0, 0], fR: [-0.13, -0.42, 5, 0, 0], H: { m: 'free', w: [0.17, -0.30, 0.25], shape: 'relax' } },
    { t: 0.22, pel: [0, 0.79, -0.32], rot: [16, 5, 0], fL: [0.13, -0.25, 10, 0, 0.05], L: { m: 'free', w: [0.19, -0.30, 0.12], shape: 'relax' }, R: { m: 'free', w: [0.17, -0.25, 0.30], shape: 'relax' } },
    { t: 0.40, pel: [0, 0.78, -0.18], rot: [8, 5, 0], fL: [0.13, -0.08, 5, 0, 0], fR: [-0.13, -0.35, 0, 22, 0.03], L: { m: 'free', w: [0.17, -0.24, 0.30], shape: 'relax' }, R: { m: 'free', w: [0.19, -0.30, 0.12], shape: 'relax' } },
    { t: 0.58, pel: [0, 0.765, -0.03], rot: [0, 4, 0], sp: [5, 0, 0], fR: [-0.14, 0.10, -2, 0, 0], H: { m: 'free', w: [0.15, -0.04, 0.30], shape: 'spread', pole: [0.9, -0.5, 0.1] } },
    { t: 0.74, pel: [0, 0.755, 0], sp: [4, 0, 0], H: { m: 'ball', o: [0, 0.31, 0.16] } },
    { t: 0.92, pel: [0, 0.745, 0] },
    { t: 1.0, pel: [0, 0.745, 0] }
  ];
  const touche = {
    id: 'touche', nom: 'Touche', sous: 'Passe haute de la passeuse', groupe: 'base',
    resume: 'Ton geste de passeuse : tu te places sous le ballon et tu l\'envoies haut à ton attaquante.',
    src: 'vc-touche', dur: 2.2, focusY: 1.05,
    court: { c: [-0.9, 1.5], ax: 'z', h: 2.15 },
    ball: { tc: 1.0, tr: 1.07, hits: [1.0], path: [{ t: -0.25, p: [4.6, 0.75, -1.4] }, { t: 1.0, a: 'hands', hold: true }, { t: 1.07, a: 'hands' }, { t: 2.62, p: [-0.1, 2.5, 5.2] }] },
    views: VIEWS({ trois: { theta: 42, phi: 78, radius: 4.0 }, profil: { theta: 90, phi: 84, radius: 3.9 }, mains: { theta: 205, phi: 102, radius: 1.5, focus: 'hands' } }),
    keys: toucheKeysDebut.concat([
      { t: 1.07, pel: [0, 0.775, 0.015], H: { m: 'ball', o: [0, 0.37, 0.2] } },
      { t: 1.22, pel: [0, 0.832, 0.05], sp: [2, 0, 0], fL: [0.13, -0.08, 5, 22, 0], fR: [-0.14, 0.10, -2, 26, 0], H: { m: 'free', w: [0.10, 0.475, 0.21], f: [0, 0.98, -0.17], n: [0, 0.17, 0.98], shape: 'spread', pole: [1, -0.2, 0.3] } },
      { t: 1.42, pel: [0, 0.83, 0.05] },
      { t: 1.85, pel: [0, 0.79, 0.03], sp: [5, 0, 0], fL: [0.13, -0.08, 5, 0, 0], fR: [-0.14, 0.10, -2, 0, 0], H: { m: 'free', w: [0.17, -0.25, 0.28], shape: 'relax' } },
      { t: 2.2, pel: [0, 0.79, 0.03] }
    ]),
    steps: [
      { t: 0.3, titre: 'Cours sous le ballon', vue: 'trois',
        points: ['Va le plus vite possible sous la trajectoire du ballon.', 'Sers-toi de tes bras pour courir : ne monte pas tout de suite les mains au front.'],
        labels: [{ a: 'wrR', txt: 'bras pour courir' }] },
      { t: 0.72, titre: 'Arrive et monte les mains', vue: 'profil',
        points: ['Tes pieds sont sous le ballon.', 'Tes épaules et ton corps sont tournés vers ta cible.', 'Tu montes les mains au-dessus de ta tête en arrivant.'],
        labels: [{ a: 'anR', txt: 'pieds sous le ballon' }, { a: 'shC', txt: 'corps vers la cible' }] },
      { t: 0.93, titre: 'Posture', vue: 'mains',
        points: ['Mains au-dessus du front, coudes et genoux pliés.', 'Tes pouces et tes index forment une fenêtre en triangle.', 'Tes pouces pointent vers ton visage : tes mains font un panier arrondi.'],
        labels: [{ a: 'wrL', txt: 'au-dessus du front', side: -1, dy: 34 }, { a: 'idxR', txt: 'fenêtre en triangle', side: 1, dy: -30 }] },
      { t: 1.03, titre: 'Contact', vue: 'face',
        points: ['Tes bras et tes jambes poussent en même temps.', 'Tes pouces, tes index et tes majeurs font le gros du travail.', 'Tes poignets relâchent vite le ballon : il ne reste pas dans tes mains.'],
        labels: [{ a: 'knR', txt: 'les jambes poussent' }, { a: 'elR', txt: 'les bras aussi' }] },
      { t: 1.24, titre: 'Extension', vue: 'profil',
        points: ['Bras et jambes en pleine extension.', 'Doigts écartés, regard à travers la fenêtre de tes doigts.', 'Paumes vers le haut et l\'avant.'],
        labels: [{ a: 'handsMid', txt: 'paumes : haut et avant' }, { a: 'knR', txt: 'pleine extension' }] }
    ],
    surveille: ['Trop tourner les poignets : tu le vois quand les dos de tes mains se font face à la fin.', 'Monter les mains au front trop tôt, au lieu de courir avec tes bras.', 'Pousser seulement avec les bras, sans les jambes.', 'Prendre le ballon devant le visage, au lieu d\'au-dessus du front.'],
    eval: [
      ['t1', 'Je me déplace vite sous le ballon en courant avec mes bras.', 0], ['t2', 'Mes pieds sont sous le ballon et mon corps est tourné vers ma cible.', 1],
      ['t3', 'Mes mains sont au-dessus de mon front avant le contact.', 2], ['t4', 'Mes pouces et mes index forment une fenêtre en triangle.', 2],
      ['t5', 'Mes bras et mes jambes poussent en même temps.', 3], ['t6', 'Je finis en pleine extension, doigts écartés.', 4],
      ['t7', 'Mes paumes finissent vers le haut et l\'avant.', 4], ['t8', 'Ma passe arrive haute et au même endroit d\'une fois à l\'autre.', 4]
    ]
  };

  /* ------------------------------------------------------------------ PASSE ARRIÈRE */
  const arriere = {
    id: 'arriere', nom: 'Passe arrière', sous: 'Passe haute derrière toi', groupe: 'plus',
    resume: 'Même départ que ta touche. Au dernier moment, tu envoies le ballon derrière toi : l\'autre équipe ne le voit pas venir.',
    src: 'vc-arriere', dur: 2.2, focusY: 1.05,
    court: { c: [-0.9, 1.5], ax: 'z', h: 2.15 },
    ball: { tc: 1.0, tr: 1.08, hits: [1.0], path: [{ t: -0.25, p: [4.6, 0.75, -1.4] }, { t: 1.0, a: 'hands', hold: true }, { t: 1.08, a: 'hands' }, { t: 2.5, p: [-0.15, 2.5, -2.55] }] },
    views: VIEWS({ trois: { theta: 42, phi: 78, radius: 4.0 }, profil: { theta: 90, phi: 84, radius: 3.9 }, mains: { theta: 205, phi: 102, radius: 1.5, focus: 'hands' } }),
    keys: toucheKeysDebut.concat([
      { t: 1.08, pel: [0, 0.775, 0.03], rot: [0, 0, 0], sp: [-6, 0, 0], H: { m: 'ball', o: [0, 0.40, 0.04] } },
      { t: 1.24, pel: [0, 0.83, 0.07], rot: [0, -5, 0], sp: [-15, 0, 0], fL: [0.13, -0.08, 5, 18, 0], fR: [-0.14, 0.10, -2, 22, 0], H: { m: 'free', w: [0.10, 0.50, -0.02], f: [0, 0.62, -0.78], n: [0, 0.78, 0.62], shape: 'spread', pole: [1, -0.2, 0.4] } },
      { t: 1.44, pel: [0, 0.83, 0.07] },
      { t: 1.85, pel: [0, 0.79, 0.03], rot: [0, 4, 0], sp: [5, 0, 0], fL: [0.13, -0.08, 5, 0, 0], fR: [-0.14, 0.10, -2, 0, 0], H: { m: 'free', w: [0.17, -0.25, 0.28], shape: 'relax' } },
      { t: 2.2, pel: [0, 0.79, 0.03] }
    ]),
    steps: [
      { t: 0.93, titre: 'Même posture que la passe avant', vue: 'profil',
        points: ['Avant le contact, tes mains sont placées exactement comme pour une passe avant.', 'Genoux pliés : ça t\'aidera à cambrer le dos.'],
        labels: [{ a: 'handsMid', txt: 'mêmes mains qu\'en avant' }, { a: 'knR', txt: 'genoux pliés' }] },
      { t: 1.02, titre: 'Contact haut, devant le front', vue: 'mains',
        points: ['Tu prends le ballon le plus haut possible, devant ton front.', 'Le ballon quittera tes mains au-dessus de ta tête.'],
        labels: [{ a: 'idxR', txt: 'devant le front', side: 1, dy: -30 }] },
      { t: 1.12, titre: 'Pousse vers l\'arrière', vue: 'profil',
        points: ['Tes coudes et tes poignets poussent le ballon vers l\'arrière, d\'un seul geste.', 'Ta tête penche vers l\'arrière et ton dos se cambre un peu.'],
        labels: [{ a: 'head', txt: 'tête vers l\'arrière' }, { a: 'mid', txt: 'dos cambré' }] },
      { t: 1.26, titre: 'Fin du geste', vue: 'profil',
        points: ['Tes doigts finissent en pointant vers l\'arrière.', 'Le ballon part derrière toi, vers ton attaquante.'],
        labels: [{ a: 'handsMid', txt: 'doigts vers l\'arrière' }] }
    ],
    surveille: ['Changer la position de tes mains avant le contact : l\'autre équipe devine ta passe.', 'Prendre le ballon trop bas ou derrière la tête.', 'Pousser en deux temps, au lieu d\'un seul geste continu.'],
    eval: [
      ['p1', 'Avant le contact, mes mains sont placées comme pour une passe avant.', 0], ['p2', 'Je prends le ballon haut, devant mon front.', 1],
      ['p3', 'Je pousse vers l\'arrière d\'un seul geste, avec les coudes et les poignets.', 2], ['p4', 'Ma tête penche vers l\'arrière et mon dos se cambre un peu.', 2],
      ['p5', 'Mes doigts finissent en pointant vers l\'arrière.', 3], ['p6', 'Ma passe arrière arrive haute, près de l\'antenne.', 3]
    ]
  };

  /* ------------------------------------------------------------------ SERVICE FLOTTANT */
  const service = {
    id: 'service', nom: 'Service', sous: 'Service flottant, pieds au sol', groupe: 'base', lat: true,
    resume: 'Le seul geste que tu fais sans pression : tu lances, tu frappes avec la paume, et le ballon flotte.',
    src: 'vc-service', dur: 2.3, focusY: 1.05,
    court: { c: [2.5, 9.8], ax: 'x', h: 2.15 },
    ball: { tc: 1.0, tr: 1.0, hits: [1.0], path: [{ t: 0, a: 'palmL', hold: true }, { t: 0.62, a: 'palmL' }, { t: 1.0, a: 'palmR' }, { t: 2.25, p: [3.6, 0.105, 16.4] }] },
    views: VIEWS({ trois: { theta: -40, phi: 76, radius: 4.1 }, profil: { theta: -90, phi: 84, radius: 4.0 }, mains: { theta: -65, phi: 74, radius: 1.7, focus: 'wrR' } }),
    keys: [
      { t: 0, pel: [-0.02, 0.815, -0.06], rot: [-22, 2, 0], sp: [0, -6, 0], fL: [0.10, 0.12, 0, 0, 0], fR: [-0.12, -0.18, -25, 0, 0],
        L: { m: 'free', w: [0.02, -0.20, 0.38], f: [0, 0.1, 1], n: [0, 1, 0], shape: 'cup', pole: [0.4, -0.9, -0.2] },
        R: { m: 'free', w: [0.25, 0.17, -0.08], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'firm', pole: [1, 0.35, -0.6] } },
      { t: 0.38, pel: [-0.02, 0.815, -0.06] },
      { t: 0.5, pel: [-0.02, 0.82, -0.03], fL: [0.10, 0.16, 0, 8, 0.01],
        L: { m: 'free', w: [0.02, 0.04, 0.40], f: [0, 0.1, 1], n: [0, 1, 0], shape: 'cup', pole: [0.4, -0.9, -0.2] } },
      { t: 0.62, pel: [-0.01, 0.835, 0.02], rot: [-26, 0, 0], sp: [-2, -8, 0], fL: [0.10, 0.28, 0, 0, 0.03],
        L: { m: 'free', w: [0.02, 0.30, 0.36], f: [0, 0.3, 0.95], n: [0, 0.95, -0.3], shape: 'cup', pole: [0.4, -0.9, -0.2] },
        R: { m: 'free', w: [0.26, 0.20, -0.12], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'firm', pole: [1, 0.35, -0.6] } },
      { t: 0.8, pel: [0, 0.835, 0.14], rot: [-30, 0, 0], sp: [-4, -10, 0], fL: [0.10, 0.42, 0, 0, 0], fR: [-0.12, -0.18, -25, 12, 0],
        L: { m: 'free', w: [0.06, 0.44, 0.28], f: [0, 0.9, 0.44], n: [0, 0.44, -0.9], shape: 'relax', pole: [0.5, -0.8, 0] },
        R: { m: 'free', w: [0.27, 0.22, -0.15], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'firm', pole: [1, 0.4, -0.6] } },
      { t: 1.0, pel: [0, 0.838, 0.24], rot: [-4, 0, 0], sp: [2, 0, 0], fR: [-0.12, 0.06, -10, 28, 0],
        L: { m: 'free', w: [0.19, -0.10, 0.24], shape: 'relax' },
        R: { m: 'free', w: [0.20, 0.50, 0.16], f: [0, 0.96, 0.28], n: [0, -0.28, 0.96], shape: 'firm', pole: [1, 0.2, -0.3] } },
      { t: 1.12, pel: [0, 0.838, 0.28], rot: [0, 0, 0],
        R: { m: 'free', w: [0.19, 0.47, 0.25], f: [0, 0.96, 0.28], n: [0, -0.28, 0.96], shape: 'firm', pole: [1, 0.2, -0.3] } },
      { t: 1.28, pel: [0, 0.838, 0.30], fR: [-0.13, 0.26, -4, 14, 0.02] },
      { t: 1.5, pel: [0, 0.83, 0.34], fR: [-0.14, 0.42, 0, 0, 0], L: { m: 'free', w: [0.18, -0.2, 0.26], shape: 'relax' }, R: { m: 'free', w: [0.2, 0.10, 0.32], shape: 'relax' } },
      { t: 1.9, pel: [0, 0.76, 0.36], sp: [12, 0, 0], H: { m: 'free', w: [0.20, -0.2, 0.36], shape: 'relax' } },
      { t: 2.3, pel: [0, 0.76, 0.36] }
    ],
    steps: [
      { t: 0.2, titre: 'Départ', vue: 'trois',
        points: ['Ton poids est sur ton pied arrière.', 'Tu tiens le ballon dans ta main non dominante, à la hauteur des hanches ou plus haut.', 'Ton coude de frappe est déjà plus haut que ton épaule.'],
        labels: [{ a: 'anR', txt: 'poids sur le pied arrière' }, { a: 'elR', txt: 'coude haut' }] },
      { t: 0.64, titre: 'Lance et avance', vue: 'profil',
        points: ['Tu avances le pied opposé à ta main de frappe.', 'Tu lances le ballon à peu près à la hauteur de ton bras tendu.', 'Tes yeux restent sur le ballon jusqu\'au contact.'],
        labels: [{ a: 'ball', txt: 'lancer à hauteur de bras' }, { a: 'anL', txt: 'un pas en avant' }] },
      { t: 0.82, titre: 'Arme ton bras', vue: 'profil',
        points: ['Ton bras libre pointe le ballon jusqu\'au contact.', 'Tes épaules et tes hanches tournent, puis reviennent face à ta cible quand ton bras part.', 'Ton corps reste le plus droit possible.'],
        labels: [{ a: 'handL', txt: 'le bras pointe le ballon' }, { a: 'elR', txt: 'coude au-dessus de l\'épaule' }] },
      { t: 1.0, titre: 'Contact', vue: 'mains',
        points: ['Tu frappes avec la paume, main ouverte.', 'Ton poignet ne plie pas : il reste dans le prolongement de ton avant-bras.', 'Ton bras est complètement tendu, et le ballon est dans l\'axe de ce bras.'],
        labels: [{ a: 'handR', txt: 'paume, poignet solide' }, { a: 'elR', txt: 'bras tendu', dy: 30 }] },
      { t: 1.14, titre: 'Après la frappe', vue: 'trois',
        points: ['Ta main reste haute, paume face à ta cible.', 'Ton pied arrière revient à la hauteur du pied avant.', 'Orteils, hanches, épaules et paume pointent vers ta cible. Ensuite, tu rejoins ta place en défense.'],
        labels: [{ a: 'handR', txt: 'main haute, paume vers la cible' }] }
    ],
    surveille: ['Plier le poignet au contact, au lieu de le garder solide.', 'Laisser tomber le coude de frappe sous l\'épaule.', 'Quitter le ballon des yeux avant le contact.', 'Lancer trop haut ou trop loin de ton bras de frappe.'],
    eval: [
      ['s1', 'Avant de servir, mon poids est sur mon pied arrière et je tiens le ballon devant moi.', 0], ['s2', 'Je lance le ballon à peu près à la hauteur de mon bras tendu.', 1],
      ['s3', 'Mon coude de frappe reste plus haut que mon épaule.', 2], ['s4', 'Je frappe avec la paume, main ouverte, poignet solide, bras tendu.', 3],
      ['s5', 'Ma main reste haute après la frappe, paume vers ma cible.', 4], ['s6', 'Mon service passe le filet et tombe là où je vise.', 4]
    ]
  };

  /* ------------------------------------------------------------------ ATTAQUE */
  const attaque = {
    id: 'attaque', nom: 'Attaque', sous: 'Course d\'élan et frappe', groupe: 'plus', lat: true,
    resume: 'Trois pas, un saut des deux pieds, et tu frappes le ballon au plus haut.',
    src: 'vc-attaque', dur: 2.2, focusY: 1.0,
    court: { c: [-3.0, 3.45], ax: 'x', h: 2.15 },
    ball: { tc: 1.12, tr: 1.12, hits: [1.12], path: [{ t: -0.4, p: [-3.3, 2.05, 2.95] }, { t: 1.12, a: 'palmR' }, { t: 2.06, p: [-4.6, 0.105, 11.6] }] },
    defaultView: 'trois',
    views: VIEWS({ profil: { theta: -90, phi: 84, radius: 5.2 }, trois: { theta: -122, phi: 76, radius: 4.4 }, face: { theta: 0, phi: 80, radius: 5.6 }, dos: { theta: 180, phi: 76, radius: 4.8 }, dessus: { theta: 180, phi: 10, radius: 6.2, fix: [0, 1, 1.5] }, mains: { theta: -105, phi: 82, radius: 2.0, focus: 'wrR' } }),
    keys: [
      { t: 0, pel: [0, 0.80, -0.02], rot: [-8, 6, 0], sp: [10, 0, 0], fL: [0.12, 0.0, 0, 0, 0], fR: [-0.12, -0.05, -5, 0, 0], H: { m: 'free', w: [0.18, -0.30, 0.22], shape: 'relax' } },
      { t: 0.15, pel: [0, 0.80, 0.10], fL: [0.12, 0.25, 0, 0, 0.05] },
      { t: 0.30, pel: [0, 0.80, 0.32], sp: [14, 0, 0], fL: [0.12, 0.55, 0, 0, 0], fR: [-0.12, 0.10, 0, 30, 0], H: { m: 'free', w: [0.17, -0.28, 0.24], shape: 'relax' } },
      { t: 0.46, pel: [0, 0.78, 0.86], sp: [22, 0, 0], fL: [0.12, 0.55, 0, 22, 0], fR: [-0.12, 1.0, 0, 15, 0.07], H: { m: 'free', w: [0.19, -0.36, -0.10], shape: 'relax' } },
      { t: 0.62, pel: [0, 0.735, 1.5], rot: [-22, 10, 0], sp: [30, 0, 0], fL: [0.12, 1.28, -10, 30, 0.07], fR: [-0.14, 1.82, -20, 0, 0], H: { m: 'free', w: [0.19, -0.30, -0.40], shape: 'relax', pole: [0.5, 0.6, -0.5] } },
      { t: 0.74, pel: [0, 0.70, 1.84], rot: [-34, 10, 0], sp: [26, 0, 0], fL: [0.16, 2.12, -35, 0, 0], fR: [-0.14, 1.82, -20, 0, 0], H: { m: 'free', w: [0.19, -0.42, -0.08], shape: 'relax' } },
      { t: 0.86, pel: [0, 0.862, 2.03], rot: [-36, 2, 0], sp: [6, -4, 0], fL: [0.16, 2.12, -35, 40, 0], fR: [-0.14, 1.84, -20, 42, 0], H: { m: 'free', w: [0.16, 0.26, 0.34], shape: 'relax', pole: [0.8, -0.5, 0.1] } },
      { t: 1.006, pel: [0, 1.188, 2.16], rot: [-40, -4, 0], sp: [-8, -14, 8], fL: [0.14, 2.2, -20, 35, 0.33], fR: [-0.14, 1.98, -15, 42, 0.37],
        L: { m: 'free', w: [0.12, 0.50, 0.16], f: [0, 0.95, 0.3], n: [-0.6, -0.2, 0.7], shape: 'relax', pole: [0.6, -0.7, 0] },
        R: { m: 'free', w: [0.25, 0.20, -0.17], f: [0, 1, -0.1], n: [0, 0.1, 1], shape: 'spread', pole: [1, 0.45, -0.5] } },
      { t: 1.12, pel: [0, 1.299, 2.26], rot: [-10, 2, 0], sp: [8, 8, -5], shrug: 0.045, fL: [0.13, 2.32, -10, 35, 0.43], fR: [-0.13, 2.12, -10, 45, 0.46],
        L: { m: 'free', w: [0.20, -0.24, 0.12], shape: 'relax' },
        R: { m: 'free', w: [0.17, 0.50, 0.20], f: [0, 0.9, 0.44], n: [0, -0.44, 0.9], shape: 'spread', pole: [1, 0.2, -0.3] } },
      { t: 1.24, pel: [0, 1.277, 2.36], rot: [4, 8, 0], sp: [18, 18, -8], shrug: 0, fL: [0.13, 2.44, -4, 30, 0.38], fR: [-0.13, 2.30, -4, 35, 0.40],
        R: { m: 'free', w: [0.02, -0.02, 0.44], f: [0, -0.5, 0.86], n: [0, -0.86, -0.5], shape: 'relax', pole: [1, -0.4, 0] } },
      { t: 1.46, pel: [0, 0.862, 2.53], rot: [0, 6, 0], sp: [14, 4, 0], fL: [0.15, 2.64, 0, 12, 0], fR: [-0.15, 2.58, 0, 12, 0], H: { m: 'free', w: [0.19, -0.22, 0.30], shape: 'relax' } },
      { t: 1.62, pel: [0, 0.69, 2.57], sp: [22, 0, 0], fL: [0.15, 2.64, 0, 0, 0], fR: [-0.15, 2.58, 0, 0, 0] },
      { t: 1.95, pel: [0, 0.78, 2.58], sp: [8, 0, 0], H: { m: 'free', w: [0.20, 0.10, 0.26], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.6, 0.1] } },
      { t: 2.2, pel: [0, 0.78, 2.58] }
    ],
    steps: [
      { t: 0.3, titre: 'Premier pas', vue: 'profil',
        points: ['En attente, ton poids est sur la plante du pied droit, prête à partir.', 'Premier pas du pied gauche vers le filet.', 'Bras un peu pliés, coudes près du corps.'],
        labels: [{ a: 'anL', txt: 'pas du pied gauche' }] },
      { t: 0.62, titre: 'Grand pas, bras derrière', vue: 'profil',
        points: ['Tu pousses fort sur le pied gauche et tu fais un grand pas du pied droit vers le ballon.', 'Tu t\'abaisses.', 'Tes deux bras reculent derrière toi, jusqu\'à être parallèles au sol.'],
        labels: [{ a: 'wrR', txt: 'bras loin derrière' }, { a: 'anR', txt: 'grand pas du pied droit' }] },
      { t: 0.76, titre: 'Blocage des pieds', vue: 'profil',
        points: ['Tu poses vite le pied gauche devant le droit : ton corps et tes hanches se tournent vers la passe.', 'Plus tes pieds sont écartés au blocage, plus tu avances dans les airs.', 'Tes bras commencent à revenir vers l\'avant.'],
        labels: [{ a: 'anL', txt: 'pied gauche devant' }] },
      { t: 1.0, titre: 'Saut et bras armé', vue: 'trois',
        points: ['Tes bras montent et tes jambes poussent en même temps.', 'Ton bras gauche pointe le ballon.', 'Ton bras droit est armé : coude plié, derrière ta tête.', 'Ton épaule gauche est devant et plus haute que la droite.'],
        labels: [{ a: 'handL', txt: 'le bras gauche pointe le ballon' }, { a: 'elR', txt: 'bras armé' }] },
      { t: 1.12, titre: 'Frappe', vue: 'trois',
        points: ['Tu serres les abdos : la force de tes jambes passe dans le haut du corps.', 'Ton bras gauche descend le long du corps, ton bras droit se déploie vers le ballon.', 'Au contact, ta main est ouverte et détendue. Expire.'],
        labels: [{ a: 'handR', txt: 'main ouverte, bras tendu' }] },
      { t: 1.5, titre: 'Retour au sol', vue: 'profil',
        points: ['Ton bras suit le ballon et finit vers le centre de ton corps.', 'Tu retombes sur tes deux pieds, épaules vers le filet.', 'Tu te replaces tout de suite pour le contre.'],
        labels: [{ a: 'knL', txt: 'retour sur deux pieds' }] }
    ],
    surveille: ['Retomber sur un seul pied : vise toujours les deux pieds.', 'Oublier le balancé des bras derrière toi.', 'Frapper le poing ou la main crispée, au lieu de la main ouverte et détendue.', 'Partir trop tôt : le dernier grand pas est ton dernier ajustement.'],
    eval: [
      ['a1', 'Ma course d\'élan suit l\'ordre gauche, droite, gauche (pour une droitière).', 0], ['a2', 'Mes deux bras reculent loin derrière moi avant le saut.', 1],
      ['a3', 'Je saute des deux pieds en montant les bras.', 3], ['a4', 'Mon bras de frappe est armé, coude plié, derrière ma tête.', 3],
      ['a5', 'Je frappe bras tendu, main ouverte et détendue.', 4], ['a6', 'Je retombe sur mes deux pieds.', 5]
    ]
  };

  /* ------------------------------------------------------------------ CONTRE */
  const contre = {
    id: 'contre', nom: 'Contre', sous: 'Contre avec un petit déplacement', groupe: 'plus',
    resume: 'Au filet, tu lis la passeuse adverse, tu te déplaces et tu montes les mains au-dessus du filet.',
    src: 'vc-contre', dur: 2.0, focusY: 1.1,
    court: { c: [3.0, 0.33], ax: 'x', h: 2.15 },
    ball: { tc: 1.04, tr: 1.04, hits: [1.04], path: [{ t: 0.76, p: [0.75, 2.5, 1.3] }, { t: 1.04, a: 'palms' }, { t: 1.52, p: [0.95, 0.105, 1.9] }] },
    noTarget: true,
    defaultView: 'profil',
    views: VIEWS({ profil: { theta: 90, phi: 82, radius: 4.1 }, trois: { theta: 148, phi: 74, radius: 4.3 }, face: { theta: 0, phi: 80, radius: 4.4 }, dos: { theta: 180, phi: 78, radius: 4.2 }, mains: { theta: 155, phi: 84, radius: 2.0, focus: 'hands' } }),
    keys: [
      { t: 0, pel: [0, 0.76, 0], rot: [0, 2, 0], sp: [6, 0, 0], fL: [0.16, 0, 4, 0, 0], fR: [-0.16, 0, -4, 0, 0], H: { m: 'free', w: [0.20, 0.12, 0.20], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 0.32, pel: [0, 0.76, 0] },
      { t: 0.45, pel: [0.15, 0.74, 0], fL: [0.40, 0, 4, 0, 0.03], H: { m: 'free', w: [0.20, 0.0, 0.22], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 0.58, pel: [0.33, 0.72, 0], fL: [0.60, 0, 4, 0, 0], fR: [-0.16, 0, -4, 10, 0] },
      { t: 0.64, pel: [0.40, 0.705, 0], fR: [0.10, 0, -4, 0, 0.03] },
      { t: 0.70, pel: [0.45, 0.69, 0], sp: [10, 0, 0], fR: [0.30, 0, -4, 0, 0], H: { m: 'free', w: [0.19, -0.12, 0.22], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 0.80, pel: [0.45, 0.86, 0.0], sp: [4, 0, 0], fL: [0.60, 0, 4, 40, 0], fR: [0.30, 0, -4, 40, 0], H: { m: 'free', w: [0.17, 0.30, 0.22], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.5, 0.2] } },
      { t: 0.93, pel: [0.45, 1.125, 0.0], sp: [5, 0, 0], shrug: 0.05, fL: [0.59, -0.02, 4, 40, 0.27], fR: [0.31, -0.02, -4, 40, 0.27], H: { m: 'free', w: [0.12, 0.50, 0.12], f: [0, 0.98, 0.2], n: [0, -0.2, 0.98], shape: 'spread', pole: [1, -0.3, 0.2] } },
      { t: 1.06, pel: [0.45, 1.224, 0.0], sp: [9, 0, 0], shrug: 0.05, fL: [0.59, -0.05, 4, 40, 0.36], fR: [0.31, -0.05, -4, 40, 0.36], H: { m: 'free', w: [0.11, 0.50, 0.17], f: [0, 0.94, 0.34], n: [0, -0.34, 0.94], shape: 'spread', pole: [1, -0.3, 0.2] } },
      { t: 1.19, pel: [0.45, 1.158, 0.0], sp: [7, 0, 0], shrug: 0.04, fL: [0.59, -0.03, 4, 40, 0.30], fR: [0.31, -0.03, -4, 40, 0.30], H: { m: 'free', w: [0.12, 0.50, 0.13], f: [0, 0.98, 0.2], n: [0, -0.2, 0.98], shape: 'spread', pole: [1, -0.3, 0.2] } },
      { t: 1.345, pel: [0.45, 0.86, 0.0], sp: [6, 0, 0], shrug: 0, fL: [0.60, 0, 4, 25, 0], fR: [0.30, 0, -4, 25, 0], H: { m: 'free', w: [0.19, 0.22, 0.20], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 1.5, pel: [0.45, 0.70, -0.02], sp: [12, 0, 0], fL: [0.60, 0, 4, 0, 0], fR: [0.30, 0, -4, 0, 0], H: { m: 'free', w: [0.20, 0.06, 0.22], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 1.8, pel: [0.45, 0.76, 0], sp: [6, 0, 0], H: { m: 'free', w: [0.20, 0.12, 0.20], f: [0, 1, 0.1], n: [0, -0.1, 1], shape: 'spread', pole: [1, -0.7, 0.1] } },
      { t: 2.0, pel: [0.45, 0.76, 0] }
    ],
    steps: [
      { t: 0.15, titre: 'En attente au filet', vue: 'profil',
        points: ['Genoux pliés, poids sur la plante des pieds.', 'Tronc droit, à peine penché.', 'Mains hautes ou basses, selon la qualité de la réception adverse.'],
        labels: [{ a: 'knR', txt: 'genoux pliés' }, { a: 'handR', txt: 'mains prêtes' }] },
      { t: 0.4, titre: 'Lis le jeu', vue: 'dos',
        points: ['Regarde d\'abord la réception adverse : sa trajectoire et sa vitesse.', 'Regarde ensuite la passeuse pour savoir où va la passe.', 'Pendant ton déplacement, tes yeux sont sur l\'attaquante.'],
        labels: [{ a: 'head', txt: 'réception, passeuse, attaquante' }] },
      { t: 0.66, titre: 'Déplace-toi', vue: 'dos',
        points: ['Tu pousses sur un pied et tu fais un pas de côté.', 'Genoux pliés, tu restes basse.', 'Tes mains descendent pour t\'aider à sauter.', 'Tu finis en ramenant l\'autre pied près du premier.'],
        labels: [{ a: 'anL', txt: 'pas de côté' }, { a: 'handsMid', txt: 'mains qui descendent' }] },
      { t: 1.04, titre: 'Saut et mains au-dessus du filet', vue: 'profil',
        points: ['Tes jambes poussent et tes bras s\'allongent en même temps.', 'Tes mains passent au-dessus du filet le plus vite possible.', 'Paumes vers le ballon, doigts écartés, bras tendus, yeux sur le ballon.', 'Tu serres les abdos. Au contact, tes poignets renvoient le ballon vers le centre du terrain adverse.'],
        labels: [{ a: 'handsMid', txt: 'paumes vers le ballon' }, { a: 'elR', txt: 'bras tendus', dy: 30 }] },
      { t: 1.4, titre: 'Retour au sol', vue: 'profil',
        points: ['En redescendant, tu gardes les bras allongés le plus longtemps possible, sans toucher le filet.', 'Tu baisses ensuite les bras, coudes pliés, devant toi.', 'Tu retombes sur tes deux pieds, prête à contrer encore.'],
        labels: [{ a: 'knR', txt: 'deux pieds, genoux pliés' }] }
    ],
    surveille: ['Toucher le filet : c\'est une faute.', 'Sauter en regardant seulement le ballon, sans regarder l\'attaquante.', 'Plier les bras au-dessus du filet : le ballon passe entre tes mains et le filet.', 'Retomber sur un seul pied.'],
    eval: [
      ['c1', 'En attente au filet : genoux pliés, poids sur la plante des pieds.', 0], ['c2', 'Je regarde la réception, puis la passeuse, puis l\'attaquante.', 1],
      ['c3', 'Je saute en allongeant les bras en même temps.', 3], ['c4', 'Mes mains passent au-dessus du filet, doigts écartés, bras tendus.', 3],
      ['c5', 'Je retombe sur mes deux pieds sans toucher le filet.', 4]
    ]
  };

  /* ------------------------------------------------------------------ DÉFENSE */
  const defense = {
    id: 'defense', nom: 'Défense', sous: 'Défense basse sur une attaque', groupe: 'plus',
    resume: 'Tu empêches le ballon de tomber. Intense, mais calme.',
    src: 'vc-defense', dur: 2.1, focusY: 0.8, arrow: true,
    court: { c: [1.0, 6.0], ax: 'x', h: 2.15 },
    ball: { tc: 0.74, tr: 0.74, hits: [0.74], path: [{ t: 0.24, p: [0.6, 2.45, 5.5] }, { t: 0.74, a: 'plat' }, { t: 1.95, p: [0.8, 2.3, 3.2] }] },
    views: VIEWS({ trois: { theta: -35, phi: 74, radius: 3.9 }, profil: { theta: -90, phi: 84, radius: 3.8 }, mains: { theta: -40, phi: 62, radius: 1.5, focus: 'hands' } }),
    keys: [
      { t: 0, pel: [0, 0.66, -0.12], rot: [0, 10, 0], sp: [28, 0, 0], fL: [0.27, 0, 8, 0, 0], fR: [-0.27, 0, -8, 0, 0], H: { m: 'free', w: [0.21, -0.14, 0.44], f: [0, -0.2, 1], n: [0, 1, 0.2], shape: 'relax', pole: [0.5, -0.8, -0.3] } },
      { t: 0.14, pel: [0, 0.67, -0.12] },
      { t: 0.22, pel: [0, 0.68, -0.12], fL: [0.31, 0, 8, 10, 0.025], fR: [-0.31, 0, -8, 10, 0.025] },
      { t: 0.32, pel: [0, 0.58, -0.13], sp: [32, 0, 0], fL: [0.36, 0, 10, 0, 0], fR: [-0.36, 0, -10, 0, 0] },
      { t: 0.46, pel: [-0.08, 0.57, -0.12], sp: [32, -6, -4], H: { m: 'free', w: [0.16, -0.16, 0.46], f: [0, -0.2, 1], n: [0, 1, 0.2], shape: 'relax', pole: [0.5, -0.8, -0.3] } },
      { t: 0.56, pel: [-0.22, 0.55, -0.10], fR: [-0.58, 0.04, -22, 0, 0.03], prot: 0.03 },
      { t: 0.66, pel: [-0.36, 0.52, -0.08], rot: [-10, 10, 0], sp: [34, -8, -6], fR: [-0.80, 0.06, -25, 0, 0], prot: 0.05, H: { m: 'plat', pitch: 24, yaw: -22 } },
      { t: 0.74, pel: [-0.38, 0.52, -0.07], H: { m: 'plat', pitch: 18, yaw: -24 } },
      { t: 0.88, pel: [-0.38, 0.55, -0.05], shrug: 0.02, H: { m: 'plat', pitch: 10, yaw: -24 } },
      { t: 1.15, pel: [-0.36, 0.60, -0.06], rot: [-4, 10, 0], sp: [30, -2, 0], shrug: 0, prot: 0, H: { m: 'free', w: [0.20, -0.16, 0.44], shape: 'relax' } },
      { t: 1.4, pel: [-0.40, 0.70, -0.06], rot: [0, 8, 0], sp: [22, 0, 0], fL: [0.10, 0, 8, 0, 0.03] },
      { t: 1.55, pel: [-0.46, 0.74, -0.05], fL: [-0.20, 0, 8, 0, 0] },
      { t: 1.9, pel: [-0.50, 0.78, -0.03], sp: [12, 0, 0] },
      { t: 2.1, pel: [-0.50, 0.78, -0.03] }
    ],
    steps: [
      { t: 0.08, titre: 'Position de départ', vue: 'trois',
        points: ['Pieds un peu plus larges que tes épaules, épaules vers l\'avant.', 'Bras devant toi, coudes un peu pliés, paumes vers le haut.', 'Tu fais face à l\'attaquante pour lire son geste.'],
        labels: [{ a: 'handR', txt: 'paumes vers le haut' }, { a: 'shC', txt: 'épaules vers l\'avant' }] },
      { t: 0.32, titre: 'Abaisse tes appuis', vue: 'face',
        points: ['Juste avant l\'attaque, tu t\'abaisses : tu écartes un peu plus les pieds et tu plies les genoux.', 'Genoux et orteils sont alignés.', 'Tu es stable et prête à partir.'],
        labels: [{ a: 'knL', txt: 'genoux au-dessus des orteils' }] },
      { t: 0.5, titre: 'Lis et pars', vue: 'face',
        points: ['Tu repères la direction de l\'attaque.', 'Ton poids passe sur tes orteils et tes bras partent vers le ballon, avant tes pieds.', 'Tu peux lancer le déplacement en poussant sur une jambe.'],
        labels: [{ a: 'handsMid', txt: 'les bras partent d\'abord' }] },
      { t: 0.74, titre: 'Contact', vue: 'trois',
        points: ['Tu joins les mains pour former ton plateau.', 'Bras devant toi, épaules au-dessus des genoux.', 'Coudes un peu pliés pour passer sous le ballon.'],
        labels: [{ a: 'platform', txt: 'sous le ballon' }, { a: 'shR', txt: 'épaules au-dessus des genoux' }] },
      { t: 0.9, titre: 'Accompagne, puis relève-toi', vue: 'profil',
        points: ['Tu gardes les bras ensemble un instant après le contact : sinon le ballon risque de repartir trop bas.', 'Tu te relèves, prête à attaquer ou à soutenir l\'attaque.'],
        labels: [{ a: 'handsMid', txt: 'bras ensemble' }, { a: 'target', txt: 'haut, vers le centre' }] }
    ],
    surveille: ['Lâcher les bras tout de suite après le contact : le ballon risque de repartir trop bas.', 'Bouger brusquement : reste calme, le ballon arrive vite.', 'Rester debout : sans appuis bas, tu arrives en retard.'],
    eval: [
      ['d1', 'Position basse, bras devant moi, paumes vers le haut.', 0], ['d2', 'Je m\'abaisse sur mes appuis juste avant l\'attaque.', 1],
      ['d3', 'Mes bras partent vers le ballon avant mes pieds.', 2], ['d4', 'Je passe sous le ballon, épaules au-dessus des genoux.', 3],
      ['d5', 'Je garde mes bras ensemble un instant après le contact.', 4], ['d6', 'Je me relève vite pour la suite.', 4]
    ]
  };

  /* ------------------------------------------------------------------ REPOS (aperçu de l'avatar) */
  const repos = {
    id: 'repos', nom: 'Ta joueuse', dur: 4, focusY: 0.92, noTarget: true,
    court: { c: [0, 4.0], ax: 'x', h: 2.15 },
    views: { trois: { theta: 28, phi: 78, radius: 3.3 }, face: { theta: 0, phi: 82, radius: 3.2 } },
    keys: [
      { t: 0, pel: [0, 0.83, 0], rot: [0, 1, 0], sp: [1, 0, 0], fL: [0.12, 0, 8, 0, 0], fR: [-0.12, 0, -8, 0, 0], gaze: [0.6, 1.4, 4],
        L: { m: 'free', w: [0.25, -0.33, 0.06], shape: 'relax', pole: [0.9, -0.2, -0.5] }, R: { m: 'free', w: [0.20, -0.47, 0.04], shape: 'relax' } },
      { t: 1, pel: [0.01, 0.826, 0], sp: [2, 2, 0], gaze: [0.2, 1.4, 4] },
      { t: 2, pel: [0.015, 0.83, 0], sp: [1, 3, 0], gaze: [-0.5, 1.45, 4] },
      { t: 3, pel: [0.005, 0.826, 0], sp: [2, 1, 0], gaze: [0, 1.4, 4] },
      { t: 4, pel: [0, 0.83, 0], sp: [1, 0, 0], gaze: [0.6, 1.4, 4] }
    ],
    steps: []
  };

  global.DT_TECH = { list: [manchette, touche, service, attaque, contre, defense, arriere], repos };
})(window);
