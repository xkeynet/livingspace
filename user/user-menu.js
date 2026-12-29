'use strict';
/* LIVINGSPACE — USER / ANIMACE PŘED PŘECHODEM REGISTER ↔ OPEN */
(() => {
  const link = document.querySelector('.user-menu-toggle');
  if (!link) return;
  const initial = link.dataset.open;
  let timer;
  window.addEventListener('pageshow', () => {clearTimeout(timer);timer=undefined;link.dataset.open=initial;});
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (timer !== undefined) return;
    const duration = getComputedStyle(link.querySelector('.menu-line')).transitionDuration.split(',')[0].trim();
    const ms = parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000);
    link.dataset.open = initial === 'true' ? 'false' : 'true';
    timer = window.setTimeout(() => location.assign(link.href), Number.isFinite(ms) ? ms : 340);
  });
})();
