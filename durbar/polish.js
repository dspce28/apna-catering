/* Polish pass behaviour (polish build only): skip link, and the builder's menu shortcut inside the sticky step bar on phones. */
(() => {
  const main = document.querySelector('main');
  if (main) {
    main.id = main.id || 'main';
    const skip = document.createElement('a'); skip.className = 'skip'; skip.href = '#main'; skip.textContent = 'Skip to content';
    document.body.prepend(skip);
  }
  const nav = document.querySelector('.mb-nav'), col = document.querySelector('.mb-book-col');
  if (nav && col) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn line pol-menu'; b.setAttribute('aria-label', 'View your menu book');
    b.innerHTML = 'Menu <b class="pol-n">0</b>';
    b.addEventListener('click', () => col.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    const mq = matchMedia('(max-width: 900px)');
    const place = () => { if (mq.matches) nav.prepend(b); else b.remove(); };
    mq.addEventListener('change', place); place();
    const count = document.querySelector('.mbk-count');
    const upd = () => { const n = parseInt(count.textContent, 10) || 0; b.querySelector('.pol-n').textContent = n; };
    new MutationObserver(upd).observe(count, { childList: true, characterData: true, subtree: true }); upd();
  }
})();
