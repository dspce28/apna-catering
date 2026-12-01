/* The royal entrance: a carved jharokha appears on the wine wall, its silk curtains lift and part, rose petals fall,
   and the view pushes in through the window onto the website. window.apnaJharokha(onDone) runs it (~6s). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // window opening (the site shows through it), in a 600 x 820 drawing
  const OPEN = 'M200 640 V352 C200 318 214 296 236 284 C256 274 274 270 286 262 C292 258 296 252 300 246 C304 252 308 258 314 262 C326 270 344 274 364 284 C386 296 400 318 400 352 V640 Z';
  const corbel = (x, long) => `<path d="M${x - 22} 690 h44 l-6 18 c-2 8 -6 12 -10 16 c-2 ${long ? 22 : 12} -3 ${long ? 34 : 22} -6 ${long ? 44 : 30} c-3 -10 -4 -${long ? 22 : 18} -6 -${long ? 34 : 22} c-4 -4 -8 -8 -10 -16 z" fill="url(#stD)" stroke="#6e4216" stroke-width="1"/>
      <circle cx="${x}" cy="${long ? 738 : 722}" r="${long ? 5 : 4}" fill="url(#gold)"/>`;
  const dome = (cx, base, w, h, fin) => `<path d="M${cx - w / 2} ${base} C${cx - w / 2} ${base - h * .62} ${cx - w * .18} ${base - h * .92} ${cx} ${base - h} C${cx + w * .18} ${base - h * .92} ${cx + w / 2} ${base - h * .62} ${cx + w / 2} ${base} Z" fill="url(#st)" stroke="#6e4216" stroke-width="1.2"/>
      ${[...Array(7)].map((_, i) => { const t = (i + 1) / 8; const x = cx - w / 2 + w * t; return `<path d="M${x} ${base} Q${cx + (x - cx) * .55} ${base - h * .6} ${cx} ${base - h * .98}" fill="none" stroke="#8a5a24" stroke-width=".8" opacity=".7"/>`; }).join('')}
      <rect x="${cx - w / 2 - 4}" y="${base}" width="${w + 8}" height="7" fill="url(#stD)" stroke="#6e4216" stroke-width=".8"/>
      <path d="M${cx} ${base - h} v-${fin * .4}" stroke="url(#gold)" stroke-width="3"/><circle cx="${cx}" cy="${base - h - fin * .5}" r="${fin * .18}" fill="url(#gold)"/>
      <path d="M${cx} ${base - h - fin * .7} l${fin * .12} ${fin * .2} h-${fin * .24} z" fill="url(#gold)"/><circle cx="${cx}" cy="${base - h - fin * .95}" r="${fin * .1}" fill="#ffe6a8"/>`;
  const fringe = (x1, x2, y) => { let s = ''; for (let x = x1; x <= x2; x += 9) s += `<circle cx="${x}" cy="${y}" r="3.2" fill="url(#gold)"/><path d="M${x} ${y + 3} v7" stroke="#e0a83a" stroke-width="2"/>`; return s; };
  const SVG = `<svg viewBox="70 55 460 715" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>
      <linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d79a"/><stop offset=".5" stop-color="#dfa95e"/><stop offset="1" stop-color="#b37434"/></linearGradient>
      <linearGradient id="stD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d99d55"/><stop offset="1" stop-color="#8f5a24"/></linearGradient>
      <linearGradient id="stH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b37434"/><stop offset=".35" stop-color="#f3cf8e"/><stop offset=".7" stop-color="#d9a35a"/><stop offset="1" stop-color="#9a6228"/></linearGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1c4"/><stop offset=".5" stop-color="#e3b65c"/><stop offset="1" stop-color="#a8772c"/></linearGradient>
      <linearGradient id="pink" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a0f3c"/><stop offset=".3" stop-color="#d8327a"/><stop offset=".55" stop-color="#b3125a"/><stop offset=".8" stop-color="#e2548e"/><stop offset="1" stop-color="#8a1244"/></linearGradient>
      <linearGradient id="saff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b85a0c"/><stop offset=".35" stop-color="#f6a33a"/><stop offset=".6" stop-color="#d9741a"/><stop offset=".85" stop-color="#ffb84d"/><stop offset="1" stop-color="#b0560c"/></linearGradient>
      <pattern id="butti" width="18" height="22" patternUnits="userSpaceOnUse"><circle cx="9" cy="11" r="1.6" fill="#ffd36b" opacity=".75"/><circle cx="0" cy="0" r="1.2" fill="#ffe6a8" opacity=".6"/><circle cx="18" cy="22" r="1.2" fill="#ffe6a8" opacity=".6"/></pattern>
      <radialGradient id="wallg" cx="50%" cy="46%" r="60%"><stop offset="0" stop-color="#5a0f1f"/><stop offset=".6" stop-color="#3a0712"/><stop offset="1" stop-color="#1c030a"/></radialGradient>
      <radialGradient id="warm" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".75"/><stop offset=".6" stop-color="#ffb866" stop-opacity=".2"/><stop offset="1" stop-color="#ffb866" stop-opacity="0"/></radialGradient>
      <mask id="hole"><rect x="-4000" y="-4000" width="8600" height="8820" fill="#fff"/><path d="${OPEN}" fill="#000"/></mask>
      <clipPath id="openclip"><path d="${OPEN}"/></clipPath>
    </defs>
    <g class="jx-cam">
      <rect x="-4000" y="-4000" width="8600" height="8820" fill="url(#wallg)" mask="url(#hole)"/>
      <ellipse class="jx-halo" cx="300" cy="430" rx="330" ry="420" fill="url(#warm)" mask="url(#hole)" opacity="0"/>
      <g class="jx-build">
        <!-- domes and chhatris -->
        ${dome(300, 200, 150, 82, 46)}${dome(150, 196, 64, 54, 30)}${dome(450, 196, 64, 54, 30)}
        <rect x="128" y="196" width="44" height="22" fill="url(#stD)" stroke="#6e4216"/><rect x="428" y="196" width="44" height="22" fill="url(#stD)" stroke="#6e4216"/>
        <!-- eave (chhajja) -->
        <path d="M96 236 L504 236 L482 214 L118 214 Z" fill="url(#stH)" stroke="#6e4216" stroke-width="1.2"/>
        <path d="M118 214 H482" stroke="#fff1c4" stroke-width="1" opacity=".6"/>
        ${[...Array(24)].map((_, i) => `<rect x="${108 + i * 16.4}" y="236" width="9" height="8" fill="#9a6228"/>`).join('')}
        <!-- arch frame with carved band -->
        <path d="M162 640 V350 C162 300 190 262 230 246 C262 234 284 228 300 214 C316 228 338 234 370 246 C410 262 438 300 438 350 V640 H400 V352 C400 318 386 296 364 284 C344 274 326 270 314 262 C308 258 304 252 300 246 C296 252 292 258 286 262 C274 270 256 274 236 284 C214 296 200 318 200 352 V640 Z" fill="url(#st)" stroke="#6e4216" stroke-width="1.2"/>
        <path d="M181 640 V351 C181 309 202 279 233 265 C259 253 279 249 300 232 C321 249 341 253 367 265 C398 279 419 309 419 351 V640" fill="none" stroke="#8a5a24" stroke-width="1" stroke-dasharray="2 4" opacity=".9"/>
        ${[...Array(15)].map((_, i) => { const a = Math.PI * (i / 14); const x = 300 - Math.cos(a) * 92, y = 330 - Math.sin(a) * 74; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" fill="url(#gold)" stroke="#8a5a24" stroke-width=".5"/>`; }).join('')}
        <!-- pillars -->
        ${[132, 438].map((x) => `<rect x="${x}" y="300" width="30" height="340" fill="url(#stH)" stroke="#6e4216" stroke-width="1"/>
          ${[6, 12, 18, 24].map((d) => `<path d="M${x + d} 330 V610" stroke="#8a5a24" stroke-width=".9" opacity=".7"/>`).join('')}
          <rect x="${x - 6}" y="288" width="42" height="16" fill="url(#stD)" stroke="#6e4216"/><rect x="${x - 4}" y="304" width="38" height="10" fill="url(#gold)" opacity=".8"/>
          <rect x="${x - 6}" y="616" width="42" height="24" fill="url(#stD)" stroke="#6e4216"/>
          <path d="M${x - 2} 360 h34 M${x - 2} 470 h34 M${x - 2} 580 h34" stroke="#e3b65c" stroke-width="2"/>`).join('')}
        <!-- balcony -->
        <rect x="112" y="640" width="376" height="20" fill="url(#stH)" stroke="#6e4216" stroke-width="1.2"/>
        <rect x="122" y="660" width="356" height="30" fill="url(#stD)" stroke="#6e4216"/>
        ${[...Array(13)].map((_, i) => `<circle cx="${138 + i * 27}" cy="675" r="7" fill="none" stroke="#f0c878" stroke-width="1.4"/><circle cx="${138 + i * 27}" cy="675" r="2" fill="#ffe6a8"/>`).join('')}
        ${corbel(150)}${corbel(225)}${corbel(300, true)}${corbel(375)}${corbel(450)}
      </g>
      <!-- silk curtains inside the window -->
      <rect class="jx-back" x="190" y="230" width="220" height="420" fill="#3f0915" clip-path="url(#openclip)"/>
      <g class="jx-silk" clip-path="url(#openclip)">
        <rect class="jx-glow" x="190" y="240" width="220" height="410" fill="url(#warm)" opacity="0"/>
        <g class="jx-dl">
          <path d="M196 240 H302 V650 C290 654 276 646 262 652 C246 658 230 648 214 654 C206 657 200 652 196 650 Z" fill="url(#saff)"/>
          <path d="M240 240 H302 V650 C292 654 284 648 272 652 C260 656 250 650 240 652 Z" fill="url(#pink)"/>
          <rect x="240" y="240" width="62" height="412" fill="url(#butti)"/>
          <path d="M296 240 V652" stroke="url(#gold)" stroke-width="5"/><path d="M290 240 V652" stroke="#7a0f3c" stroke-width="2"/>
          ${[...Array(22)].map((_, i) => `<circle cx="302" cy="${252 + i * 18}" r="3" fill="url(#gold)"/>`).join('')}
        </g>
        <g class="jx-dr">
          <path d="M404 240 H298 V650 C310 654 324 646 338 652 C354 658 370 648 386 654 C394 657 400 652 404 650 Z" fill="url(#saff)"/>
          <path d="M360 240 H298 V650 C308 654 316 648 328 652 C340 656 350 650 360 652 Z" fill="url(#pink)"/>
          <rect x="298" y="240" width="62" height="412" fill="url(#butti)"/>
          <path d="M304 240 V652" stroke="url(#gold)" stroke-width="5"/><path d="M310 240 V652" stroke="#7a0f3c" stroke-width="2"/>
          ${[...Array(22)].map((_, i) => `<circle cx="298" cy="${252 + i * 18}" r="3" fill="url(#gold)"/>`).join('')}
        </g>
        <g class="jx-val">
          <path d="M196 240 H404 V296 C384 310 362 288 344 304 C326 318 312 292 300 306 C288 292 274 318 256 304 C238 288 216 310 196 296 Z" fill="url(#pink)"/>
          <path d="M196 240 H404 V262 H196 Z" fill="url(#saff)"/>
          <path d="M196 296 C216 310 238 288 256 304 C274 318 288 292 300 306 C312 292 326 318 344 304 C362 288 384 310 404 296" fill="none" stroke="url(#gold)" stroke-width="3"/>
          ${fringe(200, 400, 306)}
        </g>
      </g>
    </g></svg>`;

  window.apnaJharokha = (onDone) => {
    const ov = document.createElement('div'); ov.className = 'jx'; ov.innerHTML = SVG; document.body.appendChild(ov);
    const $ = (s) => ov.querySelector(s);
    const cam = $('.jx-cam'), silk = $('.jx-silk'), back = $('.jx-back'), build = $('.jx-build'), dl = $('.jx-dl'), dr = $('.jx-dr'), val = $('.jx-val'), glow = $('.jx-glow'), halo = $('.jx-halo');
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), clamp = (v) => Math.max(0, Math.min(1, v));
    const S = reduce ? 0.15 : 1;                                     // reduced motion: same story, much faster
    const T = { appear: 1100 * S, hold: 450 * S, lift: 2000 * S, push: 2100 * S };
    const t0 = performance.now(), end = T.appear + T.hold + T.lift + T.push;
    let petals = false;
    const petal = () => {
      const p = document.createElement('i'); p.className = 'jx-petal'; p.style.left = (35 + Math.random() * 30) + '%';
      p.style.backgroundPosition = ((Math.random() * 12 | 0) / 11 * 100) + '% 0'; ov.appendChild(p);
      p.animate([{ transform: 'translate(0,0) rotate(0deg)', opacity: 0 }, { opacity: 1, offset: .1 }, { transform: `translate(${(Math.random() - .5) * 260}px, ${innerHeight * .9}px) rotate(${Math.random() * 600 - 300}deg)`, opacity: 0 }],
        { duration: 2600 + Math.random() * 1600, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' }).onfinish = () => p.remove();
    };
    const frame = (t) => {
      const e = t - t0;
      // 1. the jharokha rises gently into place in warm light
      const a = ease(clamp(e / T.appear));
      build.style.opacity = a; build.setAttribute('transform', `translate(300 430) scale(${0.94 + a * 0.06}) translate(-300 -430)`);
      halo.setAttribute('opacity', (a * 0.9).toFixed(3));
      silk.style.opacity = a;
      // 2. the silk curtains lift and part, swagging up to the top corners
      const l = ease(clamp((e - T.appear - T.hold) / T.lift));
      const sway = Math.sin(e / 260) * (1 - l) * 0.012;
      dl.setAttribute('transform', `translate(196 240) scale(${(1 - l * 0.8).toFixed(4)} ${(1 - l * 0.62).toFixed(4)}) skewX(${(l * 10 + sway * 100).toFixed(2)}) translate(-196 -240)`);
      dr.setAttribute('transform', `translate(404 240) scale(${(1 - l * 0.8).toFixed(4)} ${(1 - l * 0.62).toFixed(4)}) skewX(${(-l * 10 - sway * 100).toFixed(2)}) translate(-404 -240)`);
      val.setAttribute('transform', `translate(0 ${(-l * 34).toFixed(2)})`);
      back.style.opacity = (1 - clamp(l * 1.6)).toFixed(3);
      glow.setAttribute('opacity', (Math.sin(clamp(l * 1.2) * Math.PI) * 0.9).toFixed(3));
      if (l > 0.08 && !petals && !reduce) { petals = true; for (let i = 0; i < 22; i++) setTimeout(petal, i * 90); }
      // 3. the view pushes in through the window onto the site
      const p = ease(clamp((e - T.appear - T.hold - T.lift) / T.push));
      const k = 1 + p * p * 7.5;
      cam.setAttribute('transform', `translate(300 450) scale(${k.toFixed(4)}) translate(-300 -450)`);
      ov.style.opacity = p > 0.82 ? (1 - (p - 0.82) / 0.18).toFixed(3) : 1;
      if (e < end) requestAnimationFrame(frame); else { ov.remove(); onDone && onDone(); }
    };
    requestAnimationFrame(frame);
  };
})();
