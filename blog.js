(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; tone(); };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });

let vw = 0, vh, small, pw, pw2;
const sec = { book: $('#book'), all: $('#all'), shut: $('#shut') }, pos = {};

/* 1 to 3. the book opens, then its pages turn */
const pin = $('.pin', sec.book), stage = $('.stage', sec.book), bk = $('#bk'), first = $('#first'), aur = $('#aur'), leaves = $$('.leaf', bk).sort((a, b) => a.dataset.i - b.dataset.i), last = $('.last', bk);
const CUT = 9, TURN = [[.05, .2], [.3, .43], [.5, .63], [.7, .83]], BG = ['#c3d5ce', '#eaebe3', '#d9e5df', '#e4eee3', '#dfe9e6'];
leaves.forEach((l, i) => { l.style.transform = `translateZ(${4 - i}px)`; });
/* a turning page is cut into narrow strips so it can bend; at rest the plain page is shown */
const bends = leaves.slice(1).map(l => { const S = []; let host = l; for (let k = 0; k < CUT; k++) { const s = document.createElement('div'); s.className = 'slice'; s.setAttribute('aria-hidden', 'true'); ['ff', 'bf'].forEach((c, j) => { const u = document.createElement('u'); if (j) u.className = 'rear'; const d = document.createElement('div'); d.className = c; d.innerHTML = $('.' + c, l).innerHTML; $$('a', d).forEach(a => { a.removeAttribute('href'); a.removeAttribute('aria-label'); }); u.append(d); s.append(u); }); host.append(s); host = s; S.push(s); } return S; });
function cutPages() { const w = pw / CUT; bends.forEach(S => S.forEach((s, k) => { s.style.width = w + 'px'; s.style.left = k ? w + 'px' : 0; const [f, b] = s.children; [f, b].forEach((u, j) => { const d = u.firstChild; d.style.width = pw + 'px'; d.style.right = 'auto'; d.style.left = (j ? -(CUT - 1 - k) * w : -k * w) + 'px'; }); })); }
function turn(i, t) { /* t 0..1 */
  const l = leaves[i], th = t * 180; z = lerp(4 - i, i, t).toFixed(2); if (!i) { l.style.transform = `translateZ(${z}px) rotateY(${-th}deg)`; return; }
  const mid = t > .001 && t < .999; l.classList.toggle('turning', mid); l.style.transform = `translateZ(${z}px) rotateY(${mid ? 0 : -th}deg)`; if (!mid) return;
  const B = 74 * Math.sin(th * Math.PI / 90); bends[i - 1].forEach((s, k) => { const a = k ? B / (CUT - 1) : th - B / 2, abs = th + B * (k / (CUT - 1) - .5); s.style.transform = `rotateY(${-a.toFixed(3)}deg)`; s.style.setProperty('--sh', (.3 * Math.sin(clamp(abs, 0, 180) * Math.PI / 180) ** 1.5).toFixed(3)); });
}
let shown = -2;
function book(p, now) {
  const o = still ? 0 : ease(span(p, .04, .19)), t = still ? 0 : now / 1000, f = 1 - span(p, .03, .09), live = born ? (still ? 1 : out(clamp((now - born) / 1500))) : 0;
  const x = small ? lerp((vw - pw) / 2, vw * .1, o) : lerp(vw * .73 - pw / 2, vw * .5, o), y = small ? lerp(vh * .02, vh * -.015, o) : 0, ry = lerp(-31 + ptr.x * 9 + Math.sin(t * .7) * 1.6 + (1 - live) * -70, ptr.x * 2.5, o), rx = lerp(6 - ptr.y * 4, small ? 0 : 7 - ptr.y * 2, o);
  stage.style.transform = `translate3d(${x.toFixed(1)}px,${(y + (1 - live) * vh * .7).toFixed(1)}px,0)`; bk.style.transform = `translateX(${lerp(pw / 2, 0, o)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateX(${lerp(-pw / 2, 0, o)}px) scale(${small ? lerp(.8, 1, o) : lerp(.96, 1, o)})`;
  TURN.forEach(([a, b], i) => turn(i, still ? 0 : soft(span(p, a, b)))); first.style.opacity = f; first.style.transform = `translate3d(0,${((f - 1) * vh * .08).toFixed(1)}px,0)`; aur.style.opacity = 1 - span(p, .08, .19);
  const n = still || p < TURN[0][1] - .03 ? -1 : TURN.filter(([a, b]) => p > (a + b) / 2).length - 1; if (n !== shown) { shown = n; pin.style.background = BG[n + 1]; leaves.forEach((l, i) => { if (i) $('.ff', l).inert = i !== n + 1; }); last.inert = n !== 3; }
}

/* 4. ten sheets in a pile; one is always lifted */
const list = $('#pile'), li = $$('li', list), TONE = ['#eaf6f0', '#dcefe5', '#cfe9dc', '#beebd7', '#b1e0c9', '#a3dabf', '#96d0a9', '#86ca97', '#79c484', '#6dbe74'];
const lift = i => li.forEach((l, j) => l.classList.toggle('on', i === j));
li.forEach((l, i) => { l.style.setProperty('--c', TONE[i % 10]); l.onpointerenter = e => { if (e.pointerType === 'mouse') lift(i); }; $('a', l).onfocus = () => lift(i); }); lift(0);
function all() { const q = still ? 1 : clamp((scrollY + innerHeight - pos.all[0]) / (innerHeight * .95)); li.forEach((l, i) => { const e = out(clamp(q * 1.5 - i * .05)); l.style.transform = e < 1 ? `translate3d(0,${((1 - e) * (60 + i * 46)).toFixed(1)}px,0)` : ''; }); }

/* 6. the book shuts */
const stage2 = $('.stage', sec.shut), bk2 = $('#bk2'), cov2 = $('.leaf', bk2);
function shut(p, now) { const o = still ? 1 : ease(span(p, .3, .88)), t = still ? 0 : now / 1000, x = small ? (vw - pw2) / 2 : vw * .73 - pw2 / 2; stage2.style.transform = `translate3d(${x.toFixed(1)}px,${small ? vh * .14 : 0}px,0)`; bk2.style.transform = `translateX(${pw2 / 2}px) rotateX(${(7 - ptr.y * 3).toFixed(2)}deg) rotateY(${(lerp(-8, -28, o) + ptr.x * 8 + Math.sin(t * .7) * 1.4).toFixed(2)}deg) translateX(${-pw2 / 2}px)`; cov2.style.transform = `translateZ(4px) rotateY(${lerp(-150, 0, o).toFixed(2)}deg)`; }

/* measurements */
let dirty = true, born = 0;
function measure() {
  vw = document.documentElement.clientWidth; vh = pin.clientHeight; small = vw <= 760; pw = stage.offsetWidth; pw2 = stage2.offsetWidth; for (const k in sec) { const r = sec[k].getBoundingClientRect(); pos[k] = [r.top + scrollY, r.height]; }
  cutPages(); if (still) { born = 1; book(0, 0); all(); shut(1, 0); } dirty = true;
}
const prog = k => k === 'shut' ? clamp((scrollY + innerHeight - pos.shut[0]) / pos.shut[1]) : clamp((scrollY - pos[k][0]) / Math.max(1, pos[k][1] - innerHeight));
const near = k => scrollY + innerHeight > pos[k][0] - 50 && scrollY < pos[k][0] + pos[k][1] + 50;
function tone() { if (pos.shut) nav.classList.toggle('on-dark', menu.hidden && scrollY + 45 > pos.shut[0]); }

/* loop: damped progress, same feel as the other pages */
const cur = { book: 0, shut: 0 }, ptr = { x: 0, y: 0 }, aim = { x: 0, y: 0 };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); lastT = now; ptr.x += (aim.x - ptr.x) * .06; ptr.y += (aim.y - ptr.y) * .06;
  for (const n in cur) cur[n] += (prog(n) - cur[n]) * k; if (near('book')) book(cur.book, now); if (near('all')) all(); if (near('shut')) shut(cur.shut, now); tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); const root = document.documentElement.classList;
  if (still) { addEventListener('scroll', tone, { passive: true }); tone(); root.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => { root.add('ready'); born = performance.now(); }));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
