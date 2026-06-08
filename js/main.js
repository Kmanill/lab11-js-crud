// =============================================
// ЗАГАЛЬНІ UI-ФУНКЦІЇ — працюють на всіх сторінках
// =============================================
document.addEventListener('DOMContentLoaded', init);

function init() {
  initFooterYear();
  initActiveNav();
  initMenuToggle();
  initThemeToggle();
  initBackToTop();
}

function initFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}

function initActiveNav() {
  const links = document.querySelectorAll('.nav-link[data-page]');
  if (!links.length) return;
  const path = window.location.pathname.toLowerCase();
  let current = 'index';
  if (path.includes('catalog') || path.includes('item-form')) current = 'catalog';
  else if (path.includes('about'))   current = 'about';
  else if (path.includes('contact')) current = 'contact';
  links.forEach(l => l.classList.toggle('is-active', l.dataset.page === current));
}

function initMenuToggle() {
  const btn  = document.getElementById('burger-btn');
  const nav  = document.getElementById('site-nav');
  const list = document.getElementById('nav-list');
  if (!btn || !nav) return;

  btn.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });

  list?.addEventListener('click', e => {
    if (e.target.classList.contains('nav-link')) {
      nav.classList.remove('is-open');
      btn.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
  });
}

function initThemeToggle() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const apply = dark => {
    document.body.classList.toggle('theme-dark', dark);
    btn.textContent = dark ? '☀️' : '🌙';
  };
  apply(localStorage.getItem('siteTheme') === 'dark');
  btn.addEventListener('click', () => {
    const dark = document.body.classList.toggle('theme-dark');
    localStorage.setItem('siteTheme', dark ? 'dark' : 'light');
    apply(dark);
  });
}

function initBackToTop() {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  window.addEventListener('scroll', () => { btn.hidden = scrollY < 300; }, { passive: true });
  btn.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
}
