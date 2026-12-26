/* Deuxième touche : analyse d'une vidéo ou d'une photo, dans l'appareil seulement.
   Détection du corps avec MediaPipe Pose (bibliothèque libre de Google, exécutée dans le navigateur) ; sinon, points placés à la main.
   Les seuils sont des repères de l'appli tirés des points qualitatifs des fiches, pas des normes officielles. */
(function (global) {
  'use strict';
  const A = global.DTA, S = global.DT_STORE, T = global.DT_TECH, h = A.h;
  const PTS = ['tete', 'epG', 'epD', 'coG', 'coD', 'poG', 'poD', 'haG', 'haD', 'geG', 'geD', 'chG', 'chD'];
  const MP = { tete: 0, epG: 11, epD: 12, coG: 13, coD: 14, poG: 15, poD: 16, haG: 23, haD: 24, geG: 25, geD: 26, chG: 27, chD: 28 };
  const BONES = [['epG', 'epD'], ['haG', 'haD'], ['epG', 'haG'], ['epD', 'haD'], ['epG', 'coG'], ['coG', 'poG'], ['epD', 'coD'], ['coD', 'poD'], ['haG', 'geG'], ['geG', 'chG'], ['haD', 'geD'], ['geD', 'chD']];
  const NOMS = { tete: 'tête', epG: 'épaule gauche', epD: 'épaule droite', coG: 'coude gauche', coD: 'coude droit', poG: 'poignet gauche', poD: 'poignet droit', haG: 'hanche gauche', haD: 'hanche droite', geG: 'genou gauche', geD: 'genou droit', chG: 'cheville gauche', chD: 'cheville droite' };
  const GABARIT = { tete: [0.5, 0.16], epG: [0.57, 0.28], epD: [0.43, 0.28], coG: [0.62, 0.42], coD: [0.38, 0.42], poG: [0.63, 0.55], poD: [0.37, 0.55], haG: [0.55, 0.55], haD: [0.45, 0.55], geG: [0.56, 0.72], geD: [0.44, 0.72], chG: [0.56, 0.9], chD: [0.44, 0.9] };

  /* ---------- Mesures (dans le plan de l'image) ---------- */
  function mesures(P, W, H, main) {
    const v = k => ({ x: P[k].x * W, y: P[k].y * H });
    const ang = (a, b, c) => { const A1 = v(a), B = v(b), C1 = v(c), x1 = A1.x - B.x, y1 = A1.y - B.y, x2 = C1.x - B.x, y2 = C1.y - B.y, d = Math.hypot(x1, y1) * Math.hypot(x2, y2); return d ? Math.round(Math.acos(Math.max(-1, Math.min(1, (x1 * x2 + y1 * y2) / d))) * 180 / Math.PI) : null; };
    const mid = (a, b) => ({ x: (v(a).x + v(b).x) / 2, y: (v(a).y + v(b).y) / 2 });
    const vis = s => ['ep', 'co', 'po', 'ha', 'ge', 'ch'].reduce((n, k) => n + (P[k + s].v === undefined ? 1 : P[k + s].v), 0);
    const cote = Math.abs(vis('G') - vis('D')) < 0.3 ? (main === 'gauche' ? 'G' : 'D') : vis('G') > vis('D') ? 'G' : 'D', fort = main === 'gauche' ? 'G' : 'D', autre = fort === 'G' ? 'D' : 'G';
    const mS = mid('epG', 'epD'), mH = mid('haG', 'haD'), torse = Math.hypot(mS.x - mH.x, mS.y - mH.y) || 1;
    const m = { cote, fort, autre, torse };
    ['G', 'D'].forEach(s => { m['coude' + s] = ang('ep' + s, 'co' + s, 'po' + s); m['genou' + s] = ang('ha' + s, 'ge' + s, 'ch' + s); m['hanche' + s] = ang('ep' + s, 'ha' + s, 'ge' + s); m['epaule' + s] = ang('co' + s, 'ep' + s, 'ha' + s); });
    m.tronc = Math.round(Math.atan2(Math.abs(mS.x - mH.x), mH.y - mS.y) * 180 / Math.PI);
    m.mainsHaut = Math.round((v('tete').y - Math.min(v('poG').y, v('poD').y)) / torse * 100);
    m.mainFortHaut = Math.round((v('tete').y - v('po' + fort).y) / torse * 100);
    const lS = Math.abs(v('epG').x - v('epD').x) || 1, lC = Math.abs(v('chG').x - v('chD').x) || 1;
    m.epaulesEcart = Math.round(Math.abs(v('epG').y - v('epD').y) / lS * 100);
    m.bassinEcart = Math.round(Math.abs(v('haG').y - v('haD').y) / (Math.abs(v('haG').x - v('haD').x) || 1) * 100);
    m.genouxRatio = Math.round(Math.abs(v('geG').x - v('geD').x) / lC * 100);
    m.piedsEcart = Math.round(Math.abs(v('chG').y - v('chD').y) / torse * 100);
    m.centre = Math.round(Math.abs(mH.x - (v('chG').x + v('chD').x) / 2) / lC * 100);
    const s = cote; m.avance = (v('ep' + s).x - v('ha' + s).x) * (v('ge' + s).x - v('ha' + s).x) > 0 ? Math.round(Math.abs(v('ep' + s).x - v('ha' + s).x) / (Math.abs(v('ge' + s).x - v('ha' + s).x) || 1) * 100) : 0;
    m.coudeHaut = v('co' + fort).y < v('ep' + fort).y; m.epauleHaut = v('ep' + fort).y < v('ep' + autre).y;
    return m;
  }
  const c = m => m.cote, deg = v => v === null ? 'non mesuré' : v + '°';
  /* test(m) rend [réussi ou non, valeur mesurée en clair] */
  const MODES = [
    { id: 'manchette', nom: 'Manchette', angle: 'de profil', moment: 'au moment du contact', src: 'vc-manchette', checks: [
      ['Tes bras sont tendus au contact.', m => [m['coude' + c(m)] >= 155, 'coude à ' + deg(m['coude' + c(m)])]],
      ['Tes genoux sont pliés.', m => [m['genou' + c(m)] <= 155, 'genou à ' + deg(m['genou' + c(m)])]],
      ['Ton tronc est légèrement penché vers l\'avant.', m => [m.tronc >= 8 && m.tronc <= 50, 'tronc penché de ' + m.tronc + '°']],
      ['Tes bras sont devant toi, décollés du corps.', m => [m['epaule' + c(m)] >= 25, 'bras à ' + deg(m['epaule' + c(m)]) + ' du tronc']]] },
    { id: 'touche', nom: 'Touche', angle: 'de profil', moment: 'juste avant le contact', src: 'vc-touche', checks: [
      ['Tes mains sont au-dessus de ton front.', m => [m.mainsHaut > 0, m.mainsHaut > 0 ? 'mains plus hautes que ton visage' : 'mains plus basses que ton visage']],
      ['Tes coudes et tes genoux sont pliés, prêts à pousser ensemble.', m => [m['coude' + c(m)] <= 140 && m['genou' + c(m)] <= 168, 'coude à ' + deg(m['coude' + c(m)]) + ', genou à ' + deg(m['genou' + c(m)])]],
      ['Ton corps est droit, sous le ballon.', m => [m.tronc <= 20, 'tronc penché de ' + m.tronc + '°']]] },
    { id: 'service', nom: 'Service par le haut', angle: 'de profil, du côté de ta main forte', moment: 'au moment de la frappe', src: 'vc-service', checks: [
      ['Ton coude de frappe est plus haut que ton épaule.', m => [m.coudeHaut, m.coudeHaut ? 'coude plus haut que l\'épaule' : 'coude plus bas que l\'épaule']],
      ['Ton bras de frappe est tendu au contact.', m => [m['coude' + m.fort] >= 150, 'coude à ' + deg(m['coude' + m.fort])]],
      ['Ton corps est droit.', m => [m.tronc <= 20, 'tronc penché de ' + m.tronc + '°']]] },
    { id: 'attaque', nom: 'Attaque', angle: 'de profil, du côté de ta main forte', moment: 'au moment de la frappe', src: 'vc-attaque', checks: [
      ['Ton bras de frappe est tendu.', m => [m['coude' + m.fort] >= 150, 'coude à ' + deg(m['coude' + m.fort])]],
      ['Ton épaule de frappe est montée, plus haute que l\'autre.', m => [m.epauleHaut, m.epauleHaut ? 'épaule de frappe plus haute' : 'épaule de frappe plus basse']]] },
    { id: 'contre', nom: 'Contre', angle: 'de face ou de dos', moment: 'au sommet de ton saut', src: 'vc-contre', checks: [
      ['Tes deux bras sont tendus.', m => [m.coudeG >= 155 && m.coudeD >= 155, 'coudes à ' + deg(m.coudeG) + ' et ' + deg(m.coudeD)]],
      ['Tes mains sont au-dessus de ta tête.', m => [m.mainsHaut > 20, m.mainsHaut > 20 ? 'mains bien au-dessus de la tête' : 'mains trop basses']]] },
    { id: 'defense', nom: 'Défense', angle: 'de profil', moment: 'au moment du contact', src: 'vc-defense', checks: [
      ['Tes épaules sont vers l\'avant, au-dessus de tes genoux.', m => [m.avance >= 50, m.avance >= 50 ? 'épaules avancées' : 'épaules trop en arrière']],
      ['Tes coudes sont légèrement pliés.', m => [m['coude' + c(m)] >= 125 && m['coude' + c(m)] <= 176, 'coude à ' + deg(m['coude' + c(m)])]],
      ['Tes genoux sont pliés.', m => [m['genou' + c(m)] <= 150, 'genou à ' + deg(m['genou' + c(m)])]]] },
    { id: 'atterrissage', nom: 'Atterrissage', angle: 'de face', moment: 'quand tes pieds touchent le sol', src: 'general', checks: [
      ['Tu atterris sur deux pieds en même temps.', m => [m.piedsEcart <= 8, m.piedsEcart <= 8 ? 'pieds à la même hauteur' : 'un pied touche avant l\'autre']],
      ['Tes genoux restent alignés avec tes pieds, sans rentrer vers l\'intérieur.', m => [m.genouxRatio >= 80, 'écart des genoux : ' + m.genouxRatio + ' % de l\'écart des pieds']]] },
    { id: 'posture', nom: 'Posture debout', angle: 'de face, bras le long du corps', moment: 'debout, détendue', src: 'general', checks: [
      ['Tes épaules sont à la même hauteur.', m => [m.epaulesEcart <= 6, 'écart de ' + m.epaulesEcart + ' % de ta largeur d\'épaules']],
      ['Ton bassin est à la même hauteur des deux côtés.', m => [m.bassinEcart <= 8, 'écart de ' + m.bassinEcart + ' % de ta largeur de bassin']],
      ['Ton poids est réparti sur tes deux pieds.', m => [m.centre <= 18, m.centre <= 18 ? 'bassin centré entre tes pieds' : 'bassin décalé vers un pied']]] }
  ];

  /* ---------- MediaPipe, chargé seulement ici ---------- */
  let posePromise = null;
  function loadPose() {
    if (posePromise) return posePromise;
    posePromise = new Promise((res, rej) => {
      const base = (global.DT_CFG && global.DT_CFG.mp) || 'mp/', s = document.createElement('script'); s.src = base + 'pose.js'; s.crossOrigin = 'anonymous';
      s.onload = () => { try { const p = new global.Pose({ locateFile: f => base + f }); p.setOptions({ modelComplexity: 1, smoothLandmarks: false, enableSegmentation: false, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 }); res(p); } catch (e) { rej(e); } };
      s.onerror = () => rej(new Error('script')); document.head.appendChild(s);
    });
    posePromise.catch(() => { posePromise = null; });
    return posePromise;
  }
  function detect(el) {
    return loadPose().then(p => new Promise((res, rej) => {
      const to = setTimeout(() => rej(new Error('délai')), 60000);
      p.onResults(r => { clearTimeout(to); res(r && r.poseLandmarks ? r.poseLandmarks : null); });
      Promise.resolve(p.send({ image: el })).catch(e => { clearTimeout(to); rej(e); });
    }));
  }

  A.route('moi-video', function () {
    let mode = MODES[0], media = null, P = null, auto = false, url = null, drag = null, isVideo = false;
    const file = h('input', { type: 'file', accept: 'video/*,image/*', style: 'display:none' });
    const wrap = h('div', { class: 'vwrap', hidden: true }), cv = h('canvas'), ctx = cv.getContext('2d');
    const status = h('p', { class: 'muted', role: 'status' }), results = h('div', { class: 'stack' }), controls = h('div', { class: 'stack', hidden: true });
    const scrub = h('input', { type: 'range', min: 0, max: 1000, value: 0, 'aria-label': 'Avancer dans la vidéo' }), playB = h('button', { class: 'play', type: 'button', 'aria-label': 'Lecture', html: A.ICON.play });
    const consigne = h('div', { class: 'card stack' });
    const drawConsigne = () => { consigne.innerHTML = ''; consigne.appendChild(h('h3', null, 'Comment filmer : ' + mode.nom.toLowerCase())); consigne.appendChild(A.ul(['Fais-toi filmer ' + mode.angle + '.', 'Corps entier dans l\'image, de la tête aux pieds.', 'Téléphone immobile, à la hauteur de ta taille, à quatre ou cinq mètres.', 'Bonne lumière, vêtements ajustés, quelques secondes suffisent.', 'Arrête l\'image ' + mode.moment + '.'].concat(mode.id === 'service' ? ['Ces repères sont pour le service par le haut : ils ne jugent pas un service par le bas.'] : []))); };
    const dims = () => isVideo ? [media.videoWidth || 1, media.videoHeight || 1] : [media.naturalWidth || 1, media.naturalHeight || 1];
    const fit = () => { if (!media) return; const r = media.getBoundingClientRect(), d = Math.min(2, global.devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); paint(); };
    const box = () => { const [w, hh] = dims(), cw = cv.width, ch = cv.height, s = Math.min(cw / w, ch / hh); return { x: (cw - w * s) / 2, y: (ch - hh * s) / 2, w: w * s, h: hh * s }; };
    const paint = () => {
      ctx.clearRect(0, 0, cv.width, cv.height); if (!P) return; const b = box(), d = cv.width / (cv.getBoundingClientRect().width || cv.width), X = k => b.x + P[k].x * b.w, Y = k => b.y + P[k].y * b.h;
      ctx.lineCap = 'round';
      [['rgba(8,12,24,.75)', 6 * d], ['#ffffff', 3 * d]].forEach(st => { ctx.strokeStyle = st[0]; ctx.lineWidth = st[1]; BONES.forEach(bn => { ctx.beginPath(); ctx.moveTo(X(bn[0]), Y(bn[0])); ctx.lineTo(X(bn[1]), Y(bn[1])); ctx.stroke(); }); });
      PTS.forEach(k => { ctx.beginPath(); ctx.arc(X(k), Y(k), (k === 'tete' ? 11 : 7) * d, 0, 7); ctx.fillStyle = drag === k ? '#ff4a3a' : '#f5c518'; ctx.fill(); ctx.lineWidth = 2 * d; ctx.strokeStyle = '#101a2e'; ctx.stroke(); });
    };
    const analyse = () => {
      results.innerHTML = ''; if (!P) return; const [w, hh] = dims(), m = mesures(P, w, hh, S.db.profil.main), rows = mode.checks.map(ck => { let r; try { r = ck[1](m); } catch (e) { r = [null, '']; } return { txt: ck[0], ok: r[0], val: r[1] }; });
      const ok = rows.filter(r => r.ok === true).length;
      results.appendChild(h('div', { class: 'card stack' }, h('div', { class: 'between' }, h('h3', null, mode.nom + ' : ' + ok + ' repère(s) sur ' + rows.length), h('span', { class: 'tag' }, auto ? 'détection automatique' : 'points placés à la main')),
        h('ul', { class: 'checks' }, rows.map(r => h('li', null, h('i', { class: r.ok === true ? 'o' : r.ok === false ? 'x' : '' }, r.ok === true ? '✓' : r.ok === false ? '!' : '?'), h('span', null, r.txt, h('span', { class: 'src', style: 'display:block' }, r.val))))),
        h('p', { class: 'src' }, 'Angles mesurés dans l\'image : ils changent si la caméra n\'est pas bien ' + mode.angle.split(',')[0] + '. Les seuils sont des repères de l\'appli tirés des fiches, pas des normes officielles.' + (mode.src === 'general' ? ' Une petite différence d\'un côté à l\'autre est normale. Si tu vois toujours la même, ou si tu as mal, montre-le à un professionnel.' : '')), A.srcLine(mode.src),
        h('div', { class: 'grid g2' },
          h('button', { class: 'btn', type: 'button', onclick: () => { S.db.videos.push({ d: S.today(), tech: mode.id, nom: mode.nom, ok, n: rows.length, auto, m: { coudeG: m.coudeG, coudeD: m.coudeD, genouG: m.genouG, genouD: m.genouD, tronc: m.tronc } }); S.save(); A.gain(25, 'video-' + mode.id, 'analyse vidéo'); A.toast('Mesures notées dans tes progrès. La vidéo, elle, n\'est pas gardée.'); } }, 'Noter ces mesures'),
          T.list.some(d => d.id === mode.id) ? h('a', { class: 'btn ghost', href: '#tech-' + mode.id }, 'Revoir en 3D') : h('a', { class: 'btn ghost', href: '#seance-sau' }, 'Séance de sauts'))));
      results.appendChild(h('div', { class: 'card stack' }, h('h3', null, 'Tes angles'), h('div', { class: 'scrollx' }, h('table', { class: 't' }, h('thead', null, h('tr', null, h('th', null, ''), h('th', { class: 'num' }, 'Gauche'), h('th', { class: 'num' }, 'Droite'))),
        h('tbody', null, [['Coude', 'coude'], ['Genou', 'genou'], ['Hanche', 'hanche'], ['Bras par rapport au tronc', 'epaule']].map(r => h('tr', null, h('td', null, r[0]), h('td', { class: 'num' }, deg(m[r[1] + 'G'])), h('td', { class: 'num' }, deg(m[r[1] + 'D'])))), h('tr', null, h('td', null, 'Tronc par rapport à la verticale'), h('td', { class: 'num', colspan: 2 }, m.tronc + '°'))))),
        h('p', { class: 'src' }, 'Tu peux déplacer chaque point jaune avec ton doigt si le squelette n\'est pas bien posé : les angles se recalculent.')));
    };
    const manual = (why) => { auto = false; P = {}; PTS.forEach(k => { P[k] = { x: GABARIT[k][0], y: GABARIT[k][1] }; }); status.textContent = why + ' Place les points jaunes sur tes articulations : épaules, coudes, poignets, hanches, genoux, chevilles.'; paint(); analyse(); };
    const run = () => {
      if (!media) return; if (isVideo) media.pause(); status.textContent = 'Recherche de ton corps dans l\'image. La première fois, l\'outil se charge : ça peut prendre jusqu\'à une minute.';
      detect(media).then(lm => { if (!lm) { manual('Je ne trouve pas ton corps dans cette image.'); return; } auto = true; P = {}; PTS.forEach(k => { const p = lm[MP[k]]; P[k] = { x: p.x, y: p.y, v: p.visibility }; }); status.textContent = 'Corps trouvé. Vérifie que les points sont bien sur tes articulations, corrige au besoin.'; paint(); analyse(); })
        .catch(() => manual('La détection automatique ne démarre pas sur cet appareil.'));
    };
    const pick = e => { const r = cv.getBoundingClientRect(), d = cv.width / r.width, b = box(), x = (e.clientX - r.left) * d, y = (e.clientY - r.top) * d; return { nx: (x - b.x) / b.w, ny: (y - b.y) / b.h, x, y, b, d }; };
    cv.addEventListener('pointerdown', e => { if (!P) return; const q = pick(e); let best = null, bd = 34 * q.d; PTS.forEach(k => { const dd = Math.hypot(q.b.x + P[k].x * q.b.w - q.x, q.b.y + P[k].y * q.b.h - q.y); if (dd < bd) { bd = dd; best = k; } }); if (best) { drag = best; try { cv.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } status.textContent = 'Tu déplaces : ' + NOMS[best] + '.'; paint(); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (!drag) return; const q = pick(e); P[drag].x = Math.max(0, Math.min(1, q.nx)); P[drag].y = Math.max(0, Math.min(1, q.ny)); P[drag].v = 1; paint(); });
    const up = () => { if (!drag) return; drag = null; auto = false; paint(); analyse(); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const onResize = () => fit(); global.addEventListener('resize', onResize);
    A.onLeave(() => { global.removeEventListener('resize', onResize); if (url) URL.revokeObjectURL(url); });
    const charger = (f, apres) => {
      if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(f); isVideo = /^video\//.test(f.type) || /\.(mp4|mov|m4v|webm)$/i.test(f.name || '');
      P = null; results.innerHTML = ''; wrap.innerHTML = ''; wrap.hidden = false; controls.hidden = false;
      if (isVideo) { media = h('video', { src: url, playsinline: true, muted: true, preload: 'auto' }); media.muted = true;
        media.addEventListener('loadeddata', () => { fit(); status.textContent = 'Avance jusqu\'au bon moment (' + mode.moment + '), puis touche Analyser cette image.'; });
        media.addEventListener('timeupdate', () => { if (media.duration) scrub.value = Math.round(media.currentTime / media.duration * 1000); });
        media.addEventListener('pause', () => { playB.innerHTML = A.ICON.play; }); media.addEventListener('play', () => { playB.innerHTML = A.ICON.pause; P = null; paint(); results.innerHTML = ''; });
        media.addEventListener('error', () => { status.textContent = 'Ce format de vidéo ne s\'ouvre pas ici. Essaie une vidéo en MP4, ou une photo.'; });
      } else { media = h('img', { src: url, alt: 'Ta photo' }); media.addEventListener('load', () => { fit(); status.textContent = 'Touche Analyser cette image.'; if (apres) apres(); }); }
      wrap.appendChild(media); wrap.appendChild(cv); A.$('.vtrans', controls).hidden = !isVideo;
    };
    file.addEventListener('change', () => { const f = file.files && file.files[0]; if (f) charger(f); });
    playB.addEventListener('click', () => { if (media && isVideo) { if (media.paused) media.play(); else media.pause(); } });
    scrub.addEventListener('input', () => { if (media && isVideo && media.duration) { media.pause(); media.currentTime = scrub.value / 1000 * media.duration; P = null; paint(); results.innerHTML = ''; } });
    const stepF = n => { if (media && isVideo) { media.pause(); media.currentTime = Math.max(0, Math.min(media.duration || 0, media.currentTime + n / 30)); P = null; paint(); results.innerHTML = ''; } };
    controls.appendChild(h('div', { class: 'vtrans stack' }, h('div', { class: 'transport' }, playB, scrub),
      h('div', { class: 'row' }, h('button', { class: 'chip', type: 'button', onclick: () => stepF(-1) }, '‹ image'), h('button', { class: 'chip', type: 'button', onclick: () => stepF(1) }, 'image ›'),
        A.chips([[1, 'Vitesse réelle'], [0.5, '½'], [0.25, '¼']], 1, v => { if (media && isVideo) media.playbackRate = v; }))));
    controls.appendChild(h('div', { class: 'grid g2' }, h('button', { class: 'btn y', type: 'button', onclick: run }, 'Analyser cette image'), h('button', { class: 'btn ghost', type: 'button', onclick: () => manual('Mode manuel.') }, 'Placer les points moi-même')));
    const venue = A.aAnalyser; A.aAnalyser = null;
    if (venue) { const id = venue.cat === 'passe' ? 'touche' : venue.cat; mode = MODES.filter(m => m.id === id)[0] || mode; setTimeout(() => charger(venue.blob, run), 0); }
    drawConsigne();
    return h('div', { class: 'stack-l' }, A.back('#moi', 'Moi'),
      h('div', null, h('p', { class: 'hand' }, 'ton geste, image par image'), h('h1', null, 'Analyse vidéo'), h('p', { class: 'lede' }, 'Choisis un geste, ouvre une courte vidéo ou une photo, arrête-toi au bon moment. L\'appli pose un squelette sur ton corps et mesure tes angles.')),
      h('p', { class: 'note' }, 'Ta vidéo reste dans ton appareil. Elle n\'est envoyée nulle part et l\'appli ne la garde pas : seules les mesures que tu choisis de noter sont conservées.'),
      A.chips(MODES.map(m => [m.id, m.nom]), mode.id, v => { mode = MODES.filter(m => m.id === v)[0]; drawConsigne(); if (P) analyse(); }, { label: 'Geste à analyser' }),
      h('div', { class: 'player' }, h('div', { class: 'stack' }, consigne, file, h('button', { class: 'btn wide', type: 'button', onclick: () => file.click() }, 'Ouvrir une vidéo ou une photo'), wrap, controls, status), results));
  });
  A.videoInternals = { mesures, MODES, detect };
})(window);
