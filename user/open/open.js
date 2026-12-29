'use strict';

/* =========================================================
   LIVINGSPACE — USER MENU / NAVIGATION
   ========================================================= */

(() => {
  const CONFIG = Object.freeze({ arrowDelayMs:2000 });
  const arrow = document.querySelector('.menu-back');
  let arrowTimer;

  const resetArrow = () => {
    window.clearTimeout(arrowTimer);
    arrow.classList.remove('spin');
  };

  window.addEventListener('pagehide', resetArrow);
  window.addEventListener('pageshow', () => {
    resetArrow();
    void arrow.offsetWidth;
    arrowTimer = window.setTimeout(() => arrow.classList.add('spin'), CONFIG.arrowDelayMs);
  });

  // NÁVRAT DO CARD — PŮVODNÍ STAV PŘES HISTORII PROHLÍŽEČE
  arrow.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (document.referrer && new URL(document.referrer).origin === location.origin &&
        new URL(document.referrer).pathname === '/user/register/register.html' && history.length > 1) {
      event.preventDefault();
      history.back();
    }
  });
})();
