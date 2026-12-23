/* 3D 화면: 선생님 화면과 학생 화면이 함께 쓴다 */
class View {
  constructor(canvas, box) {
    const T = THREE; this.c = canvas; this.box = box;
    this.R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.HOLD });
    this.px = Math.min(devicePixelRatio || 1, 1.5); this.R.setPixelRatio(this.px); this.R.setClearColor('#6f79b8');
    this.S = new T.Scene(); this.S.fog = new T.Fog('#6f79b8', 34, 75); this.cam = new T.PerspectiveCamera(42, 1, 0.5, 120);
    this.S.add(new T.HemisphereLight('#ffffff', '#cfc4f2', 1.75)); const d = new T.DirectionalLight('#fff4dd', 2.1); d.position.set(-3, 7, 5); this.S.add(d);
    this.P = new Map(); this.Zm = new Map(); this.Em = new Map(); this.seen = new Set(); this.parts = []; this.who = {}; this.me = 0; this.look = { x: 5, z: 18, d: 15 }; this.shake = 0; this.G = {}; this.TX = {};
    this.geo(); this.map(); this.size(); new ResizeObserver(() => this.size()).observe(box);
  }
  size() { const w = this.box.clientWidth || 300, h = this.box.clientHeight || 200; this.R.setPixelRatio(this.px); this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  geo() {
    const T = THREE, m = (c, o = 1) => new T.MeshBasicMaterial({ color: c, transparent: o < 1, opacity: o, depthWrite: o >= 1 });
    this.G = { disc: new T.CircleGeometry(1, 28).rotateX(-Math.PI / 2), ring: new T.RingGeometry(0.9, 1, 40).rotateX(-Math.PI / 2), dot: new T.SphereGeometry(0.13, 8, 6), ball: new T.SphereGeometry(1, 16, 12) };
    this.M = { shade: m('#2a2140', 0.24), red: m('#ef3f3f', 0.3), redL: m('#ff3b3b', 0.9), bubble: m('#c9fff4', 0.5), white: m('#ffffff', 0.85), team: GB.TEAMS.map(t => m(t.c, 0.85)), paint: GB.TEAMS.map(t => m(t.c, 0.65)), pad: m('#ffffff', 0.35), padOn: m('#ffe14d', 0.75), gold: m('#ffd23e'), lav: m('#b3aede', 0.9), green: m('#6fd08a', 0.9), me: m('#ffffff', 0.95) };
    GB.setQ(0.5); const k = new GB.Bone(), s = GB.shape; this.G.wp = this.weapons(); this.G.arc = [0, 1, 2].map(i => { const w = WP[i], a = i === 2 ? Math.PI : 1.15; return new T.RingGeometry(w.r * 0.45, w.r, 24, 1, Math.PI / 2 - a, a * 2).rotateX(-Math.PI / 2).rotateY(Math.PI); }); k.add(s.ring(0.2, 0.065), '#ffffff', [0, 0.32, 0]); k.add(s.cyl(0.055, 0.055, 0.5, 8), '#ffffff', [0, -0.1, 0]); for (const y of [-0.3, -0.16]) k.add(new T.BoxGeometry(0.17, 0.08, 0.08), '#ffffff', [0.1, y, 0]); this.G.key = k.geo();
    const q = new GB.Bone(); q.add(new T.BoxGeometry(0.5, 0.56, 0.28), '#ef3f3f', [0, 0, 0], [0, 0, 0], 0.03); q.add(new T.BoxGeometry(0.34, 0.1, 0.3), '#ffd23e', [0, 0, 0], [0, 0, 0], 0); q.add(s.cyl(0.07, 0.07, 0.14, 8), '#2a2140', [-0.16, 0.34, 0]); q.add(new T.BoxGeometry(0.24, 0.08, 0.1), '#b3262b', [0.08, 0.36, 0]); this.G.fuel = q.geo(); this.M.key = GB.TEAMS.map(t => { const c = GB.material().clone(); c.color.set(t.c); return c; }); this.TC = GB.TEAMS.map(t => new T.Color(t.c));
  }
  /* 손에 드는 무기 네 가지. 원점이 손잡이, 위쪽이 끝 */
  weapons() {
    const T = THREE, s = GB.shape, B = () => new GB.Bone(), a = B(), b = B(), c = B(), d = B(), S = Math.PI / 2;
    a.add(s.cyl(0.045, 0.045, 0.62, 8), '#ffd23e', [0, 0.22, 0]); a.add(s.cyl(0.21, 0.21, 0.42, 16), '#ef3f3f', [0, 0.62, 0], [S, 0, 0], 0.03); for (const z of [-0.25, 0.25]) a.add(s.cyl(0.25, 0.25, 0.12, 16), '#ffd23e', [0, 0.62, z], [S, 0, 0], 0.03);
    b.add(s.cyl(0.2, 0.075, 1.0, 12), '#8a5a34', [0, 0.42, 0], [0, 0, 0], 0.03); b.add(s.ball(0.21, 0.13, 0.21), '#8a5a34', [0, 0.93, 0], [0, 0, 0], 0.03); b.add(s.ball(0.1), '#ef5350', [0, -0.1, 0]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { const t = j / 5 * 6.283 + i * 0.6, y = 0.4 + i * 0.22, r = 0.13 + i * 0.03; b.add(new T.ConeGeometry(0.06, 0.15, 6).rotateX(S), '#ffd23e', [Math.sin(t) * (r + 0.05), y, Math.cos(t) * (r + 0.05)], [0, t, 0], 0.014); }
    c.add(s.cyl(0.04, 0.04, 1.15, 8), '#c98f55', [0, 0.4, 0]); c.add(s.box(0.3, 0.1, 0.09, 0.4), '#3f8fe8', [0, 1.0, 0], [0, 0, 0], 0.025); c.add(s.box(0.36, 0.2, 0.11, 0.4), '#ffd98a', [0, 1.24, 0], [0, 0, 0], 0.03); for (const x of [-0.18, 0, 0.18]) c.add(new T.BoxGeometry(0.02, 0.3, 0.24), '#d9a550', [x, 1.24, 0], [0, 0, 0], 0);
    d.add(s.ball(0.25, 0.27, 0.25), '#4fb4f0', [0, 0.24, 0], [0, 0, 0], 0.03); d.add(s.dot(0.06, 0.09, 0.04), '#e3f7ff', [0.09, 0.34, 0.2], [0, 0, 0], 0); d.add(new T.ConeGeometry(0.08, 0.1, 8), '#2f86c9', [0, 0.0, 0]);
    return [a, b, c, d].map(q => q.geo());
  }
  /* 지도: 바닥 그림 한 장 + 벽·가구를 단계별 한 덩어리로 */
  map() {
    const T = THREE, W = MAP.W, H = MAP.H, q = 28, c = document.createElement('canvas'); c.width = W * q; c.height = H * q; const x = c.getContext('2d'); x.scale(q, q); x.fillStyle = '#5a6296'; x.fillRect(0, 0, W, H);
    for (const [a, b, w, h, col, n] of MAP.rooms) {
      x.fillStyle = col; x.fillRect(a - 0.5, b - 0.5, w + 1, h + 1);
      if (n === '운동장') { x.fillStyle = '#86bf72'; for (let i = 0; i < w; i += 4) x.fillRect(a + i, b, 2, h); x.strokeStyle = '#ffffff'; x.lineWidth = 0.12; x.strokeRect(a + 0.8, b + 7, 8, 20); x.beginPath(); x.arc(a + 4.8, 18, 2.6, 0, 7); x.stroke(); x.fillStyle = '#8f93a8'; x.fillRect(89, 11, 10, 13); x.fillStyle = '#ffd23e'; for (let i = 0; i < 13; i += 2) x.fillRect(89, 11 + i, 0.35, 1); }
      else if (n === '강당') { x.strokeStyle = '#d99d58'; x.lineWidth = 0.05; for (let i = 0; i < h; i++) { x.beginPath(); x.moveTo(a, b + i); x.lineTo(a + w, b + i); x.stroke(); } x.strokeStyle = '#fff'; x.lineWidth = 0.14; x.strokeRect(a + 1.5, b + 4, w - 3, h - 7); x.beginPath(); x.arc(a + w / 2, 18, 3.2, 0, 7); x.stroke(); x.beginPath(); x.moveTo(a + 1.5, 18); x.lineTo(a + w - 1.5, 18); x.stroke(); }
      else if (/복도|현관|급식|과학/.test(n)) { x.fillStyle = 'rgba(255,255,255,.22)'; for (let j = 0; j < h; j++) for (let i = j % 2; i < w; i += 2) x.fillRect(a + i, b + j, 1, 1); }
      else { x.strokeStyle = 'rgba(120,70,20,.16)'; x.lineWidth = 0.05; for (let j = 0; j < h; j++) { x.beginPath(); x.moveTo(a, b + j); x.lineTo(a + w, b + j); x.stroke(); for (let i = (j * 3) % 5; i < w; i += 5) { x.beginPath(); x.moveTo(a + i, b + j); x.lineTo(a + i, b + j + 1); x.stroke(); } } }
      x.fillStyle = 'rgba(42,33,64,.5)'; x.font = '1.15px Jua,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const L = { '교실 복도': [15, 18], '중앙 현관': [44, 20.5], 강당: [69.5, 22.6], 운동장: [85.8, 21.8], 미술실: [25.5, 23.2] }[n] || [a + w / 2, b < 12 ? b + h - 2.4 : b + 1.2]; if (n !== '미술실') x.fillText(n, ...L); else x.fillText(n, 25.5, 23.2);
    }
    x.fillStyle = 'rgba(255,255,255,.75)'; for (const ax of [9, 21, 27, 34, 54, 63, 77]) { x.beginPath(); x.moveTo(ax, 17.3); x.lineTo(ax + 1, 18); x.lineTo(ax, 18.7); x.lineTo(ax + 0.35, 18); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const f = new T.Mesh(new T.PlaneGeometry(W, H).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t })); f.position.set(W / 2, 0, H / 2); this.S.add(f);
    this.mini = this.minimap();
    const B = [0, 1, 2, 3].map(() => new GB.Bone()), z4 = v => B[MAP.zoneOf(v) - 1], box = (a, b, d) => new T.BoxGeometry(a, b, d);
    /* 벽을 긴 토막으로 묶기 */
    const used = new Uint8Array(W * H), wh = 1.35;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const k = j * W + i; if (MAP.g[k] !== 1 || used[k]) continue; let w = 1, h = 1; while (i + w < W && MAP.g[k + w] === 1 && !used[k + w]) w++; if (w === 1) while (j + h < H && MAP.g[k + h * W] === 1 && !used[k + h * W]) h++;
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) used[k + b * W + a] = 1;
      const out = i > 80, tt = w > h ? [w, 0.5] : [0.5, h], hh = out ? 0.7 : wh, C = z4(i + w / 2);
      if (w > 40) { for (let a = 0; a < w; a += 10) this.wall(z4(i + a + 1), i + a + 5, j + 0.5, 10, 0.5, i + a > 80 ? 0.7 : wh, i + a > 80); }
      else this.wall(C, i + w / 2, j + h / 2, w === 1 && h === 1 ? 0.5 : tt[0], tt[1], hh, out);
    }
    GB.setQ(0.45); const s = GB.shape;
    for (const p of MAP.props) {
      const b = z4(p.x), cx = p.x + p.w / 2, cz = p.z + p.d / 2, A = (g, col, dx, y, dz, r, l = 0.025) => b.add(g, col, [cx + dx, y, cz + dz], r, l);
      if (p.k === 'desk') { for (const d of [-0.5, 0.5]) { A(box(0.9, 0.08, 0.66), p.c, d, 0.62, -0.1); for (const l of [-0.36, 0.36]) A(box(0.07, 0.58, 0.5), '#7f8ea6', d + l, 0.3, -0.1, undefined, 0); A(box(0.44, 0.07, 0.36), '#6fa7d8', d, 0.36, 0.42); A(box(0.44, 0.34, 0.06), '#6fa7d8', d, 0.6, 0.6); } if (p.x % 3 === 1) A(box(0.34, 0.05, 0.26), '#ef5350', -0.45, 0.69, -0.1, [0, 0.3, 0], 0.015); else A(box(0.34, 0.05, 0.26), '#fffdf2', 0.45, 0.69, -0.1, [0, -0.2, 0], 0.015); }
      if (p.k === 'teacher') { A(box(2.6, 0.75, 0.7), '#c98f55', 0, 0.38, 0); A(box(0.7, 0.45, 0.08), '#2a2140', 0.5, 1, 0); A(box(0.62, 0.36, 0.1), '#8fd0ea', 0.5, 1.02, 0, undefined, 0); }
      if (p.k === 'plant') { A(s.cyl(0.28, 0.2, 0.42), '#d9774f', 0, 0.22, 0); for (const [a, c2, r] of [[0, 0, 0.34], [-0.2, 0.12, 0.24], [0.2, 0.05, 0.26], [0, -0.18, 0.24]]) A(s.ball(r), '#4fa860', a, 0.75 + r * 0.3, c2); }
      if (p.k === 'lab') { A(box(2.8, 0.7, 0.8), '#fffdf2', 0, 0.36, 0); A(box(2.9, 0.08, 0.9), '#4b4a6b', 0, 0.74, 0); A(new T.ConeGeometry(0.17, 0.3, 10), '#3fd0c0', -0.8, 0.94, 0); A(s.cyl(0.05, 0.05, 0.36, 6), '#ef5350', 0, 0.96, 0.1); A(s.cyl(0.05, 0.05, 0.3, 6), '#ffd23e', 0.18, 0.93, 0.1); A(s.ball(0.17), '#f583b5', 0.85, 0.92, 0); }
      if (p.k === 'shelf') { A(box(0.8, 1.45, 2.8), '#a5673f', 0, 0.73, 0); ['#ef5350', '#3f8fe8', '#ffd23e', '#4fb06a', '#f583b5', '#fffdf2', '#ff9838', '#7a4b8c'].forEach((k, i) => { for (const y of [0.45, 1.05]) A(box(0.86, 0.42, 0.24), k, 0, y, -1.15 + ((i + (y > 1 ? 3 : 0)) % 8) * 0.33, undefined, 0); }); }
      if (p.k === 'lunch') { A(box(3.8, 0.08, 0.72), '#fffdf2', 0, 0.64, 0); for (const l of [-1.5, 1.5]) A(box(0.12, 0.6, 0.5), '#7f8ea6', l, 0.3, 0, undefined, 0); for (const l of [-1.2, 0, 1.2]) { A(box(0.6, 0.05, 0.4), '#c9d3dd', l, 0.71, 0, undefined, 0.012); A(s.dot(0.1, 0.06, 0.1), l ? '#ff9838' : '#4fa860', l, 0.75, 0, undefined, 0); } }
      if (p.k === 'stereo') { A(box(1.8, 1.0, 0.7), '#4b4a6b', 0, 0.5, 0); for (const l of [-0.5, 0.5]) { A(s.cyl(0.28, 0.28, 0.06, 16), '#c9d3dd', l, 0.55, 0.36, [Math.PI / 2, 0, 0], 0); A(s.cyl(0.14, 0.14, 0.08, 12), '#ef5350', l, 0.55, 0.37, [Math.PI / 2, 0, 0], 0); } }
      if (p.k === 'bench') { A(box(2.8, 0.16, 0.7), '#5b9bc0', 0, 0.42, 0); for (const l of [-1.1, 1.1]) A(box(0.14, 0.4, 0.6), '#7f8ea6', l, 0.2, 0, undefined, 0); }
      if (p.k === 'vault') { A(box(1.9, 0.4, 1.5), '#c98f55', 0, 0.2, 0); A(box(1.75, 0.4, 1.35), '#e0a968', 0, 0.62, 0); A(box(1.65, 0.24, 1.25), '#fffdf2', 0, 0.96, 0); }
      if (p.k === 'stage') { A(box(8, 0.6, 0.95), '#a5673f', 0, 0.3, 0); A(box(8, 1.5, 0.12), '#d9483f', 0, 1.2, -0.4); for (let i = -3.5; i <= 3.5; i++) A(box(0.1, 1.5, 0.06), '#b3262b', i, 1.2, -0.32, undefined, 0); }
      if (p.k === 'tree') { A(s.cyl(0.18, 0.24, 1.0), '#8a5a3a', 0, 0.5, 0); for (const [a, y, c2, r] of [[0, 1.7, 0, 0.8], [-0.5, 1.35, 0.2, 0.55], [0.5, 1.4, 0.1, 0.55]]) A(s.ball(r), '#4fa860', a, y, c2); }
      if (p.k === 'goal') { A(box(0.12, 1.3, 0.12), '#fff', 0.3, 0.65, -1.4); A(box(0.12, 1.3, 0.12), '#fff', 0.3, 0.65, 1.4); A(box(0.12, 0.12, 2.92), '#fff', 0.3, 1.3, 0); }
      if (p.k === 'bus') {
        A(box(3.4, 2.1, 10.4), '#ffd23e', 0, 1.45, 0, undefined, 0.05); A(box(3.44, 0.22, 10.44), '#ef5350', 0, 0.95, 0, undefined, 0); A(box(2.9, 0.16, 9.8), '#fff3c0', 0, 2.56, 0, undefined, 0.03);
        for (let i = 0; i < 5; i++) A(box(3.46, 0.75, 1.35), '#6fb5d8', 0, 1.75, -3.6 + i * 1.8, undefined, 0); A(box(0.1, 1.8, 1.5), '#2a2140', -1.72, 1.2, -1.8 + 0.0, undefined, 0); A(box(2.8, 0.8, 0.1), '#6fb5d8', 0, 1.75, 5.2, undefined, 0);
        for (const l of [-1.5, 1.5]) for (const k of [-3.4, 3.2]) { A(s.cyl(0.55, 0.55, 0.4, 18), '#2a2140', l, 0.52, k, [0, 0, Math.PI / 2], 0); A(s.cyl(0.25, 0.25, 0.44, 12), '#c9d3dd', l, 0.52, k, [0, 0, Math.PI / 2], 0); }
      }
    }
    this.zoneMesh = B.map(b => { const m = new T.Mesh(b.geo(), GB.material()); m.matrixAutoUpdate = false; this.S.add(m); return m; });
    /* 문 */
    this.gate = [1, 2, 3].map(i => { const [gx, gz, w] = MAP.gates[i], g = new T.Group(); for (const s2 of [-1, 1]) { const b = new GB.Bone(); b.add(box(0.36, 1.7, w / 2), ['#5b9bc0', '#8c6fc0', '#e0703f'][i - 1], [0, 0.85, 0], [0, 0, 0], 0.03); b.add(box(0.42, 0.7, w / 2 - 0.8), '#cfeaf5', [0, 1.1, 0], [0, 0, 0], 0); b.add(box(0.5, 0.3, 0.12), '#ffd23e', [0, 0.7, -s2 * (w / 4 - 0.25)], [0, 0, 0], 0.02); const m = new T.Mesh(b.geo(), GB.material()); m.position.z = s2 * w / 4; m.userData.s = s2; g.add(m); } g.position.set(gx, 0, gz); this.S.add(g); g.userData = { v: 0, w }; return g; });
    this.sign = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthTest: false })); this.sign.renderOrder = 9; this.S.add(this.sign);
    this.padM = {}; for (const st of [2, 3]) this.padM[st] = MAP.pads[st].map(([a, b, n]) => { const g = new T.Group(); g.position.set(a, 0.03, b); const r = new T.Mesh(this.G.ring, this.M.white), f2 = new T.Mesh(this.G.disc, this.M.pad), v = new T.Mesh(this.G.disc, this.M.padOn); r.scale.setScalar(1.9); f2.scale.setScalar(1.9); v.position.y = 0.01; g.add(f2, v, r); const l = this.label(n, 0); l.position.y = 1.9; g.add(l); this.S.add(g); return { g, v, l, n, k: '' }; });
    const bd = MAP.board; this.boardM = new T.Mesh(new T.PlaneGeometry(bd[2], bd[3]).rotateX(-Math.PI / 2), this.M.padOn); this.boardM.position.set(bd[0] + bd[2] / 2, 0.02, bd[1] + bd[3] / 2); this.S.add(this.boardM);
    this.keyM = new T.InstancedMesh(this.G.key, GB.material(), 16); this.keyM.count = 0; this.keyM.frustumCulled = false; this.S.add(this.keyM); this.fuelM = new T.InstancedMesh(this.G.fuel, GB.material(), 16); this.fuelM.count = 0; this.fuelM.frustumCulled = false; this.S.add(this.fuelM);
    this.boxM = Array.from({ length: 6 }, () => { const g = new T.Group(), w = new T.Mesh(this.G.wp[1], GB.material()), d = new T.Mesh(this.G.disc, this.M.green), r = new T.Mesh(this.G.ring, this.M.white); w.scale.setScalar(1.15); d.scale.setScalar(0.7); r.scale.setScalar(0.85); d.position.y = 0.03; r.position.y = 0.04; g.add(d, r, w); g.visible = false; g.userData.w = w; this.S.add(g); return g; });
    this.keyS = new T.InstancedMesh(this.G.disc, this.M.white, 16); this.keyS.count = 0; this.keyS.frustumCulled = false; this.S.add(this.keyS);
  }
  wall(b, x, z, w, d, h, out) { const T = THREE; b.add(new T.BoxGeometry(w, h, d), out ? '#f2e4c6' : '#fbf1de', [x, h / 2, z], [0, 0, 0], 0.03); if (!out) { b.add(new T.BoxGeometry(w + 0.02, 0.42, d + 0.02), '#7fb8b0', [x, 0.21, z], [0, 0, 0], 0); b.add(new T.BoxGeometry(w + 0.04, 0.1, d + 0.04), '#4b4a6b', [x, h, z], [0, 0, 0], 0); } }
  minimap() { const c = document.createElement('canvas'), k = 3; c.width = MAP.W * k; c.height = MAP.H * k; const x = c.getContext('2d'); for (let j = 0; j < MAP.H; j++) for (let i = 0; i < MAP.W; i++) { const v = MAP.g[j * MAP.W + i]; x.fillStyle = v === 1 ? '#2a2140' : v === 2 ? '#c9b48c' : v > 2 ? '#ef8a3a' : '#fff3d6'; x.fillRect(i * k, j * k, k, k); } return c; }
  drawMini(ctx, w, h, s, L, me) {
    const k = w / MAP.W; ctx.clearRect(0, 0, w, h); ctx.drawImage(this.mini, 0, 0, w, h); const dot = (x, z, r, c) => { ctx.fillStyle = '#2a2140'; ctx.beginPath(); ctx.arc(x * k, z * k, r + 1.2, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x * k, z * k, r, 0, 7); ctx.fill(); };
    ctx.fillStyle = 'rgba(42,33,64,.5)'; const zx = [0, 30, 58, 80][s.o + 1]; if (zx) ctx.fillRect((zx + 1) * k, 0, w, h);
    if (s.p === 'play') { if (s.a) s.a.forEach((a, i) => { const q = MAP.pads[s.s][i]; if (q) dot(q[0], q[1], 4, a[0] >= 100 ? '#6fd08a' : '#ffe14d'); }); if (s.k) s.k.forEach(q => { if (!me || q[2] < 0 || (me.map && q[2] === (this.who[me.num] || {}).tm)) dot(q[0] / 20, q[1] / 20, 3, q[2] < 0 ? '#ef3f3f' : GB.TEAMS[q[2]].c); }); if (s.w) s.w.forEach(q => dot(q[0] / 20, q[1] / 20, 2.6, '#6fd08a')); if (s.s === 4) dot(91.5, 17.5, 6, '#ffd23e'); }
    for (const p of L) dot(p.x, p.z, me && p.num === me.num ? 4.5 : 2.4, p.out ? '#b3aede' : me && p.num === me.num ? '#ffffff' : GB.TEAMS[(this.who[p.num] || { tm: 0 }).tm].c);
  }
  tex(key, w, h, fn) { if (!this.TX[key]) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; this.TX[key] = t; } return this.TX[key]; }
  sprite(t, w, h) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(w, h, 1); s.renderOrder = 6; return s; }
  tagTex(txt, bg) { return this.tex('t' + txt + bg, 256, 64, x => { x.font = '34px Jua,sans-serif'; const w = Math.min(244, x.measureText(txt).width + 34); x.fillStyle = '#2a2140'; x.beginPath(); x.roundRect(128 - w / 2, 4, w, 56, 20); x.fill(); x.fillStyle = bg; x.beginPath(); x.roundRect(132 - w / 2, 8, w - 8, 48, 16); x.fill(); x.fillStyle = '#2a2140'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 128, 34, 220); }); }
  label(t, n, bg = '#fffdf2') { return this.sprite(this.tagTex(t, bg), 3, 0.75); }
  bubble(p, a) { const k = Math.floor(p * 8); return this.tex('b' + k + (a || ''), 128, 128, x => { x.fillStyle = '#2a2140'; x.beginPath(); x.arc(64, 60, 56, 0, 7); x.fill(); x.fillStyle = '#fffdf2'; x.beginPath(); x.arc(64, 60, 50, 0, 7); x.fill(); x.fillStyle = '#6fd08a'; x.beginPath(); x.moveTo(64, 60); x.arc(64, 60, 50, -1.57, -1.57 + k / 8 * 6.283); x.fill(); x.fillStyle = '#2a2140'; x.font = '34px Jua,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a || '깨워', 64, 46); x.fillText(a ? '!!' : '줘!', 64, 80); }); }
  hpTex(v) { const k = Math.ceil(v * 10); return this.tex('h' + k, 100, 20, x => { x.fillStyle = '#2a2140'; x.fillRect(0, 0, 100, 20); x.fillStyle = '#ffd23e'; x.fillRect(4, 4, 92 * k / 10, 12); }); }
  setRig(e, id, team, sleepy) { if (e.rig) e.g.remove(e.rig.root); e.rig = GB.make(id, { team, sleepy, q: 0.42 }); e.rig.root.scale.setScalar(0.82); e.g.add(e.rig.root); e.key = id + team + sleepy; e.wm = null; e.wk = -1; }
  hold(e, k) { if (e.wk === k) return; e.wk = k; if (e.wm) e.rig.bones.armL.remove(e.wm); e.wm = null; if (k < 0) return; const m = new THREE.Mesh(this.G.wp[k], GB.material()); m.position.set(0, -0.32, 0.06); m.rotation.set(0.75, 0, 0.55); m.scale.setScalar(k === 3 ? 1.2 : 1.45); e.rig.bones.armL.add(m); e.wm = m; }
  ent(r = 0.55) { const g = new THREE.Group(), sh = new THREE.Mesh(this.G.disc, this.M.shade); sh.scale.set(r, 1, r * 0.85); sh.position.y = 0.025; g.add(sh); this.S.add(g); return { g, sh, x: 0, z: 0, tx: 0, tz: 0, fx: 0, fz: 0, t0: 0, dir: 0, tdir: 0, first: true }; }
  aim(e, x, z, dir, now) { if (e.first || Math.hypot(x - e.x, z - e.z) > 5) { e.x = e.fx = x; e.z = e.fz = z; e.dir = dir; e.first = false; } else { e.fx = e.x; e.fz = e.z; } e.tx = x; e.tz = z; e.t0 = now; e.tdir = dir; }
  /* 휘두르기: 팔과 바람 자국 */
  swing(e, w, now) { e.swing = now; e.sw = w; if (w > 2) return; const o = new THREE.Mesh(this.G.arc[w], new THREE.MeshBasicMaterial({ color: ['#fff6c9', '#ffb03a', '#d8f0ff'][w], transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide })); o.position.set(e.x, 0.75, e.z); o.rotation.y = e.dir; this.S.add(o); this.parts.push({ o, fade: 1, t: 0.2, T: 0.2 }); }
  pow(t, x, z, big) { const o = this.sprite(this.tex('p' + t, 256, 128, q => { q.font = '74px Jua,sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = 18; q.strokeStyle = '#2a2140'; q.strokeText(t, 128, 66); q.fillStyle = /아야|으악/.test(t) ? '#ff8a7a' : '#ffe14d'; q.fillText(t, 128, 66); }), 1, 0.5); o.position.set(x + (Math.random() - 0.5) * 0.7, 2.1, z); this.S.add(o); this.parts.push({ o, pop: big ? 3.3 : 2.1, t: 0.5, T: 0.5 }); }
  /* 새 소식(snap) 반영 */
  feed(s, L, Zs, now) {
    this.s = s; const live = new Set();
    this.gap = this.gap ? this.gap * 0.9 + Math.min(500, now - this.lastFeed) * 0.1 : 143; this.lastFeed = now;
    for (const p of L) {
      live.add(p.num); const w = this.who[p.num]; if (!w) continue; let e = this.P.get(p.num);
      if (!e) { e = this.ent(); this.P.set(p.num, e); if (p.num === this.me) { const r = new THREE.Mesh(this.G.ring, this.M.me); r.scale.setScalar(0.8); r.position.y = 0.04; e.g.add(r); } e.bub = this.sprite(this.bubble(0), 1.3, 1.3); e.bub.position.y = 3.1; e.g.add(e.bub); e.k = new THREE.Mesh(this.G.key, GB.material()); e.k.position.y = 2.95; e.k.scale.setScalar(1.1); e.g.add(e.k); }
      const key = w.c + w.tm + p.out; if (e.key !== key) this.setRig(e, w.c, w.tm, p.out);
      this.hold(e, p.out ? -1 : p.w);
      const nm = w.n + '|' + w.tm; if (e.nm !== nm) { if (e.tag) e.g.remove(e.tag); e.tag = this.sprite(this.tagTex(w.n, p.num === this.me ? '#ffffff' : GB.TEAMS[w.tm].c), 2.3, 0.575); e.tag.position.y = 2.25; e.g.add(e.tag); e.nm = nm; }
      e.p = p; if (p.num !== this.me || !this.own) this.aim(e, p.x, p.z, p.dir, now); e.bub.visible = p.out; if (p.out) e.bub.material.map = this.bubble(p.wk); e.k.visible = p.key; if (p.key) { e.k.geometry = p.fuel ? this.G.fuel : this.G.key; e.k.material = p.fuel ? GB.material() : this.M.key[w.tm]; }
    }
    for (const [n, e] of this.P) if (!live.has(n)) { this.S.remove(e.g); this.P.delete(n); }
    const zl = new Set();
    for (const z of Zs) {
      zl.add(z.id); let e = this.Zm.get(z.id); if (!e) { e = this.ent(z.k === 'locker' ? 1.1 : z.k === 'quilt' ? 0.9 : 0.55); this.setRig(e, z.k, 0, false); if (z.k === 'locker') e.rig.root.scale.setScalar(1.05); if (z.el) { const r = new THREE.Mesh(this.G.disc, this.M.gold), q = new THREE.Mesh(this.G.ring, this.M.me); r.scale.setScalar(0.95); q.scale.setScalar(1.05); r.position.y = 0.03; q.position.y = 0.04; e.g.add(r, q); } e.bar = this.sprite(this.hpTex(1), z.k === 'locker' ? 2.6 : 1.1, z.k === 'locker' ? 0.32 : 0.2); e.bar.position.y = z.k === 'locker' ? 3.9 : (z.k === 'quilt' ? 2.7 : 2.2) * (z.el ? 1.3 : 1); e.g.add(e.bar); this.Zm.set(z.id, e); e.line = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 8).rotateX(-Math.PI / 2).translate(0, 0, 4), this.M.red); e.line.position.y = 0.05; e.line.visible = false; e.g.add(e.line); }
      e.z0 = z; this.aim(e, z.x, z.z, z.dir, now); e.bar.visible = z.hp < 1 || z.k === 'locker'; e.bar.material.map = this.hpTex(z.hp);
    }
    for (const [n, e] of this.Zm) if (!zl.has(n)) { this.S.remove(e.g); this.Zm.delete(n); }
    const el = new Set();
    for (const [id, k, x, z, r, t, T0] of s.e || []) {
      el.add(id); let e = this.Em.get(id); if (!e) {
        e = new THREE.Group(); e.position.set(x / 20, 0, z / 20); const R = r / 20;
        if (k === 'a') { const a = new THREE.Mesh(this.G.disc, this.M.red), b = new THREE.Mesh(this.G.disc, this.M.red), c = new THREE.Mesh(this.G.ring, this.M.redL); a.scale.setScalar(R); c.scale.setScalar(R); a.position.y = 0.05; b.position.y = 0.06; c.position.y = 0.07; e.add(a, b, c); e.grow = [b, R, now + t * 100, T0 * 100]; }
        if (k === 'b') for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(this.G.ball, this.M.bubble); m.scale.setScalar(0.35 + (i % 3) * 0.2); m.position.set(Math.cos(i * 2.3) * 0.45, 0.4 + i * 0.28, Math.sin(i * 2.3) * 0.45); e.add(m); }
        if (k === 'p') { const m = new THREE.Mesh(this.G.disc, this.M.paint[id % 6]); m.scale.set(R, 1, R * 0.85); m.position.y = 0.035 + (id % 9) * 0.001; m.rotation.y = id; e.add(m); }
        this.S.add(e); this.Em.set(id, e);
      }
    }
    for (const [n, e] of this.Em) if (!el.has(n)) { this.S.remove(e); this.Em.delete(n); }
    for (const [id, k, x, z, v] of s.f || []) if (!this.seen.has(id)) { this.seen.add(id); this.burst(k, x / 20, z / 20, v, now); }
    if (this.seen.size > 900) this.seen = new Set([...this.seen].slice(-300));
    this.boxM.forEach((g, i) => { const b = s.w && s.w[i]; g.visible = !!b; if (b) { g.position.set(b[0] / 20, 0, b[1] / 20); g.userData.w.geometry = this.G.wp[b[2]]; } });
    const kk = s.k || [], M = new THREE.Matrix4(); this.keyL = kk; const fu = s.s === 4; this.keyM.count = fu ? 0 : Math.min(16, kk.length); this.fuelM.count = fu ? Math.min(16, kk.length) : 0; this.keyS.count = Math.min(16, kk.length); kk.slice(0, 16).forEach(([x, z, t], i) => { M.makeScale(0.6, 1, 0.6); M.setPosition(x / 20, 0.03, z / 20); this.keyS.setMatrixAt(i, M); const c = this.TC[t] || this.TC[1]; this.keyS.setColorAt(i, c); this.keyM.setColorAt(i, c); }); this.keyS.instanceMatrix.needsUpdate = true; if (this.keyS.instanceColor) this.keyS.instanceColor.needsUpdate = this.keyM.instanceColor.needsUpdate = true;
    for (const st of [2, 3]) this.padM[st].forEach((q, i) => { const a = s.s === st && s.p === 'play' && s.a && s.a[i]; q.g.visible = !!a; if (a) { q.v.scale.setScalar(Math.max(0.01, 1.9 * a[0] / 100)); const near = this.own && Math.hypot(this.own.x - q.g.position.x, this.own.z - q.g.position.z) < 3.2, k = s.s === 2 && s.c && s.c[i] ? (near ? s.c[i] : q.n + ' 숫자') : a[0] >= 100 ? q.n + ' 켜짐!' : `${q.n} ${Math.min(a[1], s.d[1])}/${s.d[1]}명`; if (q.k !== k) { q.k = k; q.l.material.map = this.tagTex(k, a[0] >= 100 ? '#9be3ae' : a[1] >= s.d[1] ? '#ffe14d' : '#fffdf2'); } } });
    this.boardM.visible = s.s === 4 && s.p === 'play' && s.b > 0;
    const sg = s.p !== 'play' ? null : s.s === 1 ? [s.n ? `문 열리는 중 ${s.g}%` : `열쇠 ${s.d[0]}/${s.d[1]}`, 29.6, 2.5, 18] : s.s === 2 && s.n ? [s.cc ? `경보! ${s.cc}초` : '암호를 넣어요', 57.8, 2.5, 18] : s.s === 4 ? [s.n ? `출발까지 ${s.b}초` : `연료 ${s.d[0]}/${s.d[1]}`, 92, 3.6, 17] : null; this.sign.visible = !!sg; if (sg) { this.sign.material.map = this.tagTex(sg[0], '#ffd23e'); this.sign.material.needsUpdate = true; this.sign.scale.set(4.4, 1.1, 1); this.sign.position.set(sg[1], sg[2], sg[3]); }
    this.zoneMesh.forEach((m, i) => { m.visible = i <= s.o + 1; });
  }
  part(m, x, y, z, vx, vy, vz, life, s, g = 9) { if (this.parts.length > 130) return; const o = new THREE.Mesh(this.G.dot, m); o.position.set(x, y, z); o.scale.setScalar(s); this.S.add(o); this.parts.push({ o, vx, vy, vz, t: life, T: life, s, g }); }
  wave(m, x, z, r, life) { const o = new THREE.Mesh(this.G.ring, m); o.position.set(x, 0.1, z); this.S.add(o); this.parts.push({ o, w: r, t: life, T: life }); }
  text(t, x, z, bg = '#fffdf2') { const o = this.sprite(this.tagTex(t, bg), 2.6, 0.65); o.position.set(x, 2.2, z); this.S.add(o); this.parts.push({ o, up: 1.4, t: 1.1, T: 1.1 }); }
  burst(k, x, z, v, now) {
    const me = this.P.get(this.me), d = me ? Math.hypot(me.x - x, me.z - z) : 0, near = !me || d < 16, vol = me ? Math.max(0.15, 1 - d / 18) : 0.5, r = () => Math.random() - 0.5;
    const pop = (m, n, s = 1) => { for (let i = 0; i < n; i++) this.part(m, x, 0.9, z, r() * 6, 3 + Math.random() * 3, r() * 6, 0.7, s); };
    if (k.startsWith('sk')) { if (near) { SND.play('sk', vol); const n = +k[2], w = this.who[v] || { tm: 4 }; this.wave(this.M.team[w.tm], x, z, [2.4, 6, 3.5, 4, 4.5, 1.6][n], 0.6); if (n === 1) this.wave(this.M.white, x, z, 6, 0.9); } return; }
    if (k === 'atk') { const n = v % 100, w = v / 100 | 0, e = this.P.get(n); if (!e) return; if (n !== this.me || !this.own) this.swing(e, w, now); if (n === this.me) SND.play('atk'); return; }
    if (k === 'throwb') { const e = this.P.get(v); if (!e) return; const o = new THREE.Mesh(this.G.wp[3], GB.material()); this.S.add(o); this.parts.push({ o, arc: [e.x, e.z, x, z], t: 0.4, T: 0.4 }); return; }
    if (k === 'hit') {
      const id = v / 1000 | 0, m = v % 1000, dm = m / 100 | 0, by = m % 100, e = this.Zm.get(id), mine = by === this.me && by; if (e) e.hit = now; if (!near) return;
      const p = this.P.get(by), w = p && p.p ? p.p.w : 0; for (let i = 0; i < (dm > 1 ? 9 : 5); i++) this.part(i % 2 ? this.M.gold : this.M.white, x, 1.1, z, r() * 9, 2 + Math.random() * 3, r() * 9, 0.4, dm > 1 ? 1.5 : 1.1);
      this.pow(['뿅!', '쾅!', '싹!', '철퍽!'][w] || '뿅!', x, z, dm > 1); if (mine) { this.shake = Math.max(this.shake, dm > 1 ? 0.4 : 0.16); if (this.onHit) this.onHit(); } SND.play(w === 3 ? 'splash' : 'hit' + w, mine ? 1 : vol * 0.4); return;
    }
    if (k === 'event' || k === 'heart') { SND.play(k); if (k === 'heart') this.shake = 0.5; return; }
    if (k === 'roar') { this.wave(this.M.redL, x, z, 6, 0.6); if (near) { SND.play('roar', vol); this.shake = Math.max(this.shake, 0.4 * vol); } return; }
    if (k === 'grow') { if (near && v % 100 === this.me) this.text(UP[v / 100 | 0].n + '!', x, z, '#ffe14d'); if (near) pop(this.M.gold, 4); if (v % 100 === this.me) SND.play('grow'); return; }
    if (k === 'wrong') { this.text('땡!', x, z, '#ff9b8f'); SND.play('wrong', vol); return; }
    if (k === 'mash') { if (near) { pop(this.M.white, 3, 0.7); if (v === this.me) { SND.play('mash'); this.shake = 0.12; } } return; }
    if (!near && !['gate', 'boss', 'end', 'bell', 'event', 'heart'].includes(k)) return;
    if (k === 'woke') { pop(this.M.gold, 9); this.text('깼다!', x, z, '#ffe14d'); SND.play('woke', vol); }
    if (k === 'boss') { pop(this.M.gold, 30, 2); this.text('대장이 깼다!', x, z, '#ffe14d'); SND.play('boss'); this.shake = 0.6; }
    if (k === 'ouch') { const n = v % 1000, d = Math.floor(v / 1000) % 100 / 10, pw = Math.floor(v / 100000), e = this.P.get(n); if (e) e.hurt = now; pop(this.M.lav, 8); this.pow(pw > 2 ? '으악!' : '아야!', x, z, pw > 2); if (n === this.me) { SND.play('ouch'); this.shake = 0.25 + pw * 0.15; if (this.onOuch) this.onOuch(d, pw); } }
    if (k === 'hug') { this.pow('꼬옥!', x, z); if (v === this.me) SND.play('hug'); }
    if (k === 'dizzy') this.text('핑글핑글', x, z, '#d8d3f5');
    if (k === 'splash') { this.wave(this.M.bubble, x, z, v, 0.35); for (let i = 0; i < 12; i++) this.part(this.M.bubble, x, 0.6, z, r() * 8, 3 + Math.random() * 3, r() * 8, 0.5, 1.4); SND.play('splash', vol * 0.7); }
    if (k === 'weapon') { this.text(WP[v / 100 | 0].n + '!', x, z, '#9be3ae'); pop(this.M.green, 8); if (v % 100 === this.me) SND.play('weapon'); }
    if (k === 'worn' && v === this.me) { this.text('다 썼다!', x, z); SND.play('worn'); }
    if (k === 'sleep') { this.text('쿨쿨…', x, z, '#d8d3f5'); if (v === this.me) SND.play('sleep'); }
    if (k === 'friend') { pop(this.M.green, 12); this.text('고마워!', x, z, '#9be3ae'); SND.play('friend', vol); }
    if (k === 'key') { pop(this.M.gold, 6); SND.play('key', vol); } if (k === 'lock') { this.wave(this.M.gold, x, z, 2, 0.5); SND.play('lock', vol); }
    if (k === 'heal') { pop(this.M.green, 5); } if (k === 'light' || k === 'bell') { this.wave(this.M.padOn, x, z, 6, 0.9); SND.play(k, 1); }
    if (k === 'slam') { this.wave(this.M.white, x, z, v, 0.4); this.shake = Math.max(this.shake, 0.35 * vol); SND.play('slam', vol); }
    if (k === 'broc') { pop(this.M.green, 8); } if (k === 'ring') { this.wave(this.M.redL, x, z, 8, 0.9); this.text('따르릉!', x, z, '#ff9b8f'); SND.play('ring', vol); }
    if (k === 'bump' || k === 'slip') this.text(k === 'slip' ? '미끌!' : '쿵!', x, z); if (k === 'clang') { SND.play('clang', vol); this.wave(this.M.white, x, z, 1.8, 0.25); }
    if (k === 'gate') SND.play('gate'); if (k === 'end') SND.play('end');
  }
  /* 발밑 화살표: 지금 갈 곳까지 걸어가는 길 */
  guide(now, own, me, s) {
    if (!this.arr) { const h = new THREE.Shape(); h.moveTo(0, 0.55); h.lineTo(0.42, -0.1); h.lineTo(0.14, -0.1); h.lineTo(0.14, -0.5); h.lineTo(-0.14, -0.5); h.lineTo(-0.14, -0.1); h.lineTo(-0.42, -0.1); this.arr = new THREE.Mesh(new THREE.ShapeGeometry(h).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff5a3c', side: THREE.DoubleSide })); this.S.add(this.arr); }
    const A = this.arr; if (!s || s.p !== 'play' || !me) { A.visible = false; return; }
    if (now > (this.gT || 0)) {
      this.gT = now + 350; let g = null; const near = L => L.sort((a, b) => Math.hypot(a[0] - own.x, a[1] - own.z) - Math.hypot(b[0] - own.x, b[1] - own.z)).slice(0, 1);
      if (MAP.zoneOf(own.x) < s.s) g = [[MAP.start[s.s][0] + 1, 18]];
      else if (s.s === 1) { const t = (this.who[me.num] || {}).tm, K = (s.k || []).filter(k => k[2] === t && (me.map || Math.hypot(k[0] / 20 - own.x, k[1] / 20 - own.z) < 9)); g = me.key || s.n ? [[28, 18]] : K.length ? K.map(k => [k[0] / 20, k[1] / 20]) : null; }
      else if (s.s === 2 && s.n) g = [[56.5, 18]];
      else if (s.s === 2) g = near(MAP.pads[2].filter((q, i) => s.a && s.a[i][0] < 100).map(q => [q[0], q[1]]));
      else if (s.s === 3) { const b = [...this.Zm.values()].find(e => e.z0.k === 'locker'); g = b && b.z0.st === 6 ? [[b.x, b.z + 1.5]] : near(MAP.pads[3].filter((q, i) => s.a && s.a[i][1] < s.d[1]).map(q => [q[0], q[1]])); }
      else if (!s.n && !me.key) g = s.k && s.k.length ? s.k.map(k => [k[0] / 20, k[1] / 20]) : null; else g = [[91, 17]];
      this.gF = g && g.length && !g.some(q => Math.hypot(q[0] - own.x, q[1] - own.z) < 2) ? MAP.field(g, s.o) : null;
    }
    const d = this.gF && MAP.steer(this.gF, own.x, own.z); A.visible = !!d; if (!d) return; const a = Math.atan2(d[0], d[1]); this.ga = this.ga === undefined ? a : this.ga + Math.atan2(Math.sin(a - this.ga), Math.cos(a - this.ga)) * 0.15; const k = 1.25 + Math.sin(now / 160) * 0.1; A.position.set(own.x + Math.sin(this.ga) * k, 0.07, own.z + Math.cos(this.ga) * k); A.rotation.y = this.ga;
  }
  /* 한 장 그리기. own: 내 태블릿에서 바로 움직이는 내 위치 */
  draw(now, dt, cam) {
    /* 느리면 저절로 화질을 낮춘다 */
    this.fc = (this.fc || 0) + 1; this.ft = (this.ft || 0) + dt; if (this.ft > 3) { this.fps = this.fc / this.ft; if (this.fps < 28 && this.px > 0.7) { this.px = Math.max(0.7, this.px - 0.25); this.size(); } this.fc = 0; this.ft = 0; }
    const T = Math.max(120, Math.min(320, this.gap * 1.12)), t = now / 1000;
    const mv = e => { const k = Math.min(1.2, (now - e.t0) / T); e.x = e.fx + (e.tx - e.fx) * k; e.z = e.fz + (e.tz - e.fz) * k; let d = e.tdir - e.dir; d = Math.atan2(Math.sin(d), Math.cos(d)); e.dir += d * Math.min(1, dt * 12); };
    const cx = this.look.x, cz = this.look.z, far = this.look.d * 1.5 + 6;
    for (const [n, e] of this.P) {
      const p = e.p; if (!p || !e.rig) continue; let run = p.mv; if (n === this.me && this.own) { e.x = this.own.x; e.z = this.own.z; e.dir = this.own.dir; run = this.own.mv; } else mv(e);
      e.g.position.set(e.x, 0, e.z); e.rig.root.rotation.y = e.dir; e.g.visible = Math.abs(e.x - cx) < far && Math.abs(e.z - cz) < far; if (!e.g.visible) continue;
      if (e.tag) { const k = Math.min(2.2, Math.max(1, this.look.d / 19)); e.tag.scale.set(2.3 * k, 0.575 * k, 1); }
      const end = this.s && this.s.p === 'end'; GB.pose(e.rig, end && !p.out ? 'skill' : p.anim && !run ? 'skill' : run ? 'run' : 'idle', t);
      const w = now - (e.swing || 0); const A = e.rig.bones.armL, ms = e.sw === 1 ? 380 : 280;
      if (e.wm && !p.out) { A.rotation.set(-0.55 + (run ? Math.sin(t * 12) * 0.18 : 0), 0, -0.3); if (w < ms) { const q = w / ms, h = q < 0.35 ? -0.55 - q / 0.35 * 2.3 : -2.85 + Math.min(1, (q - 0.35) / 0.3) * 2.9; if (e.sw === 2) { A.rotation.set(-1.45, 0, -0.5); e.rig.root.rotation.y = e.dir + q * 6.283; } else A.rotation.set(h, 0, 0.25); e.rig.bones.body.rotation.x += q > 0.35 ? 0.3 : -0.15; } }
      const hu = now - (e.hurt || -1e4); if (hu < 420) { e.g.position.y = Math.sin(hu / 420 * Math.PI) * 0.7; e.rig.root.rotation.x = -Math.sin(hu / 420 * Math.PI) * 0.6; } else { e.rig.root.rotation.x = 0; e.g.position.y = 0; }
      if (p.grab) e.rig.root.rotation.z = Math.sin(t * 22) * 0.1; else e.rig.root.rotation.z = 0; if (p.grab) { e.bub.visible = true; e.bub.material.map = this.bubble(p.wk, '연타'); } else if (!p.out) e.bub.visible = false;
      if (e.k.visible) e.k.rotation.y = t * 3; if (e.bub.visible) e.bub.position.y = 3.15 + Math.sin(t * 5) * 0.12;
      if (p.haste && run && Math.random() < 0.2) this.part(this.M.white, e.x, 0.3, e.z, 0, 0.5, 0, 0.35, 0.8, 0);
    }
    for (const e of this.Zm.values()) { mv(e); const z = e.z0; e.g.position.set(e.x, 0, e.z); e.rig.root.rotation.y = e.dir; e.line.rotation.y = e.dir; e.g.visible = Math.abs(e.x - cx) < far && Math.abs(e.z - cz) < far; if (!e.g.visible) continue; e.line.visible = z.st === 2; GB.pose(e.rig, z.st === 5 ? 'idle' : z.st === 1 || z.st === 3 ? 'run' : z.st === 4 || z.st === 7 ? 'skill' : 'idle', t); const hz = now - (e.hit || -1e4), bs = z.k === 'locker' ? 1.05 : z.el ? 1.12 : 0.82; if (hz < 260) { const q = Math.sin(hz / 260 * Math.PI); e.rig.root.scale.set(bs * (1 + q * 0.35), bs * (1 - q * 0.38), bs * (1 + q * 0.35)); } else e.rig.root.scale.setScalar(bs); if (z.st === 5) e.rig.root.rotation.z = Math.sin(t * 18) * 0.08; else e.rig.root.rotation.z = 0; if (z.k === 'locker') { const d = e.rig.bones.door, w = z.st === 6 ? -2 : -0.0; e.dr = (e.dr ?? 0) + (w - (e.dr ?? 0)) * Math.min(1, dt * 8); d.rotation.y = e.dr; } }
    for (const e of this.Em.values()) if (e.grow) { const [b, R, end, T0] = e.grow; b.scale.setScalar(Math.max(0.01, R * Math.min(1, 1 - (end - now) / T0))); }
    if (this.keyL) { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(1.25, 1.25, 1.25), P = new THREE.Vector3(); this.keyL.slice(0, 16).forEach(([x, z], i) => { P.set(x / 20, 0.95 + Math.sin(t * 3 + i) * 0.12, z / 20); M.compose(P, Q.setFromAxisAngle(U, t * 2 + i), V); (this.fuelM.count ? this.fuelM : this.keyM).setMatrixAt(i, M); }); this.keyM.instanceMatrix.needsUpdate = this.fuelM.instanceMatrix.needsUpdate = true; }
    this.boxM.forEach((g, i) => { if (g.visible) { const w = g.userData.w; w.position.y = 0.55 + Math.sin(t * 3 + i) * 0.1; w.rotation.y = t * 1.8; w.rotation.z = 0.25; } });
    const o = this.s ? this.s.o : 0; this.gate.forEach((g, i) => { const u = g.userData; u.v += ((o > i ? 1 : 0) - u.v) * Math.min(1, dt * 3); g.children.forEach(m => { m.position.z = m.userData.s * u.w / 4 * (1 + u.v * 1.9); m.scale.z = 1 - u.v * 0.75; }); g.visible = u.v < 0.97; });
    for (let i = this.parts.length - 1; i >= 0; i--) { const q = this.parts[i]; q.t -= dt; if (q.t <= 0) { this.S.remove(q.o); if (q.up || q.pop || q.fade) q.o.material.dispose(); this.parts.splice(i, 1); continue; } const k = 1 - q.t / q.T; if (q.arc) { const [a, b, c, d] = q.arc; q.o.position.set(a + (c - a) * k, 1 + Math.sin(k * Math.PI) * 1.6, b + (d - b) * k); q.o.rotation.x += dt * 12; } else if (q.pop) { const m = q.pop * (k < 0.25 ? 0.4 + k * 3 : 1.15 - (k - 0.25) * 0.2); q.o.scale.set(m, m / 2, 1); q.o.position.y += dt * 1.2; } else if (q.fade) { q.o.material.opacity = 0.8 * (1 - k); q.o.scale.setScalar(0.85 + k * 0.2); } else if (q.w) q.o.scale.setScalar(q.w * (0.2 + k * 0.8)); else if (q.up) q.o.position.y += q.up * dt; else { q.vy -= q.g * dt; q.o.position.x += q.vx * dt; q.o.position.y = Math.max(0.08, q.o.position.y + q.vy * dt); q.o.position.z += q.vz * dt; q.o.scale.setScalar(q.s * (1 - k * 0.7)); } }
    const L = this.look, a = Math.min(1, dt * (cam.sp || 7)); if (Math.hypot(cam.x - L.x, cam.z - L.z) > 25) { L.x = cam.x; L.z = cam.z; } L.x += (cam.x - L.x) * a; L.z += (cam.z - L.z) * a; L.d += (cam.d - L.d) * a; this.shake = Math.max(0, this.shake - dt * 1.4); const sh = this.shake * 0.5;
    this.cam.position.set(L.x + (Math.random() - 0.5) * sh, L.d * 0.8, L.z + L.d * 0.62 + (Math.random() - 0.5) * sh); this.cam.lookAt(L.x, 0.5, L.z - 0.3); this.S.fog.near = L.d * 1.7; this.S.fog.far = L.d * 3.4 + 12; this.R.render(this.S, this.cam);
  }
  /* 캐릭터 고르기 그림 */
  static faces(size = 220) {
    const T = THREE, c = document.createElement('canvas'), R = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }), S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 50), out = {}; R.setSize(size, size, false);
    S.add(new T.HemisphereLight('#ffffff', '#d8c8ff', 1.7)); const d = new T.DirectionalLight('#fff4dd', 2.3); d.position.set(-3, 6, 5); S.add(d); cam.position.set(0, 1.5, 6.2); cam.lookAt(0, 1.18, 0);
    for (const i of GB.INFO) { const big = /locker|quilt/.test(i.id), r = GB.make(i.id, { team: 4, q: 0.7 }); r.seed = 0; r.root.rotation.y = -0.35; r.root.scale.setScalar(big ? 0.72 : 1); GB.pose(r, 'idle', 0.4); if (r.bones.zzz) r.bones.zzz.visible = false; S.add(r.root); R.render(S, cam); out[i.id] = c.toDataURL('image/png'); S.remove(r.root); }
    R.dispose(); R.forceContextLoss && R.forceContextLoss(); return out;
  }
}
