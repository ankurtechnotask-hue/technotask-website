(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
const span = (v, a, b) => clamp((v - a) / (b - a)), ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const rnd = i => { const v = Math.sin(i * 91.7 + 3) * 4375.5; return v - Math.floor(v); };
const near360 = (from, to) => ((to - from) % 360 + 540) % 360 - 180;

/* menu */
const nav = $('#nav'), menu = $('#menu'), mBtn = $('#menuBtn');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); $('span', mBtn).textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; tone(); };
mBtn.onclick = () => setMenu(menu.hidden);
menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });

let vw = 0, vh, small, dpr, vel = 0;
const secs = { day: $('#day'), parcel: $('#parcel'), money: $('#money'), shelf: $('#shelf'), cars: $('#cars'), food: $('#food'), late: $('#late'), join: $('#join') }, pos = {};

/* any industry name goes to its scene */
const REST = { healthcare: ['day', .97], ecommerce: ['parcel', .4], logistics: ['parcel', .72], fintech: ['money', .12], bfsi: ['money', .85], retail: ['shelf', .3], fmcg: ['shelf', .6], automotive: ['cars', .5], foodtech: ['food', .97], edtech: ['late', .85], saas: ['late', .85], social: ['late', .85] };
function go(id, quick) { const [s, at] = REST[id], y = pos[s][0] + (still ? (s === 'day' ? vh : 0) : at * (pos[s][1] - innerHeight)); scrollTo({ top: y, behavior: quick || still ? 'instant' : 'smooth' }); }
[$('#dial'), $('#all')].forEach(n => { n.onclick = e => { const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const id = a.hash.slice(1); history.replaceState(null, '', a.hash); go(id); }; });

/* time of day runs with the scroll */
const DAY = { day: [420, 535], parcel: [630, 730], money: [780, 820], shelf: [900, 970], cars: [1035, 1100], food: [1136, 1216], late: [1320, 1420] };
let marks = [], sy = 0;
function minutes(y) { if (!marks.length || y <= marks[0][0]) return DAY.day[0]; for (let i = 1; i < marks.length; i++) if (y < marks[i][0]) return lerp(marks[i - 1][1], marks[i][1], span(y, marks[i - 1][0], marks[i][0])); return marks[marks.length - 1][1]; }
const turn = (svg, h, m) => { $('.hh', svg).setAttribute('transform', `rotate(${h.toFixed(2)})`); $('.mh', svg).setAttribute('transform', `rotate(${m.toFixed(2)})`); };

/* 1. the clock: its hand follows the mouse, then it shrinks into the corner */
const dial = $('#dial'), big = $('#big'), names = $$('a', dial), first = $('#first'), aur = $('#aur'), clinic = $('#clinic'), tick = $('#tick'), tickSvg = $('svg', tick), tt = $('#tt');
let pick = -1, hand = 90, handH = 0, moved = 0, held = false, auto = 3, autoAt = 0, home = null;
const setPick = i => { if (i === pick) return; pick = i; names.forEach((n, j) => n.classList.toggle('on', j === i)); };
{ const d = new Date(); handH = (d.getHours() % 12 + d.getMinutes() / 60) * 30; }
names.forEach((n, i) => { n.onfocus = () => { if (n.matches(':focus-visible')) { held = true; auto = i; setPick(i); if (still) turn(big, handH, i * 30); } }; n.onblur = () => { held = false; }; });
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !vw || held) return; const r = dial.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) > r.width * 1.1) return;
  moved = performance.now(); auto = Math.round(((Math.atan2(x, -y) * 180 / Math.PI) + 360) % 360 / 30) % 12; if (still) { setPick(auto); turn(big, handH, auto * 30); }
}, { passive: true });
function day(p, now, dt) {
  const w = ease(span(p, .05, .3)), g = ease(span(p, .08, .34)), m = minutes(sy);
  if (!held && now - moved > 2600 && now - autoAt > 1500) { autoAt = now; auto = (auto + 1) % 12; }
  setPick(p < .06 ? auto : -1); hand += near360(hand, auto * 30) * (1 - Math.exp(-dt * 9));
  const T = tickSvg.getBoundingClientRect(), dx = T.left + T.width / 2 - home[0], dy = T.top + T.height / 2 - home[1], arc = Math.sin(g * Math.PI) * vh * .06;
  big.style.transform = g ? `translate(${(dx * g).toFixed(1)}px,${(dy * g + arc).toFixed(1)}px) scale(${lerp(1, T.width / home[2], g).toFixed(4)})` : ''; turn(big, handH + near360(handH, m * .5) * w, hand + near360(hand, m * 6) * w);
  big.style.visibility = g >= 1 ? 'hidden' : 'visible'; const f = 1 - span(p, .05, .15); names.forEach((n, i) => { n.style.opacity = ready ? clamp(f * 2 - i / 12) : ''; n.style.pointerEvents = f < .5 ? 'none' : ''; }); dial.style.visibility = f || g < 1 ? '' : 'hidden';
  first.style.opacity = 1 - span(p, .08, .2); first.style.transform = `translate3d(0,${(-span(p, .06, .24) * vh * .16).toFixed(1)}px,0)`; aur.style.opacity = 1 - span(p, .14, .32); aur.style.visibility = p > .33 ? 'hidden' : '';
  const c = span(p, .2, .26); clinic.style.visibility = c ? 'visible' : 'hidden'; book(p);
}

/* 2. healthcare: the board fills up before nine */
const slotsEl = $('#slots'), slots = $$('i', slotsEl), clH = $('#clH'), clP = $('.pair', clinic), TINT = ['#beebd7', '#a3dabf', '#cfe3c4'];
const ORDER = [3, 16, 9, 0, 13, 18, 6, 11, 4, 15, 7], WHO = [12, 28, 16, 45, 20, 18, 58, 32, 24, 14, 22, 4];
ORDER.forEach((s, i) => { const f = WHO[i]; slots[s].style.setProperty('--c', TINT[i % 3]); slots[s].insertAdjacentHTML('beforeend', `<u class="face" style="--fx:${f % 8 / 7 * 100}%;--fy:${(f >> 3) / 7 * 100}%"></u>`); }); slots[ORDER[10]].classList.add('pick');
function book(p) {
  const all = still ? 1 : p; [clH, clP].forEach((e, i) => { const q = still ? 1 : span(all, .24 + i * .05, .34 + i * .05); e.style.opacity = q; e.style.transform = `translate3d(0,${(1 - out(q)) * 60}px,0)`; });
  const s = still ? 1 : span(all, .24, .38); slotsEl.style.opacity = s; slotsEl.style.transform = `translate3d(0,${(1 - out(s)) * 90}px,0)`; ORDER.forEach((k, i) => slots[k].classList.toggle('in', all > .4 + i * .045));
}

/* 3. one parcel, four stops */
const shots = $$('#shots img'), ride = $('#ride'), pbox = $('#box'), stops = $$('#stops li'); let mid = [];
function parcel(p) {
  const q = still ? 1 : span(p, .06, .94), W = ride.parentNode.clientWidth, s = q * 3, i = Math.min(2, s | 0), f = i === 2 && s >= 3 ? 1 : ease(span(s - i, .12, .88)), x = lerp(mid[i], mid[i + 1], f), B = pbox.offsetWidth;
  ride.style.transform = `scaleX(${x / W})`; pbox.style.transform = `translate3d(${x - B / 2}px,${-Math.abs(Math.sin(f * Math.PI * 3)) * B * .1}px,0) rotate(${clamp(vel * .35, -9, 9).toFixed(1)}deg)`;
  stops.forEach((l, j) => l.classList.toggle('on', x >= mid[j] - 4)); shots.forEach((m, j) => { const c = j ? span(i + f, j - .62, j - .02) : 1, e = ease(c); m.style.clipPath = j && e < 1 ? `inset(0 0 0 ${((1 - e) * 100).toFixed(2)}%)` : ''; m.style.transform = `scale(${lerp(1.12, 1, e)})`; });
}

/* 4. the card turns over */
const float = $('#float'), sides = $$('#money .pair>div');
function money(p, now) {
  const f = still ? 0 : ease(span(p, .3, .66)), t = still ? 0 : now / 1000; sides.forEach((s, i) => s.classList.toggle('on', still || (f > .5) === !!i));
  float.style.transform = `perspective(1500px) translateY(${(Math.sin(t * .9) * 1.2).toFixed(2)}%) rotateX(${(ptr.y * -5 + 4).toFixed(2)}deg) rotateY(${(-f * 180 + ptr.x * 7 + Math.sin(t * .7) * 3).toFixed(2)}deg) rotateZ(${(-5 + f * 10 + Math.sin(Math.PI * f) * -8).toFixed(2)}deg)`;
}

/* 5. a barcode learns to talk */
const code = $('#code'), cx = code.getContext('2d'); let bars = [];
function shelf(p, now) {
  const t = still ? 0 : now / 1000, Y = vh * (small ? .57 : .6), H = vh * (small ? .3 : .38), q = still ? .62 : span(p, .06, .86) * 1.34; cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, vw, vh);
  bars.forEach(([x, w], i) => {
    const u = x / vw, e = ease(span(q - u, 0, .34)), v = Math.abs(Math.sin(u * 15 + t * 1.1) * Math.sin(u * 5.3 - t * .7)) * .72 + Math.abs(Math.sin(u * 61 + t * 3.2)) * .2 + .07, h = H * lerp(1, v, e), g = i % 2 ? [95, 181, 148] : [79, 162, 87];
    cx.fillStyle = `rgb(${(window.DARK ? [234, 241, 237] : [15, 25, 22]).map((c, k) => Math.round(lerp(c, g[k], e)))})`; cx.beginPath(); cx.roundRect(x, Y - h / 2, w, h, w / 2 * e); cx.fill();
  });
}

/* 6. a dashboard needle */
const needle = $('#needle'), dash = $$('#marks line'), gt = $('#gt'), STEP = ['First question', 'Test drive', 'New car', 'Next service'];
function cars(p, now) {
  const q = still ? .97 : clamp(.03 + ease(span(p, .08, .9)) * .94 + clamp(vel * .0016, -.03, .03) + Math.sin(now / 90) * .0016), t = STEP[Math.min(3, still ? 3 : q * 4 | 0)]; needle.setAttribute('transform', `rotate(${(-120 + q * 240).toFixed(2)})`); dash.forEach((d, i) => d.classList.toggle('on', i <= q * 40)); if (gt.textContent !== t) gt.textContent = t;
}

/* 7. the receipt prints as the clock reaches each time */
const slip = $('#slip'), LT = [1142, 1167, 1171, 1186, 1205].map(m => span(m, ...DAY.food));
function food(p) { let n = 0; LT.forEach(a => { n += still ? 1 : out(span(p, a - .02, a + .03)); }); slip.style.height = 21.5 + n * 6.5 + 'em'; }

/* 8. windows light up */
const flats = $('#flats'), wins = $$('img', flats), caps = $$('div', flats);
{ const busy = (r, c) => (r < 3 && (c < 3 || c > 5)) || (r === 2 && (c < 3 || c > 5)) || (c > 2 && c < 6 && r > 0), cell = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) if (!busy(r, c)) cell.push(`<i aria-hidden="true" style="grid-area:${r + 1}/${c + 1}"></i>`); flats.insertAdjacentHTML('beforeend', cell.join('')); }
const cells = $$('i', flats);
function late(p, now) { [.06, .3, .54].forEach((a, i) => { const on = still || p > a; wins[i].classList.toggle('on', on); caps[i].classList.toggle('on', on); }); cells.forEach((c, i) => c.classList.toggle('lit', rnd(i + (still ? 0 : (now / 2600 + rnd(i) | 0) * 13)) > .74)); }

/* 9. midnight */
const end = $('#end');
function midnight() { const m = lerp(1395, 1440, still ? 1 : out(clamp((sy + innerHeight - pos.join[0]) / Math.min(pos.join[1], innerHeight)))); turn(end, m * .5, m * 6); }

/* measurements */
let dirty = true, ready = false;
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.money .pin').clientHeight; small = vw <= 760; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const k in secs) { const r = secs[k].getBoundingClientRect(); pos[k] = [r.top + scrollY, r.height]; }
  marks = Object.keys(DAY).flatMap(k => [[pos[k][0], DAY[k][0]], [pos[k][0] + pos[k][1] - innerHeight, DAY[k][1]]]);
  const d = $('.day .pin').getBoundingClientRect(), r = dial.getBoundingClientRect(); home = [r.left + r.width / 2 - d.left, r.top + r.height / 2 - d.top, r.width];
  const o = pbox.offsetWidth / 2, W = ride.parentNode.clientWidth, L = ride.parentNode.getBoundingClientRect().left; mid = stops.map((l, i) => { const b = l.getBoundingClientRect(); return clamp(b.left - L + b.width / 2, o, W - o); });
  const cw = Math.round(vw * dpr), ch = Math.round(vh * dpr); if (code.width !== cw || code.height !== ch) { code.width = cw; code.height = ch; }
  const g = parseFloat(getComputedStyle(nav).left), u = small ? 2.6 : Math.max(4, vw * .0045); bars = []; for (let x = g, i = 0; ; i++) { const w = u * [1, 1, 2, 3][rnd(i) * 4 | 0]; if (x + w > vw - g) break; bars.push([x, w]); x += w + u * [1.1, 1.1, 2][rnd(i + 70) * 3 | 0]; }
  if (still) { turn(big, handH, 90); book(1); parcel(1); money(0, 0); shelf(1, 0); cars(1, 0); food(1); late(1, 0); midnight(); } dirty = true;
}
const prog = k => clamp((scrollY - pos[k][0]) / Math.max(1, pos[k][1] - innerHeight));
const near = k => scrollY + innerHeight > pos[k][0] - 50 && scrollY < pos[k][0] + pos[k][1] + 50;
const darkAt = y => (y > pos.money[0] && y < pos.shelf[0]) || (y > pos.late[0] + 8 && y < pos.join[0]) || y > pos.join[0];
function tone() { if (!pos.join) return; nav.classList.toggle('on-dark', menu.hidden && darkAt(scrollY + 45)); }
let shown = '';
function clock() {
  const m = minutes(sy), n = Math.floor(m), s = (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0'); if (s !== shown) { shown = s; tt.textContent = s; } turn(tickSvg, m * .5, m * 6);
  const T = tick.offsetTop + tick.offsetHeight; tick.style.opacity = menu.hidden ? Math.min(cur.day >= .335 || scrollY > pos.day[0] + pos.day[1] - innerHeight ? 1 : 0, 1 - span(scrollY + T, pos.join[0] - 90, pos.join[0] - 10)) : 0; tick.classList.toggle('dark', darkAt(scrollY + T - 26));
}

/* loop: damped progress, same feel as the other pages */
const cur = { day: 0, parcel: 0, money: 0, shelf: 0, cars: 0, food: 0, late: 0 }, ptr = { x: 0, y: 0 }, aim = { x: 0, y: 0 }, act = { day, parcel, money, shelf, cars, food, late };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { aim.x = e.clientX / innerWidth * 2 - 1; aim.y = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let last = performance.now(), lastY = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now; vel += ((scrollY - lastY) * .4 - vel) * (1 - Math.exp(-dt * 5)); lastY = scrollY; sy += (scrollY - sy) * k; ptr.x += (aim.x - ptr.x) * .07; ptr.y += (aim.y - ptr.y) * .07;
  for (const n in cur) { cur[n] += (prog(n) - cur[n]) * k; if (near(n)) act[n](cur[n], now, dt); }
  if (near('join')) midnight(); clock(); tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); const root = document.documentElement.classList, id = location.hash.slice(1); if (REST[id]) { /* the browser also jumps to the link by itself, so set the place again after it */
    go(id, true); const again = () => requestAnimationFrame(() => { measure(); go(id, true); }); document.readyState === 'complete' ? again() : addEventListener('load', again, { once: true }); }
  lastY = sy = scrollY;
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (REST[h]) go(h); });
  if (still) { addEventListener('scroll', tone, { passive: true }); tone(); root.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => { root.add('ready'); ready = true; }));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
