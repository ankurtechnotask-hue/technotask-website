(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; tone(); };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });

/* places on the map of centres */
const merc = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360));
const at = (lat, lon) => [648 + (lon + 17.5) * 4.39 - 640, 554 - 254 * merc(lat) - 95];
const HOME = at(23.26, 77.41);

/* the story: photos gather into a world map, then into two hands */
const YEARS = [['2020', 15, '1 delivery centre'], ['2021', 1103, '5 delivery centres\n15 clients'], ['2022', 3200, '11 delivery centres\n25 clients'], ['2023', 4567, '13 delivery centres\n32 clients'], ['2024', 5200, '16+ delivery centres\n40 clients'], ['Today', 5500, '20+ delivery centres\n40+ clients']];
const N = 5500, HERO = 15, FACES = 63, M = WORLD.length / 3, SN = SLOTS.length / 3, cv = $('#dots');
const jit = Float32Array.from({ length: M }, Math.random), buf = new Float32Array(M * 5);
const RGB = [[109, 190, 116], [95, 181, 148], [190, 235, 215], [234, 235, 227]];
/* photos are drawn on the graphics card, with a plain canvas as fallback */
const vec = c => `vec3(${c.map(v => (v / 255).toFixed(3))})`, sheet = new Image(); let sheetOn = false;
const GO = { alpha: true, antialias: false }, gl2 = cv.getContext('webgl2', GO), gl = gl2 || cv.getContext('webgl', GO); let cx, uSize;
if (gl) {
  const pr = gl.createProgram(), sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); };
  sh(gl.VERTEX_SHADER, `attribute vec4 a;attribute float k;uniform vec2 u;varying vec4 c;varying float z;varying vec2 cell;
    void main(){gl_Position=vec4(a.x/u.x*2.-1.,1.-a.y/u.y*2.,0,1);z=a.z+1.;gl_PointSize=z;float f=mod(k,64.),q=floor(k/64.+.001);cell=vec2(mod(f,8.),floor(f/8.+.01));
    c=vec4(q<.5?${vec(RGB[0])}:q<1.5?${vec(RGB[1])}:q<2.5?${vec(RGB[2])}:${vec(RGB[3])},a.w);}`);
  sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 c;varying float z;varying vec2 cell;uniform sampler2D s;
    void main(){float d=length(gl_PointCoord-.5)*z;float o=c.a*clamp(z*.5-d,0.,1.);vec4 t=texture2D(s,(cell+clamp(gl_PointCoord,.01,.99))*.125);gl_FragColor=vec4(c.rgb*(1.-t.a)+t.rgb,1.)*o;}`);
  gl.bindAttribLocation(pr, 0, 'a'); gl.bindAttribLocation(pr, 1, 'k'); gl.linkProgram(pr); gl.useProgram(pr); uSize = gl.getUniformLocation(pr, 'u');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
} else cx = cv.getContext('2d');
sheet.onload = () => {
  if (gl) { gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet); if (gl2) gl.generateMipmap(gl.TEXTURE_2D); else for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); }
  sheetOn = true; if (!still) born = performance.now(); else if (vw) drawPhotos(1, 0, 0, 0);
};
sheet.src = 'assets/about/faces-global.webp';
function paint(n) {
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); if (!n) return; gl.uniform2f(uSize, cv.width, cv.height); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, n * 5)); gl.drawArrays(gl.POINTS, 0, n); return; }
  cx.clearRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < n * 5; i += 5) {
    const x = buf[i], y = buf[i + 1], s = buf[i + 2], f = buf[i + 4] % 64; if (s < .5) continue;
    cx.save(); cx.globalAlpha = buf[i + 3]; cx.fillStyle = `rgb(${RGB[buf[i + 4] >> 6]})`; cx.beginPath(); cx.arc(x, y, s / 2, 0, 7); cx.fill();
    if (s > 8) { cx.clip(); cx.drawImage(sheet, f % 8 * 384, (f >> 3) * 384, 384, 384, x - s / 2, y - s / 2, s, s); } cx.restore();
  }
}
/* where the 15 photos sit at the start: x, y (share of screen), size (share of height), strength */
const WIDE = [[.09, .27, .155, 1], [.235, .2, .075, .6], [.215, .47, .115, 1], [.07, .56, .085, .55], [.33, .66, .15, 1], [.18, .73, .1, 1], [.44, .83, .09, .6], [.5, .57, .115, 1], [.585, .82, .13, 1], [.665, .6, .085, .55], [.785, .47, .1, 1], [.765, .77, .145, 1], [.91, .27, .155, 1], [.775, .2, .07, .6], [.92, .62, .11, 1]];
const TALL = [[.2, .4, .105, 1], [.5, .37, .068, .6], [.8, .41, .115, 1], [.38, .49, .072, 1], [.61, .485, .085, 1], [.13, .54, .062, .55], [.88, .555, .068, .6], [.27, .615, .115, 1], [.52, .585, .068, 1], [.74, .645, .1, 1], [.09, .695, .056, .6], [.47, .7, .082, 1], [.91, .74, .06, .55], [.24, .765, .078, 1], [.67, .77, .09, 1]];
/* the same 15 after the page turns dark, kept clear of the year on the left */
const WAIT = [[.5, .18, .111], [.633, .17, .102], [.726, .22, .1], [.934, .2, .091], [.597, .355, .1], [.816, .378, .109], [.458, .44, .111], [.715, .506, .089], [.93, .47, .089], [.564, .618, .089], [.82, .672, .111], [.451, .75, .111], [.569, .76, .091], [.688, .735, .1], [.927, .755, .102]];
const REST = (() => { const free = WAIT.slice(); return WIDE.map(o => { let b = 0, m = 9; free.forEach((f, j) => { const d = Math.hypot((f[0] - o[0]) * 1.6, f[1] - o[1]); if (d < m) { m = d; b = j; } }); return free.splice(b, 1)[0]; }); })();
let vw, vh, small, dpr, box = {}, born = 0;
/* the view of the map: fixed on wide screens, starts close on India on a phone */
const BX = 1065, BY = 448;
function camera(e) {
  const z1 = small ? vw * .97 / 1518 : Math.min(vw * .885 / 1518, vh * .78 / 836), z0 = small ? vw * .0019 : z1;
  const ex = small ? vw / 2 + (BX - 764) * z1 : vw * .985 - (1523 - BX) * z1, ey = small ? vh * .58 + (BY - 423) * z1 : Math.max(vh * .102 + (BY - 5) * z1, vh * .42 + (BY - 423) * z1);
  return [z0 * Math.pow(z1 / z0, e), small ? lerp(vw * .5, ex, e) : ex, small ? lerp(vh * .6, ey, e) : ey];
}
function countAt(p) { const q = span(p, .15, .58) * 5, i = Math.min(4, q | 0); return [lerp(YEARS[i][1], YEARS[i + 1][1], ease(span(q - i, .4, .95))), q - i > .67 ? i + 1 : i, q / 5]; }
function drawPhotos(p, now, mx, my) {
  if (!sheetOn) return paint(0);
  const [count] = countAt(p - .035), g = ease(span(p, .05, .14)), fly = span(p, .16, .232), m = span(p, .77, .93), [z, bx, by] = camera(ease(span(p, .2, .43)));
  const hK = (small ? vw * 1.9 : vw * 1.08) / 1280, start = small ? TALL : WIDE, rest = small ? TALL : REST, lift = v => small && vh < 740 ? .36 + (v - .36) * .87 : v, soft = 26, unit = small ? vh : Math.min(vh, vw * .66), show = HERO + (M - HERO + soft) * span(count, 15, N); let q = 0;
  for (let i = M - 1; i >= 0; i--) {
    const hero = i < HERO, wx = WORLD[i * 3] - BX, wy = WORLD[i * 3 + 1] - BY, ws = WORLD[i * 3 + 2] * 2 * z; let x = bx + wx * z - mx * 5, y = by + wy * z - my * 4, s = ws, a = 1;
    if (hero) {
      const o = start[i], r = rest[i], b = still ? 1 : out(clamp((now - born - 350 - i * 85) / 800)), e = ease(clamp(fly * 1.5 - i * .035)); if (!b) continue;
      const bob = still ? 0 : Math.sin(now / 1500 + i * 2.1) * vh * .007, deep = o[2] * 170;
      const hx = lerp(o[0], r[0], g) * vw - mx * deep, hy = lerp(lift(o[1]), lift(r[1]) + (small && vh < 740 ? .11 : 0), g) * vh - my * deep * .7 + bob, hs = lerp(o[2], r[2], g) * unit * b;
      x = lerp(hx, x, e); y = lerp(hy, y, e) - Math.sin(e * Math.PI) * vh * .05; s = lerp(hs, ws, e); a = lerp(o[3] * b, 1, g);
    } else {
      const e = clamp((show - i) / soft); if (!e) continue;
      const k = 1 - out(e), d = Math.hypot(wx, wy) || 1, far = vh * (.07 + jit[i] * .09); x += (wx / d + (jit[i] - .5) * .8) * far * k; y += (wy / d - .3) * far * k; s *= .35 + .65 * out(e); a = Math.min(1, e * 1.6);
    }
    if (m) {
      const t = ease(clamp(m * 1.6 - jit[i] * .6)), slot = i < SN, j = (slot ? i : i % SN) * 3, tx = SLOTS[j], ty = SLOTS[j + 1], side = tx < 640 ? 1 : -1;
      const swirl = Math.sin(t * Math.PI) * (jit[i] - .5) * vh * .4, float = still ? 0 : Math.sin(now / 1300 + tx * .012) * 2.5;
      x = lerp(x, vw / 2 + (tx - 640) * hK + side * mx * 12, t) + swirl * .6; y = lerp(y, vh * .6 + (ty - 475) * hK + side * my * 9 + float, t) + swirl; s = lerp(s, slot ? SLOTS[j + 2] * 2 * hK : 0, t); if (s < .6) continue;
    }
    buf[q++] = x * dpr; buf[q++] = y * dpr; buf[q++] = s * dpr; buf[q++] = a; buf[q++] = i % FACES + 64 * ((i * 7 + (i / FACES | 0)) & 3);
  }
  paint(q / 5);
}
const spots = $('#spots'), marks = $$('i', spots), note = $('#note');
function place() { const [z, bx, by] = camera(1); [[1065, 448], [862, 414], [968, 438]].forEach(([x, y], i) => { marks[i].style.transform = `translate(${bx + (x - BX) * z}px,${by + (y - BY) * z}px)`; }); }
const open = $('#open'), night = $('#night'), stat = $('#stat'), end = $('#end'), years = $('#years'), bar = $('#bar'), ticks = $$('span', years);
let shown = -1;
function crowd(p, now, mx, my) {
  const o = span(p, .03, .09), n = ease(span(p, .05, .13)), q = span(p, .13, .17), gone = span(p, .76, .8), fin = span(p, .87, .94);
  open.style.opacity = 1 - o; open.style.transform = `translate3d(0,${-o * 70}px,0)`;
  night.style.transform = `translate3d(0,${(1 - n) * (vh + 16)}px,0)`;
  stat.style.opacity = Math.min(q, 1 - gone); stat.style.transform = `translate3d(0,${(1 - out(q)) * 60 - gone * 50}px,0)`;
  end.style.opacity = fin; end.style.transform = `translate3d(0,${(1 - out(fin)) * 60}px,0)`; years.style.opacity = q;
  const [c, y, k] = countAt(p); bar.style.transform = `scaleX(${k})`;
  if (y !== shown) { shown = y; $('#sYear').textContent = YEARS[y][0]; $('#sMore').textContent = YEARS[y][2]; ticks.forEach((t, i) => t.classList.toggle('on', i === y)); }
  $('#sPeople').textContent = `${Math.round(c).toLocaleString('en-US')}${c >= N ? '+' : ''} people`;
  const lit = span(p, .59, .63) * (1 - span(p, .755, .78)); spots.style.opacity = lit; spots.style.setProperty('--pop', out(lit)); note.style.opacity = Math.max(1 - o, fin); note.classList.toggle('lite', p > .5);
  drawPhotos(p, now, mx, my);
}

/* statement darkens word by word */
const line = $('#line'), aims = $$('#aims>div'); let words = [];
if (!still) { const t = line.textContent; line.setAttribute('aria-label', t); line.innerHTML = t.split(' ').map(w => `<span aria-hidden="true">${w}</span>`).join(' '); words = $$('span', line); }
function stand(p) {
  words.forEach((w, i) => { w.style.opacity = lerp(.2, 1, span(p * 1.5, i / words.length, (i + 2) / words.length)); });
  aims.forEach((a, i) => { const t = out(span(p, .55 + i * .1, .8 + i * .1)); a.style.opacity = t; a.style.transform = `translate3d(0,${(1 - t) * 70}px,0)`; });
}

/* portrait follows the pointer over the team list */
const peek = $('#peek'), trio = $$('#trio li'), certs = $$('.cert'), ct = certs.map(() => 0), quote = $('#quote');
const faces = {};
$('#list').addEventListener('pointerover', e => {
  const li = e.target.closest('li'); if (!li || e.pointerType !== 'mouse') return;
  const src = $('img', li).getAttribute('src'); if (!faces[src]) { faces[src] = new Image(); faces[src].src = src; faces[src].alt = ''; }
  peek.replaceChildren(faces[src]); peek.classList.add('on');
});
$('#list').addEventListener('pointerleave', () => peek.classList.remove('on'));

/* map */
const land = $('#land'), lx = land.getContext('2d'), map = $('#map'), MW = 896, MH = 744;
[[23.26, 77.41, 'India', 'main'], [30.04, 31.24, 'Cairo', 'main left'], [25.2, 55.27, 'UAE', 'main down'], [21.2, 81.4], [9.93, 76.27], [12.3, 76.64], [21.25, 81.63], [21.1, 81.03], [19.2, 72.98], [16.5, 80.65]].forEach(([a, o, n, c], i) => {
  const [x, y] = at(a, o), d = document.createElement('i'); d.className = 'pin ' + (c || ''); d.style.cssText = `left:${x / MW * 100}%;top:${y / MH * 100}%;transition-delay:${.3 + i * .16}s`; if (n) d.innerHTML = `<b>${n}</b>`; map.append(d);
});
let mapT = still ? 1 : 0, mapOn = false;
addEventListener('themechange', () => { if (mapT) drawMap(mapT); });
function drawMap(t) {
  const k = land.width / MW; lx.clearRect(0, 0, land.width, land.height); lx.fillStyle = window.DARK ? '#48695b' : '#a3c1b3';
  for (let i = 0; i < LAND.length; i += 2) {
    const x = LAND[i], y = LAND[i + 1], e = out(clamp(t * 2.2 - Math.hypot(x - HOME[0], y - HOME[1]) / 700)); if (!e) continue;
    lx.beginPath(); lx.arc(x * k, y * k, 3.3 * k * e, 0, 7); lx.fill();
  }
}

/* measurements */
const secs = { crowd: $('#crowd'), stand: $('#stand'), founders: $('#founders'), where: $('#presence'), certs: $('#certifications'), words: $('#clients'), join: $('#join') };
let dirty = true;
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.crowd-pin').clientHeight; small = vw <= 760; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const k in secs) { const r = secs[k].getBoundingClientRect(); box[k] = [r.top + scrollY, r.height]; }
  const w = Math.round(vw * dpr), h = Math.round(vh * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const lw = Math.round(map.clientWidth * dpr); if (land.width !== lw) { land.width = lw; land.height = Math.round(lw * MH / MW); if (mapT) drawMap(mapT); }
  place();
  if (still) { drawPhotos(1, 0, 0, 0); drawMap(1); } dirty = true;
}
const prog = k => clamp((scrollY - box[k][0]) / Math.max(1, box[k][1] - innerHeight));
const near = k => scrollY + innerHeight > box[k][0] - 50 && scrollY < box[k][0] + box[k][1] + 50;
function tone() { if (!box.join) return; const p = still ? 1 : cur.crowd, y = scrollY + 45; nav.classList.toggle('on-dark', menu.hidden && ((y < box.crowd[0] + box.crowd[1] - (still ? $('.story').offsetHeight : 0) && p > .125) || y > box.join[0])); }

/* loop: damped progress, same feel as the homepage */
const cur = { crowd: 0, stand: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0, px: 0, py: 0, cx: 0, cy: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.cx = e.clientX; ptr.cy = e.clientY; ptr.tx = e.clientX / vw * 2 - 1; ptr.ty = e.clientY / vh * 2 - 1; } }, { passive: true });
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now;
  for (const n in cur) cur[n] += (prog(n) - cur[n]) * k;
  ptr.x += (ptr.tx - ptr.x) * k * .6; ptr.y += (ptr.ty - ptr.y) * k * .6; ptr.px += (ptr.cx - ptr.px) * k; ptr.py += (ptr.cy - ptr.py) * k;
  if (near('crowd')) crowd(cur.crowd, now, ptr.x, ptr.y);
  if (near('stand')) stand(cur.stand);
  if (near('founders') && !small) { const q = (scrollY + innerHeight - box.founders[0]) / (innerHeight + box.founders[1]) - .5; trio.forEach((l, i) => { l.style.transform = `translate3d(0,${[-40, -150, 60][i] * q}px,0)`; }); }
  else if (small) trio.forEach(l => { l.style.transform = ''; });
  peek.style.transform = `translate3d(${Math.min(ptr.px + 40, vw - peek.offsetWidth - 20)}px,${clamp(ptr.py - peek.offsetHeight * .55, 80, innerHeight - peek.offsetHeight - 12)}px,0) rotate(${clamp((ptr.cx - ptr.px) * .03, -8, 8) + 2}deg)`;
  if (near('where')) { const r = map.getBoundingClientRect(); if (r.top < innerHeight * .75) { if (!mapOn) { mapOn = true; map.classList.add('lit'); } if (mapT < 1) { mapT = Math.min(1, mapT + dt / 1.8); drawMap(mapT); } } }
  if (near('certs')) certs.forEach((c, i) => { const y = c.parentElement.getBoundingClientRect().top + c.offsetTop - c.parentElement.offsetTop; ct[i] += (span(innerHeight - y, innerHeight * .04, innerHeight * .42) - ct[i]) * k * .6; const e = ease(ct[i]); c.style.transform = `translate3d(${(i % 2 ? 1 : -1) * (1 - e) * 110}%,0,0)`; c.classList.toggle('in', e > .93); });
  if (near('words')) { const p = prog('words'); quote.style.transform = `translate3d(0,${-p * 60}px,0) scale(${1 - p * .05})`; }
  tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); born = performance.now();
  if (still) { map.classList.add('lit'); certs.forEach(c => c.classList.add('in')); addEventListener('scroll', tone, { passive: true }); tone(); document.documentElement.classList.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
