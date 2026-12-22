/* 강북 탈출대 캐릭터 만들기 (three.js r160)
   GB.make(id, {team, sleepy, q}) -> { root, bones, info }
   GB.pose(rig, action, t)        -> action: idle | run | skill | sleep
   몸의 각 부분을 한 덩어리로 합쳐서 캐릭터 하나를 부품 6~8개로만 그린다. */
const GB = (() => {
  const T = THREE;
  const INK = '#2a2140';
  const TEAMS = [
    { name: '빨강', c: '#ef5350' }, { name: '주황', c: '#ff9838' }, { name: '노랑', c: '#ffd23e' },
    { name: '초록', c: '#4fb06a' }, { name: '파랑', c: '#3f8fe8' }, { name: '분홍', c: '#f583b5' },
  ];
  const INFO = [
    { id: 'science', kind: 'student', name: '거품 박사', club: '과학부', skill: '거품 벽', text: '비커를 흔들어 거품 벽을 세우고 복도를 잠깐 막아요.', good: '길 막기' },
    { id: 'radio', kind: 'student', name: '확성기', club: '방송부', skill: '기상 방송', text: '큰 소리로 방송해서 가까운 졸음 좀비를 그 자리에 멈춰요.', good: '멈추기' },
    { id: 'relay', kind: 'student', name: '이어달리기', club: '체육부', skill: '배턴 터치', text: '짧게 빨리 달리고, 배턴이 닿은 친구도 함께 빨라져요.', good: '빨리 달리기' },
    { id: 'library', kind: 'student', name: '책벌레', club: '도서부', skill: '비밀 지도', text: '책을 펼쳐 숨은 열쇠와 안전한 길을 모둠에게 보여 줘요.', good: '길 찾기' },
    { id: 'lunch', kind: 'student', name: '국자 대장', club: '급식 도우미', skill: '한 그릇 더', text: '따뜻한 국을 떠 줘서 주변 친구들의 기운을 채워요.', good: '친구 돕기' },
    { id: 'art', kind: 'student', name: '왕붓', club: '미술부', skill: '미끌 물감', text: '바닥에 물감 길을 그려요. 밟은 졸음 좀비는 미끄러져요.', good: '함정 놓기' },
    { id: 'pillow', kind: 'zombie', name: '베개 좀비', club: '가장 많음', skill: '꼬옥 안기', text: '베개를 안고 느릿느릿 따라와요. 닿으면 함께 졸려요.', good: '보통 속도' },
    { id: 'late', kind: 'zombie', name: '지각 좀비', club: '빠름', skill: '전력 질주', text: '식빵을 문 채 일직선으로 달려요. 벽에 부딪히면 멍해져요.', good: '아주 빠름' },
    { id: 'quilt', kind: 'zombie', name: '이불 좀비', club: '덩치', skill: '이불 덮기', text: '이불을 활짝 펼쳐 덮어요. 느리지만 복도를 꽉 막아요.', good: '느림' },
    { id: 'tray', kind: 'zombie', name: '식판 좀비', club: '멀리 던짐', skill: '브로콜리 던지기', text: '떨어질 자리가 먼저 보여요. 맞으면 잠깐 느려져요.', good: '보통 속도' },
    { id: 'alarm', kind: 'zombie', name: '알람 좀비', club: '부르기', skill: '따르릉', text: '알람을 울려 다른 졸음 좀비를 불러 모아요. 먼저 깨우세요.', good: '느림' },
    { id: 'locker', kind: 'zombie', name: '사물함 대장', club: '대장', skill: '문 쾅', text: '문을 쾅 닫아 바닥을 울려요. 모둠이 힘을 모아야 깨울 수 있어요.', good: '아주 느림' },
  ];

  /* ---------- 기본 도형 ---------- */
  let Q = 1;
  const n = (v, m = 5) => Math.max(m, Math.round(v * Q));
  const ball = (a, b = a, c = a) => new T.SphereGeometry(1, n(20), n(14)).scale(a, b, c);
  const dot = (a, b = a, c = a) => new T.SphereGeometry(1, n(10), n(7, 4)).scale(a, b, c);
  const dome = (a, b, c, cut) => new T.SphereGeometry(1, n(22), n(12), 0, Math.PI * 2, 0, Math.PI * cut).scale(a, b, c);
  const cyl = (rt, rb, h, s = 16) => new T.CylinderGeometry(rt, rb, h, n(s, 6));
  const cap = (r, l) => new T.CapsuleGeometry(r, l, n(4, 2), n(12, 6));
  const ring = (R, r, arc = Math.PI * 2, s = 20) => new T.TorusGeometry(R, r, n(8, 4), n(s, 8), arc);
  /* 모서리가 둥근 상자 */
  const box = (w, h, d, e = 0.32) => {
    const g = new T.SphereGeometry(1, n(20, 12), n(14, 8)), p = g.attributes.position, m = g.attributes.normal, k = 2 / e - 1;
    const f = (v, q) => Math.sign(v) * Math.pow(Math.abs(v), q);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), s = Math.sqrt(Math.max(1e-9, 1 - y * y)), x = p.getX(i), z = p.getZ(i);
      const X = f(x / s, e) * f(s, e), Y = f(y, e), Z = f(z / s, e) * f(s, e);
      const N = new T.Vector3(f(X, k) / w, f(Y, k) / h, f(Z, k) / d).normalize();
      p.setXYZ(i, X * w, Y * h, Z * d); m.setXYZ(i, N.x, N.y, N.z);
    }
    return g;
  };

  /* ---------- 합치기: 색 + 검은 테두리를 한 도형에 굽기 ---------- */
  class Bone {
    constructor(x = 0, y = 0, z = 0) { this.at = [x, y, z]; this.P = []; this.N = []; this.C = []; }
    add(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], line = 0.018) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      const M = new T.Matrix4().compose(new T.Vector3(...pos), new T.Quaternion().setFromEuler(new T.Euler(rot[0], rot[1], rot[2], 'YXZ')), new T.Vector3(1, 1, 1));
      g.applyMatrix4(M); if (this.pre) g.applyMatrix4(this.pre);
      const p = g.attributes.position.array, m = g.attributes.normal.array, c = new T.Color(color), k = new T.Color(INK);
      for (let i = 0; i < p.length; i += 3) { this.P.push(p[i], p[i + 1], p[i + 2]); this.N.push(m[i], m[i + 1], m[i + 2]); this.C.push(c.r, c.g, c.b); }
      if (line) {
        const sum = new Map(), key = i => Math.round(p[i] * 2e3) + ',' + Math.round(p[i + 1] * 2e3) + ',' + Math.round(p[i + 2] * 2e3);
        for (let i = 0; i < p.length; i += 3) { const s = sum.get(key(i)) || [0, 0, 0]; s[0] += m[i]; s[1] += m[i + 1]; s[2] += m[i + 2]; sum.set(key(i), s); }
        for (let t = 0; t < p.length; t += 9) for (const j of [0, 6, 3]) {
          const i = t + j, s = sum.get(key(i)), L = Math.hypot(...s) || 1;
          this.P.push(p[i] + s[0] / L * line, p[i + 1] + s[1] / L * line, p[i + 2] + s[2] / L * line);
          this.N.push(0, -1, 0); this.C.push(k.r, k.g, k.b);
        }
      }
      return this;
    }
    /* 손에 쥔 도구: 손 위치에서 바깥쪽으로 기울여 머리에 가리지 않게 한다 */
    grip(x, z) { this.pre = x === undefined ? null : new T.Matrix4().compose(new T.Vector3(0, -0.31, 0.06), new T.Quaternion().setFromEuler(new T.Euler(x, 0, z)), new T.Vector3(1, 1, 1)); return this; }
    geo() {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(this.N, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.C, 3));
      g.computeBoundingSphere();
      return g;
    }
  }
  let mat;
  const material = () => {
    if (mat) return mat;
    const d = new Uint8Array([150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]);
    const tex = new T.DataTexture(d, 3, 1, T.RGBAFormat);
    tex.minFilter = tex.magFilter = T.NearestFilter; tex.needsUpdate = true;
    return mat = new T.MeshToonMaterial({ vertexColors: true, gradientMap: tex });
  };

  /* 얼굴 위 한 점: u 좌우, v 위아래 (라디안) */
  const H = [0.55, 0.5, 0.52];
  const on = (u, v, out = 0) => {
    const d = [Math.sin(u) * Math.cos(v), Math.sin(v), Math.cos(u) * Math.cos(v)];
    const k = 1 / Math.hypot(d[0] / H[0], d[1] / H[1], d[2] / H[2]) + out;
    return [[d[0] * k, d[1] * k, d[2] * k], [-v, u, 0]];
  };
  const stick = (b, g, c, u, v, out = 0, line = 0, roll = 0) => { const [p, r] = on(u, v, out); b.add(g, c, p, [r[0], r[1], roll], line); };

  const SLEEP = '#b3aede', SLEEPD = '#8c85c4';
  function sleepyFace(h, skin = SLEEP, dark = SLEEPD, mouth = true) {
    for (const s of [-1, 1]) {
      stick(h, dot(0.135, 0.13, 0.07), '#fffdf2', s * 0.36, 0.03, -0.015, 0.012);
      stick(h, dot(0.045, 0.05, 0.03), INK, s * 0.33, -0.06, 0.055);
      const [p, r] = on(s * 0.36, 0.03, -0.012);
      h.add(new T.SphereGeometry(1, n(14), n(6, 4), 0, Math.PI * 2, 0, Math.PI / 2).scale(0.152, 0.145, 0.088), dark, p, [r[0] + 0.1, r[1], s * -0.14], 0.008);
      stick(h, ring(0.1, 0.012, Math.PI * 0.8, 10), dark, s * 0.36, -0.16, 0.005, 0, Math.PI * 1.1);
    }
    if (mouth) {
      stick(h, dot(0.1, 0.085, 0.03), '#5a2d55', 0.02, -0.44, -0.002, 0.01);
      stick(h, dot(0.055, 0.03, 0.02), '#f28aa0', 0.02, -0.52, 0.022);
      stick(h, box(0.028, 0.026, 0.014), '#fffdf2', 0.09, -0.34, 0.022);
      stick(h, dot(0.024, 0.04, 0.02), '#9fdcf5', 0.25, -0.52, 0.02, 0.006);
    }
  }
  function awakeFace(h, brow) {
    for (const s of [-1, 1]) {
      stick(h, dot(0.058, 0.088, 0.03), INK, s * 0.33, -0.02, 0);
      stick(h, dot(0.02, 0.026, 0.014), '#ffffff', s * 0.33 + 0.035, 0.05, 0.024);
      stick(h, dot(0.075, 0.045, 0.014), '#ff9d8a', s * 0.62, -0.22, 0);
      stick(h, cap(0.016, 0.085), brow, s * 0.35, 0.27, 0.0, 0, Math.PI / 2 - s * 0.16);
    }
    stick(h, dot(0.07, 0.052, 0.02), '#8a2f3f', 0, -0.29, 0, 0.008);
    stick(h, box(0.045, 0.014, 0.012), '#ffffff', 0, -0.245, 0.018);
  }
  function nightcap(h, a, b) {
    h.add(ring(0.42, 0.075, Math.PI * 2, 24).rotateX(Math.PI / 2).scale(1.08, 1, 1), b, [0, 0.27, -0.06], [-0.18, 0, 0]);
    h.add(dome(0.45, 0.4, 0.43, 0.5), a, [0, 0.28, -0.06], [-0.18, 0, 0]);
    h.add(cyl(0.12, 0.27, 0.34), a, [0.2, 0.62, -0.12], [0, 0, -0.75]);
    h.add(cyl(0.05, 0.125, 0.3), a, [0.44, 0.66, -0.12], [0, 0, -1.9]);
    h.add(ball(0.1), b, [0.58, 0.58, -0.12]);
  }
  function zzz() {
    const z = new Bone(0.5, 2.15, 0);
    [[0, 0, 1], [0.24, 0.24, 0.72], [0.42, 0.42, 0.5]].forEach(([x, y, s]) => {
      const w = 0.09 * s, t = 0.024 * s;
      z.add(box(w, t, t), '#ffffff', [x, y + w, 0], [0, 0, 0], 0.014);
      z.add(box(w * 1.22, t, t), '#ffffff', [x, y, 0], [0, 0, 0.82], 0.014);
      z.add(box(w, t, t), '#ffffff', [x, y - w, 0], [0, 0, 0], 0.014);
    });
    return z;
  }

  /* ---------- 공통 몸 ---------- */
  function human({ skin, top, sleeve = top, pants, shoe, sole = '#ffffff', w = 1 }) {
    const B = { body: new Bone(0, 0.42, 0), head: new Bone(0, 0.62, 0), armL: new Bone(-0.31 * w, 0.46, 0), armR: new Bone(0.31 * w, 0.46, 0), legL: new Bone(-0.15 * w, 0.44, 0), legR: new Bone(0.15 * w, 0.44, 0) };
    B.body.add(box(0.31 * w, 0.32, 0.23 * w, 0.62), top, [0, 0.28, 0]);
    B.body.add(box(0.29 * w, 0.12, 0.215 * w, 0.62), pants, [0, 0.05, 0]);
    B.head.add(ball(...H), skin, [0, 0.4, 0]);
    B.head.off = 0.4;
    for (const s of ['armL', 'armR']) {
      B[s].add(cap(0.088, 0.17), sleeve, [0, -0.12, 0]);
      B[s].add(ball(0.095), skin, [0, -0.31, 0.01]);
    }
    for (const s of ['legL', 'legR']) {
      B[s].add(cap(0.1, 0.12), pants, [0, -0.13, 0]);
      B[s].add(box(0.115, 0.085, 0.175, 0.6), shoe, [0, -0.335, 0.05]);
      B[s].add(box(0.122, 0.03, 0.183, 0.5), sole, [0, -0.405, 0.05], [0, 0, 0], 0.01);
    }
    return B;
  }
  /* 머리 부품은 머리 중심을 (0,0,0)으로 두고 만든 뒤 올린다 */
  const headUp = (b, fn) => {
    const h = new Bone(); fn(h);
    for (let i = 0; i < h.P.length; i += 3) { b.P.push(h.P[i], h.P[i + 1] + b.off, h.P[i + 2]); b.N.push(h.N[i], h.N[i + 1], h.N[i + 2]); b.C.push(h.C[i], h.C[i + 1], h.C[i + 2]); }
  };
  const backpack = (b, c, d) => {
    b.add(box(0.27, 0.31, 0.15, 0.5), c, [0, 0.31, -0.33]);
    b.add(box(0.2, 0.12, 0.05, 0.5), d, [0, 0.2, -0.48]);
    b.add(ring(0.07, 0.02, Math.PI, 10), d, [0, 0.61, -0.3]);
    for (const s of [-1, 1]) b.add(box(0.035, 0.24, 0.02, 0.5), d, [s * 0.17, 0.36, 0.215], [-0.1, 0, 0], 0.008);
  };
  const ears = (h, skin) => { for (const s of [-1, 1]) h.add(ball(0.09, 0.11, 0.06), skin, [s * 0.54, -0.04, 0]); };

  const STUDENT = {
    science(B, c, skin) {
      const hair = '#a4552a';
      B.body.add(cyl(0.315, 0.39, 0.34, 20).scale(1, 1, 0.8), '#ffffff', [0, 0.12, -0.01]);
      B.body.add(box(0.1, 0.25, 0.03, 0.5), c, [0, 0.33, 0.215], [-0.05, 0, 0], 0.01);
      for (const s of [-1, 1]) B.body.add(box(0.06, 0.05, 0.02, 0.4), '#d9e6ee', [s * 0.21, 0.13, 0.27], [0, s * 0.45, 0], 0.01);
      headUp(B.head, h => {
        ears(h, skin);
        h.add(dome(0.59, 0.56, 0.57, 0.46), hair, [0, 0.03, -0.05], [-0.42, 0, 0]);
        [[-0.3, 0.5, 0.05, 0.55], [-0.08, 0.6, 0.08, 0.15], [0.16, 0.58, 0.05, -0.3], [0.36, 0.44, 0.02, -0.75], [0, 0.55, -0.25, 0]].forEach(([x, y, z, r]) => h.add(new T.ConeGeometry(0.13, 0.32, n(10, 6)), hair, [x, y, z], [0, 0, r]));
        h.add(ring(0.565, 0.03, Math.PI * 2, 28).rotateX(Math.PI / 2), '#3b3b52', [0, 0.2, -0.02], [-0.2, 0, 0]);
        for (const s of [-1, 1]) {
          stick(h, cyl(0.15, 0.15, 0.09, 18).rotateX(Math.PI / 2), '#ffb03a', s * 0.32, 0.56, 0.05, 0.014);
          stick(h, dot(0.115, 0.115, 0.04), '#9fe3f0', s * 0.32, 0.56, 0.1);
          stick(h, dot(0.03, 0.045, 0.02), '#ffffff', s * 0.32 - 0.07, 0.65, 0.125);
        }
      });
      B.armR.add(new T.ConeGeometry(0.17, 0.27, n(18)), '#dff6fa', [0, -0.36, 0.16]);
      B.armR.add(cyl(0.125, 0.175, 0.1, 18), '#3fd0c0', [0, -0.455, 0.16], [0, 0, 0], 0.006);
      B.armR.add(cyl(0.05, 0.05, 0.15, 12), '#dff6fa', [0, -0.2, 0.16]);
      B.armR.add(dot(0.055), '#c9fff4', [0.03, -0.08, 0.16]); B.armR.add(dot(0.035), '#c9fff4', [-0.04, 0.0, 0.17]);
      return hair;
    },
    radio(B, c, skin) {
      const hair = '#2f2b45';
      B.body.add(box(0.12, 0.09, 0.03, 0.4), '#ffffff', [0, 0.33, 0.225], [0, 0, 0], 0.012);
      B.body.add(box(0.09, 0.02, 0.02, 0.4), '#ef5350', [0, 0.35, 0.25], [0, 0, 0], 0);
      B.body.add(box(0.07, 0.015, 0.02, 0.4), INK, [0, 0.305, 0.25], [0, 0, 0], 0);
      headUp(B.head, h => {
        h.add(dome(0.6, 0.58, 0.59, 0.52), hair, [0, 0.02, -0.04], [-0.38, 0, 0]);
        for (const s of [-1, 1]) h.add(box(0.13, 0.31, 0.24, 0.65), hair, [s * 0.48, -0.17, -0.08], [0, 0, s * 0.1]);
        h.add(box(0.44, 0.3, 0.15, 0.65), hair, [0, -0.17, -0.42]);
        h.add(box(0.36, 0.1, 0.1, 0.7), hair, [0, 0.33, 0.37], [-0.55, 0, 0]);
        h.add(ring(0.64, 0.05, Math.PI, 24), c, [0, 0.0, -0.02]);
        for (const s of [-1, 1]) {
          h.add(cyl(0.19, 0.19, 0.12, 18), c, [s * 0.64, -0.02, 0], [0, 0, Math.PI / 2]);
          h.add(cyl(0.11, 0.11, 0.03, 14), '#ffffff', [s * 0.71, -0.02, 0], [0, 0, Math.PI / 2], 0.008);
        }
        h.add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-0.66, -0.12, 0.05), new T.Vector3(-0.6, -0.42, 0.42), new T.Vector3(-0.2, -0.33, 0.55)), n(12), 0.018, 6), INK, [0, 0, 0], [0, 0, 0], 0);
        h.add(ball(0.055), INK, [-0.19, -0.33, 0.55], [0, 0, 0], 0);
      });
      B.armR.add(cyl(0.21, 0.07, 0.34, 20), '#ffffff', [0, -0.33, 0.33], [Math.PI / 2, 0, 0]);
      B.armR.add(ring(0.205, 0.032, Math.PI * 2, 20), '#ef5350', [0, -0.33, 0.5]);
      B.armR.add(dot(0.17, 0.17, 0.02), '#5b5470', [0, -0.33, 0.5], [0, 0, 0], 0);
      B.armR.add(cyl(0.08, 0.08, 0.12, 14), '#ef5350', [0, -0.33, 0.11], [Math.PI / 2, 0, 0]);
      return hair;
    },
    relay(B, c, skin) {
      const hair = '#5a3426';
      B.body.add(box(0.05, 0.29, 0.03, 0.4), '#ffffff', [-0.2, 0.28, 0.17], [0, -0.7, 0], 0);
      B.body.add(box(0.05, 0.29, 0.03, 0.4), '#ffffff', [0.2, 0.28, 0.17], [0, 0.7, 0], 0);
      /* 등번호 6 */
      B.body.add(ring(0.06, 0.022, Math.PI * 2, 14), '#ffffff', [0, 0.24, 0.235], [0, 0, 0], 0);
      B.body.add(cap(0.022, 0.11), '#ffffff', [-0.035, 0.33, 0.225], [0, 0, -0.35], 0);
      headUp(B.head, h => {
        ears(h, skin);
        h.add(dome(0.585, 0.55, 0.565, 0.47), hair, [0, 0.02, -0.05], [-0.5, 0, 0]);
        h.add(ring(0.56, 0.05, Math.PI * 2, 28).rotateX(Math.PI / 2).scale(1, 1.4, 0.96), c, [0, 0.2, -0.01], [-0.12, 0, 0]);
        h.add(ball(0.08), '#ffffff', [0, 0.35, -0.55]);
        h.add(ball(0.2, 0.17, 0.2), hair, [0, 0.42, -0.68], [0.5, 0, 0]);
        h.add(ball(0.16, 0.27, 0.15), hair, [0, 0.18, -0.85], [0.35, 0, 0]);
        h.add(new T.ConeGeometry(0.11, 0.26, n(10, 6)), hair, [0, -0.1, -0.92], [Math.PI + 0.1, 0, 0]);
        for (const s of [-1, 1]) h.add(box(0.07, 0.17, 0.05, 0.6), c, [s * 0.09, 0.2, -0.62], [0.3, 0, s * 0.35]);
        for (const s of [-1, 0, 1]) h.add(ball(0.13, 0.09, 0.07), hair, [s * 0.2, 0.36, 0.36], [-0.6, s * 0.4, 0]);
      });
      B.armR.add(cyl(0.05, 0.05, 0.46, 14), '#ffd23e', [0, -0.33, 0.12], [Math.PI / 2 - 0.3, 0, 0]);
      for (const z of [0.0, 0.24]) B.armR.add(cyl(0.056, 0.056, 0.05, 14), '#ef5350', [0, -0.33 + (z - 0.12) * 0.3, z], [Math.PI / 2 - 0.3, 0, 0], 0);
      return hair;
    },
    library(B, c, skin) {
      const hair = '#7a4b8c';
      B.body.add(box(0.32, 0.25, 0.24, 0.62), '#f6e7c8', [0, 0.27, 0], [0, 0, 0], 0.012);
      B.body.add(box(0.075, 0.24, 0.03, 0.5), c, [0, 0.29, 0.23], [0, 0, 0], 0);
      for (const y of [0.16, 0.27, 0.38]) B.body.add(dot(0.022), INK, [0, y, 0.265], [0, 0, 0], 0);
      /* 등에 멘 책 더미 */
      [['#ef5350', 0], ['#3f8fe8', 1], ['#ffd23e', 2], ['#4fb06a', 3]].forEach(([k, i]) => {
        B.body.add(box(0.27 - i * 0.02, 0.065, 0.16, 0.2), k, [i % 2 ? 0.03 : -0.03, 0.06 + i * 0.14, -0.36], [0, i % 2 ? 0.12 : -0.1, 0]);
        B.body.add(box(0.25 - i * 0.02, 0.042, 0.163, 0.2), '#fffdf2', [i % 2 ? 0.04 : -0.02, 0.06 + i * 0.14, -0.375], [0, i % 2 ? 0.12 : -0.1, 0], 0);
      });
      headUp(B.head, h => {
        h.add(dome(0.6, 0.57, 0.59, 0.5), hair, [0, 0.02, -0.04], [-0.42, 0, 0]);
        for (const s of [-1, 1]) {
          h.add(ball(0.32, 0.12, 0.14), hair, [s * 0.24, 0.35, 0.3], [-0.4, s * 0.4, s * -0.4]);
          [[0.58, -0.2, 0.13], [0.63, -0.4, 0.12], [0.64, -0.58, 0.1]].forEach(([x, y, r]) => h.add(ball(r), hair, [s * x, y, 0.02]));
          h.add(ball(0.06), c, [s * 0.64, -0.69, 0.02]);
          h.add(ball(0.065, 0.085, 0.065), hair, [s * 0.64, -0.78, 0.02]);
          stick(h, ring(0.145, 0.02, Math.PI * 2, 20), '#d9483f', s * 0.33, -0.02, 0.05, 0.006);
        }
        stick(h, cap(0.016, 0.07), '#d9483f', 0, 0.0, 0.06, 0, Math.PI / 2);
      });
      for (const s of [-1, 1]) {
        B.armR.add(box(0.15, 0.02, 0.2, 0.2), '#3f8fe8', [-0.1 + s * 0.14, -0.35, 0.2], [0.35, 0, s * 0.3]);
        B.armR.add(box(0.135, 0.022, 0.18, 0.2), '#fffdf2', [-0.1 + s * 0.135, -0.325, 0.21], [0.35, 0, s * 0.3], 0);
        for (const k of [-1, 0, 1]) B.armR.add(box(0.09, 0.008, 0.01, 0.3), '#b9ab90', [-0.1 + s * 0.135, -0.302 - k * 0.02, 0.21 + k * 0.06], [0.35, 0, s * 0.3], 0);
      }
      return hair;
    },
    lunch(B, c, skin) {
      const hair = '#3b2a22';
      B.body.add(box(0.24, 0.27, 0.04, 0.4), '#ffffff', [0, 0.18, 0.225], [0, 0, 0], 0.014);
      B.body.add(box(0.12, 0.075, 0.02, 0.4), c, [0, 0.12, 0.265], [0, 0, 0], 0.008);
      for (const s of [-1, 1]) B.body.add(box(0.025, 0.12, 0.02, 0.5), '#ffffff', [s * 0.12, 0.48, 0.17], [-0.5, 0, 0], 0);
      headUp(B.head, h => {
        ears(h, skin);
        h.add(dome(0.58, 0.53, 0.56, 0.5), hair, [0, 0.0, -0.05], [-0.45, 0, 0]);
        h.add(cyl(0.45, 0.43, 0.2, 24), '#ffffff', [0, 0.41, -0.06], [-0.14, 0, 0]);
        h.add(cyl(0.455, 0.445, 0.06, 24), c, [0, 0.35, -0.05], [-0.14, 0, 0], 0);
        for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; h.add(ball(0.25, 0.23, 0.25), '#ffffff', [Math.cos(a) * 0.27, 0.65, Math.sin(a) * 0.27 - 0.09]); }
        h.add(ball(0.32, 0.27, 0.32), '#ffffff', [0, 0.73, -0.1]);
      });
      const a = B.armR.grip(0.62, -0.5);
      a.add(cyl(0.032, 0.032, 0.8, 10), '#c98f55', [0, 0.2, 0]);
      a.add(new T.SphereGeometry(1, n(16), n(8), 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.2, 0.17, 0.2), '#c9d3dd', [0, 0.66, 0.16]);
      a.add(cyl(0.195, 0.195, 0.02, 18), '#ff9838', [0, 0.66, 0.16]);
      a.add(dot(0.045), '#4fb06a', [0.07, 0.68, 0.2], [0, 0, 0], 0); a.add(dot(0.04), '#fffdf2', [-0.06, 0.68, 0.14], [0, 0, 0], 0);
      a.grip();
      return hair;
    },
    art(B, c, skin) {
      const hair = '#e0a33a';
      B.body.add(cyl(0.3, 0.42, 0.4, 20).scale(1, 1, 0.82), '#f3efe6', [0, 0.16, 0]);
      [['#ef5350', -0.18, 0.16, 0.05], ['#3f8fe8', 0.12, 0.24, 0.045], ['#4fb06a', 0.2, 0.06, 0.055], ['#ffd23e', -0.05, 0.05, 0.04]].forEach(([k, x, y, r]) => B.body.add(dot(r, r * 0.85, 0.02), k, [x, y, 0.3 - Math.abs(x) * 0.4 - (y - 0.05) * 0.18], [-0.2, x * 1.6, 0], 0));
      B.body.add(ring(0.17, 0.05, Math.PI * 2, 18).rotateX(Math.PI / 2), c, [0, 0.55, 0.02]);
      headUp(B.head, h => {
        for (const s of [-1, 1]) h.add(ball(0.18, 0.2, 0.2), hair, [s * 0.5, -0.12, -0.08]);
        h.add(dome(0.59, 0.55, 0.575, 0.5), hair, [0, 0.0, -0.05], [-0.42, 0, 0]);
        for (const x of [-0.3, -0.1, 0.1, 0.3]) h.add(ball(0.14, 0.11, 0.09), hair, [x, 0.27, 0.42 - Math.abs(x) * 0.35], [-0.5, x, 0]);
        h.add(ball(0.56, 0.17, 0.52), c, [0.1, 0.5, -0.06], [-0.1, 0, -0.24]);
        h.add(ring(0.44, 0.045, Math.PI * 2, 24).rotateX(Math.PI / 2), c, [0.02, 0.38, -0.05], [-0.14, 0, -0.1]);
        h.add(cap(0.03, 0.08), c, [0.15, 0.7, -0.07], [0, 0, -0.3]);
        stick(h, dot(0.05, 0.035, 0.012), '#3f8fe8', 0.55, -0.12, 0.008, 0, 0.4);
      });
      const a = B.armR.grip(0.6, -0.5);
      a.add(cyl(0.042, 0.05, 0.9, 12), '#c98f55', [0, 0.1, 0]);
      a.add(cyl(0.095, 0.065, 0.14, 14), '#c9d3dd', [0, 0.6, 0]);
      a.add(ball(0.14, 0.18, 0.12), '#f6e7c8', [0, 0.75, 0]);
      a.add(new T.ConeGeometry(0.13, 0.3, n(14, 8)), c, [0, 0.92, 0]);
      a.grip();
      return hair;
    },
  };
  const SKINS = { science: '#ffd9b8', radio: '#ffcfa8', relay: '#eab183', library: '#ffe0c6', lunch: '#f3c197', art: '#ffd6b4' };
  const PANTS = { science: '#4a5578', radio: '#5b5f86', relay: '#39406a', library: '#8a5a44', lunch: '#5a6b8c', art: '#4d6a9a' };

  const ZOMBIE = {
    pillow() {
      const B = human({ skin: SLEEP, top: '#8fd0ea', pants: '#8fd0ea', shoe: '#f7a8b8', sole: '#fff' });
      for (const [x, y] of [[-0.2, 0.42], [0.2, 0.42], [-0.22, 0.12], [0.22, 0.14]]) B.body.add(dot(0.045, 0.045, 0.02), '#fff6b8', [x, y, 0.19], [0, x * 2.6, 0], 0);
      B.body.add(box(0.3, 0.23, 0.11, 0.55), '#ffffff', [0, 0.22, 0.34], [-0.1, 0, 0.12]);
      for (const x of [-0.13, 0, 0.13]) B.body.add(box(0.018, 0.2, 0.02, 0.5), '#f7a8b8', [x, 0.225 + x * 0.12, 0.445], [-0.1, 0, 0.12], 0);
      headUp(B.head, h => { ears(h, SLEEP); sleepyFace(h); nightcap(h, '#5f7fd6', '#ffffff'); });
      return { B, rest: { armL: [-1.15, 0, 0.55], armR: [-1.15, 0, -0.55] } };
    },
    late() {
      const B = human({ skin: SLEEP, top: '#fffdf2', pants: '#4b4a6b', shoe: '#ef5350' });
      B.body.add(box(0.05, 0.17, 0.02, 0.5), '#ef5350', [0.06, 0.32, 0.25], [0, 0, 0.5], 0.01);
      B.body.add(box(0.33, 0.035, 0.03, 0.5), '#7a4b32', [0, 0.3, 0.215], [0, 0, 0.85], 0.008);
      B.body.add(box(0.2, 0.17, 0.09, 0.4), '#c9803f', [-0.36, 0.05, -0.12], [0, 0.4, 0.1]);
      B.body.add(box(0.14, 0.08, 0.03, 0.4), '#e6a45e', [-0.42, 0.08, -0.03], [0, 0.4, 0.1], 0.008);
      headUp(B.head, h => {
        ears(h, SLEEP); sleepyFace(h, SLEEP, SLEEPD, false);
        const hair = '#38406b';
        h.add(dome(0.58, 0.54, 0.57, 0.46), hair, [0, 0.03, -0.06], [-0.5, 0, 0]);
        [[0, 0.5, -0.4, 0.0], [-0.3, 0.42, -0.42, 0.3], [0.3, 0.42, -0.42, -0.3], [-0.15, 0.22, -0.62, 0.15], [0.17, 0.2, -0.62, -0.15]].forEach(([x, y, z, r]) => h.add(new T.ConeGeometry(0.14, 0.44, n(10, 6)), hair, [x, y, z], [-1.15, 0, r]));
        h.add(box(0.21, 0.19, 0.045, 0.35), '#b86f35', [0.05, -0.27, 0.6], [0.3, 0, 0.12]);
        h.add(box(0.17, 0.15, 0.05, 0.35), '#ffe2a6', [0.05, -0.27, 0.606], [0.3, 0, 0.12], 0);
        h.add(dot(0.07, 0.055, 0.02), '#ef5350', [0.09, -0.29, 0.655], [0.3, 0, 0], 0);
      });
      return { B, lean: 0.3, rest: {} };
    },
    quilt() {
      const B = human({ skin: SLEEP, top: '#ef7f6b', pants: '#ffd9a0', shoe: '#ffffff', sole: '#f7a8b8', w: 1.25 });
      const col = ['#ef7f6b', '#ffd27a', '#6fb5d8', '#fffdf2', '#8bc49a'];
      const pts = [[0.62, 0], [0.7, 0.05], [0.69, 0.2], [0.64, 0.42], [0.58, 0.62], [0.5, 0.78]].map(p => new T.Vector2(...p));
      for (let i = 0; i < 10; i++) B.body.add(new T.LatheGeometry(pts, n(5, 3), i / 10 * Math.PI * 2, Math.PI / 5), col[i % 5], [0, -0.26, -0.02], [0, 0, 0], 0);
      B.body.add(new T.LatheGeometry(pts, n(26, 16)), INK, [0, -0.26, -0.02], [0, 0, 0], 0.02);
      B.body.add(ring(0.61, 0.055, Math.PI * 2, 30).rotateX(Math.PI / 2), '#fffdf2', [0, -0.23, -0.02]);
      B.body.add(ring(0.44, 0.13, Math.PI * 2, 26).rotateX(Math.PI / 2), '#ef7f6b', [0, 0.55, -0.02]);
      B.head.at[1] = 0.68;
      headUp(B.head, h => {
        sleepyFace(h);
        h.add(dome(0.66, 0.64, 0.64, 0.6), '#ef7f6b', [0, 0.02, -0.1], [-0.62, 0, 0]);
        h.add(ring(0.545, 0.075, Math.PI * 2, 28), '#fffdf2', [0, 0.03, 0.17], [-0.12, 0, 0]);
        [[-0.3, 0.55, -0.05], [0.3, 0.52, -0.1], [0, 0.6, -0.32]].forEach(([x, y, z], i) => h.add(dot(0.1, 0.05, 0.1), col[[1, 2, 4][i]], [x, y, z], [-0.35, 0, -x * 1.3], 0));
      });
      return { B, scale: 1.22, rest: { armL: [-1.2, 0, -0.35], armR: [-1.2, 0, 0.35] } };
    },
    tray() {
      const B = human({ skin: SLEEP, top: '#ffd27a', pants: '#a5624c', shoe: '#4b4a6b' });
      B.body.add(box(0.21, 0.24, 0.03, 0.45), '#fffdf2', [0, 0.27, 0.225], [0, 0, 0], 0.012);
      B.body.add(dot(0.06, 0.05, 0.02), '#d9483f', [0.07, 0.24, 0.255], [0, 0, 0], 0); B.body.add(dot(0.035, 0.03, 0.02), '#d9483f', [-0.05, 0.35, 0.255], [0, 0, 0], 0);
      /* 식판 */
      const y = 0.32, z = 0.52;
      B.body.add(box(0.44, 0.035, 0.27, 0.25), '#c9d3dd', [0, y, z]);
      for (const [x, d, w] of [[-0.24, -0.1, 0.13], [0, -0.1, 0.09], [0.24, -0.1, 0.13], [-0.18, 0.11, 0.2], [0.21, 0.11, 0.17]]) B.body.add(box(w, 0.012, 0.09, 0.4), '#8f9dad', [x, y + 0.032, z + d], [0, 0, 0], 0);
      B.body.add(ball(0.13, 0.09, 0.08), '#ffffff', [-0.18, y + 0.07, z + 0.11], [0, 0, 0], 0.01);
      B.body.add(dot(0.09, 0.04, 0.07), '#ff9838', [0.22, y + 0.05, z + 0.11], [0, 0, 0], 0.008);
      const broc = (b, x, yy, zz, k) => { b.add(cyl(0.035 * k, 0.045 * k, 0.12 * k, 10), '#a9d67d', [x, yy, zz], [0, 0, 0], 0.01); for (const [a, h, c2] of [[-0.06, 0.08, 0], [0.06, 0.08, 0], [0, 0.12, 0.02], [0, 0.08, -0.05]]) b.add(ball(0.07 * k), '#3f9150', [x + a * k, yy + h * k, zz + c2 * k], [0, 0, 0], 0.012); };
      broc(B.body, -0.24, y + 0.08, z - 0.1, 0.9); broc(B.body, 0.24, y + 0.08, z - 0.1, 0.9);
      headUp(B.head, h => {
        ears(h, SLEEP); sleepyFace(h);
        h.add(dome(0.58, 0.52, 0.56, 0.42), '#6a5a94', [0, 0.03, -0.05], [-0.4, 0, 0]);
        h.add(ball(0.24, 0.13, 0.12), '#6a5a94', [-0.16, 0.4, 0.33], [-0.5, 0, 0.3]);
        broc(h, 0.12, 0.62, 0, 1.7);
      });
      return { B, rest: { armL: [-1.25, 0, 0.12], armR: [-1.25, 0, -0.12] } };
    },
    alarm() {
      const B = human({ skin: SLEEP, top: '#6a5a94', pants: '#6a5a94', shoe: '#ffd23e' });
      B.body.add(ring(0.2, 0.05, Math.PI * 2, 18).rotateX(Math.PI / 2), '#ffd23e', [0, 0.54, 0]);
      const h = B.head = new Bone(0, 0.62, 0); h.off = 0.47;
      const y = 0.47;
      h.add(cyl(0.6, 0.6, 0.4, 32), '#ef5350', [0, y, 0], [Math.PI / 2, 0, 0]);
      h.add(ring(0.55, 0.06, Math.PI * 2, 32), '#ffd23e', [0, y, 0.2]);
      h.add(cyl(0.51, 0.51, 0.04, 30), '#fffdf2', [0, y, 0.2], [Math.PI / 2, 0, 0], 0);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, r = 0.435; h.add(box(i % 3 ? 0.012 : 0.02, i % 3 ? 0.028 : 0.045, 0.012, 0.4), INK, [Math.sin(a) * r, y + Math.cos(a) * r, 0.225], [0, 0, -a], 0); }
      for (const s of [-1, 1]) {
        h.add(dot(0.13, 0.125, 0.06), '#ffffff', [s * 0.18, y + 0.06, 0.235], [0, 0, 0], 0.012);
        h.add(dot(0.045, 0.05, 0.025), INK, [s * 0.16, y + 0.01, 0.29], [0, 0, 0], 0);
        h.add(new T.SphereGeometry(1, n(14), n(6, 4), 0, Math.PI * 2, 0, Math.PI / 2).scale(0.145, 0.14, 0.078), SLEEPD, [s * 0.18, y + 0.06, 0.235], [0.1, 0, s * -0.14], 0.008);
        h.add(dome(0.22, 0.18, 0.22, 0.5), '#ffd23e', [s * 0.36, y + 0.6, 0], [0, 0, s * -0.55]);
        h.add(ball(0.05), INK, [s * 0.47, y + 0.8, 0], [0, 0, 0], 0);
        h.add(cap(0.03, 0.1), INK, [s * 0.3, y + 0.53, 0], [0, 0, s * -0.55], 0);
      }
      h.add(cap(0.03, 0.2), INK, [0, y + 0.68, 0], [0, 0, 0], 0); h.add(ball(0.075), '#c9d3dd', [0, y + 0.83, 0]);
      h.add(dot(0.13, 0.1, 0.03), '#5a2d55', [0, y - 0.22, 0.225], [0, 0, 0], 0.01);
      h.add(dot(0.075, 0.04, 0.02), '#f28aa0', [0, y - 0.27, 0.25], [0, 0, 0], 0);
      return { B, zy: 0.35, rest: { armL: [-0.35, 0, -0.5], armR: [-0.35, 0, 0.5] } };
    },
    locker() {
      const B = human({ skin: SLEEP, top: '#4f86a8', sleeve: '#4f86a8', pants: '#3a5f7d', shoe: '#2f4a63', w: 1.5 });
      const b = B.body = new Bone(0, 0.42, 0), A = '#5b9bc0', D = '#3a6f92';
      b.add(box(0.58, 0.92, 0.36, 0.14), A, [0, 0.86, 0]);
      b.add(box(0.5, 0.82, 0.03, 0.14), '#2b3350', [0, 0.87, 0.345], [0, 0, 0], 0);
      b.add(box(0.5, 0.025, 0.05, 0.3), A, [0, 0.62, 0.36], [0, 0, 0], 0.008);
      /* 안에서 내다보는 눈 */
      for (const s of [-1, 1]) {
        b.add(dot(0.16, 0.155, 0.07), '#fffdf2', [s * 0.2, 1.12, 0.36], [0, 0, 0], 0);
        b.add(dot(0.055, 0.06, 0.03), INK, [s * 0.18, 1.05, 0.425], [0, 0, 0], 0);
        b.add(new T.SphereGeometry(1, n(14), n(6, 4), 0, Math.PI * 2, 0, Math.PI / 2).scale(0.175, 0.17, 0.09), SLEEPD, [s * 0.2, 1.12, 0.36], [0.1, 0, s * -0.14], 0);
      }
      b.add(dot(0.2, 0.1, 0.04), '#5a2d55', [0, 0.8, 0.37], [0, 0, 0], 0);
      for (const x of [-0.1, 0.1]) b.add(box(0.045, 0.04, 0.02, 0.4), '#fffdf2', [x, 0.86, 0.405], [0, 0, 0], 0);
      /* 삐져나온 물건 */
      b.add(box(0.2, 0.05, 0.12, 0.25), '#ef5350', [-0.2, 0.68, 0.42], [0, 0.2, 0.04]);
      b.add(box(0.18, 0.04, 0.12, 0.25), '#ffd23e', [0.2, 0.67, 0.42], [0, -0.2, 0]);
      b.add(cap(0.06, 0.26), '#ffffff', [0.16, 0.4, 0.43], [0.1, 0, 0.1]); b.add(ball(0.065, 0.07, 0.11), '#ffffff', [0.18, 0.22, 0.49]);
      b.add(cyl(0.065, 0.065, 0.05, 12), '#ef5350', [0.15, 0.5, 0.43], [0.1, 0, 0.1], 0);
      b.add(ball(0.17), '#ff9838', [-0.22, 0.27, 0.42]);
      b.add(ring(0.17, 0.012, Math.PI * 2, 18), INK, [-0.22, 0.27, 0.42], [0, 0.7, 0], 0);
      b.add(ring(0.17, 0.012, Math.PI * 2, 18), INK, [-0.22, 0.27, 0.42], [1.4, 0, 0], 0);
      for (const s of [-1, 1]) b.add(cap(0.07, 0.12), D, [s * 0.36, 1.8, 0], [0, 0, 0]);
      b.add(box(0.52, 0.04, 0.32, 0.2), D, [0, 1.8, 0]);
      /* 문짝 */
      const d = B.door = new Bone(-0.56, 0.86, 0.36);
      d.add(box(0.5, 0.86, 0.03, 0.12), A, [0.5, 0, 0]);
      for (const k of [0, 1, 2]) d.add(box(0.24, 0.022, 0.012, 0.4), '#2b3350', [0.5, 0.62 - k * 0.09, 0.03], [0, 0, 0], 0);
      d.add(box(0.03, 0.12, 0.03, 0.4), '#ffd23e', [0.88, -0.05, 0.05]);
      d.add(box(0.19, 0.11, 0.012, 0.3), '#fffdf2', [0.45, 0.16, 0.032], [0, 0, 0.06], 0.01);
      delete B.head;
      B.armL.at = [-0.64, 0.95, 0]; B.armR.at = [0.64, 0.95, 0];
      for (const s of ['armL', 'armR']) { const a = B[s] = new Bone(...B[s].at); a.add(cap(0.12, 0.42), D, [0, -0.25, 0]); a.add(box(0.17, 0.17, 0.17, 0.6), SLEEP, [0, -0.6, 0]); }
      return { B, scale: 1.2, zy: 0.45, rest: { armL: [-0.5, 0, -0.25], armR: [-0.5, 0, 0.25] } };
    },
  };

  const cache = new Map();
  function parts(id, team, sleepy, q) {
    const key = [id, team, sleepy, q].join();
    if (cache.has(key)) return cache.get(key);
    Q = q;
    let S;
    if (STUDENT[id]) {
      const c = TEAMS[team].c, skin = sleepy ? SLEEP : SKINS[id];
      const B = human({ skin, top: id === 'science' ? '#ffffff' : c, sleeve: id === 'science' ? '#ffffff' : id === 'art' ? '#f3efe6' : c, pants: PANTS[id], shoe: '#fffdf2', sole: c });
      if (id !== 'library') backpack(B.body, id === 'science' ? c : id === 'radio' ? '#4b4a6b' : id === 'relay' ? '#ffffff' : id === 'lunch' ? '#c98f55' : '#7fb2e5', INK);
      const hair = STUDENT[id](B, c, skin);
      headUp(B.head, h => sleepy ? sleepyFace(h) : awakeFace(h, hair));
      S = { B, rest: { armR: id === 'library' ? [-0.95, 0, -0.25] : id === 'radio' ? [-0.35, 0, 0.12] : [-0.5, 0, 0.18], armL: id === 'library' ? [-0.95, 0, 0.45] : [0.1, 0, -0.2] } };
    } else S = ZOMBIE[id]();
    if (sleepy || ZOMBIE[id]) { S.B.zzz = zzz(); if (S.zy) S.B.zzz.at[1] += S.zy; }
    const out = { rest: S.rest || {}, lean: S.lean || 0, scale: S.scale || 1, bones: {}, tris: 0 };
    for (const k in S.B) { const g = S.B[k].geo(); out.bones[k] = { g, at: S.B[k].at }; out.tris += g.attributes.position.count / 3; }
    cache.set(key, out);
    return out;
  }
  function make(id, { team = 4, sleepy = false, q = 1 } = {}) {
    const s = parts(id, team, sleepy, q), root = new T.Group(), hip = new T.Group(), bones = {};
    root.add(hip); hip.scale.setScalar(s.scale);
    for (const k in s.bones) {
      const m = new T.Mesh(s.bones[k].g, material());
      m.position.set(...s.bones[k].at); bones[k] = m;
      (/head|arm|door/.test(k) && bones.body ? bones.body : hip).add(m);
    }
    return { id, root, hip, bones, rest: s.rest, lean: s.lean, tris: s.tris, base: s.bones, info: INFO.find(i => i.id === id), zombie: !!ZOMBIE[id] || sleepy, seed: Math.random() * 9 };
  }

  const set = (b, r = [0, 0, 0]) => b && b.rotation.set(r[0], r[1], r[2]);
  function pose(r, act, t) {
    const b = r.bones, z = r.zombie, S = Math.sin, tt = t + r.seed;
    set(b.body); set(b.head); set(b.legL); set(b.legR); set(b.armL, r.rest.armL || [0, 0, -0.16]); set(b.armR, r.rest.armR || [0, 0, 0.16]);
    r.hip.position.set(0, 0, 0); r.hip.rotation.set(0, 0, 0);
    if (b.door) b.door.rotation.y = -2.0 + S(tt * 1.3) * 0.12;
    if (act === 'idle') {
      b.body.position.y = r.base.body.at[1] + S(tt * (z ? 1.4 : 2.4)) * 0.014;
      if (b.head) b.head.rotation.set(z ? 0.1 + S(tt * 0.9) * 0.09 : S(tt * 1.2) * 0.03, S(tt * 0.6) * 0.12, z ? S(tt * 0.7) * 0.13 : S(tt * 0.8) * 0.03);
      b.armL.rotation.x += S(tt * 1.8) * 0.05; b.armR.rotation.x += S(tt * 1.8 + 1) * 0.05;
      if (z) b.body.rotation.z = S(tt * 0.7) * 0.05;
    } else if (act === 'run') {
      const w = r.id === 'late' ? 15 : z ? 6 : 12, a = z && r.id !== 'late' ? 0.5 : 0.95, s = S(tt * w);
      b.legL.rotation.x = s * a; b.legR.rotation.x = -s * a;
      r.hip.position.y = Math.abs(S(tt * w)) * (z ? 0.03 : 0.08);
      b.body.rotation.x = (z ? 0.06 : 0.16) + r.lean; b.body.rotation.z = z ? s * 0.09 : 0;
      if (r.rest.armL && z) { b.armL.rotation.x += s * 0.1; b.armR.rotation.x -= s * 0.1; }
      else { b.armL.rotation.x = -s * 1.0; b.armR.rotation.x = (r.id === 'library' ? -0.9 : -0.2) + s * 0.55; }
      if (r.id === 'late') { b.armL.rotation.x = 1.1 + s * 0.12; b.armR.rotation.x = 1.1 - s * 0.12; }
      if (b.head) b.head.rotation.set(-b.body.rotation.x * 0.7, 0, z ? -s * 0.1 : 0);
    } else if (act === 'skill') {
      const p = (tt * 0.8) % 1, up = S(Math.min(1, p * 2.2) * Math.PI);
      if (r.id === 'locker') { b.door.rotation.y = -2.0 + 2.0 * Math.max(0, S(p * Math.PI * 2)); b.body.rotation.x = up * 0.15; }
      else if (r.id === 'quilt') { b.armL.rotation.set(-1.4, 0, -0.35 - up); b.armR.rotation.set(-1.4, 0, 0.35 + up); r.hip.position.y = up * 0.18; r.hip.scale.set(1.22 + up * 0.15, 1.22 - up * 0.08, 1.22 + up * 0.15); }
      else if (r.id === 'alarm') { b.head.rotation.z = S(tt * 42) * 0.07; b.armL.rotation.z = -0.9 + S(tt * 30) * 0.1; b.armR.rotation.z = 0.9 - S(tt * 30) * 0.1; }
      else if (r.id === 'late') { pose(r, 'run', t); return; }
      else if (r.id === 'radio') { b.armR.rotation.set(-1.7, 0, -0.35); b.head.rotation.x = -0.12 - Math.abs(S(tt * 9)) * 0.06; b.armL.rotation.set(0, 0, -0.9); }
      else if (r.id === 'pillow') { b.body.rotation.x = up * 0.35; b.armL.rotation.x -= up * 0.3; b.armR.rotation.x -= up * 0.3; }
      else if (r.id === 'library') { b.head.rotation.x = 0.22; b.armR.rotation.x = -1.15 + S(tt * 3) * 0.06; }
      else if (r.id === 'relay') { pose(r, 'run', t * 1.3); b.armR.rotation.set(-1.75, 0, 0); return; }
      else { b.armR.rotation.x = -0.5 - up * (r.id === 'science' ? 1.3 : 0.7); b.armR.rotation.z = 0.18 + up * 0.5 + S(tt * 5) * 0.12; b.armL.rotation.z = -0.2 - up * 0.7; b.body.rotation.x = up * 0.08; r.hip.position.y = up * 0.06; }
    } else if (act === 'sleep') {
      b.legL.rotation.x = -1.45; b.legR.rotation.x = -1.4; r.hip.position.y = -0.3 * r.hip.scale.y;
      b.legL.rotation.z = -0.15; b.legR.rotation.z = 0.15;
      if (b.head) b.head.rotation.set(0.32 + S(tt * 1.3) * 0.06, 0, 0.2); b.body.rotation.x = 0.05 + S(tt * 1.3) * 0.02;
      if (!z) { b.armL.rotation.set(-0.5, 0, 0.1); b.armR.rotation.set(-0.5, 0, 0.2); }
    }
    if (act !== 'skill' && r.id === 'quilt') r.hip.scale.setScalar(1.22);
    if (b.zzz) { b.zzz.position.y = r.base.zzz.at[1] + S(tt * 1.6) * 0.07; b.zzz.rotation.z = S(tt * 1.1) * 0.12; b.zzz.visible = act !== 'skill'; }
  }
  const setQ = v => { Q = v; };
  return { INFO, TEAMS, INK, make, pose, Bone, material, setQ, shape: { ball, dot, dome, cyl, cap, ring, box } };
})();
