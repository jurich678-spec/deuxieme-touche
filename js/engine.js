/* Deuxième touche : moteur 3D.
   Mannequin articulé résolu par cinématique inverse à partir d'images clés,
   ballon balistique, scène de gymnase, caméra orbitale tactile, étiquettes projetées. */
(function (global) {
  'use strict';
  const T = global.THREE;
  if (!T) { /* three.js n'a pas pu se charger (réseau) : l'appli reste utilisable, sans la 3D */
    global.DT = { missing: true, Stage: function () { throw new Error('three.js absent'); }, Clip: function () {}, BODY: {},
      DEFAULT_LOOK: { peau: '#e3ac82', cheveux: '#3b2a22', coiffure: 'queue', bandeau: true, maillot: '#f5c518', numero: 7, short: '#1b2748', genoux: '#f4f1ea', souliers: '#f6f6f2', accent: '#ff4a3a', ballon: 'classique', terrain: 'gym' },
      THEMES: { gym: {}, erable: {}, nuit: {}, aurore: {}, grunge: {} }, BALLS: { classique: [], aurore: [], feu: [], neige: [], grunge: [] } };
    return;
  }
  const V3 = T.Vector3, Quat = T.Quaternion, M4 = T.Matrix4, Euler = T.Euler;
  const DEG = Math.PI / 180, GRAV = 9.81;
  const UP = new V3(0, 1, 0);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const v3 = a => new V3(a[0], a[1], a[2]);
  const arr = v => [v.x, v.y, v.z];

  /* Proportions pour une joueuse de 1,57 m (5 pi 2 po). */
  const BODY = {
    thigh: 0.385, shin: 0.385, hipHalf: 0.085,
    spineLow: 0.18, spineUp: 0.27, shHalf: 0.162, neck: 0.075,
    upper: 0.285, fore: 0.235, ballR: 0.105
  };

  /* ---------- Interpolation d'Hermite à tangentes monotones (pas de dépassement sur les paliers) ---------- */
  function tangent(pm, p, pn, tm, t, tn) {
    const out = new Array(p.length);
    for (let k = 0; k < p.length; k++) {
      const d0 = (p[k] - pm[k]) / Math.max(1e-6, t - tm);
      const d1 = (pn[k] - p[k]) / Math.max(1e-6, tn - t);
      if (d0 * d1 <= 0) out[k] = 0;
      else {
        const m = (d0 + d1) / 2, lim = 3 * Math.min(Math.abs(d0), Math.abs(d1));
        out[k] = Math.sign(m) * Math.min(Math.abs(m), lim);
      }
    }
    return out;
  }
  function herm(K, i, t, get) {
    const a = K[i], b = K[i + 1], p1 = get(a), p2 = get(b);
    const hasPrev = i > 0, hasNext = i + 2 < K.length;
    const m1 = hasPrev ? tangent(get(K[i - 1]), p1, p2, K[i - 1].t, a.t, b.t) : p1.map(() => 0);
    const m2 = hasNext ? tangent(p1, p2, get(K[i + 2]), a.t, b.t, K[i + 2].t) : p2.map(() => 0);
    const h = b.t - a.t, u = clamp((t - a.t) / h, 0, 1), u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    return p1.map((_, k) => h00 * p1[k] + h10 * h * m1[k] + h01 * p2[k] + h11 * h * m2[k]);
  }

  /* ---------- Cinématique inverse à deux segments ---------- */
  function ik2(A, target, l1, l2, pole) {
    const d = target.clone().sub(A);
    const L = d.length();
    const Lc = clamp(L, Math.abs(l1 - l2) + 1e-4, (l1 + l2) * 0.9995);
    const dir = L > 1e-6 ? d.multiplyScalar(1 / L) : new V3(0, -1, 0);
    const cosA = clamp((l1 * l1 + Lc * Lc - l2 * l2) / (2 * l1 * Lc), -1, 1);
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    let perp = pole.clone().addScaledVector(dir, -pole.dot(dir));
    if (perp.lengthSq() < 1e-8) {
      perp = new V3(1, 0, 0).addScaledVector(dir, -dir.x);
      if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1);
    }
    perp.normalize();
    const mid = A.clone().addScaledVector(dir, l1 * cosA).addScaledVector(perp, l1 * sinA);
    const end = A.clone().addScaledVector(dir, Lc);
    return { mid, end };
  }

  /* ---------- Repères du corps ---------- */
  function bodyFrames(c) {
    const qP = new Quat().setFromEuler(new Euler(c.rot[1] * DEG, c.rot[0] * DEG, c.rot[2] * DEG, 'YXZ'));
    const qS = new Quat().setFromEuler(new Euler(c.sp[0] * DEG, c.sp[1] * DEG, c.sp[2] * DEG, 'YXZ'));
    const qC = qP.clone().multiply(qS);
    const qM = qP.clone().slerp(qC, 0.4);
    const ax = (q, x, y, z) => new V3(x, y, z).applyQuaternion(q);
    const hipC = v3(c.pel);
    const mid = hipC.clone().add(ax(qM, 0, BODY.spineLow, 0));
    const shC = mid.clone().add(ax(qC, 0, BODY.spineUp, 0));
    const sh = c.shrug[0], pr = c.prot[0];
    return {
      qP, qC, qM, hipC, mid, shC, ax,
      shL: shC.clone().add(ax(qC, BODY.shHalf - pr * 0.5, sh, pr)),
      shR: shC.clone().add(ax(qC, -BODY.shHalf + pr * 0.5, sh, pr)),
      hipL: hipC.clone().add(ax(qP, BODY.hipHalf, 0, 0)),
      hipR: hipC.clone().add(ax(qP, -BODY.hipHalf, 0, 0)),
      pivot: shC.clone().add(ax(qC, 0, BODY.neck + sh * 0.4, 0))
    };
  }
  function lookQuat(fwd, upRef) {
    const z = fwd.clone().normalize();
    const x = new V3().crossVectors(upRef, z);
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
    x.normalize();
    const y = new V3().crossVectors(z, x);
    return new Quat().setFromRotationMatrix(new M4().makeBasis(x, y, z));
  }

  /* ---------- Mains ----------
     Repère local d'une main : s (côté du pouce), n (normale de la paume), f (du poignet vers les doigts). */
  const FAN = [0.38, 0.12, -0.14, -0.42];
  const KNUCKLE = [[0.027, 0, 0.086], [0.009, 0, 0.090], [-0.009, 0, 0.086], [-0.026, 0, 0.078]];
  const FLEN = [0.076, 0.084, 0.078, 0.062];
  const THUMB = { base: [0.030, 0.004, 0.022], len: 0.064 };
  const nrm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const SHAPES = {
    relax: { dir: i => nrm([FAN[i] * 0.3, 0.45, 0.8]), ext: 0.9, thumb: nrm([0.75, 0.35, 0.55]), pole: [0, -1, 0.2] },
    flat: { dir: i => [0, 0, 1], ext: 0.999, thumb: nrm([0.35, 0, 0.95]), pole: [0, -1, 0.2] },
    firm: { dir: i => nrm([FAN[i] * 0.45, 0.04, 1]), ext: 0.995, thumb: nrm([0.8, 0.05, 0.6]), pole: [0, -1, 0.2] },
    spread: { dir: i => nrm([FAN[i], -0.05, 1]), ext: 0.995, thumb: nrm([0.95, 0.05, 0.3]), pole: [0, -1, 0.2] },
    cup: { dir: i => nrm([FAN[i] * 0.5, 0.42, 0.9]), ext: 0.93, thumb: nrm([0.9, 0.35, 0.25]), pole: [0, -1, 0.2] },
    fist: { dir: i => nrm([0, 0.89, -0.46]), ext: 0.55, thumb: nrm([0.22, 0.12, 1]), pole: [0, 0.2, 1] },
    wrap: { dir: i => nrm([0, 0.95, 0.3]), ext: 0.8, thumb: nrm([0.22, 0.12, 1]), pole: [0, -0.2, 1] }
  };
  function shapeTips(shape) {
    const S = SHAPES[shape] || SHAPES.relax;
    const tips = KNUCKLE.map((k, i) => { const d = S.dir(i), l = FLEN[i] * S.ext; return [k[0] + d[0] * l, k[1] + d[1] * l, k[2] + d[2] * l]; });
    const td = S.thumb, tl = THUMB.len * 0.98;
    tips.push([THUMB.base[0] + td[0] * tl, THUMB.base[1] + td[1] * tl, THUMB.base[2] + td[2] * tl]);
    tips.pole = S.pole;
    return tips;
  }
  function handBasis(sgn, f, n) {
    const F = f.clone().normalize();
    const N = n.clone().addScaledVector(F, -n.dot(F));
    if (N.lengthSq() < 1e-8) N.set(0, 1, 0).addScaledVector(F, -F.y);
    N.normalize();
    const S = sgn > 0 ? new V3().crossVectors(N, F) : new V3().crossVectors(F, N);
    return { s: S, n: N, f: F };
  }
  const toWorld = (W, b, l) => W.clone().addScaledVector(b.s, l[0]).addScaledVector(b.n, l[1]).addScaledVector(b.f, l[2]);
  const toLocal = (W, b, p) => { const d = p.clone().sub(W); return [d.dot(b.s), d.dot(b.n), d.dot(b.f)]; };

  /* Plateau de manchette : repère défini par l'angle sous l'horizontale, le lacet et le roulis. */
  function platFrame(spec, F) {
    const fw = new V3(0, 0, 1).applyQuaternion(F.qC); fw.y = 0; fw.normalize();
    fw.applyAxisAngle(UP, (spec.yaw || 0) * DEG);
    const left = new V3().crossVectors(UP, fw).normalize();
    const p = spec.pitch * DEG;
    const D = fw.clone().multiplyScalar(Math.cos(p)).add(new V3(0, -Math.sin(p), 0));
    const N = fw.clone().multiplyScalar(Math.sin(p)).add(new V3(0, Math.cos(p), 0));
    if (spec.roll) { left.applyAxisAngle(D, spec.roll * DEG); N.applyAxisAngle(D, spec.roll * DEG); }
    const L = (BODY.upper + BODY.fore) * 0.996, sh = BODY.shHalf - 0.03;
    const reach = Math.sqrt(L * L - sh * sh) * (spec.reach || 1);
    const shMid = F.shL.clone().add(F.shR).multiplyScalar(0.5);
    const M = shMid.addScaledVector(D, reach);
    return { D, N, left, M };
  }
  /* Centre de la sphère que les mains épousent pour la touche. */
  function ballCenter(spec, F) { const o = spec.o; return F.pivot.clone().add(F.ax(F.qC, o[0], o[1], o[2])); }

  function wristWorld(spec, sgn, F) {
    if (spec.m === 'plat') { const P = platFrame(spec, F); return P.M.clone().addScaledVector(P.left, sgn * 0.027); }
    if (spec.m === 'ball') { const wo = spec.wo || [0.122, -0.118, -0.07]; return ballCenter(spec, F).add(F.ax(F.qC, sgn * wo[0], wo[1], wo[2])); }
    const w = spec.w; return F.shC.clone().add(F.ax(F.qC, sgn * w[0], w[1], w[2]));
  }
  function poleWorld(spec, sgn, F) {
    const p = spec.pole || (spec.m === 'ball' ? [1, -0.25, 0.4] : [0.55, -0.7, -0.45]);
    return F.ax(F.qC, sgn * p[0], p[1], p[2]);
  }
  /* État d'une main (repère + bouts de doigts en coordonnées locales) pour une image clé donnée. */
  function handPose(spec, sgn, F, W, fore) {
    let b, tips;
    if (spec.m === 'plat') {
      const P = platFrame(spec, F), a = 24 * DEG;
      const Dd = P.D.clone().multiplyScalar(Math.cos(a)).addScaledVector(P.N, -Math.sin(a));
      b = handBasis(sgn, Dd, P.left.clone().multiplyScalar(-sgn));
      tips = shapeTips(sgn > 0 ? 'wrap' : 'fist');
      const thumbT = P.M.clone().addScaledVector(Dd, 0.098).addScaledVector(P.N, 0.03).addScaledVector(P.left, sgn * 0.012);
      tips[4] = toLocal(W, b, thumbT);
    } else if (spec.m === 'ball') {
      const O = ballCenter(spec, F), R = BODY.ballR + 0.006;
      const inward = F.ax(F.qC, -sgn, 0, 0), up = F.ax(F.qC, 0, 1, 0), back = F.ax(F.qC, 0, 0, -1);
      const f = up.clone().addScaledVector(inward, 0.55).addScaledVector(back, 0.1).normalize();
      b = handBasis(sgn, f, O.clone().sub(W.clone().addScaledVector(f, 0.047)));
      b = handBasis(sgn, b.f, O.clone().sub(W.clone().addScaledVector(b.f, 0.047)));
      tips = KNUCKLE.map((k, i) => {
        const kw = toWorld(W, b, k), d = nrm([FAN[i] * 0.95, 0.2, 1]);
        const q = kw.clone().addScaledVector(b.s, d[0] * FLEN[i]).addScaledVector(b.n, d[1] * FLEN[i]).addScaledVector(b.f, d[2] * FLEN[i]);
        return toLocal(W, b, O.clone().add(q.sub(O).normalize().multiplyScalar(R)));
      });
      const tb = toWorld(W, b, THUMB.base), td = nrm([1, 0.3, 0.12]);
      const tq = tb.clone().addScaledVector(b.s, td[0] * THUMB.len).addScaledVector(b.n, td[1] * THUMB.len).addScaledVector(b.f, td[2] * THUMB.len);
      tips.push(toLocal(W, b, O.clone().add(tq.sub(O).normalize().multiplyScalar(R))));
      tips.pole = [0, -1, 0.2];
    } else {
      const f = spec.f ? F.ax(F.qC, sgn * spec.f[0], spec.f[1], spec.f[2]) : fore.clone();
      const n = spec.n ? F.ax(F.qC, sgn * spec.n[0], spec.n[1], spec.n[2]) : F.ax(F.qC, -sgn, 0, 0.15);
      b = handBasis(sgn, f, n);
      tips = shapeTips(spec.shape || 'relax');
    }
    return { b, tips };
  }

  /* ---------- Pieds ---------- */
  function footPose(f) {
    const yaw = f[2] * DEG, lift = Math.max(0, f[3]) * DEG, air = Math.max(0, f[4] || 0);
    const fw = new V3(Math.sin(yaw), 0, Math.cos(yaw));
    const ballPt = new V3(f[0], 0.018 + air, f[1]).addScaledVector(fw, 0.115);
    const fd = fw.clone().multiplyScalar(Math.cos(lift)).add(new V3(0, -Math.sin(lift), 0));
    const fu = new V3(0, Math.cos(lift), 0).addScaledVector(fw, Math.sin(lift));
    const ankle = ballPt.clone().addScaledVector(fd, -0.115).addScaledVector(fu, 0.05);
    return { ankle, fd, fu, fw, ballPt };
  }

  /* ---------- Clip : images clés -> pose complète à l'instant t ---------- */
  const CHANNELS = ['pel', 'rot', 'sp', 'shrug', 'prot', 'fL', 'fR'];
  function Clip(def) {
    this.def = def;
    this.dur = def.dur;
    const K = this.K = [];
    let prev = { pel: [0, 0.8, 0], rot: [0, 0, 0], sp: [0, 0, 0], shrug: [0], prot: [0], fL: [0.14, 0, 0, 0, 0], fR: [-0.14, 0, 0, 0, 0],
      L: { m: 'free', w: [0.2, -0.45, 0.1], shape: 'relax' }, R: { m: 'free', w: [0.2, -0.45, 0.1], shape: 'relax' }, gaze: null };
    def.keys.forEach(k => {
      const kk = { t: k.t };
      CHANNELS.forEach(c => { let val = k[c] !== undefined ? k[c] : prev[c]; if (typeof val === 'number') val = [val]; kk[c] = val.slice(); while (c[0] === 'f' && kk[c].length < 5) kk[c].push(0); });
      kk.L = k.L || k.H || prev.L; kk.R = k.R || k.H || prev.R;
      kk.gaze = k.gaze !== undefined ? k.gaze : prev.gaze;
      K.push(kk); prev = kk;
    });
    this._cT = null; this._cJ = null; this._ball = null;
    this._prepBall();
  }
  Clip.prototype._seg = function (t) {
    const K = this.K; let i = 0;
    while (i < K.length - 2 && t >= K[i + 1].t) i++;
    return i;
  };
  Clip.prototype._frames = function (t) {
    const K = this.K, i = this._seg(t), c = {};
    CHANNELS.forEach(ch => { c[ch] = herm(K, i, t, k => k[ch]); });
    c.fL[3] = Math.max(0, c.fL[3]); c.fL[4] = Math.max(0, c.fL[4]); c.fR[3] = Math.max(0, c.fR[3]); c.fR[4] = Math.max(0, c.fR[4]);
    return { i, c, F: bodyFrames(c), u: clamp((t - K[i].t) / (K[i + 1].t - K[i].t), 0, 1) };
  };
  /* Corps complet (sans la tête ni le ballon). Mis en cache pour l'instant demandé. */
  Clip.prototype._solve = function (t) {
    if (this._cT === t) return this._cJ;
    const K = this.K, { i, c, F, u } = this._frames(t), A = K[i], Bk = K[i + 1];
    const J = { hipC: F.hipC, mid: F.mid, shC: F.shC, shL: F.shL, shR: F.shR, hipL: F.hipL, hipR: F.hipR, pivot: F.pivot, F, A, Bk, u };
    const hands = {}, anchor = {};
    [['L', 1], ['R', -1]].forEach(([s, sgn]) => {
      const sh = s === 'L' ? F.shL : F.shR;
      const Wt = v3(herm(K, i, t, k => arr(wristWorld(k[s], sgn, F))));
      const pole = poleWorld(A[s], sgn, F).lerp(poleWorld(Bk[s], sgn, F), u);
      const r = ik2(sh, Wt, BODY.upper, BODY.fore, pole);
      const W = r.end, fore = W.clone().sub(r.mid).normalize();
      const hA = handPose(A[s], sgn, F, W, fore), hB = handPose(Bk[s], sgn, F, W, fore);
      const f = hA.b.f.clone().lerp(hB.b.f, u), n = hA.b.n.clone().lerp(hB.b.n, u);
      const b = handBasis(sgn, f, n);
      const tips = hA.tips.map((p, k) => toWorld(W, b, [p[0] + (hB.tips[k][0] - p[0]) * u, p[1] + (hB.tips[k][1] - p[1]) * u, p[2] + (hB.tips[k][2] - p[2]) * u]));
      const pa = hA.tips.pole, pb = hB.tips.pole;
      const fpole = new V3().addScaledVector(b.s, pa[0] + (pb[0] - pa[0]) * u).addScaledVector(b.n, pa[1] + (pb[1] - pa[1]) * u).addScaledVector(b.f, pa[2] + (pb[2] - pa[2]) * u);
      const fingers = [];
      for (let k = 0; k < 4; k++) {
        const kn = toWorld(W, b, KNUCKLE[k]);
        const fr = ik2(kn, tips[k], FLEN[k] * 0.54, FLEN[k] * 0.46, fpole);
        fingers.push([kn, fr.mid, fr.end]);
      }
      const tb = toWorld(W, b, THUMB.base);
      const tr = ik2(tb, tips[4], THUMB.len * 0.55, THUMB.len * 0.45, b.n.clone().multiplyScalar(-0.6).addScaledVector(b.s, 0.7));
      fingers.push([tb, tr.mid, tr.end]);
      J['el' + s] = r.mid; J['wr' + s] = W; hands[s] = { b, fingers, fore };
      J['hand' + s] = W.clone().addScaledVector(b.f, 0.05);
      J['idx' + s] = fingers[0][2]; J['thumb' + s] = fingers[4][2]; J['web' + s] = fingers[0][0];
      anchor['palm' + s] = W.clone().addScaledVector(b.f, 0.055).addScaledVector(b.n, BODY.ballR + 0.012);
    });
    J.hands = hands;
    J.handsMid = J.wrL.clone().add(J.wrR).multiplyScalar(0.5);
    [['L', 1, c.fL, F.hipL], ['R', -1, c.fR, F.hipR]].forEach(([s, sgn, f, hip]) => {
      const fp = footPose(f);
      const pole = fp.fw.clone().add(F.ax(F.qP, sgn * 0.18, 0.1, 0.4));
      const r = ik2(hip, fp.ankle, BODY.thigh, BODY.shin, pole);
      J['kn' + s] = r.mid; J['an' + s] = r.end;
      J['foot' + s] = { fd: fp.fd, fu: fp.fu };
      J['toe' + s] = r.end.clone().addScaledVector(fp.fd, 0.17).addScaledVector(fp.fu, -0.045);
    });
    const pick = spec => {
      if (spec.m === 'plat') { const P = platFrame(spec, F); return P.M.clone().addScaledVector(P.D, -0.085).addScaledVector(P.N, 0.03 + BODY.ballR); }
      if (spec.m === 'ball') return ballCenter(spec, F);
      return null;
    };
    const a = pick(A.L), b2 = pick(Bk.L);
    const hold = a && b2 ? a.lerp(b2, u) : (a || b2 || J.handsMid.clone().add(new V3(0, BODY.ballR, 0)));
    anchor.plat = hold; anchor.hands = hold;
    anchor.palms = anchor.palmL.clone().add(anchor.palmR).multiplyScalar(0.5);
    J.anchor = anchor;
    J.wPlat = (A.L.m === 'plat' ? 1 - u : 0) + (Bk.L.m === 'plat' ? u : 0);
    J.wBall = (A.L.m === 'ball' ? 1 - u : 0) + (Bk.L.m === 'ball' ? u : 0);
    J.platform = J.handsMid.clone().addScaledVector(hands.L.fore.clone().add(hands.R.fore).normalize(), -0.085);
    this._cT = t; this._cJ = J;
    return J;
  };
  /* Trajectoire du ballon : une suite de nœuds. Entre deux nœuds, vol balistique ; un nœud « hold » colle le ballon à une main jusqu'au nœud suivant. */
  Clip.prototype._prepBall = function () {
    const b = this.def.ball; if (!b) return;
    const g = new V3(0, -GRAV, 0);
    const N = b.path.map(n => ({ t: n.t, hold: !!n.hold, a: n.a || null, p: n.p ? v3(n.p) : this._solve(n.t).anchor[n.a].clone() }));
    for (let i = 0; i < N.length - 1; i++) {
      const T = N[i + 1].t - N[i].t;
      N[i].v = N[i + 1].p.clone().sub(N[i].p).addScaledVector(g, -0.5 * T * T).multiplyScalar(1 / T);
    }
    this._ball = { N, g, target: N[N.length - 1].p, t0: N[0].t, tEnd: N[N.length - 1].t };
  };
  Clip.prototype.ballAt = function (t) {
    const B = this._ball; if (!B) return null;
    const N = B.N, last = N.length - 1;
    if (t <= N[0].t) return N[0].hold ? this._solve(t).anchor[N[0].a].clone() : N[0].p.clone();
    if (t >= N[last].t) {
      const T = N[last].t - N[last - 1].t, vEnd = N[last - 1].v.clone().addScaledVector(B.g, T), dt = t - N[last].t;
      const p = N[last].p.clone().addScaledVector(vEnd, dt).addScaledVector(B.g, 0.5 * dt * dt);
      if (p.y < BODY.ballR) p.y = BODY.ballR; return p;
    }
    let i = 0; while (i < last - 1 && t >= N[i + 1].t) i++;
    if (N[i].hold) return this._solve(t).anchor[N[i].a].clone();
    const dt = t - N[i].t;
    return N[i].p.clone().addScaledVector(N[i].v, dt).addScaledVector(B.g, 0.5 * dt * dt);
  };
  Clip.prototype.ballVelAfter = function (t) {
    const B = this._ball; if (!B) return null;
    for (let i = 0; i < B.N.length - 1; i++) if (Math.abs(B.N[i].t - t) < 1e-6 && !B.N[i].hold) return B.N[i].v.clone();
    return null;
  };
  Clip.prototype.ballPath = function (n) {
    const B = this._ball, pts = []; if (!B) return pts;
    const a = Math.max(B.t0, -1.2);
    for (let k = 0; k <= n; k++) pts.push(this.ballAt(a + (B.tEnd - a) * k / n));
    return pts;
  };
  Clip.prototype.pose = function (t) {
    t = clamp(t, 0, this.dur);
    const J = this._solve(t), F = J.F;
    const ball = this.ballAt(t);
    const upC = F.ax(F.qC, 0, 1, 0), eye = F.pivot.clone().addScaledVector(upC, 0.1);
    const gz = k => (k.gaze ? v3(k.gaze) : (ball ? ball.clone() : eye.clone().add(F.ax(F.qC, 0, 0, 1))));
    const gaze = gz(J.A).lerp(gz(J.Bk), J.u);
    let qH = lookQuat(gaze.sub(eye), upC);
    const ang = F.qC.angleTo(qH), lim = 58 * DEG;
    if (ang > lim) qH = F.qC.clone().slerp(qH, lim / ang);
    J.qH = qH; J.head = F.pivot.clone().add(new V3(0, 0.09, 0.012).applyQuaternion(qH));
    J.forehead = J.head.clone().add(new V3(0, 0.055, 0.08).applyQuaternion(qH));
    J.ball = ball;
    return J;
  };

  /* ---------- Apparence ---------- */
  const lin = hex => new T.Color(hex).convertSRGBToLinear();
  const DEFAULT_LOOK = { peau: '#e3ac82', cheveux: '#3b2a22', coiffure: 'queue', bandeau: true, maillot: '#f5c518', numero: 7, short: '#1b2748', genoux: '#f4f1ea', souliers: '#f6f6f2', accent: '#ff4a3a', ballon: 'classique', terrain: 'gym' };
  const THEMES = {
    gym: { bg: 0x101a2e, court: '#2b6a86', zone: '#1b4459', line: 0xf2f4f8 },
    erable: { bg: 0x17110b, court: '#c8954f', zone: '#7b532e', line: 0xfffaf0, planks: true },
    nuit: { bg: 0x05060c, court: '#232949', zone: '#11142a', line: 0x7df9ff },
    aurore: { bg: 0x150e25, court: '#5d3f8f', zone: '#33224f', line: 0xffd9f2 },
    grunge: { bg: 0x0b0b0b, court: '#4a453d', zone: '#1f1d1a', line: 0xe6e1d3, rough: true }
  };
  const BALLS = {
    classique: ['#f5c518', '#1f4fa8', '#f7f7f2'], aurore: ['#ff7ac8', '#6a3fd1', '#ffd166'], feu: ['#ff5a1f', '#ffd21f', '#7a1010'],
    neige: ['#f4f8ff', '#3aa0ff', '#0b2f6b'], grunge: ['#e9e4d8', '#161616', '#c9302a']
  };
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  function ballTexture(name) {
    const P = BALLS[name] || BALLS.classique;
    return canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = P[0]; x.fillRect(0, 0, w, h);
      const band = (col, off, amp, wid) => {
        x.strokeStyle = col; x.lineWidth = wid; x.beginPath();
        for (let i = 0; i <= w; i += 4) { const y = h / 2 + off + Math.sin(i / w * Math.PI * 4) * amp; if (i) x.lineTo(i, y); else x.moveTo(i, y); }
        x.stroke();
      };
      band(P[1], -46, 34, 46); band(P[2], 0, 34, 14); band(P[1], 58, -30, 30);
      if (name === 'grunge') for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? 'rgba(20,20,20,.5)' : 'rgba(201,48,42,.6)'; const r = Math.random() * 4 + 1; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r, 0, 7); x.fill(); }
    });
  }
  function surfaceTexture(color, th, rep) {
    const t = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = color; x.fillRect(0, 0, w, h);
      if (th.planks) { for (let i = 0; i < 8; i++) { x.fillStyle = 'rgba(0,0,0,' + (0.02 + Math.random() * 0.06) + ')'; x.fillRect(i * 32, 0, 32, h); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(i * 32, 0, 1, h); } }
      const n = th.rough ? 2600 : 900;
      for (let i = 0; i < n; i++) { x.fillStyle = (th.rough && i % 2 ? 'rgba(0,0,0,' : 'rgba(255,255,255,') + (Math.random() * (th.rough ? 0.12 : 0.03)) + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep, rep); return t;
  }
  function netTexture() {
    const t = canvasTex(64, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(20,24,34,0.9)'; x.lineWidth = 5; x.strokeRect(0, 0, w, h); });
    t.wrapS = t.wrapT = T.RepeatWrapping; return t;
  }
  function jerseyTexture(look, mirror) {
    const c = new T.Color(look.maillot), lum = 0.299 * c.r + 0.587 * c.g + 0.114 * c.b, ink = lum > 0.55 ? '#141c33' : '#ffffff';
    return canvasTex(512, 256, (x, w, h) => {
      x.fillStyle = look.maillot; x.fillRect(0, 0, w, h);
      x.fillStyle = look.short; [128, 384].forEach(cx => x.fillRect(cx - 17, 0, 34, h));
      x.fillStyle = look.accent; [128, 384].forEach(cx => { x.fillRect(cx - 24, 0, 5, h); x.fillRect(cx + 19, 0, 5, h); });
      x.fillStyle = look.accent; x.fillRect(0, 0, w, 9);
      x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
      [[256, 78, 0.40], [0, 104, 0.42], [512, 104, 0.42]].forEach(([cx, size, vy]) => {
        x.save(); x.translate(cx, h * vy); x.scale(mirror ? -0.78 : 0.78, 1);
        x.font = '700 ' + size + 'px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; x.fillText(String(look.numero), 0, 0); x.restore();
      });
    });
  }

  /* ---------- Joueuse (maillage) ---------- */
  function Player(parent) {
    const g = this.group = new T.Group(); parent.add(g);
    const grad = new T.DataTexture(new Uint8Array([96, 168, 222, 255]), 4, 1, T.LuminanceFormat);
    grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
    const toon = color => new T.MeshToonMaterial({ color: lin(color), gradientMap: grad });
    const M = this.mat = {
      skin: toon('#e3ac82'), joint: toon('#e3ac82'), jersey: toon('#ffffff'), jerseyPlain: toon('#f5c518'), shorts: toon('#1b2748'),
      pad: toon('#f4f1ea'), sock: toon('#f6f6f2'), shoe: toon('#f6f6f2'), sole: toon('#ff4a3a'), hair: toon('#3b2a22'), band: toon('#ff4a3a'),
      eye: new T.MeshBasicMaterial({ color: 0x1a1512 }), white: new T.MeshBasicMaterial({ color: 0xffffff }), mouth: new T.MeshBasicMaterial({ color: lin('#8a3a34') }),
      hot: new T.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0, depthWrite: false })
    };
    const sphGeo = new T.SphereGeometry(1, 24, 16);
    const segGeo = (r0, r1) => { const ge = new T.CylinderGeometry(r1, r0, 1, 18, 1); ge.translate(0, 0.5, 0); return ge; };
    const add = (geo, m, noShadow) => { const me = new T.Mesh(geo, m); me.castShadow = !noShadow; g.add(me); return me; };
    const sph = (m, r, noShadow) => { const me = add(sphGeo, m, noShadow); me.scale.setScalar(r || 1); return me; };
    const P = this.p = {};
    P.pelvis = sph(M.shorts);
    /* tronc : surface de révolution aplatie, déformée à chaque image entre le bassin et la poitrine */
    const prof = [[0.112, 0.0], [0.12, 0.05], [0.112, 0.13], [0.124, 0.22], [0.143, 0.31], [0.148, 0.37], [0.134, 0.42], [0.09, 0.455], [0.04, 0.472]].map(q => new T.Vector2(q[0], q[1]));
    this.torsoN = prof.length; this.torsoSeg = 24;
    const tg = new T.LatheGeometry(prof, this.torsoSeg, Math.PI, Math.PI * 2);
    this.torsoRest = Float32Array.from(tg.attributes.position.array);
    P.torso = add(tg, M.jersey); P.torso.frustumCulled = false;
    P.yoke = add(segGeo(0.043, 0.043), M.jerseyPlain);
    P.neck = add(segGeo(0.034, 0.03), M.skin);
    P.head = sph(M.skin);
    P.hair = add(new T.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), M.hair);
    P.fringe = sph(M.hair);
    P.bun = sph(M.hair); P.tail = add(segGeo(0.028, 0.011), M.hair);
    P.braid = []; for (let k = 0; k < 6; k++) P.braid.push(sph(M.hair, 0.024 - k * 0.0022));
    P.band = add(new T.TorusGeometry(0.0885, 0.009, 8, 28), M.band, true);
    P.nose = sph(M.joint, 0.011, true);
    P.eyeL = sph(M.eye, 1, true); P.eyeR = sph(M.eye, 1, true); P.glL = sph(M.white, 0.004, true); P.glR = sph(M.white, 0.004, true);
    P.mouth = add(new T.TorusGeometry(0.017, 0.003, 6, 14, Math.PI * 0.62), M.mouth, true);
    ['L', 'R'].forEach(s => {
      P['sh' + s] = sph(M.jerseyPlain, 0.048);
      P['sleeve' + s] = add(segGeo(0.049, 0.045), M.jerseyPlain);
      P['upper' + s] = add(segGeo(0.041, 0.035), M.skin);
      P['el' + s] = sph(M.joint, 0.036);
      P['fore' + s] = add(segGeo(0.035, 0.026), M.skin);
      P['bandHot' + s] = add(segGeo(0.0385, 0.034), M.hot, true);
      P['wr' + s] = sph(M.joint, 0.026);
      P['palm' + s] = sph(M.skin);
      P['fing' + s] = [];
      for (let k = 0; k < 5; k++) {
        const r = k === 4 ? 0.0098 : 0.0086;
        P['fing' + s].push({ a: add(segGeo(r, r * 0.92), M.skin), b: add(segGeo(r * 0.92, r * 0.8), M.skin), j0: sph(M.joint, r * 1.05), j1: sph(M.joint, r * 0.98), tip: sph(M.skin, r * 0.82) });
      }
      P['hip' + s] = sph(M.shorts, 0.08);
      P['short' + s] = add(segGeo(0.079, 0.068), M.shorts);
      P['thigh' + s] = add(segGeo(0.069, 0.05), M.skin);
      P['kn' + s] = sph(M.pad, 0.057);
      P['shin' + s] = add(segGeo(0.049, 0.035), M.skin);
      P['sock' + s] = add(segGeo(0.0395, 0.038), M.sock);
      P['an' + s] = sph(M.sock, 0.039);
      P['foot' + s] = sph(M.shoe); P['sole' + s] = sph(M.sole);
    });
    this._tail = null; this.look = Object.assign({}, DEFAULT_LOOK); this.mirror = false;
    this.setLook(this.look);
  }
  Player.prototype.setLook = function (look, mirror) {
    const L = this.look = Object.assign({}, DEFAULT_LOOK, look || {}), M = this.mat, P = this.p;
    if (mirror !== undefined) this.mirror = mirror;
    const wood = L.peau === 'bois', skin = wood ? '#dba873' : L.peau;
    M.skin.color.copy(lin(skin)); M.joint.color.copy(lin(skin)).multiplyScalar(wood ? 0.62 : 0.9);
    M.jerseyPlain.color.copy(lin(L.maillot)); M.shorts.color.copy(lin(L.short)); M.pad.color.copy(lin(L.genoux));
    M.shoe.color.copy(lin(L.souliers)); M.sole.color.copy(lin(L.accent)); M.band.color.copy(lin(L.accent)); M.hair.color.copy(lin(L.cheveux));
    if (M.jersey.map) M.jersey.map.dispose();
    M.jersey.map = jerseyTexture(L, this.mirror); M.jersey.color.set(0xffffff); M.jersey.needsUpdate = true;
    const st = L.coiffure;
    P.bun.visible = st === 'queue' || st === 'chignon'; P.tail.visible = st === 'queue';
    P.braid.forEach(b => { b.visible = st === 'tresse'; });
    P.band.visible = !!L.bandeau;
  };
  const _q = new Quat(), _d = new V3(), _m = new M4();
  function setSeg(mesh, A, B) {
    _d.copy(B).sub(A); const len = _d.length() || 1e-5;
    mesh.position.copy(A); mesh.quaternion.setFromUnitVectors(UP, _d.multiplyScalar(1 / len)); mesh.scale.set(1, len, 1);
  }
  function setBasis(mesh, pos, x, y, z, sx, sy, sz) {
    _m.makeBasis(x, y, z); mesh.quaternion.setFromRotationMatrix(_m); mesh.position.copy(pos); mesh.scale.set(sx, sy, sz);
  }
  Player.prototype.apply = function (J, hot, dt) {
    const P = this.p, F = J.F, ax = F.ax, st = this.look.coiffure;
    P.pelvis.position.copy(F.hipC).add(ax(F.qP, 0, 0.03, 0)); P.pelvis.quaternion.copy(F.qP); P.pelvis.scale.set(0.137, 0.1, 0.102);
    {
      const tp = P.torso.geometry.attributes.position, rest = this.torsoRest, SL = BODY.spineLow, q = new Quat(), v = new V3(), base = new V3();
      for (let i = 0, n = tp.count; i < n; i++) {
        const x = rest[3 * i], y = rest[3 * i + 1], z = rest[3 * i + 2] * 0.66;
        let wq = clamp(y / 0.34, 0, 1); wq = wq * wq * (3 - 2 * wq);
        q.copy(F.qP).slerp(F.qC, wq);
        if (y <= SL) base.copy(F.hipC).add(v.set(0, y, 0).applyQuaternion(F.qM)); else base.copy(F.mid).add(v.set(0, y - SL, 0).applyQuaternion(F.qC));
        v.set(x, 0, z).applyQuaternion(q).add(base); tp.setXYZ(i, v.x, v.y, v.z);
      }
      tp.needsUpdate = true; P.torso.geometry.computeVertexNormals();
      const nr = P.torso.geometry.attributes.normal, N = this.torsoN, lastCol = this.torsoSeg * N;
      for (let j = 0; j < N; j++) {
        v.set(nr.getX(j) + nr.getX(lastCol + j), nr.getY(j) + nr.getY(lastCol + j), nr.getZ(j) + nr.getZ(lastCol + j)).normalize();
        nr.setXYZ(j, v.x, v.y, v.z); nr.setXYZ(lastCol + j, v.x, v.y, v.z);
      }
      nr.needsUpdate = true;
    }
    setSeg(P.yoke, J.shR, J.shL);
    setSeg(P.neck, F.shC.clone().add(ax(F.qC, 0, 0.02, 0)), F.pivot.clone().add(ax(F.qC, 0, 0.025, 0)));
    const qH = J.qH, hx = (x, y, z) => J.head.clone().add(new V3(x, y, z).applyQuaternion(qH));
    P.head.position.copy(J.head); P.head.quaternion.copy(qH); P.head.scale.set(0.086, 0.108, 0.096);
    const long = st === 'court' ? 1.12 : 1;
    P.hair.position.copy(hx(0, 0.006, -0.008)); P.hair.quaternion.copy(qH).multiply(_q.setFromEuler(new Euler(-0.46, 0, 0))); P.hair.scale.set(0.092, 0.113 * long, 0.103);
    P.fringe.position.copy(hx(0, 0.074, 0.036)); P.fringe.quaternion.copy(qH).multiply(_q.setFromEuler(new Euler(0.5, 0, 0))); P.fringe.scale.set(0.083, 0.03, 0.062);
    const bunAt = st === 'chignon' ? hx(0, 0.088, -0.07) : hx(0, 0.058, -0.1);
    P.bun.position.copy(bunAt); P.bun.scale.setScalar(st === 'chignon' ? 0.046 : 0.034);
    /* queue de cheval : elle suit avec un léger retard pendant la lecture */
    const back = new V3(0, 0, -1).applyQuaternion(qH);
    const want = bunAt.clone().add(new V3(0, -0.17, 0)).addScaledVector(back, 0.05);
    if (!this._tail || dt === undefined) this._tail = want.clone(); else this._tail.lerp(want, 1 - Math.exp(-dt * 16));
    const td = this._tail.clone().sub(bunAt); td.setLength(0.18);
    setSeg(P.tail, bunAt, bunAt.clone().add(td));
    if (st === 'tresse') { const root = hx(0, 0.0, -0.092), dir = this._tail.clone().sub(bunAt).normalize(); P.braid.forEach((b, k) => b.position.copy(root).addScaledVector(dir, k * 0.04).addScaledVector(back, 0.004 * k)); }
    P.band.position.copy(hx(0, 0.04, -0.004)); P.band.quaternion.copy(qH).multiply(_q.setFromEuler(new Euler(Math.PI / 2 - 0.3, 0, 0)));
    P.nose.position.copy(hx(0, -0.014, 0.094));
    [['L', 1], ['R', -1]].forEach(([s, sg]) => {
      const e = P['eye' + s]; e.position.copy(hx(sg * 0.032, 0.012, 0.086)); e.quaternion.copy(qH); e.scale.set(0.0115, 0.0155, 0.006);
      P['gl' + s].position.copy(hx(sg * 0.032 + 0.004, 0.018, 0.092));
    });
    P.mouth.position.copy(hx(0, -0.038, 0.087)); P.mouth.quaternion.copy(qH).multiply(_q.setFromEuler(new Euler(0.25, 0, Math.PI * 1.19)));
    ['L', 'R'].forEach(s => {
      const sh = J['sh' + s], el = J['el' + s], wr = J['wr' + s], H = J.hands[s];
      P['sh' + s].position.copy(sh); setSeg(P['upper' + s], sh, el); P['el' + s].position.copy(el);
      setSeg(P['sleeve' + s], sh, sh.clone().lerp(el, 0.42));
      setSeg(P['fore' + s], el, wr); P['wr' + s].position.copy(wr);
      setSeg(P['bandHot' + s], wr.clone().addScaledVector(H.fore, -0.135), wr.clone().addScaledVector(H.fore, -0.035));
      setBasis(P['palm' + s], wr.clone().addScaledVector(H.b.f, 0.047), H.b.s, H.b.n, H.b.f, 0.04, 0.0145, 0.05);
      H.fingers.forEach((fg, k) => {
        const m = P['fing' + s][k];
        setSeg(m.a, fg[0], fg[1]); setSeg(m.b, fg[1], fg[2]); m.j0.position.copy(fg[0]); m.j1.position.copy(fg[1]); m.tip.position.copy(fg[2]);
      });
      const hip = J['hip' + s], kn = J['kn' + s], an = J['an' + s], ft = J['foot' + s];
      P['hip' + s].position.copy(hip); setSeg(P['thigh' + s], hip, kn); P['kn' + s].position.copy(kn);
      setSeg(P['short' + s], hip, hip.clone().lerp(kn, 0.36));
      setSeg(P['shin' + s], kn, an); setSeg(P['sock' + s], kn.clone().lerp(an, 0.7), an); P['an' + s].position.copy(an);
      const side = new V3().crossVectors(ft.fu, ft.fd);
      setBasis(P['foot' + s], an.clone().addScaledVector(ft.fd, 0.062).addScaledVector(ft.fu, -0.03), side, ft.fu, ft.fd, 0.045, 0.031, 0.12);
      setBasis(P['sole' + s], an.clone().addScaledVector(ft.fd, 0.062).addScaledVector(ft.fu, -0.048), side, ft.fu, ft.fd, 0.046, 0.012, 0.122);
    });
    this.mat.hot.opacity = hot * 0.85;
  };

  /* ---------- Scène ---------- */
  const BONES = [['shL', 'shR'], ['shC', 'mid'], ['mid', 'hipC'], ['hipL', 'hipR'], ['shL', 'elL'], ['elL', 'wrL'], ['wrL', 'handL'], ['shR', 'elR'], ['elR', 'wrR'], ['wrR', 'handR'],
    ['hipL', 'knL'], ['knL', 'anL'], ['anL', 'toeL'], ['hipR', 'knR'], ['knR', 'anR'], ['anR', 'toeR'], ['pivot', 'head']];
  function Stage(canvas, overlay, opt) {
    opt = opt || {};
    this.canvas = canvas; this.overlay = overlay; this.light = !!opt.light;
    const r = this.renderer = new T.WebGLRenderer({ canvas, antialias: !this.light });
    r.outputEncoding = T.sRGBEncoding; r.shadowMap.enabled = !this.light; r.shadowMap.type = T.PCFSoftShadowMap;
    r.setPixelRatio(Math.min(global.devicePixelRatio || 1, this.light ? 1.25 : 2));
    const sc = this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(34, 1, 0.05, 80);
    sc.add(new T.HemisphereLight(0xeef3ff, 0x40566e, 0.78));
    const key = this.key = new T.DirectionalLight(0xfff1dc, 1.0); key.position.set(2.2, 6, 3.2); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); const sh = key.shadow.camera; sh.left = -3; sh.right = 3; sh.top = 3.4; sh.bottom = -2.4; sh.near = 0.5; sh.far = 16; key.shadow.bias = -0.0008; key.shadow.radius = 3;
    sc.add(key); sc.add(key.target);
    const fill = new T.DirectionalLight(0x9fc0ff, 0.22); fill.position.set(-3, 2.5, -2.5); sc.add(fill);
    this.floor = new T.Mesh(new T.PlaneGeometry(70, 70), new T.MeshStandardMaterial({ roughness: 0.95 }));
    this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true; sc.add(this.floor);
    const W = this.world = new T.Group(); sc.add(W);
    this.courtGroup = new T.Group(); W.add(this.courtGroup);
    this.man = new Player(W);
    this.ball = new T.Mesh(new T.SphereGeometry(BODY.ballR, 28, 20), new T.MeshToonMaterial({ gradientMap: this.man.mat.skin.gradientMap }));
    this.ball.castShadow = true; W.add(this.ball);
    this.pathDots = new T.InstancedMesh(new T.SphereGeometry(0.02, 8, 6), new T.MeshBasicMaterial({ color: 0xf5c518, transparent: true, opacity: 0.85 }), 140);
    this.pathDots.frustumCulled = false; W.add(this.pathDots);
    this.trail = new T.InstancedMesh(new T.SphereGeometry(BODY.ballR, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16, depthWrite: false }), 9);
    this.trail.frustumCulled = false; W.add(this.trail);
    this.ring = new T.Mesh(new T.RingGeometry(0.82, 1, 40), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false, depthTest: false }));
    this.ring.renderOrder = 5; sc.add(this.ring);
    this.windowTri = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: 0xf5c518, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
    this.windowTri.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(18), 3)); this.windowTri.geometry.setIndex([0, 1, 2, 0, 2, 3, 0, 3, 4, 0, 4, 5]);
    this.windowTri.frustumCulled = false; W.add(this.windowTri);
    this.arrow = new T.ArrowHelper(new V3(0, 1, 0), new V3(), 0.6, 0xff4a3a, 0.12, 0.07); this.arrow.visible = false; W.add(this.arrow);
    this.targetMark = new T.Group(); W.add(this.targetMark);
    this.ghostBones = new T.InstancedMesh((() => { const ge = new T.CylinderGeometry(0.017, 0.017, 1, 8, 1); ge.translate(0, 0.5, 0); return ge; })(), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3, depthWrite: false }), 200);
    this.ghostHeads = new T.InstancedMesh(new T.SphereGeometry(0.085, 12, 8), new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false }), 12);
    this.ghostBones.frustumCulled = this.ghostHeads.frustumCulled = false; this.ghostBones.count = 0; this.ghostHeads.count = 0; W.add(this.ghostBones); W.add(this.ghostHeads);

    this.cam = { theta: 0.6, phi: 1.2, radius: 4.4, target: new V3(0, 0.95, 0) };
    this.camGoal = null; this.showPath = true; this.showMarks = true; this.showGhosts = false; this.mirror = false;
    this.clip = null; this.def = null; this.t = 0; this.labels = []; this.focus = 'body'; this.look = Object.assign({}, DEFAULT_LOOK);
    this._bindPointer();
    this.labelLayer = document.createElement('div'); this.labelLayer.className = 'lbl-layer'; overlay.appendChild(this.labelLayer);
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'lbl-lines'); overlay.appendChild(this.svg);
    this.dirty = true; this.onChange = null;
    this.setLook(this.look);
  }
  Stage.prototype.resize = function () {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.dirty = true;
  };
  Stage.prototype.setLook = function (look) {
    this.look = Object.assign({}, DEFAULT_LOOK, look || {});
    const th = this.theme = THEMES[this.look.terrain] || THEMES.gym;
    this.scene.background = new T.Color(th.bg); this.scene.fog = new T.Fog(th.bg, 9, 26);
    const fm = this.floor.material; if (fm.map) fm.map.dispose(); fm.map = surfaceTexture(th.zone, th, 26); fm.needsUpdate = true;
    this.man.setLook(this.look, this.mirror);
    const bm = this.ball.material; if (bm.map) bm.map.dispose(); bm.map = ballTexture(this.look.ballon); bm.needsUpdate = true;
    if (this.def) this._buildCourt();
    this.dirty = true;
  };
  Stage.prototype.setMirror = function (on) {
    this.mirror = !!on; this.world.scale.x = on ? -1 : 1; this.man.setLook(this.look, this.mirror); this.dirty = true;
  };
  Stage.prototype._buildCourt = function () {
    const cg = this.courtGroup, th = this.theme, c = this.def.court;
    while (cg.children.length) { const o = cg.children[0]; cg.remove(o); }
    const alongX = c.ax !== 'z', cx = c.c[0], cz = c.c[1];
    const w = alongX ? 9 : 18, d = alongX ? 18 : 9;
    const court = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshStandardMaterial({ map: surfaceTexture(th.court, th, 6), roughness: 0.9 }));
    court.rotation.x = -Math.PI / 2; court.position.set(cx, 0.003, cz); court.receiveShadow = true; cg.add(court);
    const line = (a, b) => {
      const m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ color: th.line, transparent: true, opacity: 0.92 }));
      const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
      m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, Math.atan2(dx, dz), 0);
      m.scale.set(0.05, len + 0.05, 1); m.position.set((a[0] + b[0]) / 2, 0.007, (a[1] + b[1]) / 2); cg.add(m);
    };
    const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
    line([x0, z0], [x1, z0]); line([x0, z1], [x1, z1]); line([x0, z0], [x0, z1]); line([x1, z0], [x1, z1]);
    if (alongX) { line([x0, cz], [x1, cz]); line([x0, cz - 3], [x1, cz - 3]); line([x0, cz + 3], [x1, cz + 3]); }
    else { line([cx, z0], [cx, z1]); line([cx - 3, z0], [cx - 3, z1]); line([cx + 3, z0], [cx + 3, z1]); }
    const h = c.h || 2.15, len = 9, grp = new T.Group();
    const tex = netTexture(); tex.repeat.set(len / 0.1, 10);
    const mesh = new T.Mesh(new T.PlaneGeometry(len, 1), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.5, side: T.DoubleSide, depthWrite: false }));
    mesh.position.y = h - 0.5; grp.add(mesh);
    const tapeM = new T.MeshBasicMaterial({ color: 0xf7f7f2 });
    const tape = new T.Mesh(new T.BoxGeometry(len, 0.07, 0.015), tapeM); tape.position.y = h - 0.035; grp.add(tape);
    const low = new T.Mesh(new T.BoxGeometry(len, 0.045, 0.012), tapeM); low.position.y = h - 1; grp.add(low);
    [-1, 1].forEach(sg => {
      const post = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 2.55, 12), new T.MeshStandardMaterial({ color: 0x2a3550, roughness: 0.6 }));
      post.position.set(sg * (len / 2 + 0.6), 1.275, 0); post.castShadow = true; grp.add(post);
      const ant = new T.Mesh(new T.CylinderGeometry(0.009, 0.009, 1.8, 6), new T.MeshBasicMaterial({ color: 0xe23b3b }));
      ant.position.set(sg * len / 2, h - 1 + 0.9, 0); grp.add(ant);
    });
    grp.position.set(cx, 0, cz); grp.rotation.y = alongX ? 0 : Math.PI / 2; cg.add(grp);
    /* luminaires du gymnase */
    const lampM = new T.MeshBasicMaterial({ color: 0xfff3d6, fog: false, transparent: true, opacity: 0.85 });
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j += 2) {
      const lamp = new T.Mesh(new T.PlaneGeometry(1.7, 0.45), lampM); lamp.rotation.x = Math.PI / 2;
      lamp.position.set(cx + (alongX ? j * 2.6 : i * 6), 8.5, cz + (alongX ? i * 6 : j * 2.6)); cg.add(lamp);
    }
  };
  Stage.prototype.setClip = function (def) {
    this.def = def; this.clip = new Clip(def); this._buildCourt();
    while (this.targetMark.children.length) this.targetMark.remove(this.targetMark.children[0]);
    const B = this.clip._ball;
    if (B && !def.noTarget) {
      const tp = B.target, yel = new T.MeshBasicMaterial({ color: 0xf5c518, transparent: true, opacity: 0.85, side: T.DoubleSide });
      if (tp.y > 0.5) { const ring = new T.Mesh(new T.TorusGeometry(0.2, 0.012, 8, 40), yel); ring.position.copy(tp); ring.rotation.x = Math.PI / 2; this.targetMark.add(ring); }
      const disc = new T.Mesh(new T.RingGeometry(0.26, 0.31, 40), yel); disc.rotation.x = -Math.PI / 2; disc.position.set(tp.x, 0.009, tp.z); this.targetMark.add(disc);
    }
    if (B) { const pts = this.clip.ballPath(139), mm = new M4(); pts.forEach((p, k) => { mm.makeTranslation(p.x, p.y, p.z); this.pathDots.setMatrixAt(k, mm); }); this.pathDots.instanceMatrix.needsUpdate = true; }
    this.pathDots.visible = !!B; this.ball.visible = !!B;
    this._buildGhosts();
    this.t = 0; this.man._tail = null; this.setView(def.defaultView || 'trois', true); this.dirty = true;
  };
  Stage.prototype._buildGhosts = function () {
    const def = this.def, on = this.showGhosts && def && def.steps && def.steps.length;
    if (!on) { this.ghostBones.count = 0; this.ghostHeads.count = 0; return; }
    const mm = new M4(), q = new Quat(), s = new V3(), d = new V3(); let nb = 0, nh = 0;
    def.steps.forEach(st => {
      const J = this.clip.pose(st.t); const pts = {}; Object.keys(J).forEach(k => { if (J[k] && J[k].isVector3) pts[k] = J[k].clone(); });
      BONES.forEach(([a, b]) => {
        d.copy(pts[b]).sub(pts[a]); const len = d.length() || 1e-4; q.setFromUnitVectors(UP, d.multiplyScalar(1 / len)); s.set(1, len, 1);
        mm.compose(pts[a], q, s); this.ghostBones.setMatrixAt(nb++, mm);
      });
      mm.makeTranslation(pts.head.x, pts.head.y, pts.head.z); this.ghostHeads.setMatrixAt(nh++, mm);
    });
    this.clip._cT = null;
    this.ghostBones.count = nb; this.ghostHeads.count = nh; this.ghostBones.instanceMatrix.needsUpdate = true; this.ghostHeads.instanceMatrix.needsUpdate = true;
  };
  Stage.prototype.setGhosts = function (on) { this.showGhosts = !!on; this._buildGhosts(); this.dirty = true; };
  Stage.prototype.setView = function (name, snap) {
    const vw = (this.def.views || {})[name]; if (!vw) return;
    this.viewName = name; this.focus = vw.focus || 'body'; this.fix = vw.fix ? v3(vw.fix) : null;
    this.camGoal = { theta: vw.theta * DEG, phi: vw.phi * DEG, radius: vw.radius };
    if (snap) { Object.assign(this.cam, this.camGoal); this.camGoal = null; this._snapTarget = true; }
    this.dirty = true;
  };
  Stage.prototype._bindPointer = function () {
    const el = this.canvas, pts = new Map(), self = this; let lastDist = 0;
    el.addEventListener('pointerdown', e => { try { el.setPointerCapture(e.pointerId); } catch (x) { /* rien */ } pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); lastDist = 0; });
    el.addEventListener('pointermove', e => {
      const p = pts.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      const c = self.cam; self.camGoal = null;
      if (pts.size === 1) { c.theta -= dx * 0.0085; c.phi = clamp(c.phi - dy * 0.0075, 0.08, 2.05); }
      else if (pts.size === 2) {
        const a = Array.from(pts.values()), dist = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        if (lastDist) c.radius = clamp(c.radius * lastDist / dist, 0.7, 12);
        lastDist = dist;
      }
      self.dirty = true; if (self.onChange) self.onChange('cam');
    });
    const up = e => { pts.delete(e.pointerId); lastDist = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', e => { e.preventDefault(); self.camGoal = null; self.cam.radius = clamp(self.cam.radius * (1 + Math.sign(e.deltaY) * 0.08), 0.7, 12); self.dirty = true; }, { passive: false });
  };
  Stage.prototype.setLabels = function (list) {
    this.labels = (list || []).map(l => Object.assign({}, l)); this.labelLayer.innerHTML = ''; while (this.svg.firstChild) this.svg.removeChild(this.svg.firstChild);
    this.labels.forEach(l => {
      const d = document.createElement('div'); d.className = 'lbl'; d.textContent = l.txt; this.labelLayer.appendChild(d); l.el = d;
      const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); this.svg.appendChild(ln); l.ln = ln;
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); dot.setAttribute('r', 3.2); this.svg.appendChild(dot); l.dot = dot;
    });
    this.dirty = true;
  };
  Stage.prototype._wx = function (p) { const q = p.clone(); if (this.mirror) q.x = -q.x; return q; };
  Stage.prototype.render = function (dt) {
    if (!this.clip) return;
    const J = this.J = this.clip.pose(this.t), def = this.def, b = def.ball, marks = this.showMarks ? 1 : 0;
    const tc = b ? b.tc : null, tr = b ? (b.tr === undefined ? b.tc : b.tr) : null;
    const near = b ? clamp(1 - Math.abs(this.t - (tc + tr) / 2) / 0.22, 0, 1) : 0;
    this.man.apply(J, marks * J.wPlat * (0.3 + 0.7 * near), dt);
    if (J.ball) {
      this.ball.position.copy(J.ball); this.ball.rotation.x = this.t * 2.2; this.ball.rotation.z = this.t * 0.7;
      const mm = new M4(), sv = new V3(), q0 = new Quat();
      for (let k = 0; k < 9; k++) { const p = this.clip.ballAt(this.t - (k + 1) * 0.016), sc = 0.92 - k * 0.085; sv.setScalar(sc); mm.compose(p, q0, sv); this.trail.setMatrixAt(k, mm); }
      this.trail.instanceMatrix.needsUpdate = true;
    }
    this.trail.visible = !!J.ball && this.showPath;
    this.pathDots.visible = !!J.ball && this.showPath; this.targetMark.visible = this.showPath;
    /* éclat au contact */
    let ringOp = 0;
    if (b) (b.hits || [tc]).forEach(h => {
      const a = (this.t - h) / 0.2;
      if (a >= 0 && a < 1) { ringOp = (1 - a) * 0.9; this.ring.position.copy(this._wx(this.clip.ballAt(h))); this.ring.scale.setScalar(0.12 + a * 0.42); }
    });
    this.ring.material.opacity = ringOp; this.ring.visible = ringOp > 0.01;
    /* fenêtre des doigts */
    const wt = this.windowTri, pos = wt.geometry.attributes.position;
    [J.thumbL, J.webL, J.idxL, J.idxR, J.webR, J.thumbR].forEach((p, k) => pos.setXYZ(k, p.x, p.y, p.z)); pos.needsUpdate = true;
    wt.material.opacity = marks * J.wBall * 0.42;
    /* flèche : direction donnée par le plateau */
    const vOut = b && def.arrow ? this.clip.ballVelAfter(tc) : null;
    if (vOut && marks && J.wPlat > 0.5) { this.arrow.position.copy(J.platform).add(new V3(0, 0.04, 0)); this.arrow.setDirection(vOut.normalize()); this.arrow.setLength(0.55, 0.13, 0.07); this.arrow.visible = true; }
    else this.arrow.visible = false;
    /* caméra */
    const c = this.cam;
    if (this.camGoal) {
      const k = dt === undefined ? 1 : 1 - Math.pow(0.002, dt), g = this.camGoal;
      let dth = g.theta - c.theta; dth = Math.atan2(Math.sin(dth), Math.cos(dth));
      c.theta += dth * k; c.phi += (g.phi - c.phi) * k; c.radius += (g.radius - c.radius) * k;
      if (Math.abs(dth) < 0.002 && Math.abs(g.phi - c.phi) < 0.002 && Math.abs(g.radius - c.radius) < 0.004) this.camGoal = null; else this.dirty = true;
    }
    let want;
    if (this.focus === 'hands') want = J.handsMid.clone().add(new V3(0, 0.03, 0));
    else if (this.focus === 'feet') want = new V3(J.hipC.x, 0.3, J.hipC.z);
    else if (J[this.focus] && J[this.focus].isVector3) want = J[this.focus].clone();
    else want = new V3(J.hipC.x, (def.focusY || 0.98) + Math.max(0, J.hipC.y - 0.86) * 0.7, J.hipC.z);
    if (this.fix) want = this.fix.clone();
    want = this._wx(want);
    if (this._snapTarget || dt === undefined) { c.target.copy(want); this._snapTarget = false; }
    else { const k = 1 - Math.pow(0.004, dt); c.target.lerp(want, k); if (c.target.distanceTo(want) > 0.003) this.dirty = true; }
    const sp = Math.sin(c.phi);
    this.camera.position.set(c.target.x + c.radius * sp * Math.sin(c.theta), Math.max(0.12, c.target.y + c.radius * Math.cos(c.phi)), c.target.z + c.radius * sp * Math.cos(c.theta));
    this.camera.lookAt(c.target);
    this.ring.quaternion.copy(this.camera.quaternion);
    const hx = this.mirror ? -J.hipC.x : J.hipC.x;
    this.key.position.set(hx + 2.2, 6, J.hipC.z + 3.2); this.key.target.position.set(hx, 0.8, J.hipC.z); this.key.target.updateMatrixWorld();
    this.renderer.render(this.scene, this.camera);
    this._placeLabels(J);
  };
  Stage.prototype._placeLabels = function (J) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, cam = this.camera, show = this.showMarks;
    this.labelLayer.style.display = this.svg.style.display = show ? '' : 'none'; if (!show) return;
    this.svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    const cx = (this._wx(J.shC).project(cam).x * 0.5 + 0.5) * w, top = this.labelTop === undefined ? 74 : this.labelTop;
    this.labels.forEach(l => {
      const src = l.a === 'target' ? (this.clip._ball && this.clip._ball.target) : J[l.a];
      if (!src || !src.isVector3) { l.el.style.display = 'none'; l.ln.style.display = l.dot.style.display = 'none'; return; }
      const p = this._wx(src).project(cam), x = (p.x * 0.5 + 0.5) * w, y = (-p.y * 0.5 + 0.5) * h;
      if (p.z > 1 || x < -40 || x > w + 40 || y < -40 || y > h + 40) { l.el.style.display = 'none'; l.ln.style.display = l.dot.style.display = 'none'; return; }
      l.ln.style.display = l.dot.style.display = '';
      if (!l.w) l.w = l.el.offsetWidth || 120;
      const dx = l.dx === undefined ? 46 : l.dx;
      const side = l.side || (x < cx ? -1 : 1);
      const room = side < 0 ? x - dx - l.w >= 6 : x + dx + l.w <= w - 6;
      let lx, ly, ex;
      l.el.style.display = '';
      if (room) { lx = side < 0 ? x - dx - l.w : x + dx; ly = clamp(y + (l.dy === undefined ? -22 : l.dy), top, h - 34); ex = side < 0 ? lx + l.w + 4 : lx - 4; }
      else {
        const dy = l.dy === undefined ? -46 : (l.dy < 0 ? Math.min(l.dy, -46) : Math.max(l.dy, 46));
        lx = clamp(x - l.w / 2, 6, w - l.w - 6); ly = clamp(y + dy, top, h - 34); ex = lx + l.w / 2;
      }
      l.el.style.left = lx + 'px'; l.el.style.top = ly + 'px'; l.el.style.transform = 'translate(0,-50%)';
      l.ln.setAttribute('x1', x); l.ln.setAttribute('y1', y); l.ln.setAttribute('x2', ex); l.ln.setAttribute('y2', room ? ly : ly + (ly < y ? 11 : -11));
      l.dot.setAttribute('cx', x); l.dot.setAttribute('cy', y);
    });
  };
  Stage.prototype.dispose = function () { try { this.renderer.dispose(); } catch (e) { /* rien */ } };

  global.DT = { Stage, Clip, BODY, DEFAULT_LOOK, THEMES, BALLS };
})(window);
