(function () {
  const SW = 1080, COLS = 180, ROWS = 128;
  const CW = SW / COLS, CH = SW / ROWS;
  const out = document.getElementById('art');
  const o = out.getContext('2d');
  const scene = document.createElement('canvas'); scene.width = 540; scene.height = 540;
  const s = scene.getContext('2d');
  const small = document.createElement('canvas'); small.width = COLS; small.height = ROWS;
  const sm = small.getContext('2d', { willReadFrequently: true });
  sm.imageSmoothingEnabled = true; sm.imageSmoothingQuality = 'high';

  const FONT = 'ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace';
  o.font = 'bold 100px ' + FONT;
  const ratio = o.measureText('M').width / 100 || 0.6;
  o.font = 'bold ' + Math.min(CW / ratio * 1.04, CH * 1.1).toFixed(2) + 'px ' + FONT;
  o.textAlign = 'center'; o.textBaseline = 'middle';

  const RAMP = " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$";
  const N = RAMP.length;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const sm3 = x => x * x * (3 - 2 * x);
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const D = Math.PI / 180;
  function shade(hex, k) { const n = parseInt(hex.slice(1), 16); return 'rgb(' + (((n >> 16 & 255) * k) | 0) + ',' + (((n >> 8 & 255) * k) | 0) + ',' + (((n & 255) * k) | 0) + ')'; }

  const PAL = {
    red:     { d1: '#240508', d2: '#7a0a14', mid: '#ff1f30', hi: '#ff6a40', edge: '#ffb08a' },
    orange:  { d1: '#2a0a04', d2: '#8a2206', mid: '#ff6a10', hi: '#ffa030', edge: '#ffd890' },
    crimson: { d1: '#220414', d2: '#6a0a2a', mid: '#e0184a', hi: '#ff4a6a', edge: '#ff9fb0' },
    coral:   { d1: '#2a0c0c', d2: '#8a2a20', mid: '#ff6a50', hi: '#ff9a80', edge: '#ffc8b0' },
    pale:    { d1: '#3a0a1c', d2: '#a02a50', mid: '#ff7fa0', hi: '#ffb0c4', edge: '#ffe0e8' },
    gold:    { d1: '#2a1400', d2: '#8a4a00', mid: '#ffa800', hi: '#ffd030', edge: '#ffee80' }
  };
  for (const k in PAL) { const p = PAL[k]; p.back = { d1: shade(p.d2, 0.8), d2: shade(p.d2, 1), mid: shade(p.mid, 0.55), hi: shade(p.mid, 0.8), edge: shade(p.hi, 0.9) }; p.inner = { d1: p.d1, d2: p.d2, mid: p.hi, hi: p.edge, edge: p.edge }; }

  
  const defs = [
    { th: -37, rho: 200, y: 200, R: 76,  E: 40, rot: -0.2, pal: 'red',     d: 0.9, front: 1 },
    { th: 43,  rho: 220, y: 185, R: 70,  E: 40, rot: 0.3,  pal: 'orange',  d: 1.6, front: 1 },
    { th: 5,   rho: 60,  y: 310, R: 165, E: 30, rot: 0.1,  pal: 'red',     d: 0.0, front: 1 },
    { th: -44, rho: 300, y: 410, R: 142, E: 28, rot: -0.4, pal: 'orange',  d: 0.7, front: 1 },
    { th: 47,  rho: 310, y: 395, R: 146, E: 28, rot: 0.3,  pal: 'crimson', d: 1.2, front: 1 },
    { th: -63, rho: 400, y: 570, R: 118, E: 40, rot: -0.2, pal: 'gold',    d: 2.0, front: 1 },
    { th: 63,  rho: 410, y: 555, R: 120, E: 40, rot: 0.5,  pal: 'coral',   d: 1.0, front: 1 },
    { th: -50, rho: 190, y: 610, R: 132, E: 20, rot: 0.2,  pal: 'red',     d: 1.5, front: 1 },
    { th: 48,  rho: 200, y: 600, R: 134, E: 20, rot: -0.3, pal: 'pale',    d: 0.4, front: 1 },
    { th: 180, rho: 70,  y: 300, R: 160, E: 30, rot: 0.2,  pal: 'red',     d: 2.4, front: 0 },
    { th: 215, rho: 300, y: 420, R: 140, E: 28, rot: -0.3, pal: 'coral',   d: 2.8, front: 0 },
    { th: 145, rho: 310, y: 410, R: 144, E: 28, rot: 0.4,  pal: 'orange',  d: 1.8, front: 0 },
    { th: 237, rho: 400, y: 560, R: 118, E: 40, rot: 0.1,  pal: 'gold',    d: 3.0, front: 0 },
    { th: 123, rho: 400, y: 565, R: 118, E: 40, rot: -0.4, pal: 'crimson', d: 2.2, front: 0 },
    { th: 180, rho: 210, y: 610, R: 130, E: 20, rot: 0.3,  pal: 'pale',    d: 2.6, front: 0 }
  ];
  const flowers = defs.map((d, i) => {
    const r = rng(100 + i * 13), th = d.th * D;
    return Object.assign({}, d, {
      thr: th, psi: d.front ? th * 0.55 : th, Er: d.E * D,
      seed: [r(), r(), r(), r(), r(), r(), r(), r()],
      jit: [r() * 0.3 - 0.15, r() * 0.3 - 0.15, r() * 0.3 - 0.15, r() * 0.3 - 0.15],
      scl: [0.92 + r() * 0.14, 0.92 + r() * 0.14, 0.92 + r() * 0.14, 0.92 + r() * 0.14],
      H: [d.rho * Math.sin(th), d.y, d.rho * Math.cos(th)],
      B: [26 * Math.sin(th), 800, 26 * Math.cos(th)]
    });
  });
  flowers.forEach(f => { f.C = [f.B[0] + (f.H[0] - f.B[0]) * 0.3, f.B[1] + (f.H[1] - f.B[1]) * 0.6, f.B[2] + (f.H[2] - f.B[2]) * 0.3]; });

  const leafDefs = [
    { f: 2, u: 0.42, side: -1, L: 190, W: 40 }, { f: 2, u: 0.62, side: 1, L: 170, W: 36 },
    { f: 3, u: 0.40, side: -1, L: 200, W: 42 }, { f: 4, u: 0.38, side: 1, L: 200, W: 42 },
    { f: 5, u: 0.45, side: 1, L: 160, W: 34 },  { f: 6, u: 0.45, side: -1, L: 160, W: 34 },
    { f: 7, u: 0.35, side: -1, L: 150, W: 32 }, { f: 8, u: 0.35, side: 1, L: 150, W: 32 },
    { f: 9, u: 0.42, side: 1, L: 190, W: 40 },  { f: 10, u: 0.40, side: -1, L: 200, W: 42 },
    { f: 11, u: 0.38, side: 1, L: 200, W: 42 }, { f: 12, u: 0.45, side: 1, L: 160, W: 34 },
    { f: 13, u: 0.45, side: -1, L: 160, W: 34 }, { f: 14, u: 0.35, side: 1, L: 150, W: 32 }
  ];

  
  const rotY = (v, yw) => { const c = Math.cos(yw), s_ = Math.sin(yw); return [v[0] * c + v[2] * s_, v[1], -v[0] * s_ + v[2] * c]; };
  const persp = z => 1 + z / 2200;
  const proj = v => { const k = persp(v[2]); return [540 + v[0] * k, 570 + (v[1] - 570) * k, v[2], k]; };
  const bez = (f, u) => { const a = (1 - u) * (1 - u), b = 2 * (1 - u) * u, c = u * u; return [0, 1, 2].map(i => a * f.B[i] + b * f.C[i] + c * f.H[i]); };
  const bezT = (f, u) => { const t = [0, 1, 2].map(i => 2 * (1 - u) * (f.C[i] - f.B[i]) + 2 * u * (f.H[i] - f.C[i])); const l = Math.hypot(t[0], t[1], t[2]) || 1; return t.map(x => x / l); };

  
  function petal(Rr, hw, seed, pal, shadow) {
    const M = 28, pts = [];
    for (let i = 0; i <= M; i++) {
      const p = -hw + 2 * hw * i / M;
      const edge = Math.pow(Math.abs(p) / hw, 4);
      const rr = Rr * (1 + 0.06 * Math.sin(p * 9 + seed * 6) + 0.035 * Math.sin(p * 19 + seed * 3)) * (1 - 0.3 * edge);
      pts.push([Math.sin(p) * rr, -Math.cos(p) * rr]);
    }
    s.beginPath(); s.moveTo(0, 0);
    for (const q of pts) s.lineTo(q[0], q[1]);
    s.closePath();
    const g = s.createRadialGradient(0, 0, Rr * 0.04, 0, 0, Rr);
    g.addColorStop(0, pal.d1); g.addColorStop(0.12, pal.d1); g.addColorStop(0.24, pal.d2);
    g.addColorStop(0.42, pal.mid); g.addColorStop(0.78, pal.hi); g.addColorStop(1, pal.edge);
    s.fillStyle = g;
    if (shadow) { s.shadowColor = 'rgba(0,0,0,0.6)'; s.shadowBlur = 10; s.shadowOffsetY = 3; }
    s.fill();
    s.shadowBlur = 0; s.shadowOffsetY = 0; s.shadowColor = 'transparent';
    s.strokeStyle = 'rgba(8,1,6,0.85)'; s.lineWidth = Rr > 60 ? 7 : 3; s.lineJoin = 'round'; s.stroke();
    if (Rr < 40) return;
    s.lineWidth = 2.2; s.strokeStyle = 'rgba(50,0,10,0.28)';
    for (let k = -3; k <= 3; k++) {
      const p = k * hw / 3.5;
      s.beginPath(); s.moveTo(Math.sin(p) * Rr * 0.2, -Math.cos(p) * Rr * 0.2);
      s.lineTo(Math.sin(p) * Rr * 0.93, -Math.cos(p) * Rr * 0.93); s.stroke();
    }
    s.lineWidth = 1.6; s.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let k = -3; k < 3; k++) {
      const p = (k + 0.5) * hw / 3.5;
      s.beginPath(); s.moveTo(Math.sin(p) * Rr * 0.3, -Math.cos(p) * Rr * 0.3);
      s.lineTo(Math.sin(p) * Rr * 0.9, -Math.cos(p) * Rr * 0.9); s.stroke();
    }
    for (const [rf, col] of [[0.58, 'rgba(255,255,255,0.14)'], [0.74, 'rgba(0,0,0,0.16)'], [0.88, 'rgba(255,255,255,0.12)']]) {
      s.strokeStyle = col; s.lineWidth = 2.4; s.beginPath();
      for (let i = 0; i <= 20; i++) {
        const p = (-0.85 + 1.7 * i / 20) * hw;
        const rr = Rr * rf * (1 + 0.04 * Math.sin(p * 11 + seed * 5));
        const x = Math.sin(p) * rr, y = -Math.cos(p) * rr;
        i ? s.lineTo(x, y) : s.moveTo(x, y);
      }
      s.stroke();
    }
    s.strokeStyle = 'rgba(255,215,190,0.35)'; s.lineWidth = 2.5;
    s.beginPath();
    for (let i = 2; i < pts.length - 2; i++) i === 2 ? s.moveTo(pts[i][0], pts[i][1]) : s.lineTo(pts[i][0], pts[i][1]);
    s.stroke();
  }

  function sepal(Re, side, a) {
    s.save(); s.globalAlpha = a;
    s.translate(side * Re * 0.22, -Re * 0.12); s.rotate(side * 0.2);
    const g = s.createLinearGradient(-Re * 0.5, 0, Re * 0.5, 0);
    g.addColorStop(0, '#2f5a2a'); g.addColorStop(0.5, '#8cc16a'); g.addColorStop(1, '#3d6e34');
    s.fillStyle = g; s.shadowColor = 'rgba(0,0,0,0.5)'; s.shadowBlur = 8;
    s.beginPath(); s.ellipse(0, 0, Re * 0.5, Re * 0.72, 0, 0, Math.PI * 2); s.fill();
    s.shadowBlur = 0;
    s.strokeStyle = 'rgba(230,255,200,0.55)'; s.lineWidth = 1.8;
    for (let i = 0; i < 26; i++) {
      const an = (i / 26) * Math.PI * 2, cx = Math.cos(an) * Re * 0.5, cy = Math.sin(an) * Re * 0.72;
      s.beginPath(); s.moveTo(cx, cy); s.lineTo(cx * 1.1, cy * 1.1); s.stroke();
    }
    s.strokeStyle = 'rgba(0,30,0,0.3)'; s.lineWidth = 2;
    s.beginPath(); s.moveTo(0, -Re * 0.6); s.lineTo(0, Re * 0.6); s.stroke();
    s.restore();
  }

  function drawPoppy(f, e, yaw) {
    const th = f.thr + yaw, ps = f.psi + yaw;
    const P = proj([f.rho * Math.sin(th), f.y, f.rho * Math.cos(th)]);
    const nx = Math.sin(ps) * Math.cos(f.Er), ny = -Math.sin(f.Er), nz = Math.cos(ps) * Math.cos(f.Er);
    const ang = Math.atan2(ny, nx), mag = Math.max(0.14, Math.abs(nz));
    const pal = PAL[f.pal], Re = f.R * (0.3 + 0.7 * e), k = P[3];
    const back = nz < 0;
    s.save();
    s.translate(P[0], P[1]); s.scale(k, k); s.rotate(ang); s.scale(mag, 1); s.rotate(f.rot - ang);
    const hw = 0.55 + 0.5 * e;
    if (!back) {
      for (let i = 0; i < 4; i++) { s.save(); s.rotate(i * Math.PI / 2 + f.jit[i]); petal(Re * f.scl[i], hw, f.seed[i], pal, true); s.restore(); }
      for (let i = 0; i < 4; i++) { s.save(); s.rotate(Math.PI / 4 + i * Math.PI / 2 + f.jit[i] * 0.8); petal(Re * 0.8 * f.scl[(i + 1) % 4], hw * 0.95, f.seed[i + 4], i % 2 ? pal : pal.inner, true); s.restore(); }
      if (e > 0.35) {
        const a = (e - 0.35) / 0.65;
        s.globalAlpha = a;
        for (let q = 0; q < 44; q++) {
          const an = q / 44 * Math.PI * 2 + f.seed[0], l0 = Re * 0.17, l1 = Re * (0.27 + 0.09 * Math.sin(q * 2.3 + f.seed[1] * 9));
          s.strokeStyle = '#150a1c'; s.lineWidth = 2.4;
          s.beginPath(); s.moveTo(Math.cos(an) * l0, Math.sin(an) * l0); s.lineTo(Math.cos(an) * l1, Math.sin(an) * l1); s.stroke();
          s.fillStyle = q % 3 === 0 ? '#f0dc84' : '#3a2145';
          s.beginPath(); s.arc(Math.cos(an) * l1, Math.sin(an) * l1, Math.max(2.2, Re * 0.02), 0, 7); s.fill();
        }
        s.globalAlpha = 1;
      }
      if (e > 0.2) {
        const cr = 0.16 * Re;
        const g = s.createRadialGradient(-cr * 0.3, -cr * 0.4, cr * 0.1, 0, 0, cr);
        g.addColorStop(0, '#9aa56a'); g.addColorStop(0.6, '#4d5a38'); g.addColorStop(1, '#20261a');
        s.fillStyle = g; s.beginPath(); s.arc(0, 0, cr, 0, 7); s.fill();
        s.strokeStyle = '#e0e4b4'; s.lineWidth = 2;
        for (let q = 0; q < 9; q++) { const an = q / 9 * Math.PI * 2; s.beginPath(); s.moveTo(0, 0); s.lineTo(Math.cos(an) * cr * 0.95, Math.sin(an) * cr * 0.95); s.stroke(); }
      }
      const sa = 1 - clamp(e / 0.6, 0, 1);
      if (sa > 0.02) {
        const spread = 0.2 + 1.2 * e;
        for (const side of [-1, 1]) { s.save(); s.translate(side * Re * spread * 0.3, 0); sepal(Re * 1.05, side, sa); s.restore(); }
      }
    } else {
      if (e > 0.08) {
        for (let i = 0; i < 4; i++) { s.save(); s.rotate(i * Math.PI / 2 + f.jit[i]); petal(Re * f.scl[i], hw, f.seed[i], pal.back, true); s.restore(); }
        for (let i = 0; i < 4; i++) { s.save(); s.rotate(Math.PI / 4 + i * Math.PI / 2 + f.jit[i] * 0.8); petal(Re * 0.8 * f.scl[(i + 1) % 4], hw * 0.95, f.seed[i + 4], pal.back, true); s.restore(); }
      }
      const cs = e < 0.6 ? Re * 1.05 : Re * 0.7;
      for (const side of [-1, 1]) { s.save(); s.translate(side * Re * 0.12, 0); sepal(cs, side, 1); s.restore(); }
    }
    s.restore();
    return P[2];
  }

  function leaf(px, py, ang, L, W, seed) {
    s.save(); s.translate(px, py); s.rotate(ang);
    const M = 40;
    s.beginPath(); s.moveTo(0, 0);
    for (let i = 1; i <= M; i++) { const u = i / M, w = Math.sin(Math.PI * Math.pow(u, 0.8)) * W * (1 + 0.22 * Math.sin(u * 22 + seed)); s.lineTo(u * L, -w); }
    for (let i = M; i >= 0; i--) { const u = i / M, w = Math.sin(Math.PI * Math.pow(u, 0.8)) * W * (1 + 0.22 * Math.sin(u * 22 + seed + 2)); s.lineTo(u * L, w); }
    s.closePath();
    const g = s.createLinearGradient(0, 0, L, 0);
    g.addColorStop(0, '#2f5a33'); g.addColorStop(0.5, '#6aa564'); g.addColorStop(1, '#a7d79a');
    s.fillStyle = g; s.shadowColor = 'rgba(0,0,0,0.5)'; s.shadowBlur = 8; s.fill(); s.shadowBlur = 0;
    s.strokeStyle = '#d4eab4'; s.lineWidth = 2.6; s.beginPath(); s.moveTo(0, 0); s.lineTo(L * 0.95, 0); s.stroke();
    s.strokeStyle = 'rgba(225,255,205,0.4)'; s.lineWidth = 1.8;
    for (let u = 0.12; u < 0.85; u += 0.09) {
      const w = Math.sin(Math.PI * Math.pow(u, 0.8)) * W * 0.8;
      s.beginPath(); s.moveTo(u * L, 0); s.lineTo((u + 0.1) * L, -w); s.moveTo(u * L, 0); s.lineTo((u + 0.1) * L, w); s.stroke();
    }
    s.restore();
  }

  function drawLeaf(l, i, yaw) {
    const f = flowers[l.f], P = bez(f, l.u), T = bezT(f, l.u), th = f.thr;
    const rad = [Math.sin(th), 0, Math.cos(th)], per = [Math.cos(th), 0, -Math.sin(th)];
    let d = [0, 1, 2].map(j => T[j] * 0.5 + per[j] * l.side * 0.8 + rad[j] * 0.5);
    const dl = Math.hypot(d[0], d[1], d[2]); d = d.map(x => x / dl);
    const tip = [P[0] + d[0] * l.L, P[1] + d[1] * l.L, P[2] + d[2] * l.L];
    const a = proj(rotY(P, yaw)), b = proj(rotY(tip, yaw));
    const len = Math.max(26, Math.hypot(b[0] - a[0], b[1] - a[1]));
    leaf(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), len, l.W * a[3] * (0.55 + 0.45 * Math.min(1, len / l.L)), i * 1.7);
    return a[2];
  }

  const TOP = 730, TIPY = 1058, RTOP = 212, RTIP = 62;
  function drawCone(yaw) {
    const NP = 16, step = Math.PI * 2 / NP;
    for (let k = 0; k < NP; k++) {
      const a0 = yaw + k * step, a1 = a0 + step, am = (a0 + a1) / 2, c = Math.cos(am);
      if (c <= 0) continue;
      const pale = (k % 5 === 0);
      const base = pale ? [186, 146, 98] : [150, 104, 62];
      const f_ = 0.42 + 0.5 * c + (k % 2 ? 0.07 : 0) ;
      const col = base.map(v => (v * f_) | 0), dk = base.map(v => (v * f_ * 0.7) | 0);
      const tx0 = 540 + RTOP * Math.sin(a0), ty0 = TOP + 40 * Math.cos(a0), tx1 = 540 + RTOP * Math.sin(a1), ty1 = TOP + 40 * Math.cos(a1);
      const bx0 = 540 + RTIP * Math.sin(a0), by0 = TIPY + 12 * Math.cos(a0), bx1 = 540 + RTIP * Math.sin(a1), by1 = TIPY + 12 * Math.cos(a1);
      const g = s.createLinearGradient(0, TOP, 0, TIPY);
      g.addColorStop(0, 'rgb(' + col + ')'); g.addColorStop(1, 'rgb(' + dk + ')');
      s.fillStyle = g; s.strokeStyle = 'rgba(30,15,5,0.4)'; s.lineWidth = 3; s.lineJoin = 'round';
      s.beginPath(); s.moveTo(tx0, ty0); s.lineTo(tx1, ty1); s.lineTo(bx1, by1); s.lineTo(bx0, by0); s.closePath(); s.fill(); s.stroke();
    }
  }

  function drawBand() {
    const g = s.createLinearGradient(0, 860, 0, 940); g.addColorStop(0, '#d92a46'); g.addColorStop(1, '#6a0b1e');
    s.fillStyle = g; s.beginPath();
    for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; const x = 540 + 143 * Math.sin(a), y = 866 + 14 * Math.cos(a); i ? s.lineTo(x, y) : s.moveTo(x, y); }
    for (let i = 16; i >= 0; i--) { const a = -Math.PI / 2 + Math.PI * i / 16; s.lineTo(540 + 143 * Math.sin(a), 900 + 14 * Math.cos(a)); }
    s.closePath(); s.fill();
    s.strokeStyle = 'rgba(255,170,180,0.35)'; s.lineWidth = 2.5; s.beginPath();
    for (let i = 1; i < 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; const x = 540 + 143 * Math.sin(a), y = 870 + 14 * Math.cos(a); i > 1 ? s.lineTo(x, y) : s.moveTo(x, y); }
    s.stroke();
  }

  function drawBow(yaw) {
    const c = Math.cos(yaw); if (c < 0.08) return;
    s.save(); s.translate(540 + 143 * Math.sin(yaw), 888 + 14 * c); s.scale(c, 1);
    const g = s.createLinearGradient(0, -30, 0, 60); g.addColorStop(0, '#d92a46'); g.addColorStop(1, '#6a0b1e');
    s.fillStyle = g; s.shadowColor = 'rgba(0,0,0,0.5)'; s.shadowBlur = 8;
    s.beginPath(); s.moveTo(-15, 12); s.quadraticCurveTo(-50, 56, -62, 104); s.lineTo(-35, 98); s.quadraticCurveTo(-18, 56, 8, 22); s.closePath(); s.fill();
    s.beginPath(); s.moveTo(12, 12); s.quadraticCurveTo(50, 62, 62, 112); s.lineTo(36, 102); s.quadraticCurveTo(20, 56, -10, 22); s.closePath(); s.fill();
    for (const side of [-1, 1]) {
      s.save(); s.translate(side * 52, 0); s.rotate(side * 0.35);
      s.fillStyle = g; s.beginPath(); s.ellipse(0, 0, 58, 30, 0, 0, 7); s.fill();
      s.shadowBlur = 0; s.strokeStyle = 'rgba(255,170,180,0.6)'; s.lineWidth = 3;
      s.beginPath(); s.ellipse(0, -2, 40, 16, 0, Math.PI * 1.05, Math.PI * 1.95); s.stroke();
      s.restore();
    }
    s.shadowBlur = 0;
    s.fillStyle = '#e8384f'; s.beginPath(); s.arc(0, 0, 18, 0, 7); s.fill();
    s.strokeStyle = 'rgba(255,200,205,0.7)'; s.lineWidth = 3; s.beginPath(); s.arc(0, 0, 18, 3.6, 5.4); s.stroke();
    s.restore();
  }

  
  const BLOOM_MS = 3300, END_MS = Math.max(...defs.map(d => d.d)) * 1000 + BLOOM_MS;
  const bloom = (f, t) => sm3(clamp((t - f.d * 1000) / BLOOM_MS, 0, 1));

  
  const G = 0.9;
  function frame(t, yaw) {
    s.setTransform(1, 0, 0, 1, 0, 0);
    s.fillStyle = '#06040a'; s.fillRect(0, 0, 540, 540);
    s.setTransform(0.5 * G, 0, 0, 0.5 * G, 0.5 * (1 - G) * 540, 0.5 * (1 - G) * 570);
    const bg = s.createRadialGradient(540, 430, 60, 540, 470, 640);
    bg.addColorStop(0, 'rgba(70,18,38,0.55)'); bg.addColorStop(1, 'rgba(6,4,10,0)');
    s.fillStyle = bg; s.fillRect(-100, -100, SW + 200, SW + 200);
    s.fillStyle = '#1a0f08'; s.beginPath(); s.ellipse(540, TOP, RTOP, 40, 0, 0, 7); s.fill();
    s.lineCap = 'round'; s.lineJoin = 'round';
    for (const f of flowers) {
      const pts = [];
      for (let i = 0; i <= 16; i++) pts.push(proj(rotY(bez(f, i / 16), yaw)));
      for (const [w, col] of [[11, '#1f4a24'], [6, '#4f9a45'], [2.4, '#b8e29a']]) {
        s.strokeStyle = col; s.lineWidth = w; s.beginPath();
        pts.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.stroke();
      }
    }
    const items = [];
    flowers.forEach(f => {
      const e = bloom(f, t), th = f.thr + yaw;
      items.push({ z: f.rho * Math.cos(th), fn: () => drawPoppy(f, e, yaw) });
    });
    leafDefs.forEach((l, i) => {
      const f = flowers[l.f], P = rotY(bez(f, l.u), yaw);
      items.push({ z: P[2], fn: () => drawLeaf(l, i, yaw) });
    });
    items.push({ z: 0, fn: () => drawCone(yaw) });
    items.push({ z: 0.5, fn: drawBand });
    items.push({ z: 0.6, fn: () => drawBow(yaw) });
    items.sort((a, b) => a.z - b.z);
    items.forEach(it => it.fn());
    sm.clearRect(0, 0, COLS, ROWS);
    sm.drawImage(scene, 0, 0, COLS, ROWS);
    const px = sm.getImageData(0, 0, COLS, ROWS).data;
    o.fillStyle = '#06040a'; o.fillRect(0, 0, SW, SW);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const i = (y * COLS + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
        const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        if (lum < 0.045) continue;
        const idx = Math.min(N - 1, Math.floor(Math.pow(lum, 0.66) * 1.2 * N));
        if (idx < 1) continue;
        const gr = (r + g + b) / 3, sat = 1.4;
        const rr = Math.max(0, gr + (r - gr) * sat), gg = Math.max(0, gr + (g - gr) * sat), bb = Math.max(0, gr + (b - gr) * sat);
        const m = Math.max(rr, gg, bb, 1), k = Math.min(255 / m, 1.9);
        o.fillStyle = 'rgb(' + Math.min(255, (rr * k) | 0) + ',' + Math.min(255, (gg * k) | 0) + ',' + Math.min(255, (bb * k) | 0) + ')';
        o.fillText(RAMP[idx], (x + 0.5) * CW, (y + 0.5) * CH);
      }
    }
  }
  window.__frame = frame; window.__scene = scene;

  
  let yaw = 0, target = 0, dragging = false, lastX = 0, dirty = true;
  const t0 = performance.now();
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  out.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; out.setPointerCapture(e.pointerId); });
  out.addEventListener('pointermove', e => {
    if (!dragging) return;
    const w = out.getBoundingClientRect().width || SW;
    target += (e.clientX - lastX) * (SW / w) * 0.006; lastX = e.clientX;
  });
  const up = () => { dragging = false; };
  out.addEventListener('pointerup', up); out.addEventListener('pointercancel', up);
  out.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { target -= 0.35; e.preventDefault(); }
    if (e.key === 'ArrowRight') { target += 0.35; e.preventDefault(); }
  });

  function tick(now) {
    const t = still ? 1e9 : now - t0;
    if (!still) target += 0.00022;
    const moving = Math.abs(target - yaw) > 0.0004;
    if (moving) yaw += (target - yaw) * 0.16; else yaw = target;
    if (t < END_MS + 60 || moving || dirty) { frame(t, yaw); dirty = false; }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
