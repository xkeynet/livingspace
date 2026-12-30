'use strict';
(() => {
  const toggle = document.getElementById('home-menu-toggle');
  const menu = document.getElementById('home-menu');
  if (!toggle || !menu) return;
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
  };
  const about = document.getElementById('home-about');
  about?.addEventListener('click', () => {
    setMenu(false);
    window.location.assign('/menu/about/about.html');
  });
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {setMenu(false);toggle.focus();}
  });
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
})();
