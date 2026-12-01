/* Loader: the emblem fills with colour from the bottom like a glass (the line and percentage follow the page's real
   image loading), then waits for a click on the logo, which starts the music and opens a jharokha arch onto the site.
   Once per session (or always, with data-always). Tap / scroll / key speeds it to the end. Never longer than ~3s.
   window.apnaLoader.play(slow, targetFn, docFn) replays it (used by the demo page). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const navLogo = () => document.querySelector('.nav .brand img');
  const make = () => {
    const el = document.createElement('div'); el.className = 'ld'; el.setAttribute('role', 'status'); el.setAttribute('aria-label', 'Loading Apna Catering');
    el.innerHTML = `<div class="ld-box"><div class="ld-brand"><div class="ld-mark"><i class="dim"></i><i class="fill"></i><i class="shine"></i></div>
      <div class="ld-name"><b>Apna</b><small>Catering · Est. 1995</small></div></div>
      <div class="ld-bar"><i></i></div><p class="ld-pc">Loading 0%</p></div>`;
    return el;
  };
  // the share of eager images that have finished loading (lazy, below-the-fold images are ignored)
  const realProgress = (doc) => {
    if (doc.readyState === 'complete') return 1;
    const imgs = [...doc.images].filter((i) => i.loading !== 'lazy');
    if (!imgs.length) return 0.5;
    return Math.min(0.95, imgs.filter((i) => i.complete).length / imgs.length);
  };
  // the photo-real jharokha entrance is fetched only when the loader actually plays (first visit of the session)
  const loadEntrance = () => {
    if (document.querySelector('script[data-jx]')) return;
    const s = document.createElement('script'); s.type = 'module'; s.src = 'jharokha-photo.js'; s.dataset.jx = '1'; document.head.appendChild(s);
  };
  const play = (slow, targetFn, docFn) => {
    loadEntrance();
    document.querySelectorAll('.ld').forEach((e) => e.remove());
    const ls = slow ? 3 : 1, el = make(); el.style.setProperty('--ls', ls); document.body.appendChild(el);
    const fill = el.querySelector('.fill'), bar = el.querySelector('.ld-bar i'), pc = el.querySelector('.ld-pc'), mark = el.querySelector('.ld-mark');
    const getTarget = targetFn || navLogo, getDoc = docFn || (() => document);
    const hideNav = (on) => { const t = getTarget(); if (t) t.style.opacity = on ? '0' : ''; };
    hideNav(true);
    const t0 = performance.now(), MIN = 1500 * ls, MAX = 3000 * ls;
    let shown = reduce ? 1 : 0, done = false, skip = false;
    const end = () => { hideNav(false); el.classList.add('fade'); setTimeout(() => el.remove(), 700 * ls); };
    const fly = () => {
      el.classList.add('fly');
      const tgt = getTarget(), a = mark.getBoundingClientRect();
      let b = tgt && tgt.getBoundingClientRect();
      if (b && targetFn && targetFn.offset) { const o = targetFn.offset(); b = { left: b.left + o.x, top: b.top + o.y, width: b.width, height: b.height }; }
      if (!b || !b.width || reduce) { end(); return; }
      const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2), s = b.width / a.width;
      mark.animate([{ transform: 'none' }, { transform: `translate(${dx}px, ${dy}px) scale(${s})` }],
        { duration: 750 * ls, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = end;
    };
    // the jharokha entrance: a gold sliver rises from the floor and blooms into a palace arch that opens onto the site
    const W = () => innerWidth, H = () => innerHeight;
    const ARCH = 'M-50 0 V-58 C-50 -74 -40 -84 -22 -90 C-10 -94 -4 -97 0 -104 C4 -97 10 -94 22 -90 C40 -84 50 -74 50 -58 V0';
    const jharokha = (whenDone) => {
      const ov = document.createElement('div'); ov.className = 'jk';
      ov.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><defs>
          <mask id="jkm"><rect width="100" height="100" fill="#fff"/><g class="jk-w" transform="translate(50 100) scale(0.012 0)"><path d="${ARCH} Z" fill="#000"/></g></mask>
          <radialGradient id="jkbg" cx="50%" cy="48%" r="70%"><stop offset="0" stop-color="#4a0b18"/><stop offset=".62" stop-color="#2c050e"/><stop offset="1" stop-color="#1c030a"/></radialGradient></defs>
        <rect width="100" height="100" fill="url(#jkbg)" mask="url(#jkm)"/>
        <g class="jk-w" transform="translate(50 100) scale(0.012 0)">
          <path d="${ARCH}" fill="none" stroke="#f0d28e" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
          <path d="${ARCH}" fill="none" stroke="#b8873a" stroke-width="0.8" vector-effect="non-scaling-stroke" transform="scale(1.035 1.02)"/>
        </g></svg><i class="jk-glow"></i><i class="jk-tip"></i>`;
      document.body.appendChild(ov);
      const wins = ov.querySelectorAll('.jk-w'), tip = ov.querySelector('.jk-tip'), glow = ov.querySelector('.jk-glow');
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const spark = (x, y) => {
        const p = document.createElement('i'); p.className = 'jk-spark'; p.style.left = x + 'px'; p.style.top = y + 'px'; ov.appendChild(p);
        p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${(Math.random() - 0.5) * 60}px), calc(-50% - ${20 + Math.random() * 50}px)) scale(.3)`, opacity: 0 }],
          { duration: 700 + Math.random() * 500, easing: 'ease-out' }).onfinish = () => p.remove();
      };
      const LINE = reduce ? 1 : 850, BLOOM = reduce ? 1 : 1500, t0 = performance.now();
      let lastSpark = 0;
      const frame = (t) => {
        const e = t - t0; let sx, sy;
        if (e < LINE) {                                              // the sliver rises, with a glowing tip shedding sparks
          sy = ease(e / LINE); sx = 0.012;
          const y = H() * (1 - sy * 1.04); tip.style.transform = `translate(${W() / 2}px, ${y}px)`; tip.style.opacity = 1;
          if (t - lastSpark > 55) { lastSpark = t; spark(W() / 2, y); }
        } else {                                                     // then it blooms into the arch and opens past the screen
          const k = ease(Math.min(1, (e - LINE) / BLOOM)); sx = 0.012 + k * 2.4; sy = 1 + k * 1.15;
          tip.style.opacity = Math.max(0, 1 - k * 4); glow.style.opacity = (Math.sin(Math.min(1, k * 1.25) * Math.PI) * 0.85).toFixed(3);
        }
        wins.forEach((w) => w.setAttribute('transform', `translate(50 100) scale(${sx} ${sy})`));
        if (e < LINE + BLOOM) requestAnimationFrame(frame);
        else { ov.classList.add('done'); setTimeout(() => ov.remove(), 400); whenDone && whenDone(); }
      };
      requestAnimationFrame(frame);
      return ov;
    };
    // the loader ends with "Click on the logo to enter"; that click starts the music (the browser needs a click for sound)
    const finish = () => {
      el.querySelector('.shine').classList.add('go');
      setTimeout(() => {
        pc.textContent = 'Click on the logo to enter'; pc.classList.add('ld-hint');
        el.classList.add('gate'); mark.setAttribute('role', 'button'); mark.setAttribute('tabindex', '0'); mark.setAttribute('aria-label', 'Enter the website with music');
        const quiet = document.createElement('button'); quiet.type = 'button'; quiet.className = 'ld-quiet'; quiet.textContent = 'Enter without sound';
        el.querySelector('.ld-box').appendChild(quiet);
        let went = false;
        const go = (withSound) => {
          if (went) return; went = true;
          const m = window.apnaMusic; if (m) { if (withSound) m.start(true); else m.off(); }
          // photo-real entrance: its wall (the same background as this loader) fades in over the logo, so the logo dissolves into it
          const settle = () => { hideNav(false); if (window.apnaMusic && window.apnaMusic.settle) window.apnaMusic.settle(); };
          if (window.apnaJharokhaPhoto) { el.classList.add('leave'); window.apnaJharokhaPhoto(settle); setTimeout(() => el.remove(), 900); return; }
          el.classList.add('enter');
          setTimeout(() => { if (window.apnaJharokha) window.apnaJharokha(settle); else jharokha(settle); el.remove(); }, reduce ? 0 : 420);
        };
        mark.addEventListener('click', (e) => { e.stopPropagation(); go(true); });
        mark.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(true); } });
        quiet.addEventListener('click', (e) => { e.stopPropagation(); go(false); });
        setTimeout(() => mark.focus({ preventScroll: true }), 60);
      }, 420 * ls);
    };
    const tick = (t) => {
      if (done) return;
      const time = Math.min(1, (t - t0) / MIN), real = realProgress(getDoc());
      const target = skip || t - t0 > MAX ? 1 : Math.min(time, Math.max(real, time * 0.9));
      shown += (target - shown) * (skip ? 0.35 : 0.09 / ls * 1.6); if (target === 1 && shown > 0.995) shown = 1;
      const p = shown, calm = 1 - p;
      const wave = (x) => (Math.sin(x * 6.3 + t / (170 * ls)) * 2.4 + Math.sin(x * 11 + t / (120 * ls)) * 1.1) * calm;
      const level = 100 - p * 104;   // a touch past the brim at 100%
      const pts = []; for (let k = 0; k <= 24; k++) { const x = k / 24; pts.push(`${(x * 100).toFixed(1)}% ${(level + wave(x)).toFixed(2)}%`); }
      fill.style.clipPath = `polygon(${pts.join(',')},100% 100%,0% 100%)`;
      bar.style.width = (p * 100).toFixed(1) + '%';
      const n = Math.round(p * 100); pc.textContent = (n < 60 ? 'Loading ' : n < 100 ? 'Almost there ' : 'Welcome ') + n + '%';
      if (p >= 1) { done = true; finish(); return; }
      requestAnimationFrame(tick);
    };
    const hurry = () => { skip = true; };
    el.addEventListener('pointerdown', hurry); addEventListener('wheel', hurry, { once: true, passive: true }); addEventListener('keydown', hurry, { once: true });
    requestAnimationFrame(tick);
  };
  window.apnaLoader = { play };
  const always = document.currentScript && document.currentScript.hasAttribute('data-always');
  let seen = false; try { seen = sessionStorage.getItem('apna-ld') === '1'; sessionStorage.setItem('apna-ld', '1'); } catch (e) { /* private mode */ }
  if (!always && !seen) { if (document.body) play(false); else addEventListener('DOMContentLoaded', () => play(false), { once: true }); }
})();
