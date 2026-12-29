(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;

/* five layers */
const LAYERS = [
  ['ringingo', 'Ringingo', 'Our omnichannel dialer receives and routes every interaction, on every channel your customers use.', ['Voice, email, live chat, WhatsApp and social', 'CRM and recordings in one place']],
  ['infrastructure', 'Infrastructure', 'Ready-to-go delivery centres to seat your team, in India and abroad.', ['20+ delivery centres', '347K sq. ft. of space']],
  ['people', 'People', 'Trained agents who speak your customers’ language and take the conversations that need a person.', ['5,500+ CX professionals', '15+ languages']],
  ['xeny', 'Xeny', 'An AI voice agent that takes routine calls and hands off to a human instantly.', ['Partial or full AI, at your pace', 'Multilingual']],
  ['convoze', 'Convoze', 'Audits every conversation automatically, whether a person or AI handled it.', ['100% audited, where manual sampling covers 3–5%', 'Sentiment and risk alerts']]
];
const deck = $('#deck');
deck.innerHTML = LAYERS.map((l, i) => `<button class="card" data-i="${i}" aria-haspopup="dialog"><img fetchpriority="low" src="assets/card-${l[0]}.webp?v=2" alt=""><span>${l[1]}</span></button>`).join('');
const cards = $$('.card'), labels = cards.map(c => $('span', c)), sheet = $('#sheet');
deck.addEventListener('click', e => {
  const c = e.target.closest('.card'); if (!c) return;
  const l = LAYERS[c.dataset.i];
  $('#sImg').src = `assets/card-${l[0]}.webp?v=2`; $('#sTitle').textContent = l[1]; $('#sText').textContent = l[2];
  $('#sFacts').innerHTML = l[3].map(f => `<li>${f}</li>`).join('');
  sheet.showModal();
});
// keyboard users: tabbing to a stacked card scrolls to the opened cards
deck.addEventListener('focusin', e => { if (!still && e.target.matches(':focus-visible') && cur.layers < .8) scrollTo(0, box.layers[0] + (box.layers[1] - vh) * .95); });
$('#sClose').onclick = () => sheet.close();
sheet.onclick = e => { if (e.target === sheet) sheet.close(); };

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; dirty = true; };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });

/* rolling digits */
$$('[data-roll]').forEach(el => {
  const t = el.dataset.roll; if (still) return;
  el.setAttribute('role', 'text'); el.setAttribute('aria-label', t);
  el.innerHTML = [...t].map((c, i) => /\d/.test(c) ? `<span class="col" aria-hidden="true" data-d="${c}" style="transition-delay:${i * .12}s">${[...Array(20)].map((_, n) => `<b>${n % 10}</b>`).join('')}</span>` : `<span aria-hidden="true">${c}</span>`).join('');
  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { $$('.col', el).forEach(c => c.style.transform = `translateY(${-(10 + +c.dataset.d) * 5}%)`); o.disconnect(); } }, { threshold: .4 }).observe(el);
});

/* gliding line */
const line = $('#line'), text = line.textContent;
let chars = [];
if (!still) {
  line.setAttribute('aria-label', text);
  line.innerHTML = [...text].map(c => `<span aria-hidden="true">${c}</span>`).join('');
  chars = $$('span', line);
}

/* contact form: no destination is configured yet */
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, bad = $$('input,textarea', f).filter(i => { const b = !i.checkValidity() || !i.value.trim(); i.setAttribute('aria-invalid', b); return b; });
  if (bad.length) { bad[0].focus(); $('#status').textContent = bad[0].name === 'email' ? 'Please enter a valid work email.' : 'Please fill in every field.'; return; }
  $('#status').textContent = 'This preview form isn’t connected yet, so nothing was sent. Please email info@technotask.co.in.';
});

/* tunnel canvas */
const cv = $('#warp'), cx = cv.getContext('2d'); let W = 1, H = 1;
const COL = ['109,190,116', '95,181,148', '205,240,222', '45,140,98'];
const newStar = z => ({ a: Math.random() * Math.PI / 2, r: 90 + Math.random() * 900, z: z ?? 1, w: .6 + Math.random() * 1.8, c: COL[Math.random() * 4 | 0], o: .25 + Math.random() * .65 });
const stars = Array.from({ length: innerWidth < 760 ? 90 : 170 }, () => newStar(.08 + Math.random() * .92));
function drawWarp(dt, speed) {
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#07100d'; cx.fillRect(0, 0, W, H);
  cx.translate(W / 2, H / 2); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round';
  const k = Math.max(W, H) / 1500, reach = Math.hypot(W, H) / 2;
  for (const s of stars) {
    s.z -= dt * speed * .22;
    let d = s.r * k * .32 / s.z;
    if (s.z < .03 || d > reach * 1.15) { Object.assign(s, newStar(.75 + Math.random() * .25)); d = s.r * k * .32 / s.z; }
    const len = d * (.05 + speed * .055), u = Math.cos(s.a), v = Math.sin(s.a), fade = clamp((1 - s.z) * 2.2) * s.o;
    cx.lineWidth = s.w * k * (1 + d / reach * 3); cx.strokeStyle = `rgba(${s.c},${fade})`; cx.beginPath();
    for (const [x, y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { cx.moveTo(u * x * d, v * y * d); cx.lineTo(u * x * (d + len), v * y * (d + len)); }
    cx.stroke();
  }
  const beam = Math.min(1, .75 + speed * .06), gap = W * .12;
  for (const s of [1, -1]) for (const [m, o] of [[1, .95], [3, .28], [8, .1]]) {
    let g = cx.createLinearGradient(s * gap, 0, s * W / 2, 0); g.addColorStop(0, 'rgba(225,255,240,0)'); g.addColorStop(1, `rgba(225,255,240,${o * beam})`);
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(s * gap, 0); cx.lineTo(s * W / 2, -6 * k * m); cx.lineTo(s * W / 2, 6 * k * m); cx.fill();
    g = cx.createLinearGradient(0, s * H * .09, 0, s * H / 2); g.addColorStop(0, 'rgba(109,220,150,0)'); g.addColorStop(1, `rgba(109,220,150,${o * beam})`);
    cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, s * H * .09); cx.lineTo(-5 * k * m, s * H / 2); cx.lineTo(5 * k * m, s * H / 2); cx.fill();
  }
  // quiet area behind the copy
  const c = copyBox, g = cx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r); cx.globalCompositeOperation = 'source-over';
  g.addColorStop(0, 'rgba(7,16,13,.92)'); g.addColorStop(.55, 'rgba(7,16,13,.8)'); g.addColorStop(1, 'rgba(7,16,13,0)'); cx.fillStyle = g; cx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
}

/* measurements */
const secs = { hero: $('.hero'), tunnel: $('#tunnel'), layers: $('.layers'), ticker: $('#ticker') }, box = {}, copyBox = { x: 0, y: 0, r: 1 };
const togs = $$('.tog'), human = $('#hHuman'), robot = $('#hRobot'), wAI = $('#wAI'), wH = $('#wHuman');
let vw, vh, lineW, charX = [], cw, small, dirty = true;
function measure() {
  vw = document.documentElement.clientWidth; vh = innerHeight; small = vw <= 760;
  for (const k in secs) { const r = secs[k].getBoundingClientRect(); box[k] = [r.top + scrollY, r.height]; }
  const dpr = Math.min(devicePixelRatio || 1, 1.5), cr = cv.getBoundingClientRect(), tr = $('.tunnel-copy').getBoundingClientRect();
  W = cv.width = Math.round(cr.width * dpr); H = cv.height = Math.round(cr.height * dpr);
  copyBox.x = (tr.left + tr.width / 2 - cr.left) * dpr - W / 2; copyBox.y = (tr.top + tr.height / 2 - cr.top) * dpr - H / 2; copyBox.r = tr.width * .75 * dpr;
  cw = cards[0].offsetWidth; lineW = line.scrollWidth; charX = chars.map(c => c.offsetLeft - line.offsetLeft + c.offsetWidth / 2);
  if (still) drawWarp(0, 1); dirty = true;
}
const prog = k => clamp((scrollY - box[k][0]) / Math.max(1, box[k][1] - vh));

/* scenes */
function hero(p, mx, my, t) {
  const e = p * p * (3 - 2 * p), bob = Math.sin(t / 1400) * 5;
  human.style.transform = `translate3d(${-e * vw * .5 + mx * 12}px,${my * 9 + bob}px,0) rotate(${e * 7}deg)`;
  robot.style.transform = `translate3d(${e * vw * .5 + mx * -12}px,${my * -9 - bob}px,0) rotate(${-e * 7}deg)`;
}
function word(el, inn, out) {
  const o = Math.min(inn, 1 - out); el.style.opacity = o; el.style.filter = o > .99 ? 'none' : `blur(${(1 - o) * 14}px)`; el.style.transform = `scale(${lerp(.7, 1, inn) + out * .9})`;
}
const FAN = [[-2, .1, 13, -2], [-1, -.12, 7, 1], [0, .02, 0, -.5], [1, -.16, -7, -1], [2, .12, -13, 2]], FAN_S = [[-1.08, -1.02, 8, -2], [0, -1.12, 0, 1], [1.08, -1.02, -8, 2], [-.56, .84, 5, 1], [.56, .84, -5, -1]];
function layers(p) {
  const F = small ? FAN_S : FAN, spin = p * 70;
  cards.forEach((c, i) => {
    const t = ease(span(p, .3 + i * .035, .68 + i * .035)), f = F[i], arc = Math.sin(t * Math.PI);
    const x = lerp(0, f[0] * cw * 1.13, t) + arc * (i - 2) * cw * .15, y = lerp((i - 2) * cw * .27 + cw * .1, f[1] * cw, t), z = arc * (i % 2 ? 260 : -160);
    const s = lerp(small ? 1.45 : 1.12, 1, t);
    c.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${lerp(74, 0, t)}deg) rotateY(${lerp(0, 360 + f[2], t)}deg) rotateZ(${lerp(-38 - spin, f[3], t)}deg) scale(${s})`;
    labels[i].style.opacity = span(t, .85, 1); c.style.pointerEvents = t > .9 ? 'auto' : 'none'; c.style.zIndex = t > .95 ? 1 : '';
  });
}
function ticker(p) {
  const x = lerp(vw * .3, vw * .94 - lineW, p); line.style.transform = `translate3d(${x}px,0,0)`;
  chars.forEach((c, i) => { c.style.opacity = lerp(.2, 1, span(charX[i] + x, vw * .92, vw * .5)); });
}

/* loop: progress values are damped so scroll-driven motion feels weighted */
const cur = { hero: 0, tunnel: 0, layers: 0, ticker: 0 }, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, tg = [0, 0, 0];
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.tx = e.clientX / vw * 2 - 1; ptr.ty = e.clientY / vh * 2 - 1; } }, { passive: true });
let last = performance.now(), lastY = scrollY, vel = 0;
const near = k => scrollY + vh > box[k][0] - 50 && scrollY < box[k][0] + box[k][1] + 50;
function navTone() { const y = scrollY + 45, d = menu.hidden && ((y > box.tunnel[0] && y < box.tunnel[0] + box.tunnel[1]) || y > box.ticker[0] + box.ticker[1]); nav.classList.toggle('on-dark', d); }
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now;
  vel += (Math.abs(scrollY - lastY) / Math.max(dt, .008) / vh - vel) * (1 - Math.exp(-dt * 5)); lastY = scrollY;
  for (const n in cur) cur[n] += (prog(n) - cur[n]) * k;
  ptr.x += (ptr.tx - ptr.x) * k * .6; ptr.y += (ptr.ty - ptr.y) * k * .6;
  if (near('hero')) hero(span(cur.hero, .05, .85), ptr.x, ptr.y, now);
  if (near('tunnel')) {
    const p = cur.tunnel, surge = Math.exp(-(((p - .5) / .13) ** 2)) * 5;
    drawWarp(dt, 1 + Math.min(4, vel * 1.6) + surge);
    word(wAI, 1, span(p, .36, .5)); word(wH, span(p, .5, .64), 0);
  }
  if (near('layers')) layers(cur.layers);
  if (near('ticker')) ticker(cur.ticker);
  togs.forEach((g, i) => { const r = g.parentElement.getBoundingClientRect(); if (r.top > vh + 80 || r.bottom < -80) { if (r.top > vh) tg[i] = 0; return; } tg[i] += (span(vh - r.top, vh * .12, vh * .62) - tg[i]) * k * .6; g.style.transform = `translate3d(${(i === 1 ? -1 : 1) * (1 - ease(tg[i])) * 145}%,0,0)`; });
  navTone(); dirty = false; requestAnimationFrame(frame);
}

function start() {
  measure(); new ResizeObserver(measure).observe(document.body);  addEventListener('resize', measure);
  if (still) { layers(1); const s = () => navTone(); addEventListener('scroll', s, { passive: true }); s(); document.documentElement.classList.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
}
Promise.race([Promise.all([document.fonts.ready, ...$$('.hand img').map(i => i.decode().catch(() => {}))]), new Promise(r => setTimeout(r, 2500))]).then(start);
})();
