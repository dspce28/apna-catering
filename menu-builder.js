/* Create your menu: courses in order (chaat → starters → mains → rice & breads → desserts); chosen dishes are
   written onto the menu card. No limit. Send on WhatsApp, print or save as PDF. The choice is kept for the visit. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sec = $('.mb'); if (!sec) return;
  const tabs = $$('.mb-tab'), groups = $$('.mb-group'), dishes = $$('.mb-dish'), title = $('.mb-title');
  const next = $('.mb-next'), back = $('.mb-back'), done = $('.mb-done'), filter = $('.mb-filter'), msg = $('.mb-msg'), peek = $('.mb-peek');
  const courseOf = (k) => $(`.mc-course[data-course="${k}"]`);
  const titles = groups.map((g, i) => tabs[i].querySelector('span').textContent);
  const store = {
    get() { try { return JSON.parse(sessionStorage.getItem('apna-menu')) || {}; } catch (e) { return {}; } },
    set(v) { try { sessionStorage.setItem('apna-menu', JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  let cur = 0;
  const chosen = () => dishes.filter((d) => d.getAttribute('aria-pressed') === 'true');
  const save = () => {
    const s = { dishes: chosen().map((d) => d.dataset.name), n1: $('.mc-n1').textContent, n2: $('.mc-n2').textContent, date: $('.mc-date input').value };
    store.set(s);
    const n = s.dishes.length; peek.hidden = n === 0; peek.querySelector('b').textContent = n;
    groups.forEach((g, i) => tabs[i].classList.toggle('has', !!g.querySelector('[aria-pressed=true]')));
  };
  const write = (d, quiet) => {
    const ul = courseOf(d.dataset.course).querySelector('ul'), li = document.createElement('li');
    li.dataset.name = d.dataset.name; li.innerHTML = `<span>${d.querySelector('.mb-dn').innerHTML}</span>`;
    if (quiet) li.firstChild.style.animation = 'none', li.firstChild.style.clipPath = 'none';
    ul.appendChild(li); courseOf(d.dataset.course).classList.add('has');
  };
  const erase = (d) => {
    const c = courseOf(d.dataset.course), li = [...c.querySelectorAll('li')].find((l) => l.dataset.name === d.dataset.name); if (!li) return;
    li.classList.add('out'); setTimeout(() => { li.remove(); c.classList.toggle('has', !!c.querySelector('li')); }, 300);
  };
  const toggle = (d, quiet) => {
    const on = d.getAttribute('aria-pressed') !== 'true'; d.setAttribute('aria-pressed', on);
    if (on) write(d, quiet); else erase(d);
    if (!quiet) { msg.textContent = `${d.dataset.name} ${on ? 'added to' : 'removed from'} your menu.`; save(); }
  };
  dishes.forEach((d) => d.addEventListener('click', () => toggle(d)));
  const go = (i) => {
    cur = Math.max(0, Math.min(tabs.length - 1, i)); const last = cur === groups.length;
    tabs.forEach((t, k) => (k === cur ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current')));
    groups.forEach((g, k) => { g.hidden = k !== cur; if (k === cur) $$('.mb-dish', g).forEach((d, n) => d.style.setProperty('--k', Math.min(n, 12))); });
    title.textContent = last ? 'Your menu' : titles[cur];
    done.hidden = !last; filter.hidden = last; next.hidden = last; back.hidden = cur === 0;
    if (!last) next.innerHTML = `${cur + 1 < groups.length ? 'Next: ' + titles[cur + 1] : 'See your menu'} <i>→</i>`;
    $$('.mc-course').forEach((c, k) => c.classList.toggle('now', k === cur));
    msg.textContent = '';
  };
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
  next.addEventListener('click', () => { go(cur + 1); if (innerWidth < 900) sec.scrollIntoView({ behavior: 'smooth' }); });
  back.addEventListener('click', () => go(cur - 1));
  $$('button', filter).forEach((b) => b.addEventListener('click', () => {
    $$('button', filter).forEach((x) => x.setAttribute('aria-pressed', x === b));
    dishes.forEach((d) => d.classList.toggle('hide', b.dataset.f !== 'all' && !d.dataset.diet.split(' ').includes(b.dataset.f)));
    $$('.mb-dishes').forEach((g) => { const h = g.previousElementSibling, any = $$('.mb-dish:not(.hide)', g).length > 0; g.hidden = !any; if (h && h.classList.contains('mb-sub')) h.hidden = !any; });
  }));
  ['.mc-n1', '.mc-n2'].forEach((s) => $(s).addEventListener('input', save));
  $('.mc-date input').addEventListener('change', save);
  peek.addEventListener('click', () => $('.mb-card-wrap').scrollIntoView({ behavior: 'smooth', block: 'start' }));
  // send, print, start again
  $('.mb-send').addEventListener('click', () => {
    const rows = $$('.mc-course').map((c) => [c.querySelector('h3').textContent, $$('li', c).map((l) => l.textContent)]).filter(([, n]) => n.length);
    if (!rows.length) { msg.textContent = 'Choose a few dishes first.'; return; }
    const who = [$('.mc-n1').textContent.trim(), $('.mc-n2').textContent.trim()].filter(Boolean).join(' & '), date = $('.mc-date input').value;
    const text = ['Hello Apna Catering, here is the wedding menu I created on your website' + (who ? ` for ${who}` : '') + (date ? ` (${date})` : '') + ':', '',
      ...rows.flatMap(([t, n]) => [t.toUpperCase(), ...n.map((x) => '• ' + x), '']), 'Please let me know if my date is available and send me a quote.'].join('\n');
    window.open('https://wa.me/447818478036?text=' + encodeURIComponent(text), '_blank');
  });
  $('.mb-print').addEventListener('click', () => window.print());
  $('.mb-clear').addEventListener('click', () => { chosen().forEach((d) => toggle(d, true)); $('.mc-n1').textContent = ''; $('.mc-n2').textContent = ''; $('.mc-date input').value = ''; save(); go(0); msg.textContent = 'Your menu has been cleared.'; });
  // restore this visit's menu
  const s = store.get();
  if (s.dishes) s.dishes.forEach((n) => { const d = dishes.find((x) => x.dataset.name === n); if (d) toggle(d, true); });
  if (s.n1) $('.mc-n1').textContent = s.n1; if (s.n2) $('.mc-n2').textContent = s.n2; if (s.date) $('.mc-date input').value = s.date;
  go(0); save();
})();
