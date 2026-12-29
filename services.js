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

/* portraits: one sheet, 8 by 8 */
const sheet = new Image(); let sheetOn = false;
sheet.onload = () => { sheetOn = true; if (still && vw) drawWave(0, 900, 0); }; sheet.src = 'assets/about/faces-global.webp';
const portrait = (el, n) => { el.style.setProperty('--fx', n % 8 / 7 * 100 + '%'); el.style.setProperty('--fy', (n >> 3) / 7 * 100 + '%'); };
$$('[data-f]').forEach(e => portrait(e, +e.dataset.f));

/* every service: title, short line, facts. Its photo is assets/services/<key>.webp */
const D = {
  inbound: ['Inbound support', 'We answer when your customers call, at any hour. AI routing keeps queues short, and a person takes over when the call needs one.', ['Open 24/7', 'Seasonal peaks covered', 'Works with your CRM']],
  outbound: ['Outbound calls', 'We call your customers for sales, renewals, surveys and payment reminders. Every campaign reports back to you.', ['Sales and lead generation', 'Renewals and follow-ups', 'Feedback and survey calls', 'Payment reminders']],
  voice: ['Multilingual voice', 'Hindi, Tamil, Bengali, Marathi and more across India. English, Arabic and French beyond it. Agents adapt to the local accent.', ['Indian regional languages', 'International languages', 'One team for many markets']],
  email: ['Email support', 'Clear written answers with a full record. AI sorts the inbox by urgency, so agents reach the serious ones first.', ['Questions and complaints', 'Ticketing in your helpdesk', 'Records kept for audits']],
  chat: ['Live chat', 'Quick help on your website, app and social pages. A chatbot is always on, and an agent can join at any point.', ['Always-on chatbot', 'Help before a cart is abandoned', 'Agents can guide customers on screen']],
  omni: ['Omnichannel', 'Voice, email, chat, WhatsApp and social share one customer history. Nobody has to explain the problem twice.', ['One profile per customer', 'One dashboard for every channel', 'AI routing by urgency and mood']],
  backend: ['Backend support', 'The steps after the call: orders, payments, records and reports, done accurately every day.', ['Data entry and updates', 'Order and payment processing', 'Document verification', 'Daily and monthly reconciliation']],
  catalogue: ['Catalogue management', 'We upload products, keep prices and stock current, and keep every platform in step.', ['Uploads to Shopify, Magento, WooCommerce and marketplaces', 'Categories, tags and images', 'Search-friendly descriptions']],
  admin: ['Administration', 'We run the office work behind your teams, so your managers can stay with customers.', ['HR support and onboarding', 'Payroll', 'Compliance assistance', 'Workforce planning']],
  digital: ['Digital solutions', 'IT helpdesk and process automation, connected to our own AI products.', ['IT helpdesk', 'Robotic process automation', 'Xeny and Convoze built in']],
  staff: ['Staff augmentation', 'Trained people who join your team when you need more hands or a special skill.', ['IT, support, HR and compliance', 'Short term, long term or by project', 'Quick start for busy seasons']],
  field: ['Feet on street', 'Our field teams meet customers in person and report back from a mobile app.', ['KYC and address checks', 'Field collections', 'Surveys and market research', 'Delivery and stock checks']],
  emergency: ['Emergency helpline', 'One number that connects people to police, fire, ambulance and women’s safety teams.', ['Open 24/7', 'Calls routed by location', 'Female operators on the women’s helpline']],
  disaster: ['Disaster support helpline', 'Helplines for floods, earthquakes and health emergencies, built to hold up when call volumes jump.', ['Open 24/7', 'Multilingual operators', 'Location tracking']],
  grievance: ['Citizen grievance redressal', 'Every complaint gets a tracking number, reaches the right department and is followed until it closes.', ['Web, app, phone or in person', 'Automatic escalation when a deadline passes', 'Updates by SMS or email']],
  feedback: ['Citizen feedback', 'Citizens say how a public service is working, and departments see the answers as they arrive.', ['Automated voice surveys', 'SMS surveys', 'Results by department']],
  power: ['State electricity boards', 'We help power customers with bills, cuts and new connections.', ['Billing support', 'Outage reports and updates', 'New connections']],
  advisory: ['Advisory', 'We look at how your contact centre works today and help you improve it.', ['Quality and compliance', 'Hiring and training', 'Workforce planning', 'Daily operations']]
};
const box = $('#sheet');
function openService(k) { const d = D[k]; const ph = $('#sImg'); ph.removeAttribute('src'); ph.src = `assets/services/${k}.webp`; $('#sTitle').textContent = d[0]; $('#sText').textContent = d[1]; $('#sFacts').innerHTML = d[2].map(f => `<li>${f}</li>`).join(''); box.showModal(); box.scrollTop = 0; }
$('#sClose').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };
document.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) openService(b.dataset.s); });

let vw = 0, vh, small, dpr;
const C = ['#6dbe74', '#5fb594', '#beebd7', '#eaebe3'];
const fit = (cv, w, h) => { const W = Math.round(w * dpr), H = Math.round(h * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } };
const rnd = i => { const v = Math.sin(i * 91.7 + 3) * 4375.5; return v - Math.floor(v); };

/* the voice wave: thin bars are the voice, tall bars are people. On scroll the bars become five channels */
const wave = $('#wave'), wx = wave.getContext('2d'), wayEls = $$('#wayList li'), night = $('#night'), openEl = $('#open'), ways = $('#ways');
const PILL = [[0, .15, 0], [1, .27, 3], [2, .39, 1], [3, .3, 2], [4, .45, 0], [5, .25, 3], [6, .37, 1], [8, .2, 0]], STAR = 4;
let layout = [];
function layWave() {
  const pills = small ? PILL.slice(2, 7) : PILL, gap = small ? 3 : 5, pw = small ? vw * .118 : vw * .069, side = small ? 16 : Math.max(18, vw * .03);
  const n = gap * (pills.length + 1), step = (vw - side * 2 - pills.length * pw) / n; layout = []; let x = side, j = 0;
  for (let i = 0; i <= pills.length; i++) { for (let g = 0; g < gap; g++, j++) { layout.push({ x: x + step / 2, w: step * .5, j, n }); x += step; } if (i < pills.length) { const p = pills[i]; layout.push({ x: x + pw / 2, w: pw, f: p[0], h: p[1], c: C[p[2]], j: i, star: p[0] === STAR }); x += pw; } }
}
function way(i, u, k, t) {
  const x0 = small ? 122 : vw * .195, x1 = vw * (small ? .84 : .775), yc = vh * .585, X = lerp(x0, vw + 20, u), m = Math.min(1, (X - x0) / (x1 - x0)), e = m * m * (3 - 2 * m), y0 = vh * (.34 + i * .1225);
  const tail = X > x1 ? Math.sin(Math.PI * clamp((X - x1) / (vw - x1) * .75)) : 0, A = ((1 - e) * Math.min(1, u * 6) * (small ? .008 : .0125) + tail * .012) * vh * (1 + k * .3);
  return [X, lerp(y0, yc, e) + Math.sin(u * 30 - t / 620 + i * 1.7 + k * .24) * A];
}
function drawWave(p, now, k) {
  const W = vw * dpr, H = vh * dpr, g = ease(span(p, .1, .27)), show = span(p, .17, .42), cy = vh * (small ? .56 : .6), t = still ? 900 : now; wx.setTransform(dpr, 0, 0, dpr, 0, 0); wx.clearRect(0, 0, vw, vh);
  if (show) { const N = small ? 60 : 100, L = small ? 5 : 7;
    for (let i = 0; i < 5; i++) { wx.strokeStyle = C[[0, 1, 2, 3, 0][i]]; const r = out(clamp(show * 1.5 - i * .1)); if (!r) continue;
      for (let s = L - 1; s >= 0; s--) { wx.globalAlpha = s ? .62 - s * .07 : .95; wx.lineWidth = s ? 1.1 : 2.6; wx.beginPath(); for (let q = 0; q <= N; q++) { const u = q / N; if (u > r) break; const a = way(i, u, s, t); q ? wx.lineTo(a[0], a[1]) : wx.moveTo(a[0], a[1]); } wx.stroke(); } } }
  const born = still ? 1 : span(now - startAt, 300, 1500), star = layout.find(l => l.star);
  for (const l of layout) if (l.f === undefined) {
    const near = 1 - Math.min(1, Math.abs(l.x - ptr.cx) / (vw * .12)), talk = Math.abs(Math.sin(t / 420 + l.j * 1.1)) * .6 + Math.abs(Math.sin(t / 230 + l.j * .53)) * .4, env = Math.sin(Math.PI * (l.j + 2) / (l.n + 3));
    const h = (l.w + vh * (.018 + .15 * env * talk) * (1 + near * .7 * (ptr.on ? 1 : 0))) * out(clamp(born * 2 - l.j / l.n)), i = l.j % 5, u = (l.j / l.n + t * .000045) % 1, a = way(i, u, 0, t);
    const x = lerp(l.x, a[0], g), y = lerp(cy, a[1], g), hh = lerp(h, 8, g), w = lerp(l.w, 8, g); wx.globalAlpha = g ? lerp(1, Math.min(1, Math.min(u, 1 - u) * 12), g) : 1; wx.fillStyle = g > .3 ? '#fff' : l.j % 3 ? (window.DARK ? '#eaf1ed' : '#0f1916') : window.DARK ? '#6dbe74' : '#fff'; wx.beginPath(); wx.roundRect(x - w / 2, y - hh / 2, w, hh, w / 2); wx.fill();
  }
  for (const l of [...layout.filter(l => l.f !== undefined && !l.star), star]) {
    const b = out(clamp(born * 1.7 - l.j * .09)), beat = Math.sin(t / 700 + l.j * 1.25) * .045 + Math.sin(t / 390 + l.j * 2.1) * .02, h0 = Math.max(l.w, (l.h + beat) * vh * (small ? .82 : 1)) * b; if (!b || !sheetOn) continue;
    const big = small ? 92 : Math.min(vw * .125, vh * .21), s = ease(span(p, .12, .34)); let x = l.x, w = l.w * Math.min(1, b * 1.4), h = Math.max(w, h0), y = cy, a = 1;
    if (l.star) { x = lerp(x, vw * (small ? .84 : .775), s); y = lerp(y, vh * .585, s); w = lerp(w, big, s); h = lerp(h, big, s); } else if (s) { const e = ease(span(p, .1 + l.j * .008, .26 + l.j * .008)); h = lerp(h, w, Math.min(1, e * 2)); x = lerp(x, vw * (small ? .84 : .775), e); y = lerp(y, vh * .585, e); w *= 1 - e * .8; h *= 1 - e * .8; a = 1 - span(e, .75, 1); }
    if (a <= 0) continue; wx.globalAlpha = a; wx.save(); wx.beginPath(); wx.roundRect(x - w / 2, y - h / 2, w, h, w / 2); wx.fillStyle = l.c; wx.fill(); wx.clip(); const f = lerp(w * 1.3, w * 1.02, l.star ? s : 0); wx.drawImage(sheet, l.f % 8 * 384, (l.f >> 3) * 384, 384, 384, x - f / 2, y + h / 2 - f + w * .01, f, f); wx.restore();
  }
  wx.globalAlpha = 1;
}
function voice(p, now) {
  const o = span(p, .04, .11), n = ease(span(p, .07, .18)), h = span(p, .3, .38); openEl.style.opacity = 1 - o; openEl.style.transform = `translate3d(0,${-o * 70}px,0)`; night.style.transform = `translate3d(0,${(1 - n) * (vh + 16)}px,0)`;
  ways.style.opacity = h; ways.style.transform = `translate3d(0,${(1 - out(h)) * 50}px,0)`; wayEls.forEach((e, i) => { const q = span(p, .18 + i * .025, .26 + i * .025); e.style.opacity = q; e.style.transform = `translate3d(${(1 - out(q)) * -40}px,0,0)`; }); drawWave(p, now);
}

/* the handover */
const says = $$('#chat li'), knob = $('#knob'), sw = $('#switch'), warm = $('#warm'), steps = $('#steps'), kn = $('.face', knob), kw = $('svg', knob), lab = $$('b', sw);
function over(p) {
  [.05, .17, .34, .66].forEach((v, i) => says[i].classList.toggle('on', p > v)); const s = ease(span(p, .46, .62)), run = sw.clientWidth - knob.offsetWidth - 16;
  knob.style.transform = `translate3d(${s * run}px,0,0)`; kn.style.opacity = span(s, .35, .65); kw.style.opacity = 1 - span(s, .3, .55); warm.style.opacity = s; lab[0].style.opacity = lerp(1, .4, s); lab[1].style.opacity = lerp(.4, 1, s); steps.classList.toggle('on', s > .6);
}

/* the list that wakes up */
const rows = $$('#talkList li'), more = $('#more'); let rowOn = -1, hover = -1, lastRow = -1;
rows.forEach((r, i) => { const b = $('button', r), f = $('.face', r); f.style.backgroundImage = `url(assets/services/${b.dataset.s}-s.webp)`;
  b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = i; }); b.addEventListener('pointerleave', () => { hover = -1; }); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) hover = i; }); b.addEventListener('blur', () => { hover = -1; }); });
$('.open-it', more).onclick = () => openService($('button', rows[rowOn]).dataset.s);
function talks(p) {
  const q = Math.min(rows.length - 1, span(p, .04, .96) * rows.length | 0); if (q !== lastRow) { lastRow = q; if (!rows.some(r => r.contains(document.activeElement))) hover = -1; } const i = hover < 0 ? q : hover; if (i === rowOn) return; rowOn = i;
  rows.forEach((r, j) => r.classList.toggle('on', j === i)); const d = D[$('button', rows[i]).dataset.s]; $('p', more).textContent = d[1]; more.classList.remove('in'); void more.offsetWidth; more.classList.add('in');
}

/* greetings */
const his = [$('#hi1'), $('#hi2')], words = his.map(h => $$('span', h)); let hw = [0, 0], wp = [[], []];
function hello(p) { his.forEach((h, r) => { const a = vw * (r ? -.55 : .16), b = vw - hw[r] + vw * (r ? .1 : -.05), x = r ? lerp(b, vw * .08, p) : lerp(a, b, p); h.style.transform = `translate3d(${x}px,0,0)`; words[r].forEach((w, i) => { const c = x + wp[r][i]; w.style.opacity = lerp(1, .2, span(Math.abs(c - vw / 2) / vw, .16, .48)); }); }); }

/* loose photos settle into an open grid: digits are photos, g is a plain tile, dots stay empty */
const tiles = $('#tiles'), tx = tiles.getContext('2d'), backs = $$('#backList li'); let area = [0, 0], group = -1; const lift = [0, 0, 0, 0], office = new Image(); let officeOn = false;
const GRID = { 4: ['0.g2', '.5.g', '3g.6'], 8: ['0.g3..g7', '.g2..5.g', '1..g4.6.'], 12: ['0..g.3..g..7', '.g.2...5.g..', '..1..g4..6.g'] };
office.onload = () => { officeOn = true; if (still && vw) drawTiles(1, 0); }; office.src = 'assets/services-back.webp';
backs.forEach((b, i) => { b.onpointerenter = e => { if (e.pointerType === 'mouse') group = i; }; b.onpointerleave = () => { group = -1; }; });
function drawTiles(p, now) {
  const side = parseFloat(getComputedStyle(nav).left), w = vw - side * 2, h = area[1] - area[0], cols = small || w / h < 1.6 ? 4 : w / h > 3 ? 12 : 8, map = GRID[cols], rowsN = map.length, sx = w / cols, cell = Math.min(sx, h / rowsN), s = cell * .9, top = area[0] + (h - cell * rowsN) / 2;
  tx.setTransform(dpr, 0, 0, dpr, 0, 0); tx.clearRect(0, 0, vw, vh); lift.forEach((v, i) => { lift[i] += ((i === group ? 1 : 0) - v) * .14; });
  for (let c = 0; c < cols; c++) for (let r = 0; r < rowsN; r++) {
    const m = map[r][c]; if (m === '.') continue;
    /* each row slides in from the right and closes up, so photos never cross */
    const i = c * rowsN + r, e = still ? 1 : out(clamp(span(p, 0, .7) * 1.75 - c / cols * .6 - [.08, 0, .15][r])), k = m === 'g' ? c / cols * 4 | 0 : m >> 1, l = 1 - e, z = s;
    const gx = side + sx * c + s / 2 + (sx - s) * c / (cols - 1), gy = top + cell * (r + .5), x = gx + l * vw * .7, y = gy + (still ? 0 : Math.sin(now / 1100 + i) * 3 * l) - lift[k] * 7, rot = still ? 0 : Math.sin(now / 1700 + i) * .02 * l;
    tx.save(); tx.translate(x, y); tx.rotate(rot); tx.globalAlpha = group >= 0 && k !== group ? 1 - .72 * lift[group] : 1; tx.beginPath(); tx.roundRect(-z / 2, -z / 2, z, z, z * .11); tx.fillStyle = window.DARK ? '#1d2c26' : '#e6ebe7'; tx.fill();
    if (m !== 'g' && officeOn) { tx.clip(); tx.drawImage(office, m % 4 * 448, (m >> 2) * 448, 448, 448, -z / 2, -z / 2, z, z); } tx.restore();
  }
}

/* seats fill up */
const seats = $('#seats'), team = $('#team'); let fly = [], cols = 0;
function laySeats() {
  const n = small ? 6 : 11, rN = small ? 5 : 3, r = seats.getBoundingClientRect(), g = small ? 8 : 12, s = Math.min((r.width - g * (n - 1)) / n, (r.height * .92 - g * (rN - 1)) / rN); seats.style.setProperty('--s', Math.max(20, s) + 'px'); seats.style.setProperty('--g', g + 'px'); if (cols === n) return; cols = n; seats.style.setProperty('--n', n);
  const own = small ? 3 : 5, POOL = [7, 12, 15, 21, 23, 25, 27, 29, 30, 33, 35, 36, 38, 40, 41, 43, 45, 47, 49, 52]; let k = 0; seats.innerHTML = '';
  for (let i = 0; i < n * rN; i++) { const e = document.createElement('i'), c = i % n; e.className = c < own ? 'own' : 'free'; if (c >= own) { const f = document.createElement('u'); f.className = 'face'; f.style.backgroundColor = C[k % 4]; portrait(f, POOL[k % POOL.length]); f.o = (c - own) / (n - own) * .62 + rnd(k) * .3; f.r = rnd(k + 60); k++; e.append(f); } seats.append(e); }
  fly = $$('.face', seats);
}
function fill(p) { const q = span(p, .06, .82); fly.forEach(f => { const e = still ? 1 : out(clamp((q * 1.18 - f.o) / .24)), l = 1 - e; f.style.opacity = Math.min(1, e * 3); f.style.transform = l ? `translate3d(${l * vw * (.1 + f.r * .16)}px,${l * vh * (f.r - .72) * .9}px,0) scale(${1 + l * .5})` : ''; }); }

/* public services: rings from one call */
const rings = $('#rings'), rx = rings.getContext('2d'), calls = $$('#cityList li'); let cw = 0, ch = 0;
function drawRings(p, now) {
  const X = cw * (small ? .76 : .71), Y = ch * (small ? .5 : .56), R = small ? 46 : Math.min(cw * .055, ch * .105), far = Math.hypot(cw, ch) * .72, t = still ? 0 : now / 9000; rx.setTransform(dpr, 0, 0, dpr, 0, 0); rx.clearRect(0, 0, cw, ch);
  const g = rx.createRadialGradient(X, Y, 0, X, Y, far * .62); g.addColorStop(0, '#1d4e3a'); g.addColorStop(1, '#1d4e3a00'); rx.fillStyle = g; rx.fillRect(0, 0, cw, ch);
  const reach = still ? 1 : out(span(p, 0, .8)); rx.strokeStyle = '#6dbe74';
  for (let i = 0; i < 13; i++) { const u = (i / 13 + t) % 1, r = R * 1.25 + u * far; if (u > reach) continue; rx.globalAlpha = Math.pow(1 - u, 2.2) * .85 * Math.min(1, u * 14); rx.lineWidth = 2.4 - u * 1.4; rx.beginPath(); rx.arc(X, Y, r, 0, 7); rx.stroke(); }
  for (let i = 0; i < (small ? 40 : 110); i++) { const a = i * 2.4, d = R * 1.6 + Math.sqrt(rnd(i)) * far * .62, u = (d - R * 1.25) / far; if (u > reach) continue; const wav = Math.pow(Math.max(0, Math.sin((u - t) * 13 * Math.PI * 2)), 6), x = X + Math.cos(a) * d, y = Y + Math.sin(a) * d; if (small ? y < ch * .38 || y > ch * .7 : x < cw * .52) continue; rx.globalAlpha = .28 + .72 * wav; rx.fillStyle = C[i % 4]; rx.beginPath(); rx.arc(x, y, 2 + i % 3 + wav * 3, 0, 7); rx.fill(); }
  rx.globalAlpha = 1; if (sheetOn) { const f = 14; rx.save(); rx.beginPath(); rx.arc(X, Y, R, 0, 7); rx.fillStyle = C[0]; rx.fill(); rx.clip(); rx.drawImage(sheet, f % 8 * 384, (f >> 3) * 384, 384, 384, X - R, Y - R, R * 2, R * 2); rx.restore(); }
  calls.forEach((c, i) => c.classList.toggle('on', still || p > .1 + i * .14));
}

/* results count up once */
const nums = $$('[data-n]'); let counted = still ? 9 : 0;
if (!still) nums.forEach(n => { n.setAttribute('aria-label', n.dataset.n + '%'); });
function count(dt) { if (counted >= 1.7) return; const r = nums[0].getBoundingClientRect(); if (!counted && r.top > innerHeight * .82) { nums.forEach(n => { n.textContent = '0%'; }); return; } counted += dt; nums.forEach((n, i) => { n.textContent = Math.round(n.dataset.n * out(span(counted, i * .15, 1.3 + i * .15))) + '%'; }); }

/* measurements */
const secs = { voice: $('#voice'), over: $('#over'), talks: $('#talks'), hello: $('#hello'), back: $('#back'), team, city: $('#city'), proof: $('#proof'), join: $('#join') }, pos = {};
let dirty = true, startAt = 0;
function measure() {
  vw = document.documentElement.clientWidth; vh = $('.voice .pin').clientHeight; small = vw <= 760; dpr = Math.min(devicePixelRatio || 1, 2);
  for (const k in secs) { const r = secs[k].getBoundingClientRect(); pos[k] = [r.top + scrollY, r.height]; }
  fit(wave, vw, vh); fit(tiles, vw, vh); cw = rings.clientWidth; ch = rings.clientHeight; fit(rings, cw, ch); layWave(); wayEls.forEach((e, i) => { e.style.top = (.34 + i * .1225) * vh + 'px'; });
  his.forEach((h, r) => { hw[r] = h.offsetWidth; wp[r] = words[r].map(w => w.offsetLeft - h.offsetLeft + w.offsetWidth / 2); });
  const pin = $('.back .pin').getBoundingClientRect(), a = $('.back h2').getBoundingClientRect(), b = $('#backList').getBoundingClientRect(); area = [a.bottom - pin.top + vh * .02, b.top - pin.top - vh * .03]; laySeats();
  if (still) { drawWave(0, 900); over(1); drawTiles(1, 0); fill(1); drawRings(1, 0); } dirty = true;
}
const prog = k => clamp((scrollY - pos[k][0]) / Math.max(1, pos[k][1] - innerHeight));
const near = k => scrollY + innerHeight > pos[k][0] - 50 && scrollY < pos[k][0] + pos[k][1] + 50;
function tone() { if (!pos.join) return; const y = scrollY + 45, inside = k => y > pos[k][0] && y < pos[k][0] + pos[k][1]; nav.classList.toggle('on-dark', menu.hidden && ((!still && inside('voice') && cur.voice > .165) || inside('city') || y > pos.join[0])); }

/* loop: damped progress, same feel as the homepage */
const cur = { voice: 0, over: 0, talks: 0, hello: 0, back: 0, team: 0, city: 0 }, ptr = { cx: 0, on: false }, act = { voice, over, talks, hello, back: drawTiles, team: fill, city: drawRings };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ptr.cx = e.clientX; ptr.on = true; } }, { passive: true });
let last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000), k = dirty ? 1 : 1 - Math.exp(-dt * 8); last = now;
  for (const n in cur) { cur[n] += (prog(n) - cur[n]) * k; if (near(n)) act[n](cur[n], now); }
  count(near('proof') ? dt : 0); tone(); dirty = false; requestAnimationFrame(frame);
}
function start() {
  measure(); new ResizeObserver(measure).observe(document.body); addEventListener('resize', measure); startAt = performance.now();
  if (still) { says.forEach(s => s.classList.add('on')); addEventListener('scroll', tone, { passive: true }); tone(); document.documentElement.classList.add('ready'); return; }
  requestAnimationFrame(frame); requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('ready')));
}
Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 2000))]).then(start);
})();
