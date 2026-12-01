/* Background music, on by default. It tries to start as the page loads; browsers that block sound until the visitor
   interacts start it on their first tap, click or key press instead. The round toggle at the top right of the menu bar
   turns it off or on, and the choice is remembered across pages. Fades in and out, and resumes where it left off. */
(() => {
  const MUSIC_SRC = 'audio/tujhe-dekha-trial.mp3';  // TRIAL ONLY, unlicensed: replace before the domain goes live (see README)
  const VOL = 0.3;        // during the entrance: the track's opening plays with the curtains
  const VOL_BG = 0.12;    // once inside: soft background, so reading the site is not disturbed
  let level = VOL_BG;
  const store = { get(k) { try { return localStorage.getItem('apna-music-' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('apna-music-' + k, v); } catch (e) { /* private */ } } };
  const pos = { get() { try { return parseFloat(sessionStorage.getItem('apna-music-t')) || 0; } catch (e) { return 0; } }, set(v) { try { sessionStorage.setItem('apna-music-t', v); } catch (e) { /* private */ } } };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let audio = null, fadeT = 0, playing = false;
  const fade = (to, ms, done) => {
    clearInterval(fadeT); const from = audio.volume, t0 = performance.now();
    fadeT = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / ms); audio.volume = Math.max(0, Math.min(1, from + (to - from) * k)); if (k === 1) { clearInterval(fadeT); done && done(); } }, 30);
  };
  const ensure = () => {
    if (audio) return audio;
    audio = new Audio(MUSIC_SRC); audio.loop = true; audio.preload = 'auto'; audio.volume = 0;
    const t = pos.get(); if (t) audio.addEventListener('loadedmetadata', () => { audio.currentTime = t % (audio.duration || 1e9); }, { once: true });
    addEventListener('pagehide', () => { if (audio && !audio.paused) pos.set(audio.currentTime); });
    return audio;
  };
  const buttons = () => document.querySelectorAll('.snd');
  const show = (on) => buttons().forEach((b) => { b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Turn music off' : 'Turn music on'); });
  const start = () => ensure().play().then(() => { playing = true; fade(level, reduce ? 200 : 1800); show(true); return true; }).catch(() => false);
  const stop = () => { playing = false; show(false); if (audio) fade(0, 500, () => audio.pause()); };
  const wanted = () => store.get('off') !== '1';
  window.apnaMusic = {
    start: (entry) => { store.set('off', '0'); if (entry) level = VOL; return start(); },
    off: () => { store.set('off', '1'); stop(); },
    // after the entrance: ease down to background level over a few seconds
    settle: () => { level = VOL_BG; if (playing && audio) fade(VOL_BG, reduce ? 300 : 4000); },
  };

  // the first tap / click / key press anywhere starts the music if the browser blocked it on load
  const kick = (e) => {
    if (playing || !wanted() || (e && e.target && e.target.closest && e.target.closest('.snd, .ld'))) return;
    start().then((ok) => { if (ok) ['pointerdown', 'keydown', 'touchend'].forEach((ev) => removeEventListener(ev, kick, true)); });
  };
  const init = () => {
    buttons().forEach((b) => b.addEventListener('click', () => {
      if (playing) { store.set('off', '1'); stop(); } else { store.set('off', '0'); start(); }
    }));
    show(false);
    if (wanted()) {
      start();
      ['pointerdown', 'keydown', 'touchend'].forEach((ev) => addEventListener(ev, kick, { capture: true }));
    }
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', init, { once: true }); else init();
})();
