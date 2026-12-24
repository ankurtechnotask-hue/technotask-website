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

/* the story: one dot is one person */
const YEARS = [['2020', 15, '1 delivery centre'], ['2021', 1103, '5 delivery centres\n15 clients'], ['2022', 3200, '11 delivery centres\n25 clients'], ['2023', 4567, '13 delivery centres\n32 clients'], ['2024', 5200, '16+ delivery centres\n40 clients'], ['Today', 5500, '20+ delivery centres\n40+ clients']];
const N = 5500, GA = Math.PI * (3 - Math.sqrt(5)), cv = $('#dots');
const ux = new Float32Array(N), uy = new Float32Array(N), rt = new Float32Array(N), jit = new Float32Array(N), hx = new Float32Array(N), hy = new Float32Array(N);
for (let i = 0; i < N; i++) { ux[i] = Math.cos(i * GA); uy[i] = Math.sin(i * GA); rt[i] = Math.sqrt(i + .5); jit[i] = Math.random(); }
/* dots are drawn on the graphics card, with a plain canvas as fallback */
const RGB = [[109, 190, 116], [95, 181, 148], [190, 235, 215], [255, 255, 255]], buf = new Float32Array(N * 5);
const gl = cv.getContext('webgl', { alpha: true, antialias: false }); let cx, uSize;
if (gl) {
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `attribute vec4 a;attribute float k;uniform vec2 u;varying vec4 c;varying float z;
    void main(){gl_Position=vec4(a.x/u.x*2.-1.,1.-a.y/u.y*2.,0,1);z=a.z+1.;gl_PointSize=z;vec3 q=k<.5?vec3(${RGB[0].map(v => (v / 255).toFixed(3))}):k<1.5?vec3(${RGB[1].map(v => (v / 255).toFixed(3))}):k<2.5?vec3(${RGB[2].map(v => (v / 255).toFixed(3))}):vec3(1.);c=vec4(q,a.w);}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision mediump float;varying vec4 c;varying float z;void main(){float d=length(gl_PointCoord-.5)*z;float o=c.a*clamp(z*.5-d,0.,1.);gl_FragColor=vec4(c.rgb*o,o);}`));
  gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);
  const a = gl.getAttribLocation(pr, 'a'), k = gl.getAttribLocation(pr, 'k'); gl.enableVertexAttribArray(a); gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(a, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(k, 1, gl.FLOAT, false, 20, 16);
  uSize = gl.getUniformLocation(pr, 'u'); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
} else cx = cv.getContext('2d');
function paint(n) {
  if (gl) { gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uSize, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, n * 5)); gl.drawArrays(gl.POINTS, 0, n); return; }
  cx.clearRect(0, 0, cv.width, cv.height);
  for (let i = 0; i < n * 5; i += 5) { const s = buf[i + 2]; cx.globalAlpha = buf[i + 3]; cx.fillStyle = `rgb(${RGB[buf[i + 4]]})`; if (s < 5) cx.fillRect(buf[i] - s / 2, buf[i + 1] - s / 2, s, s); else { cx.beginPath(); cx.arc(buf[i], buf[i + 1], s / 2, 0, 7); cx.fill(); } }
}
let vw, vh, small, dpr, box = {}, born = 0;
function countAt(p) { const q = span(p, .15, .7) * 5, i = Math.min(4, q | 0); return [lerp(YEARS[i][1], YEARS[i + 1][1], ease(span(q - i, .4, .95))), q - i > .67 ? i + 1 : i, q / 5]; }
function drawDots(p, now, mx, my) {
  const [count] = countAt(p), g = ease(span(p, .06, .15)), m = span(p, .73, .93), turn = now / 16000 + p * 2.2;
  const R = small ? vw * .43 : Math.min(vh * .39, vw * .27), c0 = Math.min(vh * (small ? .046 : .056), 60), c1 = R / Math.sqrt(N);
  const ox = lerp(vw / 2, small ? vw / 2 : vw * .68, g), oy = lerp(vh * (small ? .6 : .7), vh * (small ? .62 : .48), g), c = lerp(c0, c1, g);
  const d0 = Math.min(vh * .034, 32), dN = Math.max(small ? 1.7 : 2.2, c1 * .82), dH = small ? 2 : Math.max(2.4, vw / 560);
  const cos = Math.cos(turn), sin = Math.sin(turn), n = Math.min(N, Math.ceil(count)); let q = 0;
  for (let i = 0; i < n; i++) {
    let a = 1, r = rt[i] * c, s = lerp(i < 15 ? d0 : 0, i < 15 ? dN * 1.7 : dN, g);
    if (i < 15) { const b = still ? 1 : out(clamp((now - born - 500 - i * 95) / 700)); if (!b) continue; s *= b; r *= lerp(.6, 1, b); }
    else { const e = clamp((count - i) / 260); if (count < N) { a = e; r *= lerp(1.5, 1, out(e)); } }
    let x = ox + (ux[i] * cos - uy[i] * sin) * r, y = oy + (ux[i] * sin + uy[i] * cos) * r;
    if (m) {
      const t = ease(clamp(m * 1.6 - jit[i] * .6)), left = hx[i] < vw / 2 ? 1 : -1, swirl = Math.sin(t * Math.PI) * (jit[i] - .5) * vh * .5;
      const float = Math.sin(now / 1300 + jit[i] * 9) * 1.3;
      x = lerp(x, hx[i] + left * mx * 12, t) + swirl * .6; y = lerp(y, hy[i] + left * my * 9 + float, t) + swirl; s = lerp(s, dH, t);
    }
    buf[q++] = x * dpr; buf[q++] = y * dpr; buf[q++] = s * dpr; buf[q++] = a; buf[q++] = i < 15 ? 3 : (i * 7) & 3;
  }
  paint(q / 5);
}
const open = $('#open'), night = $('#night'), stat = $('#stat'), end = $('#end'), years = $('#years'), bar = $('#bar'), ticks = $$('span', years);
let shown = -1;
function crowd(p, now, mx, my) {
  const o = span(p, .03, .09), n = ease(span(p, .05, .13)), q = span(p, .13, .17), gone = span(p, .72, .77), fin = span(p, .84, .92);
  open.style.opacity = 1 - o; open.style.transform = `translate3d(0,${-o * 70}px,0)`;
  night.style.transform = `translate3d(0,${(1 - n) * (vh + 16)}px,0)`;
  stat.style.opacity = Math.min(q, 1 - gone); stat.style.transform = `translate3d(0,${(1 - out(q)) * 60 - gone * 50}px,0)`;
  end.style.opacity = fin; end.style.transform = `translate3d(0,${(1 - out(fin)) * 60}px,0)`; years.style.opacity = q;
  const [c, y, k] = countAt(p); bar.style.transform = `scaleX(${k})`;
  if (y !== shown) { shown = y; $('#sYear').textContent = YEARS[y][0]; $('#sMore').textContent = YEARS[y][2]; ticks.forEach((t, i) => t.classList.toggle('on', i === y)); }
  $('#sPeople').textContent = `${Math.round(c).toLocaleString('en-US')}${c >= N ? '+' : ''} people`;
  drawDots(p, now, mx, my);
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
const merc = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360));
const at = (lat, lon) => [648 + (lon + 17.5) * 4.39 - 640, 554 - 254 * merc(lat) - 95];
const HOME = at(23.26, 77.41);
[[23.26, 77.41, 'Bhopal', 'main'], [30.04, 31.24, 'Cairo', 'main left'], [25.2, 55.27, 'UAE', 'main down'], [21.2, 81.4], [9.93, 76.27], [12.3, 76.64], [21.25, 81.63], [21.1, 81.03], [19.2, 72.98], [16.5, 80.65]].forEach(([a, o, n, c], i) => {
  const [x, y] = at(a, o), d = document.createElement('i'); d.className = 'pin ' + (c || ''); d.style.cssText = `left:${x / MW * 100}%;top:${y / MH * 100}%;transition-delay:${.3 + i * .16}s`; if (n) d.innerHTML = `<b>${n}</b>`; map.append(d);
});
let mapT = still ? 1 : 0, mapOn = false;
function drawMap(t) {
  const k = land.width / MW; lx.clearRect(0, 0, land.width, land.height); lx.fillStyle = '#a3c1b3';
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
  const K = small ? vw * 1.8 : vw; for (let i = 0; i < N; i++) { hx[i] = vw / 2 + (HANDS[i * 2] - 640) / 1280 * K; hy[i] = vh * .6 + (HANDS[i * 2 + 1] - 475) / 1280 * K; }
  const lw = Math.round(map.clientWidth * dpr); if (land.width !== lw) { land.width = lw; land.height = Math.round(lw * MH / MW); if (mapT) drawMap(mapT); }
  if (still) { drawDots(1, 0, 0, 0); drawMap(1); } dirty = true;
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
