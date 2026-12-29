(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const rnd = i => { const v = Math.sin(i * 91.7 + 3) * 4375.5; return v - Math.floor(v); };
const C = ['#6dbe74', '#5fb594', '#beebd7'];

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; tone(); };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };

let vw = 0, vh, small, dpr, vel = 0;
const fit = cv => { const W = Math.round(vw * dpr), H = Math.round(vh * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };
const sheet = new Image(); let sheetOn = false;
sheet.onload = () => { sheetOn = true; if (still && vw) drawDial(1, 0); }; sheet.src = 'assets/about/faces-global.webp';

/* the keypad: a press, by mouse or number key, goes to that product */
const pad = $('#pad'), keys = $$('.key', pad), first = $('#first'), ring = $('#ring'), ringTop = $('.ring-top'), ringPair = $('.pair', ring);
const REST = { ringingo: ['keys', .62], xeny: ['xeny', .42], convoze: ['hears', .1], justtawk: ['shop', .12], fohrce: ['staff', .08] };
keys.forEach((k, i) => k.style.setProperty('--w', 250 + i * 55 + 'ms'));
function go(id, quick) { const [s, at] = REST[id], y = pos[s][0] + (still ? (id === 'ringingo' ? vh : 0) : at * (pos[s][1] - innerHeight)); scrollTo({ top: y, behavior: quick || still ? 'instant' : 'smooth' }); }
function press(k) { k.classList.add('down'); setTimeout(() => k.classList.remove('down'), 260); const id = k.hash && k.hash.slice(1); if (id) setTimeout(() => { history.replaceState(null, '', '#' + id); go(id); }, still ? 0 : 170); }
pad.onclick = e => { const k = e.target.closest('.key'); if (!k || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); press(k); };
addEventListener('keydown', e => {
  if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); }
  if (e.ctrlKey || e.metaKey || e.altKey || !menu.hidden || scrollY > innerHeight * .6) return; const k = keys.find(k => k.dataset.k === e.key); if (k) press(k);
});

/* Ringingo: numbers roll by, the ones that answer meet an agent */
const dial = $('#dial'), dx = dial.getContext('2d'), HEAD = [0, 12, 28, 16, 45, 20, 18, 58, 32, 24, 14, 22];
const FORM = ['+44 20 •••• ', '+1 415 ••• ', '+971 4 ••• ', '+61 2 •••• ', '+91 98 •• ', '+49 30 ••• ', '+65 ••• ', '+27 11 ••• ', '+55 11 ••• ', '+33 1 ••• '];
function drawDial(p, now) {
  const q = still ? 1 : span(p, .2, .4), cols = small || vw < 1000 ? 2 : 3, x0 = small ? 18 : vw * .435, cw = (vw - x0 - (small ? 18 : vw * .03)) / cols, fs = Math.min((cw - 10) / 13.4, small ? 14 : vh * .03), gap = fs * 2.9, top = small ? vh * .43 : vh * .1, bot = small ? vh * .82 : vh, off = (still ? 4000 : now * .045) + p * 900, pw = Math.min(cw - 10, fs * 13.4), ph = fs * 2.35;
  dx.setTransform(dpr, 0, 0, dpr, 0, 0); dx.clearRect(0, 0, vw, vh); if (!q) return; dx.save(); dx.beginPath(); dx.rect(0, top, vw, bot - top); dx.clip(); dx.textBaseline = 'middle'; dx.font = `500 ${fs}px Inter, sans-serif`;
  for (let c = 0; c < cols; c++) {
    const o = off * [1, .72, .88][c] + c * 700, a = Math.floor((o + top) / gap) - 1, b = Math.ceil((o + bot) / gap) + 1;
    for (let k = a; k <= b; k++) {
      const y = k * gap - o + gap / 2, id = k * 3 + c, yes = ((k + c * 2) % 4 + 4) % 4 === 1, x = x0 + c * cw + (cw - pw) / 2, line = top + (bot - top) * (.42 + rnd(id) * .4), lit = still ? 1 : span(line - y, 0, gap * .9);
      const edge = Math.min(1, (y - top) / (vh * .13), (bot - y) / (vh * .13)); if (edge <= 0) continue; const show = clamp(q * 2 - rnd(id + 7)); let ty = 0;
      const t = FORM[(rnd(id + 40) * FORM.length) | 0] + (1000 + (rnd(id + 90) * 8999 | 0));
      if (yes && lit) { const w = lerp(pw * .72, pw, out(lit)), h = ph * lerp(.6, 1, out(lit)); dx.globalAlpha = edge * show * lit; dx.fillStyle = C[((id % 3) + 3) % 3]; dx.beginPath(); dx.roundRect(x + (pw - w) / 2, y - h / 2, w, h, h / 2); dx.fill();
        if (sheetOn) { const f = HEAD[((id % 12) + 12) % 12], r = ph * .42 * out(span(lit, .3, 1)), X = x + pw - ph / 2; if (r > 1) { dx.save(); dx.beginPath(); dx.arc(X, y, r, 0, 7); dx.fillStyle = '#eaebe3'; dx.fill(); dx.clip(); dx.drawImage(sheet, f % 8 * 384, (f >> 3) * 384, 384, 384, X - r, y - r, r * 2, r * 2); dx.restore(); } } }
      dx.globalAlpha = edge * show * (yes ? lerp(.62, 1, lit) : lerp(.62, .24, lit)); dx.fillStyle = yes && lit > .5 ? '#0f1916' : '#fff'; dx.fillText(t, x + fs * .95, y + ty + fs * .05);
    }
  }
  dx.restore(); dx.globalAlpha = 1;
}
let hole = [0, 0], tilt = [0, 0];
function hero(p, now) {
  tilt[0] += (ptr.y * -5 - tilt[0]) * .07; tilt[1] += (ptr.x * 7 - tilt[1]) * .07; pad.style.setProperty('--rx', tilt[0].toFixed(2) + 'deg'); pad.style.setProperty('--ry', tilt[1].toFixed(2) + 'deg');
  const set = p > .06 && p < .4; if (set !== keys[0].classList.contains('auto')) { keys[0].classList.toggle('auto', set); keys[0].classList.toggle('down', set); }
  const g = span(p, .11, .32); if (g < 1) { const r = keys[0].getBoundingClientRect(), t = $('.keys .pin').getBoundingClientRect().top; hole = [r.left + r.width / 2, r.top + r.height / 2 - t]; }
  const R = Math.hypot(Math.max(hole[0], vw - hole[0]), Math.max(hole[1], vh - hole[1])); ring.style.clipPath = g >= 1 ? 'none' : `circle(${(g * g * R * 1.02).toFixed(1)}px at ${hole[0].toFixed(1)}px ${hole[1].toFixed(1)}px)`; ring.style.visibility = g ? 'visible' : 'hidden';
  [ringTop, ringPair].forEach((e, i) => { const q = span(p, .27 + i * .07, .38 + i * .07); e.style.opacity = q; e.style.transform = `translate3d(0,${(1 - out(q)) * 60}px,0)`; }); if (g) drawDial(p, now);
}

/* Xeny: the keys drop, a living orb takes their place */
const orb = $('#orb'), ox = orb.getContext('2d'), loose = $('#loose'), asks = $('#asks'), qs = $$('button', asks), reply = $('#reply'); let askOn = -1, picked = false, lastStep = -1, speak = 0;
for (let i = 1; i < 10; i++) loose.insertAdjacentHTML('beforeend', `<i class="key"><b>${i}</b></i>`);
const drops = $$('.key', loose);
function ask(i) { if (i === askOn) return; askOn = i; qs.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i); }); $('span', reply).textContent = qs[i].dataset.a; reply.classList.remove('in'); void reply.offsetWidth; reply.classList.add('in'); speak = 1; }
qs.forEach((b, i) => { b.onclick = () => { reply.setAttribute('aria-live', 'polite'); picked = true; ask(i); }; });
const PTS = Array.from({ length: 1500 }, (_, i) => { const y = 1 - 2 * (i + .5) / 1500, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [Math.cos(a) * q, y, Math.sin(a) * q]; }), OC = ['#2a7250', '#5fb594', '#6dbe74'];
function xeny(p, now) {
  const t = still ? 0 : now / 1000, on = p > .26; asks.classList.toggle('show', on); reply.classList.toggle('show', p > .32);
  const step = p < .54 ? 0 : p < .76 ? 1 : 2; if (step !== lastStep) { lastStep = step; if (!picked) ask(step); picked = false; }
  if (!still) { const w = drops[0].offsetWidth; drops.forEach((d, i) => { const s = span(p, .01 + rnd(i) * .1, .24 + rnd(i) * .12), floor = small ? vh * 1.25 : vh - w * (.72 + rnd(i + 4) * .5), b = s < .7 ? (s / .7) ** 2 : 1 - Math.sin((s - .7) / .3 * Math.PI) * .07; d.style.transform = `translate3d(${vw * .02 + i / 9 * vw * .96}px,${lerp(-w * 1.6, floor, b)}px,0) rotate(${(rnd(i + 20) - .5) * lerp(260, 66, b)}deg)`; }); }
  const X = vw / 2, Y = vh * (small ? .475 : .565), R0 = small ? Math.min(vw * .22, vh * .13) : Math.min(vw * .135, vh * .235), born = still ? 1 : out(span(p, .08, .34)); speak += (0 - speak) * .008; const talk = still ? .5 : .35 + speak * (.75 + .5 * Math.sin(t * 9) * Math.sin(t * 5.3));
  ox.setTransform(dpr, 0, 0, dpr, 0, 0); ox.clearRect(0, 0, vw, vh); if (!born) return; const g = ox.createRadialGradient(X, Y, 0, X, Y, R0 * 1.6); g.addColorStop(0, '#6dbe7459'); g.addColorStop(1, '#6dbe7400'); ox.globalAlpha = born; ox.fillStyle = g; ox.fillRect(X - R0 * 2, Y - R0 * 2, R0 * 4, R0 * 4);
  const ca = Math.cos(t * .25), sa = Math.sin(t * .25), n = small ? 2 : 1, k = R0 / 190;
  for (let i = 0; i < 1500; i += n) { const [a, y, b] = PTS[i], x = a * ca - b * sa, z = a * sa + b * ca, w = 1 + talk * (.16 * Math.sin(a * 5 + y * 4 + t * 2.1) + .1 * Math.sin(b * 7 - y * 6 - t * 2.9)), l = 1 - born, r = R0 * w * (1 + l * (1.2 + rnd(i) * 3)), f = (z + 1) / 2; ox.globalAlpha = (.25 + .75 * f) * born; ox.fillStyle = OC[i % 3]; ox.beginPath(); ox.arc(X + x * r, Y + y * r, Math.max(.8, (1.3 + 2.8 * f) * k), 0, 7); ox.fill(); }
  ox.globalAlpha = 1;
}

/* Convoze: a hundred calls, then one of them opens into a line */
const bars = $('#bars'), bx = bars.getContext('2d'), MAN = [17, 43, 66, 88], hA = $('#h1a'), hB = $('#h1b'), calm = $('#calm'), labA = $('#labA'), labB = $('#labB'), turns = $$('#turns li');
const mix = (a, b, t) => a.map((v, i) => Math.round(lerp(v, b[i], t))), RED = [201, 71, 44], STOP = [[0, [95, 181, 148]], [.28, [217, 180, 90]], [.47, RED], [.6, [217, 180, 90]], [.74, [109, 190, 116]], [1, [109, 190, 116]]];
const mood = u => { let i = 0; while (i < STOP.length - 2 && u > STOP[i + 1][0]) i++; return mix(STOP[i][1], STOP[i + 1][1], span(u, STOP[i][0], STOP[i + 1][0])); };
const KP = [[-.02, .54], [.117, .51], [.258, .55], [.367, .65], [.469, .74], [.5625, .71], [.664, .54], [.789, .44], [.883, .42], [1.02, .4]];
const line = u => { const f = u * (KP.length - 1), i = Math.min(KP.length - 2, f | 0), t = f - i, P = j => KP[clamp(j, 0, KP.length - 1)], h = d => { const a = P(i - 1)[d], b = P(i)[d], c = P(i + 1)[d], e = P(i + 2)[d]; return .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - e) * t * t + (3 * b - a - 3 * c + e) * t ** 3); }; return [h(0), h(1)]; };
const MARK = [1.45 / 9, 4.2 / 9, 7.85 / 9];
function hears(p) {
  const side = parseFloat(getComputedStyle(nav).left), W = vw - side * 2, st = W / 100, w = Math.max(1.6, st * .56), up = still ? 1 : span(p, .01, .14), sweep = span(p, .3, .52), go1 = still ? 1 : ease(span(p, .6, .78)), fade = 1 - span(p, .57, .66), y1 = vh * (small ? .4 : .385), y2 = vh * (small ? .73 : .725), H = vh * (small ? .16 : .2);
  bx.setTransform(dpr, 0, 0, dpr, 0, 0); bx.clearRect(0, 0, vw, vh); let redX = 0, redH = 0;
  const bar = (x, y, h, c, a) => { bx.globalAlpha = a; bx.fillStyle = c; bx.beginPath(); bx.roundRect(x - w / 2, y - h / 2, w, h, w / 2); bx.fill(); };
  for (let i = 0; i < 100; i++) {
    const h0 = (.28 + rnd(i) * .72) * H, x = side + st * (i + .5), g = out(clamp(up * 2 - i / 100)), m = MAN.indexOf(i), k = m < 0 ? 0 : span(p, .16 + m * .025, .19 + m * .025); if (i === 66) { redX = x; redH = h0 * 1.12; } if (still || !g) continue;
    bar(x, y1, h0 * g, (window.DARK ? '#eaf1ed' : '#0f1916'), fade * lerp(.13, 1, k)); const s = span(sweep * 1.06 - i / 100, 0, .05), jump = 1 + Math.sin(s * Math.PI) * .35;
    bar(x, y2, h0 * 1.12 * g * jump, i === 66 && s ? '#c9472c' : s ? [C[0], C[1], '#a3dabf', C[0]][rnd(i + 300) * 4 | 0] : (window.DARK ? '#eaf1ed' : '#0f1916'), (i === 66 && s >= 1 ? (go1 ? 0 : 1) : fade) * (s ? 1 : .1));
  }
  if (sweep > 0 && sweep < 1) { bx.globalAlpha = .9; bx.fillStyle = (window.DARK ? '#eaf1ed' : '#0f1916'); bx.fillRect(side + W * sweep * 1.06, y2 - H * .72, 2, H * 1.44); }
  const N = 130, pt = i => { const u = i / N, e = clamp(go1 * 1.0), a = line(u); return [lerp(redX, a[0] * vw, e), lerp(y2 + (u - .5) * redH, a[1] * vh, e)]; };
  if (go1) { bx.lineCap = 'round'; bx.globalAlpha = 1; bx.lineWidth = lerp(w, small ? 6 : Math.max(8, vw * .0075), go1); let a = pt(0); for (let i = 1; i <= N; i++) { const b = pt(i), c = mix(RED, mood(i / N), go1); bx.strokeStyle = `rgb(${c})`; bx.beginPath(); bx.moveTo(a[0], a[1]); bx.lineTo(b[0], b[1]); bx.stroke(); a = b; }
    MARK.forEach((u, i) => { const s = still ? 1 : out(span(p, .79 + i * .05, .83 + i * .05)), a = line(u), r = (small ? 9 : Math.max(11, vw * .011)) * s; if (!s) return; bx.beginPath(); bx.arc(a[0] * vw, a[1] * vh, r, 0, 7); bx.fillStyle = '#fff'; bx.fill(); bx.lineWidth = r * .42; bx.strokeStyle = '#0f1916'; bx.stroke(); }); }
  bx.globalAlpha = 1; turns.forEach((t, i) => t.classList.toggle('on', still || p > .81 + i * .05)); if (still) return;
  calm.style.opacity = span(p, .6, .74); hA.style.opacity = 1 - span(p, .56, .62); const b = span(p, .7, .78); hB.style.opacity = b; hB.style.transform = `translate3d(0,${(1 - out(b)) * 40}px,0)`; labA.style.opacity = Math.min(fade, span(p, .14, .2)); labB.style.opacity = Math.min(fade, span(p, .3, .38));
}

/* Justtawk: the sign turns from closed to open */
const hang = $('#hang');
function shop(p, now) { const f = still ? 1 : ease(span(p, .3, .62)), z = still ? -3 : Math.sin(now / 1100) * 2.4 - 1 + clamp(vel * .5, -9, 9); hang.style.transform = `perspective(1600px) rotateZ(${z.toFixed(2)}deg) rotateY(${(f * 180).toFixed(1)}deg)`; }

/* foHRce: the badge turns at each step */
const life = $$('#life li'), lan = $('#lan'), badge = $('#badge'), bT = $('#bT'), bP = $('#bP'); let stepOn = 0;
const LIFE = ['Forms and documents, done in one place.', 'Ask for it, get an answer, see the balance.', 'Salary paid, payslip ready, leave counted.', 'Payslips, policies and leave, without waiting for HR.', 'Handover, exit steps and final pay.'];
life.forEach((l, i) => { $('button', l).onclick = () => still ? staff((i + .5) / 5, 0) : scrollTo({ top: pos.staff[0] + (.04 + (i + .5) / 5 * .92) * (pos.staff[1] - innerHeight), behavior: 'smooth' }); });
function staff(p, now) {
  const s = span(p, .04, .96) * 5, i = Math.min(4, s | 0), b = clamp(Math.round(s), 1, 4), d = s - b, T = .2; let a = 0; if (Math.abs(d) < T && !still) a = d < 0 ? (d + T) / T * 90 : (d - T) / T * 90;
  if (i !== stepOn || !life[i].classList.contains('on')) { stepOn = i; life.forEach((l, j) => { l.classList.toggle('on', j === i); l.firstChild.setAttribute('aria-pressed', j === i); }); bT.textContent = life[i].textContent; bP.textContent = LIFE[i]; }
  lan.style.transform = `rotate(${(still ? 3 : 2 + Math.sin(now / 1300) * 2 + clamp(vel * .45, -8, 8)).toFixed(2)}deg)`; badge.style.transform = `perspective(1400px) rotateY(${a.toFixed(1)}deg)`;
}

/* five discs roll into one capsule */
const cap = $('#cap'), discs = $$('b', cap), fillEl = $('#capFill'), why = $$('#why li');
function one(p) {
  if (still) { why.forEach(w => w.classList.add('on')); return; } const D = discs[0].offsetWidth;
  discs.forEach((d, i) => { const e = out(span(p, .04 + i * .09, .34 + i * .09)), l = 1 - e, dir = i % 2 ? 1 : -1, x = dir * l * vw * 1.15, y = small ? 0 : Math.sin(e * Math.PI) * -vh * .03; d.style.transform = `translate3d(${x}px,${y}px,0) rotate(${x / (Math.PI * D) * 360}deg)`; });
  const f = out(span(p, .06, .7)); fillEl.style.clipPath = small ? `inset(0 0 ${(1 - f) * 82}% 0 round 99vw)` : `inset(0 ${(1 - f) * 82}% 0 0 round 99vw)`; why.forEach((w, i) => w.classList.toggle('on', p > .52 + i * .08));
}

/* results count up once */
const nums = $$('[data-n]'); let counted = still ? 9 : 0;
if (!still) nums.forEach(n => { n.setAttribute('aria-label', n.dataset.n + '%'); });
function count(dt) { if (counted >= 1.7) return; const r = nums[0].getBoundingClientRect(); if (!counted && r.top > innerHeight * .82) { nums.forEach(n => { n.textContent = '0%'; }); return; } counted += dt; nums.forEach((n, i) => { n.textContent = Math.round(n.dataset.n * out(span(counted, i * .15, 1.3 + i * .15))) + '%'; }); }

/* measurements */
const secs = { keys: $('#keys'), xeny: $('#xeny'), hears: $('#convoze'), shop: $('#justtawk'), staff: $('#fohrce'), one: $('#one'), proof: $('#proof'), join: $('#join') }, pos = {};
let dirty = true;
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.xeny .pin').clientHeight; small = vw <= 760; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const k in secs) { const r = secs[k].getBoundingClientRect(); pos[k] = [r.top + scrollY, r.height]; }
  [dial, orb, bars].forEach(fit); turns.forEach((t, i) => { const a = line(MARK[i]); t.style.transform = `translate(${a[0] * vw}px,${a[1] * vh}px)`; });
  if (still) { drawDial(1, 0); xeny(.4, 0); hears(1); shop(1, 0); staff((stepOn + .5) / 5, 0); one(1); } dirty = true;
}
const prog = k => clamp((scrollY - pos[k][0]) / Math.max(1, pos[k][1] - innerHeight));
const near = k => scrollY + innerHeight > pos[k][0] - 50 && scrollY < pos[k][0] + pos[k][1] + 50;
function tone() { if (!pos.join) return; const y = scrollY + 45; nav.classList.toggle('on-dark', menu.hidden && ((still ? y > pos.keys[0] + vh && y < pos.xeny[0] : y < pos.xeny[0] && cur.keys > .27) || y > pos.join[0])); }

/* loop: damped progress, same feel as the other pages */
const cur = { keys: 0, xeny: 0, hears: 0, shop: 0, staff: 0, one: 0 }, ptr = { x: 0, y: 0 }, act = { keys: hero, xeny, hears, shop, staff, one };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.x = e.clientX / innerWidth * 2 - 1; ptr.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let last = performance.now(), lastY = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now; vel += ((scrollY - lastY) * .4 - vel) * (1 - Math.exp(-dt * 5)); lastY = scrollY;
  for (const n in cur) { cur[n] += (prog(n) - cur[n]) * k; if (near(n)) act[n](cur[n], now); }
  count(near('proof') ? dt : 0); tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); const root = document.documentElement.classList, id = location.hash.slice(1); if (REST[id]) { go(id, true); } lastY = scrollY;
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (REST[h]) go(h); });
  if (still) { addEventListener('scroll', tone, { passive: true }); tone(); root.add('ready', 'set'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => { root.add('ready'); setTimeout(() => root.add('set'), 1900); }));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
