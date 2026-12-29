/* light / dark theme: starts light, remembers the visitor's choice */
(() => {
const root = document.documentElement, KEY = 'tt-theme', btns = [...document.querySelectorAll('[data-theme-btn]')];
const isDark = () => root.dataset.theme === 'dark';
const label = () => btns.forEach(b => { const t = isDark() ? 'Light theme' : 'Dark theme'; b.setAttribute('aria-label', t); b.title = t; const s = b.querySelector('span'); if (s) s.textContent = t; });
const meta = document.querySelector('meta[name=theme-color]'), was = meta && meta.content;
const tint = () => { window.DARK = isDark(); if (meta) meta.content = isDark() ? '#0C1512' : was; };
const set = d => { root.dataset.theme = d ? 'dark' : 'light'; tint(); dispatchEvent(new Event('themechange')); dispatchEvent(new Event('resize')); try { localStorage.setItem(KEY, root.dataset.theme); } catch {} label(); };
btns.forEach(b => b.addEventListener('click', () => {
  const next = !isDark();
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion:reduce)').matches) return set(next);
  const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => set(next)).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 750, easing: 'cubic-bezier(.3,.7,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
}));
tint(); label();
})();
