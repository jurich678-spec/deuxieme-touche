/* Deuxième touche : outils communs (éléments, navigation, scène 3D partagée, sons, recherche). */
(function (global) {
  'use strict';
  const S = global.DT_STORE, C = global.DT_CONTENT, TECH = global.DT_TECH.list;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* Espace insécable avant : ; ! ? » et après « : une ligne ne commence jamais par un signe. */
  const liant = t => t.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  function h(tag, attrs) {
    const e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(k => {
      const v = attrs[k]; if (v === null || v === undefined || v === false) return;
      if (k === 'class') e.className = v; else if (k === 'html') e.innerHTML = v; else if (k === 'text') e.textContent = v;
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    });
    const add = c => { if (c === null || c === undefined || c === false) return; if (Array.isArray(c)) c.forEach(add); else e.appendChild(typeof c === 'object' ? c : document.createTextNode(tag === 'textarea' ? String(c) : liant(String(c)))); };
    for (let i = 2; i < arguments.length; i++) add(arguments[i]);
    return e;
  }
  const ul = (items, cls) => h('ul', { class: cls }, items.map(t => h('li', null, t)));
  const ICON = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 4l14 8-14 8z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    replay: '<svg viewBox="0 0 24 24"><path d="M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z"/></svg>'
  };
  function srcLine(ids) {
    ids = [].concat(ids || []).filter(Boolean); if (!ids.length) return null;
    const p = h('p', { class: 'src' }, ids.length > 1 ? 'Sources : ' : 'Source : ');
    ids.forEach((id, i) => { const s = C.SOURCES[id]; if (!s) return; if (i) p.appendChild(document.createTextNode(' ; ')); p.appendChild(h('a', { href: '#moi-sources' }, s.org)); });
    return p;
  }
  function back(href, txt) { return h('a', { class: 'back', href }, '‹ ' + txt); }
  function chips(items, cur, on, opt) {
    opt = opt || {};
    const row = h('div', { class: 'row' + (opt.cls ? ' ' + opt.cls : ''), role: 'group', 'aria-label': opt.label });
    items.forEach(it => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(it[0] === cur) }, it[1]);
      b.addEventListener('click', () => { if (!opt.multi) $$('.chip', row).forEach(x => x.setAttribute('aria-pressed', 'false')); const now = opt.multi ? b.getAttribute('aria-pressed') !== 'true' : true; b.setAttribute('aria-pressed', String(now)); Sound.tick(); on(it[0], now); });
      row.appendChild(b);
    });
    return row;
  }
  function scale(n, cur, on, labels) {
    const d = h('div', { class: 'scale' + (n === 4 ? ' s4' : n === 10 ? ' s10' : '') });
    for (let i = 0; i < n; i++) {
      const val = labels ? i : i + 1;
      const b = h('button', { type: 'button', 'aria-pressed': String(cur === val) }, labels ? labels[i] : String(val));
      b.addEventListener('click', () => { $$('button', d).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); Sound.tick(); on(val); });
      d.appendChild(b);
    }
    return d;
  }

  /* ---------- Sons (synthèse simple, aucun enregistrement, aucune voix) ---------- */
  const Sound = {
    ctx: null,
    ok() { if (!S.db.opt.son) return null; try { if (!this.ctx) { const AC = global.AudioContext || global.webkitAudioContext; if (!AC) return null; this.ctx = new AC(); } if (this.ctx.state === 'suspended') this.ctx.resume(); return this.ctx; } catch (e) { return null; } },
    tone(f0, f1, dur, vol, type) { const c = this.ok(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02); },
    hit(force) {
      const c = this.ok(); if (!c) return; const t = c.currentTime, n = Math.floor(c.sampleRate * 0.09), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = force > 0.7 ? 1500 : 800; g.gain.value = 0.5 * (0.5 + force * 0.5);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); this.tone(force > 0.7 ? 190 : 150, 70, 0.11, 0.35);
    },
    tick() { this.tone(720, 520, 0.035, 0.05, 'triangle'); },
    good() { this.tone(660, 660, 0.09, 0.12, 'triangle'); setTimeout(() => this.tone(990, 990, 0.14, 0.12, 'triangle'), 90); },
    bad() { this.tone(220, 150, 0.16, 0.1, 'triangle'); },
    win() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, f, 0.16, 0.12, 'triangle'), i * 95)); }
  };

  let toastT = 0;
  function toast(html, ms) {
    let t = $('#toast'); if (!t) { t = h('div', { id: 'toast', class: 'toast', role: 'status' }); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms || 2600);
  }
  function gain(n, cle, quoi) {
    const r = S.gagne(n, cle); refreshTop();
    if (!r.xp) return r;
    if (r.monte) { Sound.win(); toast('Niveau ' + r.monte + ' : <b>' + S.nomNiveau(r.monte) + '</b>' + (r.gains.length ? '<br>Débloqué : ' + r.gains.join(', ') : ''), 4600); }
    else toast('<b>+' + r.xp + ' points</b>' + (quoi ? ' · ' + quoi : ''));
    return r;
  }
  function refreshTop() {
    const el = $('#lvl'); if (!el) return; const xp = S.db.xp, n = S.niveau(), max = n >= S.NIVEAUX.length;
    $('span', el).textContent = S.nomNiveau(n); $('b', el).style.width = (max ? 100 : Math.round((xp % S.PAS) / S.PAS * 100)) + '%';
    el.setAttribute('aria-label', 'Niveau ' + n + ', ' + S.nomNiveau(n) + ', ' + xp + ' points');
  }
  function applyTheme() { const t = S.db.opt.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }

  /* ---------- Scène 3D partagée : un seul contexte WebGL pour toute l'appli ---------- */
  const Host = {
    el: null, stage: null, ctrl: null, failed: false, extras: null,
    look() { return Object.assign({}, global.DT.DEFAULT_LOOK, S.db.look || {}); },
    gauche() { return !!(S.db.profil && S.db.profil.main === 'gauche'); },
    ensure() {
      if (this.el) return;
      const canvas = h('canvas', { 'aria-label': 'Scène 3D' }), overlay = h('div', { class: 'overlay' });
      this.extras = h('div', { class: 'overlay extras' }); this.el = h('div', { class: 'stage' }, canvas, overlay, this.extras);
      try { this.stage = new global.DT.Stage(canvas, overlay, {}); }
      catch (e) { this.failed = true; this.el.innerHTML = ''; this.el.appendChild(h('div', { class: 'nogl' }, global.DT.missing ? 'La 3D n\'a pas pu se charger. Vérifie ta connexion Internet, puis recharge la page. Le reste de l\'appli fonctionne.' : 'Cet appareil n\'arrive pas à afficher la 3D. Les étapes restent lisibles plus bas.')); }
      if (this.stage && global.ResizeObserver) new ResizeObserver(() => { if (this.el.isConnected) this.stage.resize(); }).observe(this.el);
      global.addEventListener('resize', () => { if (this.stage && this.el.isConnected) this.stage.resize(); });
    },
    mount(slot, def, ctrl, cls) {
      this.ensure(); this.el.className = 'stage' + (cls ? ' ' + cls : ''); this.extras.innerHTML = ''; slot.appendChild(this.el); this.ctrl = ctrl || {};
      const st = this.stage; if (!st) return null;
      st.onChange = null; st.showPath = true; st.showMarks = true; st.showGhosts = false;
      st.setMirror(!!def.lat && this.gauche()); st.setLook(this.look()); st.setClip(def); st.setLabels([]); st.resize(); st.dirty = true;
      return st;
    },
    unmount() { this.ctrl = null; if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el); },
    /* Vignette d'une technique avec la joueuse de l'utilisatrice. */
    thumbs: {},
    thumb(def, t, view) {
      const key = def.id + JSON.stringify(S.db.look || 0) + this.gauche();
      if (this.thumbs[key]) return this.thumbs[key];
      this.ensure(); const st = this.stage; if (!st) return '';
      const park = h('div', { style: 'position:fixed;left:-2000px;top:0;width:300px;height:360px' }); document.body.appendChild(park);
      const prevParent = this.el.parentNode, prevClass = this.el.className; this.el.className = 'stage'; this.el.style.aspectRatio = 'auto'; this.el.style.height = '360px'; park.appendChild(this.el);
      let url = '';
      try {
        st.showPath = true; st.showMarks = false; st.showGhosts = false; st.setMirror(!!def.lat && this.gauche()); st.setLook(this.look()); st.setClip(def); st.setLabels([]); st.resize();
        st.setView(view || def.defaultView || 'trois', true); st.t = t; st.render(); url = st.canvas.toDataURL('image/jpeg', 0.82);
      } catch (e) { url = ''; }
      this.el.style.aspectRatio = ''; this.el.style.height = ''; this.el.className = prevClass; park.removeChild(this.el); document.body.removeChild(park);
      if (prevParent) prevParent.appendChild(this.el);
      if (url) this.thumbs[key] = url; return url;
    }
  };
  let last = 0;
  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    const st = Host.stage;
    if (st && Host.ctrl && Host.el.isConnected && st.clip) {
      if (Host.ctrl.tick) Host.ctrl.tick(dt, st);
      if (st.dirty) { st.dirty = false; st.render(dt); }
    }
    global.requestAnimationFrame(frame);
  }

  /* ---------- Navigation ---------- */
  const routes = {}, leave = [];
  const TAB_OF = r => r === 'accueil' ? 'accueil' : /^(techniques|tech-|defi-)/.test(r) ? 'techniques' : /^(jeu|choix-)/.test(r) ? 'jeu' : /^seance/.test(r) ? 'seances' : /^moi/.test(r) ? 'moi' : '';
  function route(name, fn) { routes[name] = fn; }
  function onLeave(fn) { leave.push(fn); }
  function go() {
    let r = (global.location.hash || '').replace(/^#/, '') || 'accueil';
    if (!S.db.profil && r !== 'bienvenue') { r = 'bienvenue'; }
    let fn = routes[r], arg = null;
    if (!fn) { const i = r.indexOf('-'); if (i > 0 && routes[r.slice(0, i) + '-*']) { fn = routes[r.slice(0, i) + '-*']; arg = r.slice(i + 1); } }
    if (!fn) { fn = routes.accueil; r = 'accueil'; }
    while (leave.length) { try { leave.pop()(); } catch (e) { /* rien */ } }
    Host.unmount();
    const main = $('#view'); main.innerHTML = '';
    let node; try { node = fn(arg); } catch (e) { node = h('div', { class: 'card' }, h('h3', null, 'Oups'), h('p', { class: 'muted' }, 'Cette page n\'a pas pu s\'ouvrir. Reviens à l\'accueil et réessaie.'), h('p', { class: 'src' }, String(e && e.message || e))); if (global.console) console.error(e); }
    if (node) main.appendChild(node);
    const tab = TAB_OF(r); $$('.tabs a').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.body.classList.toggle('bare', r === 'bienvenue'); $('.tabs').hidden = r === 'bienvenue'; $('#lvl').hidden = r === 'bienvenue';
    global.scrollTo(0, 0); refreshTop();
  }
  function nav(r) { if (('#' + r) === global.location.hash) go(); else global.location.hash = r; }

  /* ---------- Recherche dans le carnet ---------- */
  const fold = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
  const STOP = 'les des une que qui est pour pas dans sur avec quoi comment quand faire fait dois peux puis mon mes ton tes son ses the est-ce ce cette quel quelle quels mais plus tout tous elle elles ils moi toi vous nous aux'.split(' ');
  let index = null;
  function buildIndex() {
    index = [];
    const add = (t, txt, href, ou) => index.push({ t, txt, href, ou, ft: fold(t), fx: fold(txt) });
    TECH.forEach(d => { add(d.nom, d.resume, 'tech-' + d.id, 'Techniques'); d.steps.forEach(s => add(d.nom + ' : ' + s.titre, s.points.join(' '), 'tech-' + d.id, 'Techniques')); });
    C.REGLES.forEach(r => add(r.titre, r.points.join(' '), 'jeu-regles', 'Règles'));
    add(C.LIGUE.titre, C.LIGUE.points.join(' ') + ' filet hauteur libéro changements substitutions', 'jeu-ligue', 'Ta ligue');
    C.TACTIQUES.forEach(r => add(r.titre, r.points.join(' ') + ' ' + (r.plus || ''), 'jeu-tactiques', 'Tactiques'));
    add('Rotation et postes', 'rotation tourner postes 1 2 3 4 5 6 avant arrière sens aiguilles montre ordre service', 'jeu-rotation', 'Jeu');
    C.SEANCES.forEach(s => add(s.nom, s.pourquoi + ' ' + s.quand + ' ' + s.exos.map(e => C.EXOS[e].nom).join(' '), 'seance-' + s.id, 'Séances'));
    Object.keys(C.ZONES).forEach(z => { const b = C.BLESSURES[z]; if (!b || (z !== 'autre' && b === C.BLESSURES.autre)) return; add('Blessure : ' + C.ZONES[z].toLowerCase(), b.tout.join(' ') + ' ' + b.voir.join(' ') + ' ' + b.retour.join(' ') + ' ' + (z === 'tete' ? 'commotion ' : z === 'main' ? 'pouce doigt entorse foulure ' : z === 'cheville' ? 'entorse foulure ' : '') + b.note, 'moi-blessures', 'Santé'); });
    const N = C.NUTRITION;
    add('Manger avant et après le sport', N.quand.join(' ') + ' ' + N.idees.join(' ') + ' collation repas tournoi match dejeuner', 'moi-nutrition', 'Nutrition');
    add('Boire', N.eau.join(' ') + ' eau hydratation soif gourde', 'moi-nutrition', 'Nutrition');
    add('Calcium, vitamine D, fer', N.cles.map(c => c.nom + ' ' + c.role + ' ' + c.ou).join(' '), 'moi-nutrition', 'Nutrition');
    add('Glucides, protéines, gras', N.carburant.map(c => c.nom + ' ' + c.role + ' ' + c.ou).join(' ') + ' manger aliments energie', 'moi-nutrition', 'Nutrition');
    add('Sommeil et repos', C.SOMMEIL.points.join(' ') + ' dormir coucher fatigue', 'moi-sante', 'Santé');
    C.ATHLETE.forEach(a => add(a.t, a.d + ' athlète meilleure progresser entrainement musculation force', 'moi-athlete', 'Devenir une meilleure athlète'));
  }
  function search(q) {
    if (!index) buildIndex();
    const toks = fold(q).split(' ').filter(w => w.length > 2 && STOP.indexOf(w) < 0).map(w => w.length > 5 ? w.slice(0, 5) : w);
    if (!toks.length) return [];
    return index.map(it => { let sc = 0; toks.forEach(w => { if (it.ft.indexOf(w) >= 0) sc += 3; else if (it.fx.indexOf(w) >= 0) sc += 1; }); return { it, sc }; })
      .filter(x => x.sc > 0).sort((a, b) => b.sc - a.sc).slice(0, 7).map(x => x.it);
  }

  /* ---------- Petit graphique en lignes ---------- */
  function lineChart(series, opt) {
    opt = opt || {}; const W = 340, H = opt.h || 150, L = 42, R = 10, Tp = 8, B = 22, NS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'chart'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', opt.label || 'Graphique');
    const mk = (n, a, txt) => { const e = document.createElementNS(NS, n); Object.keys(a).forEach(k => e.setAttribute(k, a[k])); if (txt !== undefined) e.textContent = txt; svg.appendChild(e); return e; };
    const xs = []; series.forEach(s => s.pts.forEach(p => { if (xs.indexOf(p[0]) < 0) xs.push(p[0]); })); xs.sort();
    let lo = opt.min, hi = opt.max; const all = []; series.forEach(s => s.pts.forEach(p => all.push(p[1])));
    if (lo === undefined) lo = Math.min.apply(null, all); if (hi === undefined) hi = Math.max.apply(null, all); if (hi === lo) { hi += 1; lo -= 1; }
    const X = d => xs.length < 2 ? L + (W - L - R) / 2 : L + (W - L - R) * xs.indexOf(d) / (xs.length - 1), Y = v => Tp + (H - Tp - B) * (1 - (v - lo) / (hi - lo));
    for (let i = 0; i <= 2; i++) { const v = lo + (hi - lo) * i / 2, y = Y(v); mk('line', { x1: L, x2: W - R, y1: y, y2: y, stroke: 'var(--line)', 'stroke-width': 1 }); mk('text', { x: L - 5, y: y + 4, 'text-anchor': 'end' }, Math.round(v) + (opt.unit || '')); }
    if (xs.length) { mk('text', { x: L, y: H - 5, 'text-anchor': 'start' }, S.fmt(xs[0], true)); if (xs.length > 1) mk('text', { x: W - R, y: H - 5, 'text-anchor': 'end' }, S.fmt(xs[xs.length - 1], true)); }
    series.forEach(s => {
      if (s.pts.length > 1) mk('polyline', { points: s.pts.map(p => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' '), fill: 'none', stroke: s.color, 'stroke-width': 2.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      s.pts.forEach(p => mk('circle', { cx: X(p[0]), cy: Y(p[1]), r: 3.6, fill: s.color }));
    });
    return svg;
  }
  const COLORS = ['#1f6f93', '#f5a300', '#c9302a', '#1c7c53', '#7a4fd0', '#d9488b', '#5a6b8c'];

  function copy(txt) {
    try { if (global.navigator.clipboard && global.navigator.clipboard.writeText) return global.navigator.clipboard.writeText(txt).then(() => true, () => false); } catch (e) { /* suite */ }
    return Promise.resolve(false);
  }

  global.DTA = { $, $$, h, ul, ICON, srcLine, back, chips, scale, Sound, toast, gain, refreshTop, applyTheme, Host, route, onLeave, go, nav, search, lineChart, COLORS, copy, startLoop() { global.requestAnimationFrame(frame); } };
})(window);
