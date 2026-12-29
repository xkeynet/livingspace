'use strict';
/* MAIN — přehled a čtení bez navigace na jinou stránku */
(async () => {
  const root = document.getElementById('home-content');
  if (!root) return;
  const get = async (url) => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response;
  };
  const list = document.createElement('div');
  list.className = 'ls-main';
  let active = null;
  let generation = 0;
  const close = () => {
    generation++;
    if (active) {
      active.panel.hidden = true;
      active.button.setAttribute('aria-expanded','false');
      active = null;
    }
    for (const card of list.children) card.hidden = false;
    window.scrollTo(0,0);
  };
  try {
    const data = await (await get('/main/articles.json')).json();
    for (const item of data.articles) {
      const card = document.createElement('article');
      const figure = document.createElement('figure');
      const img = document.createElement('img');
      img.src = item.cover;
      img.alt = item.coverAlt;
      img.width = item.width;
      img.height = item.height;
      img.decoding = 'async';
      figure.append(img);
      const heading = document.createElement('h1');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ls-title';
      button.textContent = item.title;
      button.setAttribute('aria-expanded','false');
      const panel = document.createElement('div');
      panel.id = 'reading-' + item.id;
      panel.hidden = true;
      button.setAttribute('aria-controls',panel.id);
      heading.append(button);
      card.append(figure,heading,panel);
      list.append(card);
      button.addEventListener('click', async () => {
        if (active?.panel === panel) return;
        const token = ++generation;
        button.disabled = true;
        try {
          if (!panel.firstElementChild) {
            const markup = await (await get(item.content)).text();
            if (token !== generation) return;
            panel.innerHTML = markup;
          }
          if (token !== generation) return;
          if (active) {
            active.panel.hidden = true;
            active.button.setAttribute('aria-expanded','false');
          }
          active = {panel,button};
          for (const other of list.children) other.hidden = other !== card;
          panel.hidden = false;
          button.setAttribute('aria-expanded','true');
        } catch (error) {
          console.error('MAIN:',error);
          if (token === generation) {
            panel.textContent = 'Článek se nepodařilo načíst. Zkuste znovu.';
            panel.hidden = false;
          }
        } finally { button.disabled = false; }
      });
    }
    root.append(list);
    document.querySelectorAll('.home-bottom a[href="/"], .home-logo[href="/"]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        close();
        for (const panel of list.querySelectorAll('[id^="reading-"]')) panel.hidden = true;
      });
    });
  } catch (error) {
    console.error('MAIN:',error);
    root.textContent = 'Články se nepodařilo načíst.';
  }
})();
