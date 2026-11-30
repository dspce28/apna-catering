/* Create your menu. Courses in order, from chaat to the bar. A chosen dish flies onto its page in a live 3D menu book;
   pairings are suggested after each pick; combos fill the book in one go; special requests are written in with ✦.
   Send on WhatsApp, or print / save as PDF. The menu is kept for the visit. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sec = $('.mb'); if (!sec) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = $$('.mb-tab'), groups = $$('.mb-group'), dishes = $$('.mb-dish'), heroes = $$('.mb-hero-img'), title = $('.mb-title');
  const next = $('.mb-next'), back = $('.mb-back'), done = $('.mb-done'), filter = $('.mb-filter'), msg = $('.mb-msg'), peek = $('.mb-peek');
  const book = $('.mbk'), leaves = $$('.mbk-leaf'), pg = (k) => $(`.mbk-pg.course[data-course="${k}"]`), flat = (k) => $(`.mc-course[data-course="${k}"] ul`);
  const courses = groups.map((g) => g.dataset.course), titles = groups.map((g, i) => tabs[i].querySelector('span').textContent);
  const byName = new Map(dishes.map((d) => [d.dataset.name, d]));
  const text = (html) => { const t = document.createElement('span'); t.innerHTML = html; return t.textContent; };
  const store = { get() { try { return JSON.parse(localStorage.getItem('apna-menu2')) || {}; } catch (e) { return {}; } }, set(v) { try { localStorage.setItem('apna-menu2', JSON.stringify(v)); } catch (e) { /* private */ } } };
  let cur = 0, specials = [];

  /* ---------- the book: page P (cover 0, courses 1..n) is shown by flipping ceil(P/2) leaves ---------- */
  let flippedTo = 0;
  const showPage = (P) => {
    const k = Math.max(0, Math.min(leaves.length, Math.ceil(P / 2)));
    leaves.forEach((l, i) => {
      const f = i < k, was = l.classList.contains('flipped');
      l.classList.toggle('flipped', f);
      if (f !== was && !reduce) { l.style.zIndex = leaves.length + 5; setTimeout(() => { l.style.zIndex = f ? i + 1 : leaves.length - i; }, 1050); }
      else l.style.zIndex = f ? i + 1 : leaves.length - i;
    });
    flippedTo = k;
    book.dataset.state = k === 0 ? 'closed' : k === leaves.length ? 'end' : 'open';
    book.dataset.side = P % 2 ? 'L' : 'R';
    $('.mbk-prev').disabled = k === 0; $('.mbk-next').disabled = k === leaves.length;
  };
  $('.mbk-prev').addEventListener('click', () => showPage(flippedTo * 2 - 2));
  $('.mbk-next').addEventListener('click', () => showPage(flippedTo * 2 + 1));

  // keep long lists inside their page: two columns, then a smaller size
  const fit = (p) => {
    if (!p) return; const ul = $('ul', p); p.classList.remove('cols'); p.style.setProperty('--fs', 1);
    const over = () => p.scrollHeight > p.clientHeight + 1;
    if (!over()) return; p.classList.add('cols');
    let fs = 1; while (over() && fs > 0.5) { fs -= 0.05; p.style.setProperty('--fs', fs.toFixed(2)); }
  };

  /* ---------- writing dishes in ---------- */
  const sync = () => {
    const chosen = dishes.filter((d) => d.getAttribute('aria-pressed') === 'true');
    const n = chosen.length + specials.length;
    $('.mbk-count').textContent = `${n} ${n === 1 ? 'dish' : 'dishes'} chosen`;
    peek.hidden = n === 0; peek.querySelector('b').textContent = n;
    groups.forEach((g, i) => tabs[i].classList.toggle('has', !!g.querySelector('[aria-pressed=true]') || specials.some((s) => s.c === courses[i])));
    store.set({ dishes: chosen.map((d) => d.dataset.name), specials, n1: $('.mbn1').value, n2: $('.mbn2').value, date: $('.mbd').value });
  };
  const addLine = (course, html, cls, animate) => {
    const p = pg(course), li = document.createElement('li');
    li.dataset.name = html; li.className = (cls || '') + (animate && !reduce ? ' new' : ''); li.innerHTML = `<span>${html}</span>`;
    $('ul', p).appendChild(li); p.classList.add('has');
    const f = document.createElement('li'); f.dataset.name = html; f.innerHTML = html + (cls === 'sp' ? ' ✦' : ''); flat(course).appendChild(f);
    fit(p);
  };
  const dropLine = (course, html) => {
    const p = pg(course);
    $$('li', p).filter((l) => l.dataset.name === html).forEach((l) => l.remove());
    $$('li', flat(course)).filter((l) => l.dataset.name === html).forEach((l) => l.remove());
    p.classList.toggle('has', !!$('li', p)); fit(p);
  };
  const fly = (from, label, course) => {
    if (reduce || !from) return Promise.resolve();
    const target = pg(course), a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    if (!b.width) return Promise.resolve();
    const el = document.createElement('div'); el.className = 'mb-fly'; el.textContent = label; document.body.appendChild(el);
    const sx = a.left + a.width / 2, sy = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.top + b.height * 0.55;
    el.style.left = sx + 'px'; el.style.top = sy + 'px'; el.style.translate = '-50% -50%';
    return new Promise((res) => {
      el.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${(tx - sx) * 0.5}px, ${(ty - sy) * 0.5 - 90}px) scale(.9)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${tx - sx}px, ${ty - sy}px) scale(.35)`, opacity: 0 }], { duration: 750, easing: 'cubic-bezier(.45,.05,.3,1)' }).onfinish = () => {
        el.remove();
        for (let i = 0; i < 10; i++) {
          const s = document.createElement('i'); s.className = 'mb-spark'; s.style.left = tx + 'px'; s.style.top = ty + 'px'; document.body.appendChild(s);
          const ang = Math.random() * Math.PI * 2, d = 20 + Math.random() * 40;
          s.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * d}px, ${Math.sin(ang) * d}px)`, opacity: 0 }], { duration: 650, easing: 'ease-out' }).onfinish = () => s.remove();
        }
        res();
      };
    });
  };
  const turnTo = (course) => { const P = courses.indexOf(course) + 1; if (Math.ceil(P / 2) !== flippedTo) showPage(P); const p = pg(course); p.classList.remove('now'); void p.offsetWidth; p.classList.add('now'); };
  const toggle = (d, opts = {}) => {
    const on = d.getAttribute('aria-pressed') !== 'true'; d.setAttribute('aria-pressed', on);
    const c = d.dataset.course, html = d.dataset.name;
    if (on) {
      if (opts.quiet) addLine(c, html, '', false);
      else { turnTo(c); d.classList.remove('pulse'); void d.offsetWidth; d.classList.add('pulse'); setTimeout(() => fly(d, text(html), c).then(() => addLine(c, html, '', true)), Math.ceil((courses.indexOf(c) + 1) / 2) !== flippedTo ? 450 : 0); }
    } else dropLine(c, html);
    if (!opts.quiet) { msg.textContent = `${text(html)} ${on ? 'added to' : 'removed from'} your menu.`; if (on && !opts.noPair) suggest(d); else if (!on) $('.mb-pair').hidden = true; }
    sync();
  };
  dishes.forEach((d) => d.addEventListener('click', () => toggle(d)));

  /* ---------- pairings ---------- */
  const PAIRS = [
    [/Rogan Josh|Bhuna|Karahi|Korma|Qorma|Jalfrezi|Balti|Desi Style|Tikka Masala|Makhanwala|Makhni Masala|Pasanda|Achari$|Adraki|Dopiaza|Methi$|Black Pepper$/, ['Garlic &amp; Coriander Naan', 'Jeera Onion Pulao', 'Cucumber &amp; Mint Raita']],
    [/Saag|Sarson/, ['Makki Roti', 'Mixed Achari Pickle', 'Original Lassi']],
    [/Chole|Choley|Kabuli Chana|Aloo Chana/, ['Bhatura', 'Kachumber Salad', 'Mango Pickle'.replace('Mango Pickle', 'Mixed Achari Pickle')]],
    [/^Dal |Dal Makhani|Chana Dal|Toor Dal|Rajmah/, ['Jeera Onion Pulao', 'Tandoori Roti', 'Boondi Raita']],
    [/Paneer|Kofta|Malai Kofta|Mixed Vegetable|Bharta|Aloo Gobi|Bhindi|Okra|Tinda/, ['Tandoori Naan', 'Vegetable Pulao', 'Mixed Raita']],
    [/Lamb|Keema/, ['Red Wine', 'Lachha Salad with Mint Dressing']],
    [/Tikka|Kebab|Tandoori|Seekh|Chops|Shashlik|Grill/, ['Fresh Mint &amp; Coriander Chutney', 'Lachha Salad with Mint Dressing', 'Kingfisher']],
    [/Chaat|Gol Gappe|Pani Puri|Bhel|Kachori|Papad/, ['Imli Chutney', 'Fresh Mint &amp; Coriander Chutney', 'Mango Lassi']],
    [/Fish|Prawn|Salmon/, ['Mint Raita', 'White Wine', 'Garlic &amp; Coriander Naan']],
    [/Pakora|Samosa|Bhaji|Spring Roll|Wedges/, ['Imli Chutney', 'Sweet Chilli Sauce', 'Masala Tea']],
    [/Biryani/, ['Boondi Raita', 'Mixed Raita', 'Kachumber Salad']],
    [/Pulao/, ['Boondi Raita', 'Dal Makhani']],
    [/Naan|Roti|Paratha|Bhatura|Puri/, ['Dal Makhani', 'Mixed Achari Pickle']],
    [/Gulab Jamun|Jalebi|Gajrela|Kala Jamun/, ['Kulfi: Mango, Malai, Pistachio', 'Masala Tea']],
    [/Rasmalai|Kheer|Firni|Rasgulla|Barfi|Zarda/, ['Fresh Jalebi', 'Exotic Fresh Fruit Platter', 'Punjabi Tea']],
    [/Whisky|Malt|Chivas|Johnnie|Jack Daniel|Bell's|Bunnahabhain|Ledaig|Deanston|Tobermory|Laphroaig|Cognac/, ['Lamb Seekh Kebab', 'Chicken Tikka', 'Crisps, Mixed Nuts, Dry Fruit &amp; Nachos']],
    [/Champagne|Moët|Wine/, ['King Prawn Tempura', 'Malai Chicken Tikka', 'Paneer Tikka']],
    [/Kingfisher|Cobra|Beer|Peroni|Stella|Heineken|Tiger|Carlsberg|Budweiser|Becks/, ['Chicken Pakora', 'Chilli Paneer', 'Lamb Seekh Kebab']],
    [/Lassi|Juice|Lemonade/, ['Pani Puri / Gol Gappe', 'Aloo Tikki / Sweet Potato &amp; Chana Masala']],
  ];
  const suggest = (d) => {
    const name = text(d.dataset.name), rule = PAIRS.find(([re]) => re.test(name));
    const box = $('.mb-pair'); if (!rule) { box.hidden = true; return; }
    const picks = rule[1].map((n) => byName.get(n)).filter((x) => x && x.getAttribute('aria-pressed') !== 'true').slice(0, 3);
    if (!picks.length) { box.hidden = true; return; }
    $('.mb-pair-for').textContent = name;
    $('.mb-pair-list').innerHTML = '';
    picks.forEach((x) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = x.dataset.name; b.addEventListener('click', () => { toggle(x, { noPair: true }); b.remove(); if (!$('.mb-pair-list button')) box.hidden = true; }); $('.mb-pair-list').appendChild(b); });
    box.hidden = false; box.style.animation = 'none'; void box.offsetWidth; box.style.animation = '';
  };

  /* ---------- combos: the whole menu is written in, page by page ---------- */
  $$('.mb-combo').forEach((c) => c.addEventListener('click', async () => {
    $$('.mb-combo').forEach((x) => x.classList.toggle('used', x === c));
    const list = c.dataset.dishes.split('|').map((n) => byName.get(n)).filter(Boolean);
    $('.mb-pair').hidden = true;
    let last = null;
    for (const d of list) {
      if (d.getAttribute('aria-pressed') === 'true') continue;
      const course = d.dataset.course;
      if (course !== last && !reduce) { turnTo(course); await new Promise((r) => setTimeout(r, last ? 650 : 900)); last = course; }
      toggle(d, { quiet: true }); const li = $$(`li`, pg(course)).pop(); if (li && !reduce) li.classList.add('new');
      if (!reduce) await new Promise((r) => setTimeout(r, 120));
    }
    msg.textContent = `${text(c.querySelector('b').innerHTML)} added: ${list.length} dishes. Change anything you like.`;
    sync();
  }));

  /* ---------- special requests ---------- */
  $$('.mb-special').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault(); const inp = $('input', f), v = inp.value.trim(); if (!v) return;
    const safe = v.replace(/[<>&"]/g, (ch) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[ch]));
    specials.push({ c: f.dataset.course, n: safe }); inp.value = '';
    turnTo(f.dataset.course); fly($('button', f), v, f.dataset.course).then(() => addLine(f.dataset.course, safe, 'sp', true));
    msg.textContent = `Special request added: ${v}. We'll confirm it with you.`; sync();
  }));
  // tapping a written line in the book removes it
  book.addEventListener('click', (e) => {
    const li = e.target.closest('.mbk-pg li'); if (!li) return;
    const course = li.closest('.mbk-pg').dataset.course, name = li.dataset.name, d = byName.get(name);
    if (d && d.getAttribute('aria-pressed') === 'true') toggle(d);
    else { specials = specials.filter((s) => !(s.c === course && s.n === name)); dropLine(course, name); sync(); }
  });

  /* ---------- names and date onto the cover ---------- */
  const cover = () => {
    const a = $('.mbn1').value.trim(), b = $('.mbn2').value.trim(), dt = $('.mbd').value;
    $('.bn1').textContent = a || b ? [a, b].filter(Boolean).join(' & ') : 'Your names';
    const ds = dt ? new Date(dt + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    $('.mbk-pg.cover .bd').textContent = ds; $('.mc-names').textContent = [a, b].filter(Boolean).join(' & '); $('.mc-date').textContent = ds;
    sync();
  };
  ['.mbn1', '.mbn2', '.mbd'].forEach((s) => $(s).addEventListener('input', cover));
  $('.mbn1').addEventListener('focus', () => showPage(0));

  /* ---------- steps ---------- */
  const go = (i) => {
    cur = Math.max(0, Math.min(tabs.length - 1, i)); const last = cur === groups.length;
    tabs.forEach((t, k) => (k === cur ? t.setAttribute('aria-current', 'step') : t.removeAttribute('aria-current')));
    groups.forEach((g, k) => { g.hidden = k !== cur; if (k === cur) $$('.mb-dish', g).forEach((d, n) => d.style.setProperty('--k', Math.min(n, 14))); });
    heroes.forEach((h, k) => h.classList.toggle('on', k === Math.min(cur, heroes.length - 1)));
    title.textContent = last ? 'Your menu' : titles[cur]; title.classList.remove('swap'); void title.offsetWidth; title.classList.add('swap');
    done.hidden = !last; next.hidden = last; back.hidden = cur === 0;
    filter.hidden = last || ['drinks', 'bar'].includes(courses[cur]);
    if (!last) next.innerHTML = `${cur + 1 < groups.length ? 'Next: ' + titles[cur + 1] : 'See your menu'} <i>→</i>`;
    $('.mb-pair').hidden = true; msg.textContent = '';
    if (last) showPage(0); else turnTo(courses[cur]);
  };
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
  next.addEventListener('click', () => { go(cur + 1); if (innerWidth < 900) $('.mb-hero').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  back.addEventListener('click', () => go(cur - 1));
  $$('button', filter).forEach((b) => b.addEventListener('click', () => {
    $$('button', filter).forEach((x) => x.setAttribute('aria-pressed', x === b));
    dishes.forEach((d) => d.classList.toggle('hide', b.dataset.f !== 'all' && d.dataset.diet !== 'alcohol' && !d.dataset.diet.split(' ').includes(b.dataset.f)));
    $$('.mb-dishes').forEach((g) => { const h = g.previousElementSibling, any = $$('.mb-dish:not(.hide)', g).length > 0; g.hidden = !any; if (h && h.classList.contains('mb-sub')) h.hidden = !any; });
  }));
  peek.addEventListener('click', () => $('.mb-book-col').scrollIntoView({ behavior: 'smooth', block: 'start' }));

  /* ---------- send, print, start again ---------- */
  $('.mb-send').addEventListener('click', () => {
    const rows = courses.map((c, i) => [titles[i], $$('li', flat(c)).map((l) => l.textContent)]).filter(([, n]) => n.length);
    if (!rows.length) { msg.textContent = 'Choose a few dishes first.'; return; }
    const who = [$('.mbn1').value.trim(), $('.mbn2').value.trim()].filter(Boolean).join(' & '), dt = $('.mbd').value;
    const msgText = ['Hello Apna Catering, here is the wedding menu I created on your website' + (who ? ` for ${who}` : '') + (dt ? ` (${dt})` : '') + ':', '',
      ...rows.flatMap(([t, n]) => [t.toUpperCase(), ...n.map((x) => '• ' + x), '']), specials.length ? '✦ = special request, not on your standard list.\n' : '', 'Please let me know if my date is available and send me a quote.'].join('\n');
    window.open('https://wa.me/447818478036?text=' + encodeURIComponent(msgText), '_blank');
  });
  $('.mb-print').addEventListener('click', () => window.print());
  // email the menu to yourself (opens your email app with the menu written in)
  const emailBtn = $('.mb-email');
  if (emailBtn) emailBtn.addEventListener('click', () => {
    const rows = courses.map((c, i) => [titles[i], $$('li', flat(c)).map((l) => l.textContent)]).filter(([, n]) => n.length);
    if (!rows.length) { msg.textContent = 'Choose a few dishes first.'; return; }
    const who = [$('.mbn1').value.trim(), $('.mbn2').value.trim()].filter(Boolean).join(' & ');
    const body = ['My wedding menu' + (who ? ` for ${who}` : '') + ', created on the Apna Catering website:', '', ...rows.flatMap(([t, n]) => [t.toUpperCase(), ...n.map((x) => '• ' + x), '']),
      'Open it again any time on this device: ' + location.href, '', 'Apna Catering · 07818 478036 · hello@apnacatering.co.uk'].join('\n');
    location.href = 'mailto:?subject=' + encodeURIComponent('My Apna Catering wedding menu') + '&body=' + encodeURIComponent(body);
  });
  $('.mb-clear').addEventListener('click', () => {
    dishes.filter((d) => d.getAttribute('aria-pressed') === 'true').forEach((d) => toggle(d, { quiet: true }));
    specials.forEach((s) => dropLine(s.c, s.n)); specials = []; $$('.mb-combo').forEach((x) => x.classList.remove('used'));
    ['.mbn1', '.mbn2', '.mbd'].forEach((s) => { $(s).value = ''; }); cover(); go(0); msg.textContent = 'Your menu has been cleared.';
  });

  /* ---------- restore this visit's menu, then open the book ---------- */
  const s = store.get();
  (s.dishes || []).forEach((n) => { const d = byName.get(n); if (d) toggle(d, { quiet: true }); });
  (s.specials || []).forEach((x) => { specials.push(x); addLine(x.c, x.n, 'sp', false); });
  if (s.n1) $('.mbn1').value = s.n1; if (s.n2) $('.mbn2').value = s.n2; if (s.date) $('.mbd').value = s.date;
  cover(); go(0); showPage(0); sync();
  new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { o.disconnect(); setTimeout(() => turnTo(courses[cur]), reduce ? 0 : 700); } }), { threshold: 0.4 }).observe(book);
  addEventListener('resize', () => $$('.mbk-pg.course').forEach(fit));
})();
