'use strict';
(() => {
  const toggle = document.getElementById('home-menu-toggle');
  const menu = document.getElementById('home-menu');
  const back = document.getElementById('home-back');
  if (!toggle || !menu || !back) return;
  let arrowTimer;
  const resetArrow = () => {
    window.clearTimeout(arrowTimer);
    back.classList.remove('spin');
    const glyph = back.querySelector('.home-arrow-glyph');
    if (glyph) glyph.replaceWith(glyph.cloneNode(false));
  };
  window.addEventListener('pagehide', resetArrow);
  window.addEventListener('pageshow', () => {
    resetArrow();
    arrowTimer = window.setTimeout(() => back.classList.add('spin'), 2000);
  });
  const setMenu = (open) => {
    menu.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Zavřít menu' : 'Otevřít menu');
  };
  toggle.addEventListener('click', () => setMenu(menu.hidden));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {setMenu(false);toggle.focus();}
  });
  document.addEventListener('click', (event) => {
    if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
  });
  back.addEventListener('click', () => {
    if (!menu.hidden) {setMenu(false);return;}
    if (document.referrer && new URL(document.referrer).origin === location.origin) history.back();
    else location.assign('/');
  });
})();
