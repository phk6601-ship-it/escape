/* 연결. Firebase 주소는 다른 교실 게임과 같은 paperboom을 쓰고, 데이터는 gbescape 칸에만 저장한다. */
const firebaseConfig = {
  apiKey: 'AIzaSyBGeoUHm3P6_SnodXkL4pPe0ELxBKow7WE',
  authDomain: 'paperboom.firebaseapp.com',
  databaseURL: 'https://paperboom-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'paperboom',
  storageBucket: 'paperboom.firebasestorage.app',
  messagingSenderId: '128502426641',
  appId: '1:128502426641:web:433b6d35066051f076d5b0',
};
const DB_ROOT = 'gbescape';

/* 공통 사용법: on(칸, cb) / child(묶음, cb(열쇠, 값|null)) / set(칸, 값) / bye(칸, 값) / link(cb) */
class NetFire {
  constructor(ban) { this.ban = ban; this.off = 0; }
  async open() {
    const V = '10.12.2', add = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => no(new Error('load')); document.head.append(s); });
    if (!window.firebase) for (const m of ['app', 'database', 'auth']) await add(`https://www.gstatic.com/firebasejs/${V}/firebase-${m}-compat.js`);
    if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
    await firebase.auth().signInAnonymously(); this.db = firebase.database(); this.r = this.db.ref(`${DB_ROOT}/ban${this.ban}`);
    this.db.ref('.info/serverTimeOffset').on('value', s => { this.off = s.val() || 0; });
  }
  now() { return Date.now() + this.off; }
  on(p, cb) { this.r.child(p).on('value', s => cb(s.val()), e => this.err && this.err(e)); }
  child(p, cb) { const q = this.r.child(p), f = s => cb(s.key, s.val()); q.on('child_added', f, e => this.err && this.err(e)); q.on('child_changed', f); q.on('child_removed', s => cb(s.key, null)); }
  set(p, v) { return this.r.child(p).set(v).catch(e => { if (this.err) this.err(e); }); }
  async get(p) { return (await this.r.child(p).once('value')).val(); }
  bye(p, v) { const d = this.r.child(p).onDisconnect(); return v === undefined ? d.cancel() : d.set(v); }
  link(cb) { this.db.ref('.info/connected').on('value', s => cb(!!s.val())); }
}
/* 시험용(?demo): 같은 브라우저의 창끼리만 이어진다. mem=true면 한 화면 안에서만. */
class NetLocal {
  constructor(ban, mem) { this.k = `gbe${ban}:`; this.mem = mem; this.D = {}; this.V = {}; this.C = {}; this.B = {}; }
  async open() {
    if (this.mem) return;
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(this.k)) this.D[k.slice(this.k.length)] = JSON.parse(localStorage.getItem(k)); }
    this.bc = new BroadcastChannel(this.k); this.bc.onmessage = e => this.recv(e.data[0], e.data[1]);
    addEventListener('pagehide', () => { for (const p in this.B) this.set(p, this.B[p]); });
  }
  now() { return Date.now(); }
  recv(p, v) { if (v === null) delete this.D[p]; else this.D[p] = v; (this.V[p] || []).forEach(f => f(v)); const [a, k] = p.split('/'); if (k) (this.C[a] || []).forEach(f => f(k, v)); }
  on(p, cb) { (this.V[p] ||= []).push(cb); cb(this.D[p] ?? null); }
  child(p, cb) { (this.C[p] ||= []).push(cb); for (const q in this.D) { const [a, k] = q.split('/'); if (a === p && k) cb(k, this.D[q]); } }
  set(p, v) {
    if (v === undefined) v = null; this.recv(p, v); if (this.mem) return Promise.resolve();
    if (!/^(snap|in\/)/.test(p)) { if (v === null) localStorage.removeItem(this.k + p); else localStorage.setItem(this.k + p, JSON.stringify(v)); }
    this.bc.postMessage([p, v]); return Promise.resolve();
  }
  async get(p) { return this.D[p] ?? null; }
  bye(p, v) { if (v === undefined) delete this.B[p]; else this.B[p] = v; }
  link(cb) { cb(true); }
}
const STO = () => /[?&]demo/.test(location.search) ? sessionStorage : localStorage;   // 시험 모드는 창마다 따로 기억
const LS = { get(k) { try { return JSON.parse(STO().getItem('gbe-' + k)); } catch (e) { return null; } }, set(k, v) { try { STO().setItem('gbe-' + k, JSON.stringify(v)); } catch (e) {} } };
/* 모둠은 선생님이 정한다. tm/번호 = 0~5. 아직 안 정한 번호는 번호 순서대로 나눈 모둠 */
const MAXN = 25, TM = {};
const teamOf = (k, w) => w && w.bot ? w.tm : TM[k] ?? (k - 1) % 6;
/* 섞기: 들어온 친구부터 고르게 나누고, 안 들어온 번호와 AI 친구를 이어서 채운다 */
function mixTeams(net, who, g) {
  const sh = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, order = sh(Array.from({ length: g }, (_, i) => i));
  const all = Array.from({ length: MAXN }, (_, i) => i + 1), here = k => who[k] && who[k].on !== false, bots = Object.keys(who).filter(k => who[k].bot);
  let i = 0; for (const k of [...sh(all.filter(here)), ...sh(all.filter(k => !here(k)))]) net.set('tm/' + k, order[i++ % g]);
  i = all.filter(here).length; for (const k of sh(bots)) net.set('who/' + k, { ...who[k], tm: order[i++ % g] });
}
/* 화면이 가려져도 멈추지 않는 시계 */
function ticker(ms, fn) {
  try { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }))); w.onmessage = fn; w.onerror = () => setInterval(fn, ms); } catch (e) { setInterval(fn, ms); }
}
/* 짧은 효과음 */
const SND = (() => {
  let c, on = LS.get('snd') !== false;
  const T = { roar: [[110, 0.3, 'sawtooth', 0.2], [70, 0.4, 'sawtooth', 0.2]], event: [[660, 0.12, 'square', 0.08], [440, 0.12, 'square', 0.08], [660, 0.12, 'square', 0.08], [440, 0.2, 'square', 0.08]], wrong: [[200, 0.18, 'square', 0.1], [150, 0.3, 'square', 0.1]], heart: [[392, 0.15], [311, 0.15], [233, 0.35]], grow: [[523, 0.07], [659, 0.07], [880, 0.07], [1175, 0.16]], atk: [[300, 0.05, 'triangle', 0.08]], hit0: [[880, 0.04, 'square', 0.07], [1320, 0.07, 'square', 0.06]], hit1: [[140, 0.1, 'sawtooth', 0.2], [70, 0.16, 'sawtooth', 0.18]], hit2: [[500, 0.04, 'sawtooth', 0.07], [260, 0.08, 'sawtooth', 0.08]], splash: [[700, 0.05], [420, 0.06], [240, 0.12]], weapon: [[523, 0.07], [784, 0.07], [1046, 0.14]], mash: [[420, 0.04, 'square', 0.06]], worn: [[330, 0.08], [220, 0.14]], hug: [[260, 0.12, 'triangle'], [200, 0.2, 'triangle']], woke: [[660, 0.08], [990, 0.12]], key: [[880, 0.07], [1175, 0.1]], lock: [[392, 0.08, 'square', 0.05], [523, 0.1, 'square', 0.05]], gate: [[392, 0.12], [523, 0.12], [659, 0.12], [784, 0.25]], ouch: [[180, 0.14, 'sawtooth', 0.07]], sleep: [[440, 0.15], [330, 0.15], [220, 0.3]], friend: [[523, 0.08], [784, 0.16]], ring: [[1200, 0.06, 'square', 0.04], [1000, 0.06, 'square', 0.04], [1200, 0.06, 'square', 0.04], [1000, 0.06, 'square', 0.04]], slam: [[90, 0.25, 'sawtooth', 0.12]], bell: [[784, 0.3], [784, 0.4]], light: [[587, 0.1], [880, 0.2]], sk: [[440, 0.07], [660, 0.07], [880, 0.12]], boss: [[523, 0.12], [659, 0.12], [784, 0.12], [1046, 0.4]], end: [[523, 0.15], [659, 0.15], [784, 0.15], [1046, 0.5]], clang: [[240, 0.06, 'square', 0.05]] };
  return {
    get on() { return on; }, toggle() { on = !on; LS.set('snd', on); return on; }, wake() { try { c ||= new (window.AudioContext || window.webkitAudioContext)(); c.resume(); } catch (e) {} },
    play(k, v = 1) { if (!on || !c || c.state !== 'running') return; const s = T[k]; if (!s) return; let t = c.currentTime; for (const [f, d, w = 'sine', g = 0.13] of s) { const o = c.createOscillator(), a = c.createGain(); o.type = w; o.frequency.value = f; a.gain.setValueAtTime(g * v, t); a.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(a).connect(c.destination); o.start(t); o.stop(t + d); t += d * 0.8; } },
  };
})();
