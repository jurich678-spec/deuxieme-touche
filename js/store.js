/* Deuxième touche : données (dans ce navigateur seulement), niveaux, horaire, blessures actives. */
(function (global) {
  'use strict';
  const KEY = 'deuxieme-touche.v1';
  const C = global.DT_CONTENT;
  const blank = () => ({
    v: 2, profil: null, look: null,
    horaire: { jours: {}, autre: null, tournois: [] },
    xp: 0, jours: {}, checkins: [], blessures: [], seances: [], evals: [],
    quiz: { ok: {}, n: 0 }, tech: {}, defi: {}, questions: [], videos: [], taille: [],
    opt: { son: true, theme: 'auto' }
  });
  let db = blank(), kept = true;

  const pad = n => String(n).padStart(2, '0');
  const iso = dt => dt.getFullYear() + '-' + pad(dt.getMonth() + 1) + '-' + pad(dt.getDate());
  const parse = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const dow = s => parse(s).getDay();
  const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  const fmt = (s, court) => { if (!s) return ''; const d = parse(s); return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()] + (court ? '' : ' ' + d.getFullYear()); };
  const moisDe = s => { const d = parse(s); return MOIS[d.getMonth()] + ' ' + d.getFullYear(); };

  function load() {
    try {
      const raw = global.localStorage.getItem(KEY);
      if (raw) { const o = JSON.parse(raw), b = blank(); db = Object.assign(b, o); db.horaire = Object.assign(blank().horaire, o.horaire || {}); db.opt = Object.assign(blank().opt, o.opt || {}); db.quiz = Object.assign(blank().quiz, o.quiz || {}); }
    } catch (e) { kept = false; }
    ['checkins', 'blessures', 'seances', 'evals', 'questions', 'videos', 'taille'].forEach(k => { if (!Array.isArray(db[k])) db[k] = []; });
    if (!Array.isArray(db.horaire.tournois)) db.horaire.tournois = [];
    return db;
  }
  function save() {
    try { global.localStorage.setItem(KEY, JSON.stringify(db)); kept = true; } catch (e) { kept = false; }
    return kept;
  }
  function exportText() { return JSON.stringify(db); }
  function importText(txt) {
    const o = JSON.parse(txt);
    if (!o || typeof o !== 'object' || !('evals' in o || 'profil' in o)) throw new Error('format');
    db = Object.assign(blank(), o); save(); load(); return db;
  }
  function reset() { db = blank(); save(); }

  /* ---------- Niveaux et déblocages ---------- */
  const PAS = 120;
  const NIVEAUX = ['Recrue', 'Relève', 'Partante', 'Régulière', 'Meneuse', 'Capitaine', 'Étoile', 'Légende'];
  const DEBLOC = {
    terrain: { gym: 1, grunge: 2, aurore: 3, nuit: 4, erable: 5 },
    ballon: { classique: 1, grunge: 2, aurore: 3, feu: 4, neige: 5 },
    peau: { bois: 6 }
  };
  const NOMS = {
    terrain: { gym: 'Gymnase', grunge: 'Béton', aurore: 'Aurore', nuit: 'Néon', erable: 'Érable' },
    ballon: { classique: 'Classique', grunge: 'Encre', aurore: 'Aurore', feu: 'Feu', neige: 'Neige' },
    peau: { bois: 'Mannequin de bois' }
  };
  const niveau = (xp) => Math.min(NIVEAUX.length, 1 + Math.floor((xp === undefined ? db.xp : xp) / PAS));
  const nomNiveau = n => NIVEAUX[(n || niveau()) - 1];
  const debloque = (genre, cle) => niveau() >= ((DEBLOC[genre] || {})[cle] || 1);
  function prochain() {
    const n = niveau(); let best = null;
    Object.keys(DEBLOC).forEach(g => Object.keys(DEBLOC[g]).forEach(k => { const lv = DEBLOC[g][k]; if (lv > n && (!best || lv < best.niv)) best = { niv: lv, genre: g, cle: k, nom: NOMS[g][k] }; }));
    return best;
  }
  function gagne(n, cle) {
    const t = today(), j = db.jours[t] || (db.jours[t] = { xp: 0, k: {} });
    if (cle) { if (j.k[cle]) return { xp: 0 }; j.k[cle] = 1; }
    const avant = niveau(); db.xp += n; j.xp += n; save();
    const apres = niveau();
    const gains = [];
    if (apres > avant) Object.keys(DEBLOC).forEach(g => Object.keys(DEBLOC[g]).forEach(k => { if (DEBLOC[g][k] === apres) gains.push(NOMS[g][k]); }));
    return { xp: n, monte: apres > avant ? apres : 0, gains };
  }
  function serie() {
    let n = 0, d = today(); if (!db.jours[d]) d = addDays(d, -1);
    while (db.jours[d] && db.jours[d].xp > 0) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------- Horaire ---------- */
  function typeJour(d) {
    const h = db.horaire, cle = C.JOURS[dow(d)];
    if (h.tournois.indexOf(d) >= 0) return 'tournoi';
    const a = h.autre;
    if (a && a.jour === cle && (!a.du || d >= a.du) && (!a.au || d <= a.au)) return 'sport';
    if (h.tournois.indexOf(addDays(d, -1)) >= 0) return 'recup';
    return h.jours[cle] || 'libre';
  }
  const prochainTournoi = (d) => db.horaire.tournois.filter(x => x >= (d || today())).sort()[0] || null;
  function semaine(d) {
    d = d || today(); const start = addDays(d, -((dow(d) + 6) % 7)); const out = [];
    for (let i = 0; i < 7; i++) { const x = addDays(start, i); out.push({ d: x, type: typeJour(x), auj: x === d, fait: db.seances.filter(s => s.d === x).length }); }
    return out;
  }

  /* ---------- Blessures actives et zones à ménager ---------- */
  const blessuresActives = () => db.blessures.filter(b => !b.clos);
  function zonesMenagees(d) {
    d = d || today(); const z = {};
    blessuresActives().forEach(b => { z[b.zone] = 'blessure'; });
    const ci = db.checkins.filter(c => c.d === d)[0];
    if (ci && ci.douleur && !z[ci.douleur]) z[ci.douleur] = 'douleur';
    return z;
  }
  function exoPermis(id, zones) {
    const e = C.EXOS[id]; zones = zones || zonesMenagees();
    if (zones.tete) return false;
    return !(e.z || []).some(k => zones[k]);
  }
  const FORCE = { ctr: 1, hau: 1, sau: 1, jam: 1 };
  const VIF = { car: 1, pie: 1, sau: 1 };
  function dernier(id) { const s = db.seances.filter(x => x.id === id).map(x => x.d).sort(); return s.length ? s[s.length - 1] : ''; }
  /* Séances proposées pour un jour donné, avec la raison. */
  function plan(d) {
    d = d || today(); const type = typeJour(d), zones = zonesMenagees(d), out = { type, zones, items: [], note: '' };
    if (zones.tete) { out.note = 'Coup à la tête en suivi : pas de séance tant qu\'un médecin n\'a pas donné son accord. Suis les étapes dans Blessures.'; return out; }
    const ci = db.checkins.filter(c => c.d === d)[0];
    if (ci && ci.energie <= 2 && type !== 'tournoi') { out.items = [['mob', 'Énergie basse aujourd\'hui : on reste léger.']]; out.note = 'Ton bilan dit que tu es fatiguée. Souplesse seulement, et une bonne nuit.'; return out; }
    const veille = db.seances.filter(s => s.d === addDays(d, -1)), hier = veille.some(s => FORCE[s.id] || s.f), hierVif = veille.some(s => VIF[s.id]);
    const demainTournoi = typeJour(addDays(d, 1)) === 'tournoi';
    if (type === 'tournoi') { out.items = [['ech', 'Avant ton premier match.'], ['men', 'Entre deux matchs : respire et revois tes mots.']]; out.note = 'Jour de tournoi : ouvre aussi ton plan de repas dans Nutrition.'; }
    else if (type === 'recup') { out.items = [['rec', 'Lendemain de tournoi : on récupère.']]; }
    else if (type === 'pratique') { out.items = [['ech', 'Avant ta pratique.'], ['mob', 'Après ta pratique, ou ce soir.']]; }
    else if (type === 'sport') { out.items = [['mob', 'Après ton autre sport.']]; out.note = 'Ton autre sport compte comme entraînement : pas de renforcement en plus aujourd\'hui.'; }
    else if (type === 'repos') { out.items = [['mob', 'Si tu en as envie. Sinon, vrai repos.']]; }
    else {
      let pool = ['chv', 'pie', 'ctr', 'bal', 'ref', 'jam', 'car', 'sau', 'hau'];
      if (hier) pool = pool.filter(x => !FORCE[x]);
      if (hierVif) pool = pool.filter(x => !VIF[x]);
      if (demainTournoi) pool = pool.filter(x => ['sau', 'hau', 'jam', 'car', 'pie'].indexOf(x) < 0);
      pool.sort((a, b) => dernier(a) < dernier(b) ? -1 : dernier(a) > dernier(b) ? 1 : 0);
      const pick = pool.filter(id => C.SEANCES.filter(s => s.id === id)[0].exos.filter(e => !C.EXOS[e].repos && exoPermis(e, zones)).length >= 3)[0];
      if (pick) out.items = [['ech', 'Pour commencer.'], [pick, hier ? 'Hier tu as fait du renforcement : aujourd\'hui, autre chose.' : demainTournoi ? 'Tournoi demain : on reste léger.' : 'C\'est celle que tu as faite il y a le plus longtemps.']];
      else out.items = [['mob', 'Avec ce que tu ménages en ce moment, on reste sur la souplesse.']];
    }
    return out;
  }

  /* ---------- Évaluations ---------- */
  function noteTech(def, a) {
    let s = 0, n = 0; def.eval.forEach(e => { const v = a[e[0]]; if (v !== undefined && v !== null) { s += v; n++; } });
    return n === def.eval.length ? Math.round(s / (n * 3) * 100) : null;
  }

  global.DT_STORE = {
    get db() { return db; }, get kept() { return kept; },
    load, save, exportText, importText, reset,
    today, addDays, dow, fmt, moisDe, parse, iso,
    PAS, NIVEAUX, DEBLOC, NOMS, niveau, nomNiveau, debloque, prochain, gagne, serie,
    typeJour, prochainTournoi, semaine, blessuresActives, zonesMenagees, exoPermis, plan, dernier, noteTech, FORCE
  };
})(window);
