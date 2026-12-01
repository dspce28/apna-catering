/* Background music. Browsers only allow sound after a tap, so the visitor turns it on: a "Play music" button on the
   loader and a small toggle on every page. Fades in and out, keeps playing across pages (resuming where it was),
   and remembers the choice for the visit. The track is set in MUSIC_SRC below. */
(() => {
  const MUSIC_SRC = 'audio/trial-preview-only.mp3';  // PREVIEW ONLY: unlicensed trial track, never for the live domain
  const VOL = 0.35;
  const store = { get(k) { try { return sessionStorage.getItem('apna-music-' + k); } catch (e) { return null; } }, set(k, v) { try { sessionStorage.setItem('apna-music-' + k, v); } catch (e) { /* private */ } } };
  let audio = null, fadeT = 0;
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'music-btn'; btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<span class="mb-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="mb-lab">Music</span>';
  btn.setAttribute('aria-label', 'Play background music');
  const fade = (to, ms, done) => {
    clearInterval(fadeT); const from = audio.volume, t0 = performance.now();
    fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); audio.volume = from + (to - from) * k; if (k === 1) { clearInterval(fadeT); done && done(); } }, 30);
  };
  const ensure = () => {
    if (audio) return audio;
    audio = new Audio(MUSIC_SRC); audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
    const t = parseFloat(store.get('t')); if (t) audio.addEventListener('loadedmetadata', () => { audio.currentTime = t % (audio.duration || 1e9); }, { once: true });
    addEventListener('pagehide', () => { if (audio && !audio.paused) store.set('t', audio.currentTime); });
    return audio;
  };
  const play = () => {
    ensure().play().then(() => { fade(VOL, 1600); btn.setAttribute('aria-pressed', 'true'); btn.setAttribute('aria-label', 'Pause background music'); store.set('on', '1'); })
      .catch(() => { /* still needs a tap: leave the button ready */ });
  };
  const pause = () => { if (!audio) return; fade(0, 600, () => audio.pause()); btn.setAttribute('aria-pressed', 'false'); btn.setAttribute('aria-label', 'Play background music'); store.set('on', '0'); };
  btn.addEventListener('click', () => (btn.getAttribute('aria-pressed') === 'true' ? pause() : play()));
  const mount = () => {
    document.body.appendChild(btn);
    // on the loader: a gentle invitation
    const ld = document.querySelector('.ld .ld-box');
    if (ld && store.get('on') !== '0') {
      const inv = document.createElement('button'); inv.type = 'button'; inv.className = 'ld-music'; inv.innerHTML = '♪ &nbsp;Play music';
      inv.addEventListener('pointerdown', (e) => e.stopPropagation());
      inv.addEventListener('click', (e) => { e.stopPropagation(); play(); inv.textContent = '♪  Playing'; inv.disabled = true; });
      ld.appendChild(inv);
    }
    // the visitor chose music on an earlier page: carry on from their first tap or key here
    if (store.get('on') === '1') {
      play();
      const resume = () => { if (btn.getAttribute('aria-pressed') !== 'true' && store.get('on') === '1') play(); };
      ['pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, resume, { once: true, capture: true }));
    }
  };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount, { once: true });
})();
