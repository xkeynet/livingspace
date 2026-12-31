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
  /* VIDEO — přehrávání pouze v otevřeném článku a ve viditelné oblasti. */
  let observer = null;
  const stopVideos = () => {
    observer?.disconnect();
    observer = null;
    list.querySelectorAll('video').forEach(video => video.pause());
  };
  const startVideos = panel => {
    const videos = panel.querySelectorAll('video[data-src]');
    if (!videos.length) return;
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const video = entry.target;
        if (entry.isIntersecting && active?.panel === panel && !document.hidden) {
          video.muted = true;
          if (!video.hasAttribute('src')) video.src = video.dataset.src;
          video.play().catch(() => {});
        } else video.pause();
      }
    }, {threshold:0.25});
    videos.forEach(video => observer.observe(video));
  };
  document.addEventListener('visibilitychange', () => {
    stopVideos();
    if (!document.hidden && active) startVideos(active.panel);
  });
  const close = () => {
    stopVideos();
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
    // Novější články dostávají vyšší číslo bez ohledu na pořadí v JSON.
    data.articles.sort((a, b) => Number(b.id) - Number(a.id));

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
          stopVideos();
          active = {panel,button};
          for (const other of list.children) other.hidden = other !== card;
          panel.hidden = false;
          button.setAttribute('aria-expanded','true');
          window.scrollTo(0,0);
          startVideos(panel);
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
