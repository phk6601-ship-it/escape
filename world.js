/* 강북 탈출대 — 학교 지도와 게임 규칙
   한 칸 = 1. 가로 100칸, 세로 36칸. 왼쪽에서 오른쪽으로 갈수록 다음 단계.
   진행 계산(좀비, 졸음, 임무)은 전부 선생님 화면(Host)에서 한다. */
const MAP = (() => {
  const W = 100, H = 36, g = new Uint8Array(W * H);        // 0 바닥 1 벽 2 가구 3·4·5 문
  const set = (x, z, w, h, v) => { for (let j = z; j < z + h; j++) for (let i = x; i < x + w; i++) g[j * W + i] = v; };
  const props = [];
  const put = (k, x, z, w, d, c) => { props.push({ k, x, z, w, d, c }); if (k !== 'rug') set(x, z, w, d, 2); };
  set(0, 0, W, 1, 1); set(0, 35, W, 1, 1); set(0, 0, 1, H, 1); set(99, 0, 1, H, 1);
  /* 1단계: 교실 복도 */
  set(0, 14, 31, 1, 1); set(0, 21, 31, 1, 1);
  for (const x of [10, 20]) { set(x, 0, 1, 15, 1); set(x, 21, 1, 14, 1); }
  for (const r of [1, 11, 21]) for (const z of [14, 21]) { set(r + 1, z, 2, 1, 0); set(r + 6, z, 2, 1, 0); }
  set(30, 0, 1, H, 1); set(30, 15, 1, 6, 3);
  /* 2단계: 특별실 */
  set(30, 11, 29, 1, 1); set(30, 24, 29, 1, 1); set(44, 0, 1, 12, 1); set(44, 24, 1, 11, 1);
  for (const x of [36, 50]) { set(x, 11, 3, 1, 0); set(x, 24, 3, 1, 0); }
  set(44, 5, 1, 2, 0); set(44, 29, 1, 2, 0);
  set(58, 0, 1, H, 1); set(58, 15, 1, 6, 4);
  /* 3단계: 강당 */
  set(80, 0, 1, H, 1); set(80, 14, 1, 8, 5);
  /* 가구 */
  const DC = ['#f2c879', '#f2c879', '#f2c879', '#f2c879', '#f2c879', '#e8a07a'];
  [[1, 0], [11, 0], [21, 0], [1, 1], [11, 1], [21, 1]].forEach(([r, b], i) => {
    for (const z of b ? [25, 28, 31] : [3, 6, 9]) for (const x of [1, 6]) put('desk', r + x, z, 2, 1, DC[i]);
    put('teacher', r + 3, b ? 33 : 1, 3, 1); put('plant', r + 8, b ? 34 : 1, 1, 1);
  });
  for (const x of [33, 40]) for (const z of [3, 7]) put('lab', x, z, 3, 1);
  for (const [x, z] of [[47, 2], [47, 7], [55, 2], [55, 7]]) put('shelf', x, z, 1, 3);
  for (const x of [32, 40]) for (const z of [27, 31]) put('lunch', x, z, 4, 1);
  put('stereo', 46, 26, 2, 1); put('stereo', 55, 26, 2, 1); put('desk', 47, 32, 2, 1, '#9fb8e8'); put('desk', 54, 32, 2, 1, '#9fb8e8');
  for (const x of [35, 41, 47, 53]) put('plant', x, x % 4 === 3 ? 13 : 22, 1, 1);
  put('bench', 43, 17, 3, 1);
  for (const [x, z] of [[64, 8], [64, 26], [74, 8], [74, 26]]) put('vault', x, z, 2, 2);
  put('stage', 66, 1, 8, 1);
  for (const [x, z] of [[84, 4], [88, 3], [93, 5], [85, 31], [90, 32], [95, 30], [97, 8], [97, 27]]) put('tree', x, z, 1, 1);
  put('goal', 82, 9, 1, 3); put('goal', 82, 25, 1, 3);
  put('bus', 94, 12, 4, 11);
  const rooms = [
    [1, 1, 9, 13, '#f7dba6', '6-1 교실'], [11, 1, 9, 13, '#f5d29a', '6-2 교실'], [21, 1, 9, 13, '#f7dba6', '6-3 교실'],
    [1, 22, 9, 13, '#f5d29a', '6-4 교실'], [11, 22, 9, 13, '#f7dba6', '6-5 교실'], [21, 22, 9, 13, '#f3c4ad', '미술실'],
    [1, 15, 29, 6, '#cfe3dc', '교실 복도'], [31, 1, 13, 10, '#c9dff0', '과학실'], [45, 1, 13, 10, '#e8d3b4', '도서관'],
    [31, 25, 13, 10, '#dcefc9', '급식실'], [45, 25, 13, 10, '#e2d5f2', '방송실'], [31, 12, 27, 12, '#cfe3dc', '중앙 현관'],
    [59, 1, 21, 34, '#eab676', '강당'], [81, 1, 18, 34, '#8fc97a', '운동장'],
  ];
  const keySpots = [[5.5, 2.5], [5.5, 11.5], [15.5, 2.5], [15.5, 7.5], [25.5, 2.5], [25.5, 11.5], [5.5, 24], [5.5, 30], [15.5, 24], [15.5, 32], [25.5, 24], [25.5, 30], [1.6, 7.5], [28.4, 7.6], [18.4, 27.2], [11.6, 29.6]];
  const pads = { 2: [[37.5, 5.5, '과학실'], [51.5, 5.5, '도서관'], [37.5, 29.6, '급식실'], [51.5, 29.6, '방송실']], 3: [[70, 5, '종 1'], [62.5, 30, '종 2'], [77, 30, '종 3']] };
  const zones = { 1: [1, 1, 29, 34], 2: [31, 1, 27, 34], 3: [59, 1, 21, 34], 4: [81, 1, 13, 34] };
  const start = { 1: [4.5, 18], 2: [33, 18], 3: [61, 18], 4: [82.5, 18] };
  const gates = { 1: [30.5, 18, 6], 2: [58.5, 18, 6], 3: [80.5, 18, 8] };
  const board = [89.5, 12, 4.5, 11];
  const inBoard = (x, z) => x >= board[0] && x <= board[0] + board[2] && z >= board[1] && z <= board[1] + board[3];
  /* open: 열린 문 개수 */
  const solid = (x, z, open) => { if (x < 0 || z < 0 || x >= W || z >= H) return true; const v = g[(z | 0) * W + (x | 0)]; return v === 1 || v === 2 || (v > 2 && v - 2 > open); };
  const hit = (x, z, r, open) => solid(x - r, z - r, open) || solid(x + r, z - r, open) || solid(x - r, z + r, open) || solid(x + r, z + r, open);
  const slide = (o, dx, dz, r, open, no) => {
    let m = false; const n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.3));
    for (let i = 0; i < n; i++) {
      if (!hit(o.x + dx / n, o.z, r, open) && !(no && no(o.x + dx / n, o.z))) o.x += dx / n; else m = true;
      if (!hit(o.x, o.z + dz / n, r, open) && !(no && no(o.x, o.z + dz / n))) o.z += dz / n; else m = true;
    }
    return m;
  };
  /* 여러 출발점에서 잰 거리표 */
  const field = (src, open, max = 999) => {
    const d = new Float32Array(W * H).fill(1e9), q = new Int32Array(W * H); let a = 0, b = 0;
    for (const [x, z] of src) { const i = (z | 0) * W + (x | 0); if (d[i] > 0) { d[i] = 0; q[b++] = i; } }
    while (a < b) {
      const i = q[a++], v = d[i] + 1; if (v > max) break; const x = i % W;
      for (const k of [i - 1, i + 1, i - W, i + W]) { if (k < 0 || k >= W * H || Math.abs(k % W - x) > 1 || d[k] <= v) continue; const c = g[k]; if (c === 1 || c === 2 || (c > 2 && c - 2 > open)) continue; d[k] = v; q[b++] = k; }
    }
    return d;
  };
  const steer = (d, x, z) => {
    const cx = x | 0, cz = z | 0; let best = d[cz * W + cx], bx = 0, bz = 0; const at = (i, j) => i < 0 || j < 0 || i >= W || j >= H ? 1e9 : d[j * W + i];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; if (i && j && (at(cx + i, cz) > 1e8 || at(cx, cz + j) > 1e8)) continue; const v = at(cx + i, cz + j) + (i && j ? 0.4 : 0); if (v < best) { best = v; bx = i; bz = j; } }
    if (!bx && !bz) return null; const tx = cx + 0.5 + bx - x, tz = cz + 0.5 + bz - z, L = Math.hypot(tx, tz) || 1; return [tx / L, tz / L];
  };
  const zoneOf = x => x < 30.5 ? 1 : x < 58.5 ? 2 : x < 80.5 ? 3 : 4;
  return { W, H, g, props, rooms, keySpots, pads, zones, start, gates, board, inBoard, solid, hit, slide, field, steer, zoneOf };
})();

const RULE = {
  speed: 4.3, atkCd: 0.45, skillCd: 11, atkRange: 2.0, wakeR: 1.9, send: 7,
  Z: { pillow: { hp: 3, v: 2.3 }, late: { hp: 3, v: 2.5 }, quilt: { hp: 8, v: 1.7 }, tray: { hp: 3, v: 2.1 }, alarm: { hp: 4, v: 2.0 }, locker: { hp: 1, v: 1.5 } },
  mix: { 1: { pillow: 7, late: 3 }, 2: { pillow: 4, late: 2, tray: 2, alarm: 1 }, 3: { pillow: 4, late: 2, tray: 1 }, 4: { pillow: 5, late: 3, quilt: 2, tray: 1, alarm: 1 } },
  diff: { easy: { n: 0.7, v: 0.88, hurt: 0.75, bus: 120 }, normal: { n: 1, v: 1, hurt: 1, bus: 95 }, hard: { n: 1.3, v: 1.12, hurt: 1.25, bus: 75 } },
};
/* 무기: 횟수를 다 쓰면 뿅망치로 돌아간다 */
const WP = [
  { n: '뿅망치', r: 2.1, arc: 0.2, dmg: 1, kb: 1.2, cd: 0.42, use: 0 },
  { n: '도깨비방망이', r: 2.5, arc: -0.1, dmg: 3, kb: 2.8, cd: 0.6, use: 16 },
  { n: '빗자루', r: 2.9, arc: -2, dmg: 1, kb: 2.4, cd: 0.5, use: 22 },
  { n: '물풍선', r: 8.5, arc: 0.5, dmg: 2, kb: 1.4, cd: 0.7, use: 14, throw: 1.9 },
];
const ZK = ['pillow', 'late', 'quilt', 'tray', 'alarm', 'locker'];
const SK = ['science', 'radio', 'relay', 'library', 'lunch', 'art'];
const BOTN = ['하늘', '바다', '구름', '별이', '솔이', '단비', '노을', '마루', '이슬', '햇살', '가람', '나래', '다솜', '라온', '미르', '보리', '새벽', '여울', '초롱', '한별', '소담', '푸름', '아라', '은솔'];

/* 숫자를 글자로 줄여 보내 인터넷 사용량을 1/3로 */
const PK = (() => {
  let A = ''; for (let i = 35; i < 127; i++) if (i !== 92) A += String.fromCharCode(i);
  const N = A.length, I = {}; [...A].forEach((c, i) => { I[c] = i; });
  const e = (v, n) => { v = Math.max(0, Math.round(v)); return n === 1 ? A[Math.min(N - 1, v)] : A[Math.min(N - 1, v / N | 0)] + A[v % N]; };
  const d = a => e(((a % 6.2832) + 6.2832) % 6.2832 * 10, 1);
  const u = (s, w) => { const o = []; let k = 0; while (k < s.length) o.push(w.map(n => n === 1 ? I[s[k++]] : I[s[k++]] * N + I[s[k++]])); return o; };
  return {
    e, d,
    players: s => u(s || '', [1, 2, 2, 1, 2, 1, 1, 1, 1, 1]).map(a => ({ num: a[0], x: a[1] / 20, z: a[2] / 20, dir: a[3] / 10, f: a[4], out: !!(a[4] & 1), haste: !!(a[4] & 2), slow: !!(a[4] & 4), key: !!(a[4] & 8), map: !!(a[4] & 16), mv: !!(a[4] & 32), anim: !!(a[4] & 64), grab: !!(a[4] & 128), blind: !!(a[4] & 256), w: a[8], u: a[9], sleep: a[5] / 0.9, tp: a[6], wk: a[7] / 10 })),
    zombies: s => u(s || '', [2, 1, 2, 2, 1, 1, 1]).map(a => ({ id: a[0], k: ZK[a[1]], x: a[2] / 20, z: a[3] / 20, dir: a[4] / 10, st: a[5], hp: a[6] / 20 })),
  };
})();

class Host {
  constructor(net, onLog) {
    this.net = net; this.P = new Map(); this.Z = []; this.E = []; this.F = []; this.id = 1; this.phase = 'lobby'; this.stage = 1; this.open = 0; this.t = 0; this.keys = []; this.pads = []; this.B = []; this.paused = false; this.locked = true;
    this.opt = { diff: 'normal', bots: 0 }; this.msg = [0, '']; this.sendT = 0; this.fieldT = 0; this.last = performance.now(); this.onEnd = null; this.result = null;
    net.child('tm', (k, v) => { TM[k] = v ?? undefined; const p = this.P.get(+k); if (p && !p.bot) p.tm = teamOf(+k); }); net.child('who', (k, v) => this.who(+k, v)); net.child('in', (k, v) => this.input(+k, v));
  }
  who(num, v) {
    if (!v) { this.P.delete(num); return; }
    let p = this.P.get(num);
    if (!p) { p = { num, x: 0, z: 0, dir: 0, mv: 0, sleep: 0, out: false, wk: 0, key: 0, tp: 1, a: -1, s: -1, cd: 0, ac: 0, haste: 0, slow: 0, inv: 0, calm: 0, st: { friend: 0, zombie: 0, key: 0, pad: 0 }, bot: !!v.bot, seen: 0, outT: 0, anim: 0, w: 0, u: 0, grab: 0, gr: 0, blind: 0 }; this.P.set(num, p); this.place(p, this.stage); }
    p.n = v.n; p.c = v.c; p.tm = teamOf(num, v); p.on = v.on !== false;
  }
  input(num, s) {
    const p = this.P.get(num); if (!p || p.bot || !s) return;
    const [x, z, d, m, a, k, tp] = String(s).split(',').map(Number); p.seen = this.t;
    if (p.a < 0) { p.a = a; p.s = k; }
    if (tp === p.tp % 90 && !this.paused && !this.locked) { const nx = x / 20, nz = z / 20; if (!MAP.hit(nx, nz, 0.2, this.open)) { p.x = nx; p.z = nz; } p.dir = d / 100; p.mv = m; }
    if (a !== p.a) { p.a = a; this.attack(p); }
    if (k !== p.s) { p.s = k; this.skill(p); }
  }
  place(p, s) { const [x, z] = MAP.start[s]; for (let i = 0; i < 40; i++) { p.x = x + (Math.random() - 0.5) * 4.5; p.z = z + (Math.random() - 0.5) * 4.6; if (!MAP.hit(p.x, p.z, 0.4, this.open)) break; } p.tp++; p.mv = 0; p.dir = Math.PI / 2; }
  get act() { return [...this.P.values()].filter(p => p.on); }
  get awake() { return this.act.filter(p => !p.out); }
  say(t) { this.msg = [this.msg[0] + 1, t]; }
  fx(k, x, z, v = 0) { this.F.push({ id: this.id++, k, x, z, v, t: this.t }); }
  setBots(n) {
    for (const p of [...this.P.values()]) if (p.bot) this.net.set('who/' + p.num, null);
    for (let i = 0; i < n; i++) this.net.set('who/' + (31 + i), { n: BOTN[i % 24], c: SK[(i + 1) % 6], tm: i % (this.opt.g || 6), on: true, bot: true });
  }
  start(opt) {
    Object.assign(this.opt, opt); this.phase = 'play'; this.t = 0; this.result = null; this.paused = false; this.fails = 0;
    for (const p of this.P.values()) { p.st = { friend: 0, zombie: 0, key: 0, pad: 0 }; p.seen = 0; p.cd = 0; p.w = 0; p.u = 0; }
    this.begin(1, true);
  }
  begin(s, move) {
    this.stage = s; this.open = s - 1; this.Z = []; this.E = []; this.keys = []; this.pads = []; this.B = []; this.boxT = 0; this.st = this.t; this.done = 0; this.spawnT = 0; this.allOut = 0; this.ready = false;
    const n = Math.max(1, this.act.length), D = this.D = RULE.diff[this.opt.diff];
    if (move) for (const p of this.P.values()) { p.sleep = 0; p.out = false; p.key = 0; p.wk = 0; p.inv = 3; p.grab = 0; p.blind = 0; this.place(p, s); }
    if (s === 1) { this.need = Math.min(26, Math.max(4, Math.round(n * 1.1))); this.keyMax = Math.min(12, Math.max(3, Math.round(n * 0.45))); this.keyT = 0; this.say('교실에 흩어진 열쇠를 찾아 문으로 가져오세요!'); }
    if (s === 2) { this.need = Math.min(3, Math.max(1, Math.round(n / 9))); this.pads = MAP.pads[2].map(([x, z]) => ({ x, z, v: 0, on: 0 })); this.say('네 방의 전등 스위치를 함께 밟아 불을 켜세요!'); }
    if (s === 3) {
      this.need = Math.min(2, Math.max(1, Math.round(n / 10))); this.pads = MAP.pads[3].map(([x, z]) => ({ x, z, v: 0, on: 0 }));
      this.boss = { id: this.id++, k: 'locker', x: 71, z: 18, dir: -Math.PI / 2, hp: n * (n < 8 ? 28 : 44) + 10, max: n * (n < 8 ? 28 : 44) + 10, st: 'shut', t: 0, cd: 4, stun: 0, slip: 0 }; this.Z.push(this.boss); this.say('사물함 대장이다! 세 곳의 종을 동시에 울려 문을 여세요!');
    }
    if (s === 4) { this.bus = D.bus; this.wait = 45; this.ready = false; this.say('버스가 시동을 걸고 있어요. 문이 열릴 때까지 서로 지켜요!'); }
  }
  spot(far) { const [x, z, w, h] = MAP.zones[this.stage]; for (let i = 0; i < 30; i++) { const a = Math.floor(x + Math.random() * w) + 0.5, b = Math.floor(z + Math.random() * h) + 0.5; if (!MAP.hit(a, b, 0.45, this.open) && !MAP.inBoard(a, b) && !this.B.some(q => Math.hypot(q.x - a, q.z - b) < 6) && !this.act.some(p => Math.hypot(p.x - a, p.z - b) < far)) return [a, b]; } return null; }
  quota() { const n = this.act.length, b = { 1: [5, 0.3], 2: [6, 0.34], 3: [3, 0.22], 4: [7, 0.36] }[this.stage]; return Math.min(20, Math.round((b[0] + n * b[1]) * this.D.n * (n < 4 ? 0.6 : 1))); }
  spawn() {
    const [x, z, w, h] = MAP.zones[this.stage], P = this.awake, m = RULE.mix[this.stage]; let k = 'pillow', r = Math.random() * Object.values(m).reduce((a, b) => a + b, 0);
    for (const q in m) if ((r -= m[q]) < 0) { k = q; break; }
    for (let i = 0; i < 30; i++) {
      const a = x + Math.random() * w, b = z + Math.random() * h; if (MAP.hit(a, b, 0.5, this.open) || MAP.inBoard(a, b) || P.some(p => Math.hypot(p.x - a, p.z - b) < 9)) continue;
      if (Math.hypot(a - MAP.start[this.stage][0], b - 18) < 7) continue;
      const hp = RULE.Z[k].hp; this.Z.push({ id: this.id++, k, x: a, z: b, dir: Math.random() * 6, hp, max: hp, st: 'walk', t: 0, cd: 1 + Math.random() * 3, stun: 0, slip: 0, w: Math.random() * 6 }); return;
    }
  }
  /* 맞으면 졸음이 오르고 뒤로 밀려난다. from: 때린 쪽 */
  drowse(p, v, burst, from, pow = 1) {
    if (p.out || p.inv > 0 || (this.ready && MAP.inBoard(p.x, p.z))) return false;
    p.sleep += v * this.D.hurt; p.calm = 4;
    if (burst) {
      p.inv = 0.9; const d = from ? Math.atan2(p.x - from.x, p.z - from.z) : p.dir + Math.PI, q = ((d % 6.2832) + 6.2832) % 6.2832; this.fx('ouch', p.x, p.z, p.num + 1000 * Math.round(q * 10) + 100000 * pow);
      if (p.bot) MAP.slide(p, Math.sin(d) * pow * 1.1, Math.cos(d) * pow * 1.1, 0.33, this.open);
    }
    if (p.sleep >= 100) { p.sleep = 100; p.out = true; p.wk = 0; p.outT = 0; p.grab = 0; p.blind = 0; if (p.key) { p.key = 0; this.keys.push({ x: p.x, z: p.z }); } this.fx('sleep', p.x, p.z, p.num); this.say(p.n + ' 친구가 잠들었어요. 곁에서 깨워 주세요!'); }
    return true;
  }
  wakeup(p, by) { p.out = false; p.sleep = 20; p.inv = 2.5; p.wk = 0; if (by) by.forEach(q => q.st.friend++); this.fx('friend', p.x, p.z, p.num); }
  hurt(z, v, p, kb = 0, from = p) {
    if (!this.Z.includes(z)) return;
    if (z.k === 'locker' && z.st === 'shut') { this.fx('clang', z.x, z.z); return; }
    z.hp -= v; this.fx('hit', z.x, z.z, (z.id % 8000) * 1000 + v * 100 + (p ? p.num : 0));
    if (z.k !== 'locker') {
      const d = Math.atan2(z.x - from.x, z.z - from.z), k = kb * (z.k === 'quilt' ? 0.35 : 1); MAP.slide(z, Math.sin(d) * k, Math.cos(d) * k, 0.35, this.open);
      if (z.st === 'hold' || z.st === 'swing' || (z.st === 'aim' && v > 1)) { z.st = 'walk'; z.cd = 1.6; } if (z.k !== 'quilt') z.stun = Math.max(z.stun, 0.3);
    }
    if (z.hp <= 0) { this.Z.splice(this.Z.indexOf(z), 1); this.fx(z.k === 'locker' ? 'boss' : 'woke', z.x, z.z, ZK.indexOf(z.k)); if (p) p.st.zombie++; if (z.k === 'locker') this.clear('사물함 대장이 깼어요! 운동장으로 달려요!'); }
  }
  attack(p) {
    if (p.out || p.ac > 0 || this.phase !== 'play' || this.paused || this.locked) return; const w = WP[p.w]; p.anim = 0.35;
    /* 붙잡히거나 이불에 덮이면 단추를 연달아 눌러 벗어난다 */
    if (p.grab) { p.ac = 0.1; p.gr++; this.fx('mash', p.x, p.z, p.num); if (p.gr >= 6) { const z = this.Z.find(q => q.id === p.grab); p.grab = 0; p.inv = 1.2; if (z) this.hurt(z, 1, p, 2.2); } return; }
    if (p.blind > 0) { p.ac = 0.1; p.blind -= 0.55; this.fx('mash', p.x, p.z, p.num); return; }
    p.ac = w.cd * 0.8; this.fx('atk', p.x, p.z, p.num + 100 * p.w);
    const s = Math.sin(p.dir), c = Math.cos(p.dir); let used = false;
    if (w.throw) {
      let b = null, bd = w.r; for (const z of this.Z) { const d = Math.hypot(z.x - p.x, z.z - p.z); if (d < bd && ((z.x - p.x) * s + (z.z - p.z) * c) / d > w.arc && this.clearLine(p, z)) { bd = d; b = z; } }
      const x = b ? b.x : p.x + s * 5, z = b ? b.z : p.z + c * 5; this.fx('throwb', x, z, p.num); this.E.push({ id: this.id++, k: 'water', x, z, r: w.throw, t: 0.42, by: p }); used = true;
    } else for (const z of [...this.Z]) { const dx = z.x - p.x, dz = z.z - p.z, d = Math.hypot(dx, dz), R = w.r + (z.k === 'locker' ? 0.9 : z.k === 'quilt' ? 0.4 : 0); if (d < R && (d < 0.9 || (dx * s + dz * c) / d > w.arc)) { this.hurt(z, w.dmg, p, w.kb); used = true; } }
    if (p.w && used && --p.u <= 0) { p.w = 0; p.u = 0; this.fx('worn', p.x, p.z, p.num); }
  }
  skill(p) {
    if (p.out || p.cd > 0.6 || this.phase !== 'play' || this.paused || this.locked) return; p.cd = RULE.skillCd; p.anim = 0.8; const near = r => this.act.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < r), s = Math.sin(p.dir), c = Math.cos(p.dir);
    this.fx('sk' + SK.indexOf(p.c), p.x, p.z, p.num);
    if (p.c === 'science') for (const k of [-1, 0, 1]) this.E.push({ id: this.id++, k: 'bubble', x: p.x + s * 1.8 + c * k * 1.3, z: p.z + c * 1.8 - s * k * 1.3, r: 0.85, t: 6 });
    if (p.c === 'radio') for (const z of this.Z) if (Math.hypot(z.x - p.x, z.z - p.z) < 6) { z.stun = z.k === 'locker' ? 1 : 3.5; if (z.st !== 'shut' && z.st !== 'openD') z.st = 'walk'; }
    if (p.c === 'relay') near(3.5).forEach(q => { if (!q.out) q.haste = 4; });
    if (p.c === 'library') this.act.forEach(q => { q.map = q.tm === p.tm || q === p ? 9 : Math.max(q.map || 0, 4); });
    if (p.c === 'lunch') near(4.5).forEach(q => { if (q.out) { q.wk += 0.6; } else q.sleep = Math.max(0, q.sleep - 45); this.fx('heal', q.x, q.z); });
    if (p.c === 'art') p.paint = 4;
  }
  clear(t) {
    if (this.stage === 1) for (const p of this.P.values()) p.key = 0;
    this.Z.forEach(z => this.fx('woke', z.x, z.z, 0)); this.fx('gate', MAP.gates[this.stage][0], 18); this.begin(this.stage + 1, false); this.say(t);
  }
  /* 선생님이 다음 단계로 넘길 때 */
  skip() { if (this.phase !== 'play') return; if (this.stage < 4) { this.begin(this.stage + 1, true); } else if (!this.ready) this.wait = 0; else this.finish(); }
  finish() {
    const A = this.act, ok = A.filter(p => !p.out && MAP.inBoard(p.x, p.z)), r = ok.length / Math.max(1, A.length);
    const best = (k, t) => { const q = A.filter(p => p.st[k] > 0).sort((a, b) => b.st[k] - a.st[k])[0]; return q ? [t, q.n, Math.round(q.st[k]), q.c, q.tm] : null; };
    this.phase = 'end'; this.Z = []; this.E = [];
    this.result = { ok: ok.length, all: A.length, sec: Math.round(this.t), star: r >= 1 ? 3 : r >= 0.8 ? 2 : r >= 0.5 ? 1 : 0, fails: this.fails, diff: this.opt.diff, aw: [best('friend', '친구를 많이 깨운'), best('zombie', '좀비를 많이 깨운'), best('key', '열쇠를 많이 나른'), best('pad', '스위치를 오래 지킨')].filter(Boolean) };
    this.fx('end', 91, 18); if (this.onEnd) this.onEnd(this.result); this.push(true);
  }
  lobby() { this.phase = 'lobby'; this.stage = 1; this.open = 0; this.Z = []; this.E = []; this.keys = []; this.pads = []; this.B = []; this.result = null; for (const p of this.P.values()) { p.out = false; p.sleep = 0; p.key = 0; p.grab = 0; p.blind = 0; p.w = 0; p.u = 0; this.place(p, 1); } this.push(true); }

  step(now) {
    let dt = Math.max(0, Math.min(0.1, (now - this.last) / 1000)); this.last = now;
    if (!this.paused && !this.locked && this.phase === 'play') { this.t += dt; this.sim(dt); }
    this.sendT += dt; if (this.sendT > 1 / RULE.send) { this.sendT = 0; this.push(); }
  }
  sim(dt) {
    const A = this.act, W = this.awake, D = this.D;
    this.fieldT -= dt; if (this.fieldT <= 0) { this.fieldT = 0.35; this.F1 = MAP.field(W.filter(p => !(this.ready && MAP.inBoard(p.x, p.z))).map(p => [p.x, p.z]), this.open, 26); }
    for (const p of A) {
      for (const k of ['cd', 'ac', 'haste', 'slow', 'inv', 'calm', 'map', 'anim', 'blind']) if (p[k] > 0) p[k] -= dt;
      if (p.grab) { const z = this.Z.find(q => q.id === p.grab); if (!z || z.st !== 'hold') p.grab = 0; }
      if (p.bot) this.bot(p, dt);
      if (p.paint > 0) { p.paint -= dt; if (!this.E.some(e => e.k === 'paint' && Math.hypot(e.x - p.x, e.z - p.z) < 1.1)) this.E.push({ id: this.id++, k: 'paint', x: p.x, z: p.z, r: 0.95, t: 9 }); }
      if (!p.out) { if (!(p.calm > 0)) p.sleep = Math.max(0, p.sleep - 3 * dt); }
      else {
        p.outT += dt; const near = W.filter(q => q !== p && !q.out && Math.hypot(q.x - p.x, q.z - p.z) < RULE.wakeR);
        if (near.length) p.wk += dt * near.reduce((a, q) => a + (q.c === 'lunch' ? 0.6 : 0.36), 0); else p.wk = Math.max(0, p.wk - dt * 0.1);
        if (p.wk >= 1) this.wakeup(p, near); else if (p.outT > 40) this.wakeup(p);
      }
    }
    for (const e of [...this.E]) { const i = this.E.indexOf(e); if (i < 0) break; e.t -= dt; if (e.t <= 0) { this.E.splice(i, 1); if (e.k === 'water') { this.fx('splash', e.x, e.z, e.r); for (const z of [...this.Z]) if (Math.hypot(z.x - e.x, z.z - e.z) < e.r + (z.k === 'locker' ? 0.8 : 0)) this.hurt(z, WP[3].dmg, e.by, WP[3].kb, e); continue; } if (e.hit) { for (const p of W) if (Math.hypot(p.x - e.x, p.z - e.z) < e.r && this.drowse(p, e.hit, true, e, e.pow || 1)) { if (e.slow) p.slow = 2.5; if (e.quilt && !p.out) p.blind = 5; } this.fx(e.end || 'boom', e.x, e.z, e.r); } } }
    this.F = this.F.filter(f => this.t - f.t < 0.5);
    /* 무기 상자 */
    this.boxT -= dt; if (this.boxT <= 0 && this.B.length < Math.min(6, 2 + Math.round(A.length / 6))) { this.boxT = this.t - this.st < 1 ? 0 : 7; const o = this.spot(3); if (o) this.B.push({ x: o[0], z: o[1], k: 1 + (Math.random() * 3 | 0) }); }
    for (const p of W) if (!p.w || p.u < 4) { const i = this.B.findIndex(b => Math.hypot(b.x - p.x, b.z - p.z) < 1); if (i >= 0) { p.w = this.B[i].k; p.u = WP[p.w].use; this.B.splice(i, 1); this.fx('weapon', p.x, p.z, p.num + 100 * p.w); } }
    const q = this.quota(); this.spawnT -= dt; const cnt = this.Z.length - (this.stage === 3 ? 1 : 0);
    if (cnt < q && this.spawnT <= 0) { this.spawnT = this.t - this.st < 4 ? 0.12 : 1.6; this.spawn(); }
    for (const z of [...this.Z]) this.zombie(z, dt, W);
    this.mission(dt, A, W);
  }
  zombie(z, dt, W) {
    const C = RULE.Z[z.k], v = C.v * this.D.v, wall = (x, y) => (this.ready && MAP.inBoard(x, y)) || this.E.some(e => e.k === 'bubble' && Math.hypot(e.x - x, e.z - y) < e.r + 0.4 && Math.hypot(e.x - z.x, e.z - z.z) > e.r + 0.3), R = z.k === 'locker' ? 0.8 : 0.36;
    z.mv = 0; z.cd -= dt; z.t += dt; if (z.stun > 0) { z.stun -= dt; return; }
    const T = W.filter(p => !(this.ready && MAP.inBoard(p.x, p.z))); let n = null, nd = 1e9; for (const p of T) { const d = Math.hypot(p.x - z.x, p.z - z.z); if (d < nd) { nd = d; n = p; } }
    if (z.k !== 'locker' && !(z.slip > 0) && this.E.some(e => e.k === 'paint' && Math.hypot(e.x - z.x, e.z - z.z) < e.r)) { z.slip = 4; z.stun = 1.3; z.st = 'walk'; this.fx('slip', z.x, z.z); return; } if (z.slip > 0) z.slip -= dt;
    const go = (dx, dz, s) => { const L = Math.hypot(dx, dz) || 1; z.dir = Math.atan2(dx, dz); z.mv = 1; return MAP.slide(z, dx / L * s * dt, dz / L * s * dt, R, this.open, wall); };
    if (z.st === 'aim') { if (z.t > 0.75) { z.st = 'dash'; z.t = 0; } return; }
    if (z.st === 'dash') { const b = go(Math.sin(z.dir), Math.cos(z.dir), 9.5 * this.D.v); for (const p of T) if (Math.hypot(p.x - z.x, p.z - z.z) < 1.0 && this.drowse(p, 30, true, z, 3)) { p.slow = 1.5; this.fx('dizzy', p.x, p.z, p.num); } if (b || z.t > 1.1) { z.st = 'walk'; z.stun = b ? 1.6 : 0.5; z.cd = 3.5; if (b) this.fx('bump', z.x, z.z); } return; }
    if (z.st === 'hold') { const p = this.P.get(z.who); if (!p || p.out || p.grab !== z.id || z.t > 4) { z.st = 'walk'; z.cd = 3; if (p && p.grab === z.id) { p.grab = 0; p.inv = 1; } } else { z.dir = Math.atan2(p.x - z.x, p.z - z.z); this.drowse(p, 15 * dt); } return; }
    if (z.st === 'swing') { if (z.t > 0.42) { z.st = 'walk'; z.cd = 1.3; for (const p of T) if (Math.hypot(p.x - z.x, p.z - z.z) < 1.55) this.drowse(p, 20, true, z, 2); } return; }
    if (z.st === 'cast') { if (z.t > z.ct) { z.st = 'walk'; z.cd = z.cn; } return; }
    if (z.k === 'locker') {
      if (z.st === 'openD') { if (z.t > 11) { z.st = 'shut'; z.t = 0; this.pads.forEach(p => { p.v = 0; }); this.say('문이 닫혔어요. 종을 다시 울려요!'); } return; }
      if (n && z.cd <= 0 && nd < 7) { z.cd = 5; this.E.push({ id: this.id++, k: 'aim', x: n.x, z: n.z, r: 2.6, t: 1.3, T: 1.3, hit: 38, pow: 3, end: 'slam' }); z.sl = 1; }
      if (n && nd > 2.5) go(n.x - z.x, n.z - z.z, v); return;
    }
    const F = this.F1, fd = F ? F[(z.z | 0) * MAP.W + (z.x | 0)] : 1e9, fast = z.call > this.t ? 1.35 : 1, see = z.call > this.t ? 26 : this.stage > 2 ? 24 : 13;
    if (n && fd < see) {
      if (z.k === 'late' && nd < 6.5 && nd > 1.5 && z.cd <= 0 && this.clearLine(z, n)) { z.st = 'aim'; z.t = 0; z.dir = Math.atan2(n.x - z.x, n.z - z.z); return; }
      if (z.k === 'tray' && nd < 7.5 && z.cd <= 0) { z.st = 'cast'; z.t = 0; z.ct = 0.7; z.cn = 3.2; z.dir = Math.atan2(n.x - z.x, n.z - z.z); this.E.push({ id: this.id++, k: 'aim', x: n.x, z: n.z, r: 1.3, t: 1.25, T: 1.25, hit: 20, slow: 1, end: 'broc' }); this.fx('throw', z.x, z.z, z.id); return; }
      if (z.k === 'quilt' && nd < 2.6 && z.cd <= 0) { z.st = 'cast'; z.t = 0; z.ct = 1.1; z.cn = 4; this.E.push({ id: this.id++, k: 'aim', x: z.x, z: z.z, r: 2.6, t: 1.05, T: 1.05, hit: 24, quilt: 1, end: 'slam' }); return; }
      if (z.k === 'alarm' && nd < 8 && z.cd <= 0) { z.st = 'cast'; z.t = 0; z.ct = 1.4; z.cn = 9; this.fx('ring', z.x, z.z); for (const q of this.Z) if (Math.hypot(q.x - z.x, q.z - z.z) < 15) q.call = this.t + 6; return; }
      if (nd < 1.05) {
        z.dir = Math.atan2(n.x - z.x, n.z - z.z); if (z.cd > 0) return;
        if (z.k === 'pillow' && !n.grab && n.inv <= 0) { n.grab = z.id; n.gr = 0; z.st = 'hold'; z.t = 0; z.who = n.num; this.fx('hug', n.x, n.z, n.num); }
        else if (z.k !== 'pillow') { z.st = 'swing'; z.t = 0; } return;
      }
      if (z.k === 'tray' && nd < 4) return;
      let d = nd < 2.2 && this.clearLine(z, n) ? [n.x - z.x, n.z - z.z] : MAP.steer(F, z.x, z.z); if (d) { for (const q of this.Z) { if (q === z) continue; const ax = z.x - q.x, az = z.z - q.z, L = Math.hypot(ax, az); if (L < 0.9 && L > 0.01) d = [d[0] + ax / L * 0.6, d[1] + az / L * 0.6]; } go(d[0], d[1], v * fast * (z.slip > 0 ? 0.6 : 1)); }
    } else { z.w -= dt; if (z.w <= 0) { z.w = 2 + Math.random() * 3; z.wd = Math.random() < 0.3 ? null : Math.random() * 6.28; } if (z.wd != null && go(Math.sin(z.wd), Math.cos(z.wd), v * 0.4)) z.wd += 2; }
  }
  clearLine(a, b) { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 0.4); for (let i = 1; i < n; i++) if (MAP.hit(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n, 0.3, this.open)) return false; return true; }
  mission(dt, A, W) {
    if (A.length && !W.length) { this.allOut += dt; if (this.allOut > 2.5) { this.fails++; const s = this.stage; this.begin(s, true); this.say('모두 잠들었어요! 이 단계부터 다시 도전해요.'); } return; } this.allOut = 0;
    if (this.stage === 1) {
      const [gx, gz] = MAP.gates[1];
      for (const p of W) {
        if (!p.key) { const i = this.keys.findIndex(k => Math.hypot(k.x - p.x, k.z - p.z) < 1); if (i >= 0) { this.keys.splice(i, 1); p.key = 1; this.fx('key', p.x, p.z, p.num); } }
        else if (Math.abs(p.x - gx) < 2.8 && Math.abs(p.z - gz) < 3.4) { p.key = 0; p.st.key++; this.done++; this.fx('lock', gx - 0.6, p.z); if (this.done >= this.need) { this.clear('첫 번째 문이 열렸어요! 중앙 현관으로 가요!'); return; } }
      }
      /* 열쇠는 조금씩 새로 나타난다 */
      this.keyT -= dt; const held = A.filter(p => p.key).length;
      if (this.keyT <= 0 && this.keys.length < this.keyMax && this.keys.length + held < this.need - this.done) {
        this.keyT = this.t - this.st < 2 ? 0 : 1.6; const sp = MAP.keySpots.filter(([x, z]) => !this.keys.some(k => Math.hypot(k.x - x, k.z - z) < 1) && !A.some(p => Math.hypot(p.x - x, p.z - z) < 4)); if (sp.length) { const [x, z] = sp[Math.random() * sp.length | 0]; this.keys.push({ x, z }); }
      }
    } else if (this.stage === 2) {
      let all = true; for (const q of this.pads) { const on = W.filter(p => Math.hypot(p.x - q.x, p.z - q.z) < 1.9); q.on = on.length; if (q.v < 1) { if (on.length >= this.need) { q.v = Math.min(1, q.v + dt / 24); on.forEach(p => { p.st.pad += dt; }); if (q.v >= 1) { this.fx('light', q.x, q.z); this.say('전등이 켜졌어요!'); } } else q.v = Math.max(0, q.v - dt / 60); } if (q.v < 1) all = false; }
      this.done = this.pads.filter(q => q.v >= 1).length; if (all) this.clear('학교에 불이 켜졌어요! 강당으로 가요!');
    } else if (this.stage === 3) {
      const b = this.boss, shut = b.st === 'shut';
      for (const q of this.pads) { const on = W.filter(p => Math.hypot(p.x - q.x, p.z - q.z) < 1.9); q.on = on.length; if (shut) { q.v = on.length >= this.need ? Math.min(1, q.v + dt / 5) : Math.max(0, q.v - dt / 8); if (on.length >= this.need) on.forEach(p => { p.st.pad += dt; }); } }
      const all = this.pads.filter(q => q.v >= 1).length >= Math.min(3, A.length); this.done = this.pads.filter(q => q.v >= 1).length;
      if (shut && all) { b.st = 'openD'; b.t = 0; this.fx('bell', b.x, b.z); this.say('문이 열렸다! 모두 달려들어 때려요!'); }
    } else {
      if (!this.ready) { this.done = 0; this.need = A.length; if (this.t - this.st > this.wait) { this.ready = true; this.st4 = this.t; this.fx('bell', 91, 17); this.say('버스 문이 열렸어요! 잠든 친구까지 모두 태워요!'); } return; }
      const inb = A.filter(p => !p.out && MAP.inBoard(p.x, p.z)); this.done = inb.length; this.need = A.length; const left = this.bus - (this.t - this.st4);
      if (left <= 0 || (A.length && inb.length === A.length)) this.finish();
    }
  }
  bot(p, dt) {
    p.th = (p.th || 0) - dt; if (p.th <= 0 || !p.f) {
      p.th = 0.7 + Math.random() * 0.4; const o = this.open; let g = null; const W = this.awake, i = p.num;
      if (p.out) { const n = W.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < 20); g = n.length ? [[n[0].x, n[0].z]] : null; }
      else {
        const s = this.act.filter(q => q.out && Math.hypot(q.x - p.x, q.z - p.z) < (this.stage === 4 ? 14 : 9)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
        if (s && (i % 3 || this.stage === 4)) g = [[s.x, s.z]];
        else if (!p.w && !p.key && this.stage !== 3 && this.B.some(b => Math.hypot(b.x - p.x, b.z - p.z) < 6)) { const b = this.B.find(q => Math.hypot(q.x - p.x, q.z - p.z) < 6); g = [[b.x, b.z]]; }
        else if (MAP.zoneOf(p.x) < this.stage) g = [[MAP.start[this.stage][0], MAP.start[this.stage][1]]];
        else if (this.stage === 1) g = p.key ? [[29, 16 + i % 5]] : this.keys.length ? this.keys.filter((k, j) => (j + i) % 2 === 0 || this.keys.length < 3).map(k => [k.x, k.z]) : [[26, 16 + i % 4]];
        else if (this.stage === 2) { const q = this.pads.filter(a => a.v < 1); if (q.length) g = [[q[i % q.length].x, q[i % q.length].z]]; }
        else if (this.stage === 3) { const b = this.boss, j = this.awake.filter(q => q.bot).indexOf(p); g = b.st === 'shut' && (j < 3 || j % 4) ? [[this.pads[j % 3].x, this.pads[j % 3].z]] : [[b.x + (i % 3) - 1, b.z + 2]]; }
        else g = [[90.5 + i % 3, 14 + i % 8]];
      }
      p.goal = g && g[0]; p.f = g ? MAP.field(g, o) : null;
    }
    const z = this.Z.filter(q => Math.hypot(q.x - p.x, q.z - p.z) < (q.k === 'locker' ? 2.7 : 1.8))[0]; p.mv = 0;
    if (p.grab || p.blind > 0) { if (Math.random() < 0.12) this.attack(p); if (p.grab) return; }
    if (!p.out && z && !(z.k === 'locker' && z.st === 'shut')) { p.dir = Math.atan2(z.x - p.x, z.z - p.z); if (p.ac <= 0 && Math.random() < 0.12) this.attack(p); }
    if (!p.out && p.cd <= 0 && Math.random() < 0.02 && this.Z.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 4)) this.skill(p);
    if (!p.f || (z && !p.out && i3(p.num) && z.k !== 'locker')) return;
    const near = p.goal && Math.hypot(p.goal[0] - p.x, p.goal[1] - p.z); if (near < 0.6) return;
    const a = MAP.steer(p.f, p.x, p.z) || (near && near < 2 ? [p.goal[0] - p.x, p.goal[1] - p.z] : null); if (!a) return; const L = Math.hypot(...a) || 1;
    let sx = a[0] / L, sz = a[1] / L; for (const e of this.E) if (e.k === 'aim' && Math.hypot(e.x - p.x, e.z - p.z) < e.r + 0.3 && p.num % 2) { sx = p.x - e.x; sz = p.z - e.z; const m = Math.hypot(sx, sz) || 1; sx /= m; sz /= m; }
    const v = RULE.speed * 0.86 * (p.out ? 0.35 : p.slow > 0 ? 0.55 : p.haste > 0 ? 1.6 : 1); p.dir = Math.atan2(sx, sz); p.mv = 1; MAP.slide(p, sx * v * dt, sz * v * dt, 0.33, this.open);
  }
  push(force) {
    const r = v => Math.round(v * 20), s = { p: this.phase, s: this.stage, o: this.open, t: Math.round(this.t), q: this.paused ? 1 : 0, d: [this.done || 0, this.need || 0], m: this.msg };
    s.l = this.act.map(p => PK.e(p.num, 1) + PK.e(r(p.x), 2) + PK.e(r(p.z), 2) + PK.d(p.dir) + PK.e((p.out ? 1 : 0) | (p.haste > 0 ? 2 : 0) | (p.slow > 0 ? 4 : 0) | (p.key ? 8 : 0) | (p.map > 0 ? 16 : 0) | (p.mv ? 32 : 0) | (p.anim > 0 ? 64 : 0) | (p.grab ? 128 : 0) | (p.blind > 0 ? 256 : 0), 2) + PK.e(p.sleep * 0.9, 1) + PK.e(p.tp % 90, 1) + PK.e(Math.min(10, p.grab ? p.gr / 6 * 10 : p.wk * 10), 1) + PK.e(p.w, 1) + PK.e(p.u, 1)).join('');
    s.z = this.Z.map(z => PK.e(z.id % 8000, 2) + PK.e(ZK.indexOf(z.k), 1) + PK.e(r(z.x), 2) + PK.e(r(z.z), 2) + PK.d(z.dir) + PK.e(z.stun > 0 ? 5 : z.st === 'aim' ? 2 : z.st === 'dash' ? 3 : z.st === 'cast' || z.st === 'swing' ? 4 : z.st === 'hold' ? 7 : z.st === 'openD' ? 6 : z.mv ? 1 : 0, 1) + PK.e(Math.ceil(z.hp / z.max * 20), 1)).join('');
    if (this.keys.length) s.k = this.keys.map(k => [r(k.x), r(k.z)]);
    if (this.B.length) s.w = this.B.map(b => [r(b.x), r(b.z), b.k]);
    if (this.pads.length) s.a = this.pads.map(q => [Math.round(q.v * 100), q.on]);
    if (this.E.length) s.e = this.E.map(e => [e.id, e.k[0], r(e.x), r(e.z), r(e.r), Math.round(e.t * 10), Math.round((e.T || 0) * 10)]);
    if (this.F.length) s.f = this.F.map(f => [f.id, f.k, r(f.x), r(f.z), f.v]);
    if (this.stage === 4 && this.phase === 'play') s.b = this.ready ? Math.max(0, Math.round(this.bus - (this.t - this.st4))) : -Math.max(1, Math.round(this.wait - (this.t - this.st)));
    if (this.result) s.r = this.result;
    const j = JSON.stringify(s); if (this.mute) return; if (!force && (this.phase !== 'play' || this.paused) && j === this.lastJ && performance.now() - this.lastS < 1800) return; this.lastJ = j; this.lastS = performance.now();
    /* h는 살아 있다는 신호. 내용이 똑같으면 Firebase가 학생에게 알리지 않으므로 매번 바꾼다 */
    this.hb = ((this.hb || 0) + 1) % 1000; this.net.set('snap', `${j.slice(0, -1)},"h":${this.hb}}`);
  }
}
const i3 = n => n % 3 === 0;
if (typeof module !== 'undefined') module.exports = { MAP, Host, RULE, ZK, SK, PK, WP };

/* 지금 할 일 한 줄과 진행 막대(0~1) */
const MIS = s => {
  const [a, b] = s.d;
  if (s.s === 1) return [`열쇠를 문으로! ${a}/${b}`, a / b];
  if (s.s === 2) { const v = (s.a || []).reduce((q, w) => q + w[0], 0) / 400; return [`전등 스위치를 ${b}명씩 함께 밟기 ${a}/4`, v]; }
  if (s.s === 3) return [s.a && a >= Math.min(3, s.a.length) ? '문이 열렸다! 지금 때려요!' : `종 세 개를 ${b}명씩 동시에 울리기`, s.a ? s.a.reduce((q, w) => q + w[0], 0) / 300 : 0];
  return s.b < 0 ? [`버스 문이 열릴 때까지 ${-s.b}초 버티기`, 1 + s.b / 45] : [`모두 버스로! ${a}/${b}명, ${s.b}초 남음`, a / b];
};
