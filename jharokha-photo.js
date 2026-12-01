/* The royal entrance from real-looking imagery: a photographic sandstone jharokha (img/jx/jharokha.webp, its window
   cut out) on the wine wall. Behind its window hang silk curtains made from a photographed silk panel
   (img/jx/curtain.webp) laid on real 3D cloth (WebGL), so they fold, gather and swag aside in real light, under a
   swagged pelmet with gold fringe (img/jx/pelmet.webp) that lifts away. The diyas flicker, light and petals spill
   out, then the view moves forward through the window onto the website.
   window.apnaJharokhaPhoto(onDone, {parent, speed}) runs it (~6.6s). */
import * as THREE from './vendor/three.module.min.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (t) => t * t * (3 - 2 * t);

// the picture and where its window is (pixels in the 896 x 1200 image)
const IMG = { w: 896, h: 1200, win: { x1: 312, y1: 474, x2: 583, y2: 844 }, diyas: [[236, 826], [656, 826]] };
const SRC = { frame: 'img/jx/jharokha.webp', curtain: 'img/jx/curtain.webp', pelmet: 'img/jx/pelmet.webp' };
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
let preload = null;
const assets = () => (preload = preload || Promise.all([loadImg(SRC.frame), loadImg(SRC.curtain), loadImg(SRC.pelmet)]));
// start fetching as soon as the module loads, so the images are ready by the time the visitor clicks the logo
assets().catch(() => {});

// ---------- the silk on real cloth ----------
const SEG_U = 40, SEG_V = 60;
const poseCurtain = (geo, side, l, t, Wn, TOP, H) => {
  const p = geo.attributes.position, vt = 0.52;
  for (let j = 0; j <= SEG_V; j++) {
    const v = j / SEG_V;
    const wv = v < vt ? lerp(0.46, 0.12, smooth(v / vt)) : lerp(0.12, 0.2, (v - vt) / (1 - vt));
    const width = lerp(Wn, wv * Wn, l), gather = Math.sqrt(Wn / width);
    const bell = Math.exp(-Math.pow((v - vt) / 0.22, 2));
    for (let i = 0; i <= SEG_U; i++) {
      const u = i / SEG_U;                                       // 0 outer edge, 1 inner (meeting) edge
      let x = -Wn + 0.04 + u * width + Math.sin(t * 1.3 + v * 2.2) * 0.02 * u * v * (1 - l);
      let y = TOP - v * H + l * 0.36 * Math.pow(v, 2.4) * u * H / 2.8;
      const z = 0.045 * gather * Math.sin(u * Math.PI * 2 * 7.5) * (0.6 + 0.4 * v) + l * 0.16 * Math.sin(Math.PI * u) * bell;
      p.setXYZ(j * (SEG_U + 1) + i, side < 0 ? x : -x, y, z);
    }
  }
  p.needsUpdate = true; geo.computeVertexNormals();
};
const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };

const curtainsGL = (host, curtainImg) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setClearColor(0, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;   // keep the silk's own colour
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); host.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10);
  const map = new THREE.Texture(curtainImg); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true;
  const mat = (flip) => { const t = map.clone(); t.needsUpdate = true; if (flip) { t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; } return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.5, sheen: 0.8, sheenColor: new THREE.Color(0xffc8dc), sheenRoughness: 0.35, side: THREE.DoubleSide }); };
  const L = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, SEG_U, SEG_V), mat(false)), R = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, SEG_U, SEG_V), mat(true));
  scene.add(L, R);
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x50202a, 1.5));
  const key = new THREE.DirectionalLight(0xffe8c8, 1.3); key.position.set(-2, 3, 4); scene.add(key);
  const back = new THREE.PointLight(0xfff0d0, 0, 6, 1.4); back.position.set(0, 0, -1.2); scene.add(back);
  let Wn = 1, H = 2.8, TOP = 1.4;
  const size = (w, h) => { renderer.setSize(w, h, false); const a = h / w; Wn = 1.06; H = 2 * a * 1.04; TOP = a + 0.02; cam.left = -1.04; cam.right = 1.04; cam.top = a * 1.04; cam.bottom = -a * 1.04; cam.updateProjectionMatrix(); };
  const draw = (l, t) => { poseCurtain(L.geometry, -1, l, t, Wn, TOP, H); poseCurtain(R.geometry, 1, l, t, Wn, TOP, H); back.intensity = Math.sin(clamp(l * 1.1) * Math.PI / 2) * 3; renderer.render(scene, cam); };
  const dispose = () => { scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } }); map.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignore */ } };
  return { size, draw, dispose, el: renderer.domElement };
};

// plain fallback without WebGL: the same photographed silk, sliding and narrowing aside
const curtains2D = (host, curtainImg) => {
  const mk = (flip) => { const i = curtainImg.cloneNode(); i.className = 'jxp-c2d' + (flip ? ' r' : ''); host.appendChild(i); return i; };
  const L = mk(false), R = mk(true);
  return { size() {}, draw(l) { L.style.transform = `translateX(${-l * 38}%) scaleX(${1 - l * 0.72})`; R.style.transform = `scaleX(-1) translateX(${-l * 38}%) scaleX(${1 - l * 0.72})`; }, dispose() {}, el: null };
};

window.apnaJharokhaPhoto = (onDone, opts = {}) => {
  const ov = document.createElement('div'); ov.className = 'jx jxp'; (opts.parent || document.body).appendChild(ov);
  ov.innerHTML = `<i class="jxp-wall"></i><i class="jxp-focus"></i><i class="jxp-spot"></i><div class="jxp-stage"><i class="jxp-back"></i><div class="jxp-cur"></div>
    <img class="jxp-pel" alt=""><img class="jxp-frame" alt=""><i class="jxp-light"></i>${IMG.diyas.map(() => '<i class="jxp-diya"></i>').join('')}</div>`;
  const spot = ov.querySelector('.jxp-spot'), focus = ov.querySelector('.jxp-focus'), $ = (s) => ov.querySelector(s), stage = $('.jxp-stage'), wall = $('.jxp-wall'), back = $('.jxp-back'), light = $('.jxp-light'), cur = $('.jxp-cur'), pel = $('.jxp-pel'), frame = $('.jxp-frame');
  const diyas = [...ov.querySelectorAll('.jxp-diya')];
  let stopped = false, raf = 0, curt = null;
  const W = IMG.win, wx = (W.x1 / IMG.w) * 100, wy = (W.y1 / IMG.h) * 100, ww = ((W.x2 - W.x1) / IMG.w) * 100, wh = ((W.y2 - W.y1) / IMG.h) * 100;
  // the stage keeps the picture's proportions; the window parts are placed in percentages of it
  Object.assign(cur.style, { left: wx - 1 + '%', top: wy - 1 + '%', width: ww + 2 + '%', height: wh + 2 + '%' });
  Object.assign(back.style, { left: wx + '%', top: wy + '%', width: ww + '%', height: wh + '%' });
  Object.assign(light.style, { left: wx - ww * 0.3 + '%', top: wy - wh * 0.15 + '%', width: ww * 1.6 + '%', height: wh * 1.3 + '%' });
  // the swag valance hangs across the top of the opening, its ends tucked behind the carved arch, as a real one would
  Object.assign(pel.style, { left: wx + ww / 2 - ww * 0.78 + '%', top: wy - 0.6 + '%', width: ww * 1.56 + '%' });
  diyas.forEach((d, i) => Object.assign(d.style, { left: (IMG.diyas[i][0] / IMG.w) * 100 + '%', top: (IMG.diyas[i][1] / IMG.h) * 100 + '%' }));
  stage.style.transformOrigin = `${wx + ww / 2}% ${wy + wh / 2}%`;
  const layout = () => {
    // wide screens: bring the jharokha closer, so the window and its curtains hold the eye (the domes stay in view)
    const A = innerWidth / innerHeight, zoom = lerp(0.9, 1.2, clamp((A - 1.3) / 0.5));
    const h = Math.min(innerHeight * zoom, (innerWidth * 0.96 * IMG.h) / IMG.w), w = (h * IMG.w) / IMG.h;
    const top = h > innerHeight * 0.92 ? Math.max(innerHeight * 0.5 - h * 0.53, -h * 0.035) : (innerHeight - h) / 2;
    Object.assign(stage.style, { width: w + 'px', height: h + 'px', left: (innerWidth - w) / 2 + 'px', top: top + 'px' });
    // carry the photo's warm spotlight (upper left) out onto the wall, so the picture has no visible edge
    Object.assign(spot.style, { width: w * 1.1 + 'px', height: w * 0.9 + 'px', left: (innerWidth - w) / 2 + w * 0.2 - w * 0.55 + 'px', top: top + h * 0.16 - w * 0.45 + 'px' });
    if (curt) { const r = cur.getBoundingClientRect(); curt.size(Math.max(2, r.width / (parseFloat(stage.dataset.k) || 1)), Math.max(2, r.height / (parseFloat(stage.dataset.k) || 1))); }
    return { w, h };
  };
  const cleanup = () => { stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', layout); if (curt) curt.dispose(); ov.remove(); };
  const petal = (i) => {
    const r = back.getBoundingClientRect(), near = Math.random() < 0.22, size = near ? 30 + Math.random() * 12 : 15 + Math.random() * 13;
    const p = document.createElement('i'); p.className = 'jx-petal jx-petal3' + (near ? ' near' : '');
    const x0 = r.left + r.width * (0.08 + Math.random() * 0.84), y0 = r.top + r.height * (0.02 + Math.random() * 0.2);
    Object.assign(p.style, { left: x0 + 'px', top: y0 + 'px', width: size + 'px', height: size + 'px', backgroundPosition: ((Math.random() * 12 | 0) / 11 * 100) + '% 0' });
    ov.appendChild(p);
    const fall = innerHeight - y0 + 60, drift = (Math.random() - 0.5) * 260, sway = 24 + Math.random() * 40, spin = 260 + Math.random() * 520, ax = Math.random().toFixed(2), ay = (0.4 + Math.random() * 0.6).toFixed(2);
    const frames = []; for (let k = 0; k <= 6; k++) { const f = k / 6; frames.push({ offset: f, opacity: f === 0 ? 0 : f > 0.85 ? (1 - f) / 0.15 : 1,
      transform: `translate(${(drift * f + Math.sin(f * Math.PI * 3 + i) * sway).toFixed(1)}px, ${(fall * f * f * 0.35 + fall * f * 0.65).toFixed(1)}px) rotate3d(${ax}, ${ay}, .3, ${(spin * f).toFixed(0)}deg) scale(${(0.6 + 0.4 * Math.min(1, f * 4)).toFixed(2)})` }); }
    p.animate(frames, { duration: (near ? 3400 : 4200) + Math.random() * 2200, easing: 'linear', fill: 'forwards' }).onfinish = () => p.remove();
  };
  const mote = () => {
    const p = document.createElement('i'); p.className = 'jx-dust'; p.style.left = (44 + Math.random() * 12) + '%'; p.style.top = (40 + Math.random() * 26) + '%'; ov.appendChild(p);
    p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${-80 - Math.random() * 160}px) scale(1)`, opacity: 0 }],
      { duration: 1800 + Math.random() * 1400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => p.remove();
  };

  assets().then(([fi, ci, pi]) => {
    if (stopped) return;
    frame.src = fi.src; pel.src = pi.src;
    curt = webgl() ? curtainsGL(cur, ci) : curtains2D(cur, ci);
    layout(); addEventListener('resize', layout);
    const S = reduce ? 0.15 : (opts.speed || 1);
    const T = { appear: 1400 * S, hold: 850 * S, lift: 2400 * S, push: 2300 * S };
    const end = T.appear + T.hold + T.lift + T.push;
    let t0 = 0, petals = false, dust = false;
    const tick = (now) => {
      if (stopped) return;
      if (!t0) t0 = now;
      const e = opts.at != null ? opts.at : now - t0, t = e / 1000;
      // 1. the jharokha comes out of the dark
      const wa = clamp(e / 700), a = easeOut(clamp((e - 250) / T.appear)), l0 = clamp((e - T.appear - T.hold - T.lift) / T.push);
      wall.style.opacity = wa.toFixed(3); stage.style.opacity = a.toFixed(3); spot.style.opacity = (a * (1 - clamp(l0 * 1.2))).toFixed(3);
      // 2. the curtains swag aside, the pelmet lifts away, light pours in
      const l = ease(clamp((e - T.appear - T.hold) / T.lift));
      curt.draw(l, t);
      pel.style.transform = `translateY(${(-l * 190).toFixed(2)}%)`; pel.style.opacity = (1 - clamp((l - 0.55) * 2.5)).toFixed(3);
      back.style.opacity = (1 - clamp(l * 1.6)).toFixed(3);
      light.style.opacity = (Math.sin(clamp(l * 1.1) * Math.PI) * 0.9).toFixed(3);
      diyas.forEach((d, i) => { d.style.opacity = (0.75 + Math.sin(t * 11 + i * 2) * 0.12 + Math.sin(t * 27 + i) * 0.08).toFixed(3); d.style.transform = `translate(-50%,-50%) scale(${(1 + Math.sin(t * 9 + i) * 0.06).toFixed(3)})`; });
      if (l > 0.08 && !petals && !reduce) { petals = true; for (let i = 0; i < 34; i++) setTimeout(() => petal(i), i * 95 + Math.random() * 60); }
      if (l > 0.25 && !dust && !reduce) { dust = true; for (let i = 0; i < 30; i++) setTimeout(mote, i * 60); }
      // 3. the view moves forward through the window (the wall behind moves less: depth)
      const p = ease(clamp((e - T.appear - T.hold - T.lift) / T.push));
      const r = stage.getBoundingClientRect(), k0 = parseFloat(stage.dataset.k) || 1, winW = (r.width / k0) * ww / 100, winH = (r.height / k0) * wh / 100;
      const kEnd = Math.max(innerWidth / winW, innerHeight / winH) * 1.15;
      const k = lerp(0.97 + 0.03 * a, kEnd, p * p);
      stage.dataset.k = k; stage.style.transform = `scale(${k.toFixed(4)})`;
      if (p > 0 && !frame.dataset.lite) { frame.dataset.lite = 1; frame.style.filter = 'none'; }   // the shadow is costly while zooming, and leaves the view anyway
      // the focus layer sits outside the scaled stage (a backdrop blur only sees the page from there), over the window
      const fr = back.getBoundingClientRect(); Object.assign(focus.style, { left: fr.left + 'px', top: fr.top + 'px', width: fr.width + 'px', height: fr.height + 'px' });
      const blur = 12 * Math.pow(1 - p, 1.6);
      focus.style.backdropFilter = focus.style.webkitBackdropFilter = blur > 0.05 ? `blur(${blur.toFixed(2)}px) brightness(${(1 + 0.08 * (1 - p)).toFixed(3)})` : 'none';
      // the wall gets a hole where the window is once the curtains start to move, so the website shows through
      if (l > 0) {
        const b = back.getBoundingClientRect(), m = 'linear-gradient(#000,#000)';
        Object.assign(wall.style, { webkitMaskImage: `${m},${m}`, maskImage: `${m},${m}`, webkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
          webkitMaskSize: `100% 100%, ${b.width - 4}px ${b.height - 4}px`, maskSize: `100% 100%, ${b.width - 4}px ${b.height - 4}px`,
          webkitMaskPosition: `0 0, ${b.left + 2}px ${b.top + 2}px`, maskPosition: `0 0, ${b.left + 2}px ${b.top + 2}px`, webkitMaskComposite: 'xor', maskComposite: 'exclude' });
      }
      ov.style.opacity = p > 0.82 ? (1 - (p - 0.82) / 0.18).toFixed(3) : 1;
      if (opts.at != null) return;
      if (e < end) raf = requestAnimationFrame(tick); else { cleanup(); onDone && onDone(); }
    };
    raf = requestAnimationFrame(() => { raf = requestAnimationFrame(tick); });
  }).catch(() => { cleanup(); if (window.apnaJharokha3D) window.apnaJharokha3D(onDone, opts); else onDone && onDone(); });
  return { stop: cleanup };
};
