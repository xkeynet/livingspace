/* LIVINGSPACE — COOKIE CONSENT / SAMOSTATNÁ KOMPONENTA */
(() => {
  'use strict';
  const KEY = 'livingspace_cookie_consent';
  const REVEAL_DELAY = 3000;
  const sheet = document.getElementById('cookieSheet');
  const backdrop = document.getElementById('cookieBackdrop');
  const theme = document.getElementById('themeColorMeta');
  const originalTheme = theme?.content || '#FAF9F6';
  const controls = Array.from(document.querySelectorAll('.home-header,.home-menu,.home-content,.home-bottom'));
  let choice;
  try { choice = localStorage.getItem(KEY); } catch {}
  if (choice === 'accept_all' || choice === 'decline_optional') return;
  let previousFocus;
  let previousInert = [];
  let previousOverflow;
  function show() {
    previousFocus = document.activeElement;
    previousInert = controls.map(el => el.inert);
    previousOverflow = document.body.style.overflow;
    controls.forEach(el => { el.inert = true; });
    document.body.style.overflow = 'hidden';
    backdrop.hidden = false;
    // Safari: tmavá systémová oblast při otevřené kartě.
    theme?.setAttribute('content', '#101114');
    requestAnimationFrame(() => {
      sheet.classList.add('is-visible');
      sheet.setAttribute('tabindex', '-1');
      sheet.focus({preventScroll:true});
    });
  }
  function complete(value) {
    try { localStorage.setItem(KEY,value); } catch {}
    window.gtag?.('consent','update',{
      analytics_storage:value === 'accept_all' ? 'granted' : 'denied',
      ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'
    });
    sheet.classList.remove('is-visible');
    sheet.classList.add('is-closing');
    backdrop.hidden = true;
    controls.forEach((el,i) => { el.inert = previousInert[i]; });
    document.body.style.overflow = previousOverflow;
    theme?.setAttribute('content',originalTheme);
    previousFocus?.focus({preventScroll:true});
  }
  document.getElementById('declineOptionalBtn').addEventListener('click',()=>complete('decline_optional'));
  document.getElementById('acceptAllBtn').addEventListener('click',()=>complete('accept_all'));
  sheet.addEventListener('keydown',event=>{
    if(event.key !== 'Tab') return;
    const items = Array.from(sheet.querySelectorAll('a,button'));
    if(event.shiftKey && (document.activeElement === items[0] || document.activeElement === sheet)) {event.preventDefault();items.at(-1).focus();}
    else if(!event.shiftKey && document.activeElement === items.at(-1)) {event.preventDefault();items[0].focus();}
  });
  // Návrat z pravidel přes historii Safari nesmí obnovit starou kartu.
  window.addEventListener('pageshow', () => {
    let saved;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (sheet.classList.contains('is-visible') && (saved === 'accept_all' || saved === 'decline_optional')) complete(saved);
  });
  setTimeout(() => {
    let saved;
    try { saved = localStorage.getItem(KEY); } catch {}
    if (saved !== 'accept_all' && saved !== 'decline_optional') show();
  },REVEAL_DELAY);
})();
