(() => {
const $ = s => document.querySelector(s), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const menu = $('#menu'), nav = $('#nav'), mBtn = $('#menuBtn'), base = $('.base');
const setMenu = o => { menu.hidden = !o; mBtn.setAttribute('aria-expanded', o); mBtn.querySelector('span').textContent = o ? 'Close' : 'Menu'; document.body.style.overflow = o ? 'hidden' : ''; $('#main').inert = o; move(); };
mBtn.onclick = () => setMenu(menu.hidden); menu.onclick = e => { if (e.target.closest('a')) setMenu(false); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mBtn.focus(); } });
/* the little book gets thinner as you read */
const txt = $('#txt'), book = $('.mb'), left = $('#left'), total = +txt.dataset.min, bar = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'bar' }));
function move() {
  const r = txt.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height)), m = Math.ceil(total * (1 - p));
  book.style.setProperty('--t', (4 + 26 * (1 - p)).toFixed(1) + 'px'); left.textContent = m ? m + ' min left' : 'Finished'; bar.style.transform = `scaleX(${p.toFixed(4)})`; nav.classList.toggle('on-dark', menu.hidden && base.getBoundingClientRect().top < 45);
}
addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
const mk = $('mark'); if (still || !('IntersectionObserver' in window)) mk.classList.add('on'); else new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { mk.classList.add('on'); o.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' }).observe(mk);
})();
