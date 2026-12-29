(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const keys = (v, k) => { for (let i = 1; i < k.length; i++) if (v < k[i][0]) return lerp(k[i - 1][1], k[i][1], span(v, k[i - 1][0], k[i][0])); return k[k.length - 1][1]; };

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; tone(); };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });

let vw = 0, vh, small, tall, cab, edge, sy = 0, vel = 0;
const names = ['hang', 'need', 'floor', 'jobs', 'board', 'apply'], sec = {}, pos = {}, W = {};
names.forEach(n => { sec[n] = $('#' + n); const s = $('.wire', sec[n]); W[n] = { s, a: $('.w0', s), b: $('.w1', s), plug: $('.plug', s) }; });

/* the cable: a list of points, drawn up to any share of its length, with the plug on its tip */
const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
function sample(d) { probe.setAttribute('d', d); const L = probe.getTotalLength(), n = Math.max(2, Math.ceil(L / 3)), P = []; for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(L * i / n); P.push([p.x, p.y]); } return P; }
function draw(w, P, f, plug = f < 1, ang) {
  const m = clamp(f) * (P.length - 1), n = m | 0; if (m < 1) { w.s.style.visibility = 'hidden'; return; } w.s.style.visibility = '';
  let d = 'M' + P[0][0].toFixed(1) + ' ' + P[0][1].toFixed(1); for (let i = 1; i <= n; i++) d += 'L' + P[i][0].toFixed(1) + ' ' + P[i][1].toFixed(1);
  let t = P[n]; if (n < P.length - 1) { const q = P[n + 1], u = m - n; t = [lerp(t[0], q[0], u), lerp(t[1], q[1], u)]; d += 'L' + t[0].toFixed(1) + ' ' + t[1].toFixed(1); }
  w.a.setAttribute('d', d); w.b.setAttribute('d', d); w.plug.style.visibility = plug ? 'visible' : 'hidden';
  if (plug) { const b = P[Math.max(0, n - 4)]; if (ang === undefined) ang = Math.atan2(t[1] - b[1], t[0] - b[0]) * 180 / Math.PI; w.plug.setAttribute('transform', `translate(${t[0].toFixed(1)} ${t[1].toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${(cab * 1.55).toFixed(2)})`); }
}
const cubic = (a, b, c, d, n = 60) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.push([0, 1].map(j => k[0] * a[j] + k[1] * b[j] + k[2] * c[j] + k[3] * d[j])); } return P; };

/* 1. the headset hangs, sways and lets its cable down */
const hs = $('#hs'); let hsBox, born = 0, sway = 0, swayV = 0;
function hang(p, now, dt) {
  const g = still ? 1 : born ? clamp((now - born) / 1500) : 0, drop = 1 - out(g), t = still ? 0 : now / 1000;
  const want = ptr.x * 7 + vel * .12 + Math.sin(t * .9) * 1.3; swayV += ((want - sway) * 26 - swayV * 4.2) * dt; sway = clamp(sway + swayV * dt, -16, 16);
  const a = still ? 0 : sway + (1 - g) * -14, y = -drop * vh * .95 - p * vh * .05; hs.style.transform = `translate3d(0,${y.toFixed(1)}px,0) rotate(${a.toFixed(2)}deg)`;
  const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), dx = hsBox.dx, dy = hsBox.dy, x = hsBox.px + dx * c - dy * s, yy = hsBox.py + y + dx * s + dy * c, X = small ? edge : vw * .8;
  const P = cubic([x, yy], [x - s * vh * .16, yy + vh * .16], [X, vh - vh * (small ? .16 : .1)], [X, vh + 20]); draw(W.hang, P, still ? 1 : ease(clamp((now - born - 500) / 1500)));
}

/* 2. the cable becomes a voice, louder when the mouse moves */
const three = $$('#three>div'); let base2 = [], loud = 0;
function need(p, now) {
  const f = still ? 1 : keys(p, [[0, 0], [.34, .3], [.66, .74], [.96, 1]]), t = still ? 1.2 : now / 1000, amp = vh * (small ? .075 : .125) * (still ? 1 : .72 + Math.min(.5, loud)), [x0, x1, ym] = base2.span;
  const P = base2.map(q => { if (Math.abs(q[1] - ym) > .6 || q[0] < x0 || q[0] > x1) return q; const u = (q[0] - x0) / (x1 - x0), e = Math.sin(u * Math.PI) ** 1.3, k = small ? .62 : 1; return [q[0], ym + Math.sin(u * 78 * k + t * 3.4) * (.55 + .45 * Math.sin(u * 17 * k - t * 1.7)) * amp * e]; });
  draw(W.need, P, f); three.forEach((e, i) => e.classList.toggle('on', still || p > .4 + i * .09));
}

/* 3. the cable frames the photo */
const photo = $('#photo'), pic = $('img', photo); let base3 = [], cut3 = [.3, .8];
function floor(p) {
  const f = still ? 1 : keys(p, [[0, 0], [.3, cut3[0]], [.72, cut3[1]], [.97, 1]]), o = still ? 1 : ease(span(p, .3, .62));
  draw(W.floor, base3, f); photo.style.clipPath = o < 1 ? `inset(${((1 - o) * 100).toFixed(2)}% 0 0 0 round ${getRound}px)` : ''; pic.style.transform = `scale(${lerp(1.16, 1.02, still ? 1 : span(p, .3, 1)).toFixed(4)}) translate3d(0,${still ? 0 : (lerp(-2.5, 1, p)).toFixed(2)}%,0)`;
}
let getRound = 24;

/* 4. one job after another */
const steps = $$('#steps li'), NS = 'http://www.w3.org/2000/svg'; let base4 = [], at4 = [];
const nodes = steps.map(() => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'node'); W.jobs.s.insertBefore(c, W.jobs.plug); return c; });
function jobs(p) {
  const f = still ? 1 : keys(p, [[0, 0], [.3, at4[0]], [.8, at4[3]], [.97, 1]]); draw(W.jobs, base4, f);
  nodes.forEach((n, i) => { const on = still || f >= at4[i] - .002; n.classList.toggle('on', on); n.style.visibility = on ? 'visible' : 'hidden'; steps[i].classList.toggle('on', on); });
}

/* 5. the switchboard: a click moves the plug */
const holes = $$('#holes button'), to = $('#to'), where = $('#where'); let city = 4, lane = 0, holeAt = [], tip = null, tipV = [0, 0];
function setCity(i, user) { city = i; holes.forEach((h, j) => h.setAttribute('aria-pressed', j === i)); const n = holes[i].textContent; to.textContent = 'Jobs in ' + n; if (user) where.textContent = n; if (still && vw) board(1, 0, 0); }
holes.forEach((h, i) => { h.onclick = () => setCity(i, true); });
function board(p, now, dt) {
  const inn = still || (p > .3 && p < .9), leave = !still && p >= .9, h = holeAt[city], X = edge, l = cab * 3.2;
  const goal = inn ? h : leave ? [X, vh + 60] : [X, keys(p, [[0, -30], [.3, vh * .42]])];
  if (!tip) tip = [...goal]; if (still) tip = [...goal]; else for (let i = 0; i < 2; i++) { const k = inn ? 90 : 60; tipV[i] += ((goal[i] - tip[i]) * k - tipV[i] * 15) * dt; tip[i] += tipV[i] * dt; }
  const d = inn ? Math.hypot(tip[0] - h[0], tip[1] - h[1]) : 999, on = inn && d < 26; holes.forEach((b, i) => b.classList.toggle('on', on && i === city));
  const away = clamp((X - tip[0]) / (vw * .05)), ang = lerp(90, 148, away) * Math.PI / 180, u = [Math.cos(ang), Math.sin(ang)], e = [tip[0] - u[0] * l, tip[1] - u[1] * l], q = Math.max(vh * .1, Math.abs(X - tip[0]) * .5);
  const A = cubic([X, -20], [X, Math.max(vh * .12, e[1] * .55)], [e[0] - u[0] * q, e[1] - u[1] * q], e, 90), s = ease(away);
  if (s) { /* run down the edge, then along the free lane above the socket, so no name is covered */
    const y = tip[1] - lane, R = Math.min(small ? 12 : vw * .03, (X - tip[0]) * .4), k = Math.min(e[0] + l * .9, X - R), B = sample(`M${X} -20V${y - R}Q${X} ${y} ${X - R} ${y}H${k}Q${lerp(k, e[0], .55)} ${y} ${e[0]} ${e[1]}`), n = B.length - 1;
    A.forEach((a, i) => { const j = i / 90 * n, m = Math.min(n - 1, j | 0), v = j - m; a[0] = lerp(a[0], lerp(B[m][0], B[m + 1][0], v), s); a[1] = lerp(a[1], lerp(B[m][1], B[m + 1][1], v), s); }); }
  draw(W.board, A, 1, true, ang * 180 / Math.PI);
}

/* 6. the cable ends in Apply */
const rows = $$('#rows li'); let row = 0, rowAt = [], tipR = null, vR = 0;
const setRow = i => { row = i; rows.forEach((r, j) => r.classList.toggle('on', j === i)); if (still) apply(1, 0, 0); };
rows.forEach((r, i) => { r.onpointerenter = e => { if (e.pointerType === 'mouse') setRow(i); }; r.onclick = () => setRow(i); $('a', r).onfocus = () => setRow(i); });
function apply(p, now, dt) {
  const g = rowAt[row]; if (tipR === null || still) tipR = g[1]; else { vR += ((g[1] - tipR) * 120 - vR * 17) * dt; tipR += vR * dt; }
  const l = cab * 3.2 * 1.55 * .66, X = edge, y = tipR; let P;
  if (small) { const x = g[2] + l; P = [[X, -20], [X, y - 26], ...cubic([X, y - 26], [X, y], [X, y], [x, y], 14)]; const Q = []; for (let i = 0; i <= 80; i++) Q.push([X, lerp(-20, y - 26, i / 80)]); P = Q.concat(P.slice(2)); }
  else { const x = g[0] - l, ya = Math.max(vh * .21, 150), L = x - vw * .11, m = vw * .045; P = cubic([X, -20], [X, ya], [X, ya], [X - m * 2, ya], 30).concat(cubic([X - m * 2, ya], [L - m, ya], [L - m, y], [x, y], 70)); }
  const f = still ? 1 : keys(p, [[0, 0], [.42, .4], [.8, 1]]); draw(W.apply, P, f, true, f > .985 ? (small ? 180 : 0) : undefined); rows.forEach((r, i) => r.classList.toggle('live', i === row && f > .985 && Math.abs(g[1] - y) < 5));
}

/* a click on a job, or on the city, goes to the Apply rows */
const goApply = i => { if (i >= 0) setRow(i); scrollTo({ top: pos.apply[0] + (still ? 0 : (pos.apply[1] - innerHeight)), behavior: still ? 'instant' : 'smooth' }); };
document.addEventListener('click', e => { const a = e.target.closest('a[href="#apply"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (a === to) where.textContent = holes[city].textContent; goApply(steps.findIndex(s => s.contains(a))); });

/* measurements */
let dirty = true;
const box = (el, pin) => { const a = el.getBoundingClientRect(), b = pin.getBoundingClientRect(); return { l: a.left - b.left, t: a.top - b.top, r: a.right - b.left, b: a.bottom - b.top, w: a.width, h: a.height }; };
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.need .pin').clientHeight; small = vw <= 760; tall = !small && vw <= vh; cab = clamp(vw * .0092, 6.5, 19); edge = small ? vw - 9 : vw * .984; const e0 = vw - edge;
  names.forEach(k => { const r = sec[k].getBoundingClientRect(); pos[k] = [r.top + scrollY, r.height]; W[k].a.style.strokeWidth = cab; W[k].b.style.strokeWidth = cab * .24; W[k].b.style.transform = `translate(${-cab * .2}px,${-cab * .2}px)`; });
  { const s = getComputedStyle(hs), w = parseFloat(s.width), hh = w * 46 / 44, L = parseFloat(s.left) + parseFloat(s.marginLeft), T = parseFloat(s.top), u = w / 44; hsBox = { px: L + w / 2, py: T + hh * .06, dx: 14.4 * u, dy: 36.6 * u - hh * .06 }; }
  /* voice */
  const ym = vh * (small ? .42 : tall ? .46 : .53), a = small ? edge : vw * .8, b = e0, r = small ? 34 : vw * .06; base2 = sample(`M${a} -20V${ym - r}Q${a} ${ym} ${a - r} ${ym}H${b + r * .6}Q${b} ${ym} ${b} ${ym + r * .6}V${vh + 20}`); base2.span = [b + r * .8, a - r * 1.1, ym];
  /* frame */
  const F = box(photo, $('.floor .pin')), m = small ? 13 : vw * .026, q = small ? 20 : vw * .034, l = F.l - m, R = F.r + m, t = F.t - m, B = F.b + m, x3 = vw * .34; getRound = parseFloat(getComputedStyle(photo).borderRadius) || 24;
  const head = `M${b} -20V${B - q * 2}Q${b} ${B} ${b + q * (small ? 1 : 2.6)} ${B}H${R - q}Q${R} ${B} ${R} ${B - q}`, ring = `${head}V${t + q}Q${R} ${t} ${R - q} ${t}H${l + q}Q${l} ${t} ${l} ${t + q}V${B - q}`; probe.setAttribute('d', head); const h1 = probe.getTotalLength(); probe.setAttribute('d', ring); const h2 = probe.getTotalLength(), full = `${ring}C${l} ${B + (vh - B) * .5} ${x3} ${B + (vh - B) * .4} ${x3} ${vh + 20}`; probe.setAttribute('d', full); const h3 = probe.getTotalLength(); cut3 = [h1 / h3, h2 / h3]; base3 = sample(full);
  /* jobs */
  const N = (small ? [[.115, .22], [.115, .355], [.115, .49], [.115, .625]] : [[.16, .55], [.39, .37], [.61, .55], [.84, .37]]).map(([x, y]) => [x * vw, y * vh]); let d;
  if (small) d = `M${x3} -20C${x3} ${vh * .12} ${N[0][0]} ${vh * .1} ${N[0][0]} ${N[0][1]}` + N.slice(1).map((n, i) => `C${n[0] + (i % 2 ? -1 : 1) * 24} ${lerp(N[i][1], n[1], .33)} ${n[0] + (i % 2 ? -1 : 1) * 24} ${lerp(N[i][1], n[1], .67)} ${n[0]} ${n[1]}`).join('') + `C${N[3][0]} ${vh * .76} ${edge} ${vh * .68} ${edge} ${vh * .84}V${vh + 20}`;
  else d = `M${x3} -20C${x3} ${vh * .2} ${vw * .035} ${vh * .2} ${vw * .035} ${vh * .4}C${vw * .035} ${vh * .5} ${vw * .09} ${N[0][1]} ${N[0][0]} ${N[0][1]}` + N.slice(1).map((n, i) => { const c = (N[i][0] + n[0]) / 2; return `C${c} ${N[i][1]} ${c} ${n[1]} ${n[0]} ${n[1]}`; }).join('') + `C${vw * .94} ${N[3][1]} ${edge} ${vh * .44} ${edge} ${vh * .62}V${vh + 20}`;
  base4 = sample(d); at4 = N.map(n => { let bi = 0, bd = 1e9; base4.forEach((c, i) => { const z = Math.hypot(c[0] - n[0], c[1] - n[1]); if (z < bd) { bd = z; bi = i; } }); return bi / (base4.length - 1); });
  const nr = cab * (small ? 1.75 : 2); N.forEach((n, i) => { nodes[i].setAttribute('cx', n[0]); nodes[i].setAttribute('cy', n[1]); nodes[i].setAttribute('r', nr); nodes[i].style.strokeWidth = cab; const up = !small && i % 2 === 1; steps[i].classList.toggle('up', up); steps[i].style.left = (small ? n[0] + 48 : n[0]) + 'px'; steps[i].style.top = (small ? n[1] : n[1] + (up ? -1 : 1) * (nr + cab + 8)) + 'px'; });
  /* sockets and rows */
  const bp = $('.board .pin'), ap = $('.apply .pin'); holeAt = holes.map(h => { const c = box($('i', h), bp); return [(c.l + c.r) / 2, (c.t + c.b) / 2]; }); { const c = box($('i', holes[0]), bp), b = box($('span', holes[0]), bp), n = small ? 3 : 5; lane = (c.h / 2 + holeAt[n][1] - b.b) / 2; } rowAt = rows.map(h => { const c = box($('a', h), ap); return [c.l, (c.t + c.b) / 2, c.r]; }); tip = null; tipR = null;
  if (still) { hang(0, 0, 0); need(1, 0); floor(1); jobs(1); board(1, 0, 0); apply(1, 0, 0); } dirty = true;
}
/* progress counts from the moment a scene enters, so the cable flows over the edge between two scenes */
const prog = k => k === 'hang' ? clamp(scrollY / Math.max(1, pos.hang[1] - innerHeight)) : clamp((scrollY - pos[k][0] + innerHeight) / pos[k][1]);
const near = k => scrollY + innerHeight > pos[k][0] - 30 && scrollY < pos[k][0] + pos[k][1] + 30;
function tone() { if (!pos.apply) return; const y = scrollY + 45, end = pos.apply[0] + pos.apply[1]; nav.classList.toggle('on-dark', menu.hidden && ((y > pos.board[0] && y < pos.apply[0]) || y > end)); }

/* loop: damped progress, same feel as the other pages */
const cur = {}, act = { hang, need, floor, jobs, board, apply }, ptr = { x: 0, y: 0 }, aim = { x: 0, y: 0 }; names.forEach(n => { cur[n] = 0; });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; loud = Math.min(.6, loud + Math.hypot(e.movementX, e.movementY) * .004); } }, { passive: true });
let last = performance.now(), lastY = 0;
function frame(now) {
  const dt = Math.min(.033, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now; vel += ((scrollY - lastY) * .4 - vel) * (1 - Math.exp(-dt * 5)); lastY = scrollY; ptr.x += (aim.x - ptr.x) * .07; loud *= Math.exp(-dt * 1.6);
  for (const n of names) { cur[n] += (prog(n) - cur[n]) * k; if (near(n)) act[n](cur[n], now, dt); }
  tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  setCity(4); rows[0].classList.add('on'); measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); const root = document.documentElement.classList;
  if (location.hash === '#apply') { const g = () => requestAnimationFrame(() => { measure(); scrollTo({ top: pos.apply[0] + (still ? 0 : pos.apply[1] - innerHeight), behavior: 'instant' }); }); document.readyState === 'complete' ? g() : addEventListener('load', g, { once: true }); }
  lastY = scrollY;
  if (still) { addEventListener('scroll', tone, { passive: true }); tone(); root.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => { root.add('ready'); born = performance.now(); }));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
