'use strict';

/* =========================================================
   LIVINGSPACE — USER CARD / HEADER + AUTH
   ========================================================= */

(() => {
  const CONFIG = Object.freeze({
    arrowDelayMs:2000 // PRODLEVA ROTACE PO NAČTENÍ — SHODNÁ S LEGAL
  });

  /* =========================================================
     BACK ARROW — SPUŠTĚNÍ ROTACE
     ========================================================= */

  const arrowTimers = new Map();

  const resetArrow = arrow => {
    window.clearTimeout(arrowTimers.get(arrow));
    arrowTimers.delete(arrow);
    arrow.classList.remove('spin');
    // NOVÝ DOM UZEL — ŽÁDNÁ OBNOVENÁ KOMPOZIČNÍ VRSTVA Z BFCACHE
    const glyph = arrow.querySelector('.card-arrow-glyph');
    if (glyph) glyph.replaceWith(glyph.cloneNode(false));
  };

  const commitArrow = arrow => {
    resetArrow(arrow);
    arrowTimers.set(arrow, window.setTimeout(() => {
      arrowTimers.delete(arrow);
      arrow.classList.add('spin');
    }, CONFIG.arrowDelayMs));
  };

  /* =========================================================
     PASSWORD — LOKÁLNÍ PŘEPÍNÁNÍ VIDITELNOSTI
     ========================================================= */

  document.querySelectorAll('.card-eye').forEach(eye => {
    const password = document.getElementById(eye.getAttribute('aria-controls'));
    if (!password) return;
    eye.addEventListener('click', () => {
      const visible = password.type === 'password';
      password.type = visible ? 'text' : 'password';
      eye.setAttribute('aria-label', visible ? 'Skrýt heslo' : 'Zobrazit heslo');
      eye.querySelector('img').src = visible ? '/brand/icons/eye.svg' : '/brand/icons/eye-off.svg';
    });
  });

  /* =========================================================
     AUTH TABS — PŘEPÍNÁNÍ LOG IN / SIGN UP
     ========================================================= */

  /* =========================================================
     DATUM NAROZENÍ — MÍSTNÍ DATUM A NATIVNÍ KALENDÁŘ
     ========================================================= */

  const birthday = document.getElementById('signupBirthday');
  let birthdayEdited = false;

  const refreshBirthday = () => {
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    birthday.max = today;
    // Výchozí datum je pouze návrh; uživatelský výběr nepřepisujeme.
    if (!birthdayEdited) birthday.value = today;
  };

  birthday.addEventListener('input', () => { birthdayEdited = true; });
  birthday.addEventListener('change', () => { birthdayEdited = true; });
  birthday.addEventListener('click', () => {
    // Safari používá vlastní nativní ovládání; ostatní prohlížeče mohou nabídnout showPicker.
    if (typeof birthday.showPicker === 'function') {
      try { birthday.showPicker(); } catch { /* Nativní ovládání zůstává dostupné. */ }
    }
  });
  refreshBirthday();
  window.addEventListener('pageshow', refreshBirthday);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshBirthday();
  });
  window.setInterval(refreshBirthday, 60000);

  const tabs = Array.from(document.querySelectorAll('.card-tab'));
  const selectTab = selected => {
    tabs.forEach(tab => {
      const active = tab === selected;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
        (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      selectTab(tabs[next]);
      tabs[next].focus();
    });
  });

  /* =========================================================
     FORGOT PASSWORD — PŘEPÍNÁNÍ FORMULÁŘE BEZ BACKENDU
     ========================================================= */

  const forgotButton = document.getElementById('forgotButton');
  const forgotPanel = document.getElementById('forgotPanel');
  const forgotBack = document.getElementById('forgotBack');
  const tabList = document.querySelector('.card-tabs');
  const headerBack = document.querySelector('.card-back');

  forgotButton.addEventListener('click', () => {
    resetArrow(headerBack);
    headerBack.hidden = true;
    tabList.hidden = true;
    document.getElementById('loginPanel').hidden = true;
    document.getElementById('signupPanel').hidden = true;
    forgotPanel.hidden = false;
    commitArrow(forgotBack);
    forgotBack.focus({ preventScroll:true });
  });

  forgotBack.addEventListener('click', () => {
    resetArrow(forgotBack);
    forgotPanel.hidden = true;
    headerBack.hidden = false;
    commitArrow(headerBack);
    tabList.hidden = false;
    selectTab(document.getElementById('loginTab'));
    forgotButton.focus({ preventScroll:true });
  });

  /* =========================================================
     PAGE LIFECYCLE — NOVÝ COMMIT I PO OBNOVĚ Z BFCACHE
     ========================================================= */

  window.addEventListener('pagehide', () => {
    resetArrow(headerBack);
    resetArrow(forgotBack);
  });

  window.addEventListener('pageshow', () => {
    resetArrow(headerBack);
    resetArrow(forgotBack);
    commitArrow(forgotPanel.hidden ? headerBack : forgotBack);
  });
})();
