/* The royal entrance, refined: a carved sandstone jharokha (domes, parapet, eave, beaded arch, rosettes, fluted
   pillars, a pierced jali balcony, corbels and two lit diyas) appears on the wine wall. Its silk curtains, pink with a
   saffron and gold zari border, swag up and tie back while a pelmet lifts; light, petals and gold dust spill out, then
   the view moves forward through the window onto the website. window.apnaJharokha2(onDone) runs it (~6.4s). */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const f = (n) => n.toFixed(1);

  // the window opening (the site shows through it)
  const OPEN = 'M204 640 V362 C204 326 220 304 242 292 C262 282 280 278 290 272 C295 269 298 266 300 262 C302 266 305 269 310 272 C320 278 338 282 358 292 C380 304 396 326 396 362 V640 Z';
  const INK = '#5c3410', LINE = '#7c4c1c', HI = '#fff0c8';

  // sandstone grain, drawn once on a canvas and used as a multiply texture over the carving
  const grain = () => {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, S, S);
    [[6, 0.35], [24, 0.25], [96, 0.18]].forEach(([n, a]) => {
      const s = document.createElement('canvas'); s.width = s.height = n; const sx = s.getContext('2d'), d = sx.createImageData(n, n);
      for (let i = 0; i < d.data.length; i += 4) { const v = 150 + Math.random() * 105; d.data[i] = v; d.data[i + 1] = v * 0.96; d.data[i + 2] = v * 0.9; d.data[i + 3] = 255; }
      sx.putImageData(d, 0, 0); x.globalAlpha = a; x.imageSmoothingEnabled = true; x.drawImage(s, 0, 0, S, S);
    });
    const d = x.getImageData(0, 0, S, S);
    for (let i = 0; i < d.data.length; i += 4) { const k = Math.random() < 0.06 ? 0.82 : 1; d.data[i] *= k; d.data[i + 1] *= k; d.data[i + 2] *= k; }
    x.putImageData(d, 0, 0);
    try { return c.toDataURL('image/png'); } catch (e) { return ''; }
  };

  // ---------- carving helpers ----------
  const beads = (pts, r = 2.4) => pts.map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="url(#g2gold)" stroke="${LINE}" stroke-width=".4"/>`).join('');
  const rowX = (x1, x2, y, step) => { const a = []; for (let x = x1; x <= x2 + 0.01; x += step) a.push([x, y]); return a; };
  const rowY = (x, y1, y2, step) => { const a = []; for (let y = y1; y <= y2 + 0.01; y += step) a.push([x, y]); return a; };
  const rosette = (cx, cy, r) => {
    let s = `<circle cx="${cx}" cy="${cy}" r="${r + 3}" fill="url(#g2stD)" stroke="${INK}" stroke-width=".7"/>`;
    for (let i = 0; i < 8; i++) s += `<ellipse cx="${cx}" cy="${cy - r * 0.52}" rx="${r * 0.26}" ry="${r * 0.5}" fill="url(#g2st)" stroke="${LINE}" stroke-width=".6" transform="rotate(${i * 45} ${cx} ${cy})"/>`;
    return s + `<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="url(#g2gold)" stroke="${INK}" stroke-width=".5"/>`;
  };
  const dome = (cx, base, w, h, fin) => {
    const L = cx - w / 2, R = cx + w / 2, T = base - h;
    let s = `<path d="M${L} ${base} C${L} ${base - h * .64} ${cx - w * .2} ${base - h * .93} ${cx} ${T} C${cx + w * .2} ${base - h * .93} ${R} ${base - h * .64} ${R} ${base} Z" fill="url(#g2dome)" stroke="${INK}" stroke-width="1"/>`;
    for (let i = 1; i < 10; i++) { const x = L + (w * i) / 10; s += `<path d="M${f(x)} ${base} Q${f(cx + (x - cx) * .58)} ${f(base - h * .62)} ${cx} ${f(T + 2)}" fill="none" stroke="${LINE}" stroke-width=".7" opacity=".55"/>`; }
    // lotus petals around the base of the dome
    const n = Math.round(w / 9); for (let i = 0; i < n; i++) { const x = L + (w * (i + 0.5)) / n; s += `<path d="M${f(x - w / n / 2)} ${base} Q${f(x)} ${base - 9} ${f(x + w / n / 2)} ${base}" fill="url(#g2st)" stroke="${LINE}" stroke-width=".6"/>`; }
    s += `<rect x="${L - 5}" y="${base}" width="${w + 10}" height="6" rx="1.5" fill="url(#g2stD)" stroke="${INK}" stroke-width=".7"/>`;
    // kalash finial
    s += `<path d="M${cx - fin * .14} ${T + 1} Q${cx} ${T - fin * .12} ${cx + fin * .14} ${T + 1} Z" fill="url(#g2gold)"/>
      <ellipse cx="${cx}" cy="${T - fin * .28}" rx="${fin * .16}" ry="${fin * .14}" fill="url(#g2gold)" stroke="${INK}" stroke-width=".5"/>
      <rect x="${cx - 1.2}" y="${T - fin * .62}" width="2.4" height="${fin * .3}" fill="url(#g2gold)"/>
      <ellipse cx="${cx}" cy="${T - fin * .55}" rx="${fin * .1}" ry="${fin * .07}" fill="url(#g2gold)"/>
      <path d="M${cx} ${T - fin} q${fin * .1} ${fin * .2} 0 ${fin * .32} q-${fin * .1} -${fin * .12} 0 -${fin * .32}z" fill="url(#g2gold)"/>`;
    return s;
  };
  const corbel = (x, big) => {
    const w = big ? 26 : 22, h = big ? 62 : 50;
    return `<path d="M${x - w} 698 H${x + w} C${x + w - 2} 712 ${x + w * .5} 716 ${x + w * .36} 722 C${x + w * .3} ${698 + h * .7} ${x + 6} ${698 + h * .82} ${x} ${698 + h} C${x - 6} ${698 + h * .82} ${x - w * .3} ${698 + h * .7} ${x - w * .36} 722 C${x - w * .5} 716 ${x - w + 2} 712 ${x - w} 698 Z" fill="url(#g2corb)" stroke="${INK}" stroke-width=".9"/>
      <path d="M${x - w * .6} 704 H${x + w * .6} M${x - w * .45} 711 H${x + w * .45}" stroke="${LINE}" stroke-width=".8" opacity=".7"/>
      <path d="M${x - 6} ${698 + h * .55} Q${x} ${698 + h * .42} ${x + 6} ${698 + h * .55}" fill="none" stroke="${LINE}" stroke-width=".8"/>
      <circle cx="${x}" cy="${698 + h + 4}" r="${big ? 5 : 4}" fill="url(#g2gold)" stroke="${INK}" stroke-width=".5"/>`;
  };
  const pillar = (x) => `
      <path d="M${x - 4} 238 H${x + 34} L${x + 30} 250 H${x} Z" fill="url(#g2stD)" stroke="${INK}" stroke-width=".8"/>
      <path d="M${x} 250 H${x + 30} Q${x + 30} 260 ${x + 26} 262 H${x + 4} Q${x} 260 ${x} 250 Z" fill="url(#g2gold)" stroke="${INK}" stroke-width=".6"/>
      <rect x="${x + 3}" y="262" width="24" height="336" fill="url(#g2pil)" stroke="${INK}" stroke-width=".8"/>
      ${[7, 12, 17, 22].map((d) => `<path d="M${x + 3 + d - 1.5} 270 V590" stroke="${LINE}" stroke-width="1.1" opacity=".55"/><path d="M${x + 3 + d - .4} 270 V590" stroke="${HI}" stroke-width=".6" opacity=".45"/>`).join('')}
      <path d="M${x + 2} 330 H${x + 28} M${x + 2} 450 H${x + 28} M${x + 2} 560 H${x + 28}" stroke="url(#g2gold)" stroke-width="3"/>
      <path d="M${x + 1} 598 H${x + 29} C${x + 36} 608 ${x + 36} 622 ${x + 31} 628 H${x - 1} C${x - 6} 622 ${x - 6} 608 ${x + 1} 598 Z" fill="url(#g2st)" stroke="${INK}" stroke-width=".8"/>
      <path d="M${x - 3} 612 H${x + 33}" stroke="${LINE}" stroke-width=".8"/>
      <rect x="${x - 6}" y="628" width="42" height="10" fill="url(#g2stD)" stroke="${INK}" stroke-width=".8"/>`;
  const diya = (x, cls) => `<g transform="translate(${x} 634)">
      <path d="M-11 -4 Q0 8 11 -4 Q9 3 0 4 Q-9 3 -11 -4Z" fill="url(#g2gold)" stroke="${INK}" stroke-width=".6"/>
      <path d="M11 -4 l5 -3 l-2 5z" fill="url(#g2gold)"/>
      <circle class="${cls}h" cx="13" cy="-16" r="18" fill="url(#g2flameglow)"/>
      <path class="${cls}" d="M13 -7 C8 -12 11 -18 13 -25 C15 -18 18 -12 13 -7Z" fill="url(#g2flame)"/></g>`;

  const BUILDING = `
      <!-- parapet with kanguras -->
      <rect x="104" y="186" width="392" height="13" fill="url(#g2stD)" stroke="${INK}" stroke-width=".8"/>
      ${rowX(110, 490, 0, 12.66).map(([x]) => `<path d="M${f(x - 5)} 186 V180 Q${f(x)} 172 ${f(x + 5)} 180 V186Z" fill="url(#g2st)" stroke="${LINE}" stroke-width=".6"/>`).join('')}
      ${beads(rowX(112, 488, 192.5, 9.4), 1.8)}
      <!-- side chhatris -->
      ${[133, 467].map((cx) => `<rect x="${cx - 19}" y="168" width="38" height="20" fill="url(#g2st)" stroke="${INK}" stroke-width=".8"/>
        <path d="M${cx - 9} 188 V179 Q${cx} 170 ${cx + 9} 179 V188Z" fill="#6e3a14" stroke="${INK}" stroke-width=".6"/>
        <path d="M${cx - 9} 188 V179 Q${cx} 170 ${cx + 9} 179" fill="none" stroke="${HI}" stroke-width=".7" opacity=".6"/>
        ${dome(cx, 168, 54, 44, 26)}`).join('')}
      <!-- central drum and dome -->
      <rect x="230" y="166" width="140" height="22" fill="url(#g2st)" stroke="${INK}" stroke-width=".8"/>
      ${[246, 268, 290, 310, 332, 354].map((x) => `<path d="M${x - 6} 188 V177 Q${x} 169 ${x + 6} 177 V188Z" fill="#6e3a14" stroke="${INK}" stroke-width=".5"/>`).join('')}
      ${dome(300, 166, 150, 84, 46)}
      <!-- the eave (chhajja): sloped top, front lip, shadowed underside and dentils -->
      <path d="M96 216 L504 216 L486 199 L114 199 Z" fill="url(#g2eaveTop)" stroke="${INK}" stroke-width=".9"/>
      <rect x="96" y="216" width="408" height="10" fill="url(#g2stD)" stroke="${INK}" stroke-width=".9"/>
      ${beads(rowX(104, 496, 221, 8.17), 1.7)}
      <rect x="104" y="226" width="392" height="12" fill="url(#g2under)"/>
      ${rowX(108, 492, 0, 12).map(([x]) => `<rect x="${f(x)}" y="226" width="6" height="7" fill="#8a5420" stroke="${INK}" stroke-width=".4"/>`).join('')}
      <!-- the carved frame panel -->
      <rect x="150" y="238" width="300" height="402" fill="url(#g2st)" stroke="${INK}" stroke-width="1"/>
      <rect x="156" y="244" width="288" height="396" fill="none" stroke="${LINE}" stroke-width="1"/>
      <rect x="157.5" y="245.5" width="285" height="394.5" fill="none" stroke="${HI}" stroke-width=".7" opacity=".55"/>
      <rect x="166" y="254" width="268" height="386" fill="none" stroke="${LINE}" stroke-width=".8"/>
      ${beads(rowX(166, 434, 249, 8.375), 1.9)}${beads(rowY(161, 258, 632, 9.35), 1.9)}${beads(rowY(439, 258, 632, 9.35), 1.9)}
      ${rosette(186, 282, 12)}${rosette(414, 282, 12)}
      <!-- the window recess (reveal), shaded for depth -->
      <path d="${OPEN}" transform="translate(300 640) scale(1.1 1.035) translate(-300 -640)" fill="url(#g2recess)" stroke="${INK}" stroke-width="1"/>
      <path d="${OPEN}" transform="translate(300 640) scale(1.1 1.035) translate(-300 -640)" fill="none" stroke="${HI}" stroke-width=".8" opacity=".5" stroke-dasharray="0 0"/>
      <g class="j2-cusps"></g>
      <path d="${OPEN}" fill="none" stroke="${INK}" stroke-width="1.4"/>
      <!-- pillars -->
      ${pillar(118)}${pillar(452)}
      <!-- balcony: ledge, jali railing, moulding, corbels -->
      <rect x="100" y="634" width="400" height="6" fill="url(#g2eaveTop)" stroke="${INK}" stroke-width=".7"/>
      <rect x="100" y="640" width="400" height="12" fill="url(#g2stD)" stroke="${INK}" stroke-width=".9"/>
      ${beads(rowX(106, 494, 646, 8.08), 1.7)}
      <rect x="110" y="652" width="380" height="38" fill="url(#g2st)" stroke="${INK}" stroke-width=".9"/>
      <rect x="116" y="657" width="368" height="28" fill="url(#g2jali)" stroke="${LINE}" stroke-width=".8"/>
      ${[110, 205, 300, 395, 480].map((x) => `<rect x="${x === 110 ? 110 : x === 480 ? 480 : x - 5}" y="652" width="10" height="38" fill="url(#g2pil)" stroke="${INK}" stroke-width=".6"/>`).join('')}
      <rect x="104" y="690" width="392" height="8" fill="url(#g2stD)" stroke="${INK}" stroke-width=".8"/>
      ${corbel(140)}${corbel(220)}${corbel(300, true)}${corbel(380)}${corbel(460)}
      ${diya(180, 'j2-fl1')}${diya(420, 'j2-fl2')}`;

  // ---------- the svg ----------
  const SVG = (tex) => `<svg viewBox="70 30 460 745" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs>
      <linearGradient id="g2st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dca2"/><stop offset=".55" stop-color="#e2ae66"/><stop offset="1" stop-color="#bd7f3c"/></linearGradient>
      <linearGradient id="g2stD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2a95e"/><stop offset="1" stop-color="#94592a"/></linearGradient>
      <linearGradient id="g2eaveTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c8"/><stop offset="1" stop-color="#e6b46c"/></linearGradient>
      <linearGradient id="g2under" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a300e"/><stop offset="1" stop-color="#a86a2c" stop-opacity="0"/></linearGradient>
      <linearGradient id="g2pil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8692c"/><stop offset=".3" stop-color="#f8dca0"/><stop offset=".62" stop-color="#dba55c"/><stop offset="1" stop-color="#8c5222"/></linearGradient>
      <linearGradient id="g2corb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a8692c"/><stop offset=".35" stop-color="#f0cc88"/><stop offset="1" stop-color="#7e4a1c"/></linearGradient>
      <radialGradient id="g2dome" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff0c6"/><stop offset=".45" stop-color="#e6b46c"/><stop offset="1" stop-color="#94592a"/></radialGradient>
      <linearGradient id="g2recess" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a4416"/><stop offset=".5" stop-color="#a86c2e"/><stop offset="1" stop-color="#d49c58"/></linearGradient>
      <linearGradient id="g2gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4cc"/><stop offset=".45" stop-color="#ecc061"/><stop offset="1" stop-color="#a6741f"/></linearGradient>
      <radialGradient id="g2flame" cx="50%" cy="75%" r="70%"><stop offset="0" stop-color="#fffbe6"/><stop offset=".4" stop-color="#ffd86a"/><stop offset="1" stop-color="#ff7a1a"/></radialGradient>
      <radialGradient id="g2flameglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb04a" stop-opacity="0"/></radialGradient>
      <pattern id="g2jali" width="14" height="14" patternUnits="userSpaceOnUse" x="116" y="657">
        <rect width="14" height="14" fill="#c98d48"/>
        <path d="M7 1.5 C9.5 1.5 9.5 4.5 7 7 C4.5 4.5 4.5 1.5 7 1.5Z M7 12.5 C9.5 12.5 9.5 9.5 7 7 C4.5 9.5 4.5 12.5 7 12.5Z M1.5 7 C1.5 4.5 4.5 4.5 7 7 C4.5 9.5 1.5 9.5 1.5 7Z M12.5 7 C12.5 4.5 9.5 4.5 7 7 C9.5 9.5 12.5 9.5 12.5 7Z" fill="#3a1606"/>
        <circle cx="7" cy="7" r="1.3" fill="#f3cf8a"/><circle cx="0" cy="0" r="1.3" fill="#f3cf8a"/><circle cx="14" cy="0" r="1.3" fill="#f3cf8a"/><circle cx="0" cy="14" r="1.3" fill="#f3cf8a"/><circle cx="14" cy="14" r="1.3" fill="#f3cf8a"/></pattern>
      ${tex ? `<pattern id="g2tex" width="190" height="190" patternUnits="userSpaceOnUse"><image href="${tex}" width="190" height="190" preserveAspectRatio="none"/></pattern>` : ''}
      <pattern id="g2brocade" width="180" height="180" patternUnits="userSpaceOnUse"><image href="img/brocade.webp" width="180" height="180"/></pattern>
      <radialGradient id="g2wall" cx="50%" cy="48%" r="62%"><stop offset="0" stop-color="#5e1222"/><stop offset=".55" stop-color="#3c0814"/><stop offset="1" stop-color="#1a0309"/></radialGradient>
      <radialGradient id="g2shade"><stop offset=".7" stop-color="#0f0004" stop-opacity=".45"/><stop offset="1" stop-color="#0f0004" stop-opacity="0"/></radialGradient>
      <radialGradient id="g2warm" cx="50%" cy="55%" r="55%"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".8"/><stop offset=".6" stop-color="#ffb866" stop-opacity=".22"/><stop offset="1" stop-color="#ffb866" stop-opacity="0"/></radialGradient>
      <!-- silk -->
      <linearGradient id="g2silk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e23f86"/><stop offset=".6" stop-color="#c2186a"/><stop offset="1" stop-color="#8e0f4c"/></linearGradient>
      <linearGradient id="g2foldL" gradientUnits="userSpaceOnUse" x1="196" y1="0" x2="214" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#3a0018" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".0"/><stop offset=".52" stop-color="#ffd0e6" stop-opacity=".34"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a0018" stop-opacity=".42"/></linearGradient>
      <linearGradient id="g2foldR" gradientUnits="userSpaceOnUse" x1="404" y1="0" x2="386" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#3a0018" stop-opacity=".42"/><stop offset=".3" stop-color="#fff" stop-opacity=".0"/><stop offset=".52" stop-color="#ffd0e6" stop-opacity=".34"/><stop offset=".75" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#3a0018" stop-opacity=".42"/></linearGradient>
      <pattern id="g2butti" width="20" height="24" patternUnits="userSpaceOnUse"><path d="M10 8 l2 4 l-2 4 l-2 -4z" fill="#ffd66e" opacity=".8"/><circle cx="0" cy="0" r="1.2" fill="#ffe7a8" opacity=".7"/><circle cx="20" cy="24" r="1.2" fill="#ffe7a8" opacity=".7"/><circle cx="20" cy="0" r="1.2" fill="#ffe7a8" opacity=".7"/><circle cx="0" cy="24" r="1.2" fill="#ffe7a8" opacity=".7"/></pattern>
      <linearGradient id="g2saff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb648"/><stop offset="1" stop-color="#d4680e"/></linearGradient>
      <mask id="g2hole"><rect x="-4000" y="-4000" width="8600" height="8800" fill="#fff"/><path d="${OPEN}" fill="#000"/></mask>
      <clipPath id="g2open"><path class="j2-op" d="${OPEN}"/></clipPath>
      <clipPath id="g2cl"><path class="j2-cl"/></clipPath><clipPath id="g2cr"><path class="j2-cr"/></clipPath>
      <g id="g2bld">${BUILDING}</g>
      <mask id="g2bm" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="60" y="20" width="480" height="770"><use href="#g2bld"/></mask>
    </defs>
    <g class="j2-cam">
      <g mask="url(#g2hole)">
        <rect x="-4000" y="-4000" width="8600" height="8800" fill="url(#g2wall)"/>
        <rect x="-700" y="-300" width="2000" height="1400" fill="url(#g2brocade)" opacity=".05" style="mix-blend-mode:screen"/>
        <ellipse class="j2-halo" cx="300" cy="420" rx="360" ry="430" fill="url(#g2warm)" opacity="0"/>
        <g class="j2-build">
          <ellipse cx="300" cy="470" rx="230" ry="330" fill="url(#g2shade)"/><use href="#g2bld"/>
          ${tex ? `<rect class="j2-tex" x="60" y="20" width="480" height="770" fill="url(#g2tex)" mask="url(#g2bm)" style="mix-blend-mode:multiply" opacity=".55"/>` : ''}
        </g>
      </g>
      <!-- inside the window: a dark backing until the curtains part, then the silk -->
      <rect class="j2-back" x="196" y="250" width="208" height="400" fill="#3c0814" clip-path="url(#g2open)"/>
      <g class="j2-silk" clip-path="url(#g2open)">
        <rect class="j2-glow" x="196" y="250" width="208" height="400" fill="url(#g2warm)" opacity="0"/>
        ${['l', 'r'].map((s) => `<g>
          <path class="j2-${s}body" fill="url(#g2silk)"/>
          <g clip-path="url(#g2c${s})">
            <rect x="190" y="230" width="220" height="430" fill="url(#g2butti)"/>
            <rect class="j2-${s}fold" x="190" y="230" width="220" height="430" fill="url(#g2fold${s.toUpperCase()})"/>
            <path class="j2-${s}edge" fill="none" stroke="url(#g2saff)" stroke-width="24"/>
            <path class="j2-${s}edge" fill="none" stroke="#f4c75e" stroke-width="22" stroke-dasharray="1.6 6" opacity=".75"/>
            <path class="j2-${s}edge" fill="none" stroke="#fff1c4" stroke-width="4"/>
            <path class="j2-${s}hem" fill="none" stroke="url(#g2gold)" stroke-width="7"/>
          </g>
          <g class="j2-${s}tie" opacity="0"><path d="M-12 -2 Q0 6 12 -2" fill="none" stroke="url(#g2gold)" stroke-width="4"/><circle r="5" fill="url(#g2gold)" stroke="${INK}" stroke-width=".5"/>
            <path d="M-1.5 4 V12 M1.5 4 V12" stroke="#e0a83a" stroke-width="2"/><path d="M-5 12 H5 L7 30 H-7Z" fill="url(#g2gold)" stroke="${INK}" stroke-width=".5"/><path d="M-6 26 H6" stroke="#a6741f"/></g>
        </g>`).join('')}
        <g class="j2-val">
          <path d="M194 250 H406 V286 C392 298 370 278 352 292 C334 306 316 280 300 296 C284 280 266 306 248 292 C230 278 208 298 194 286 Z" fill="url(#g2silk)"/>
          <path d="M194 286 C208 298 230 278 248 292 C266 306 284 280 300 296 C316 280 334 306 352 292 C370 278 392 298 406 286" fill="none" stroke="url(#g2saff)" stroke-width="7"/>
          <path d="M194 286 C208 298 230 278 248 292 C266 306 284 280 300 296 C316 280 334 306 352 292 C370 278 392 298 406 286" fill="none" stroke="#fff1c4" stroke-width="1.4" transform="translate(0 4)"/>
          ${[220, 248, 274, 300, 326, 352, 380].map((x, i) => `<g transform="translate(${x} ${i % 2 ? 300 : 297})"><circle r="3.4" fill="url(#g2gold)"/><path d="M-3 3 L3 3 L4 15 L-4 15Z" fill="url(#g2gold)" stroke="${INK}" stroke-width=".4"/></g>`).join('')}
          <rect x="194" y="250" width="212" height="12" fill="url(#g2saff)"/>${beads(rowX(198, 402, 256, 8.5), 2)}
        </g>
      </g>
    </g></svg>`;

  // the left curtain's outline for progress l (0 closed, 1 swagged up and tied back); the right one is its mirror
  const shape = (l, sway) => {
    const top = lerp(300, 246, l);
    const T = [lerp(300 + sway, 214, l), lerp(470, 404, l)];
    const B = [lerp(300 + sway * 1.6, 208, l), lerp(650, 604, l)];
    const edge = `M${f(top)} 250 C${f(top + sway * .5)} ${f(lerp(330, 286, l))} ${f(lerp(300 + sway, 232, l))} ${f(lerp(400, 352, l))} ${f(T[0])} ${f(T[1])} C${f(lerp(300 + sway, 204, l))} ${f(lerp(530, 452, l))} ${f(lerp(300 + sway, 210, l))} ${f(lerp(600, 548, l))} ${f(B[0])} ${f(B[1])}`;
    const hem = `M${f(B[0])} ${f(B[1])} C${f(lerp(B[0], 196, .3))} ${f(B[1] + 8)} ${f(lerp(B[0], 196, .7))} ${f(B[1] - 6 + l * 40)} 194 ${f(lerp(652, 640, l))}`;
    return { edge, hem, body: `M194 250 H${f(top)} ${edge.slice(edge.indexOf('C'))} ${hem.slice(hem.indexOf('C'))} Z`, tie: T };
  };
  const mirror = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${f(600 - parseFloat(x))} ${y}`).replace(/H(-?\d+(?:\.\d+)?)/g, (m, x) => `H${f(600 - parseFloat(x))}`);

  let TEX = null;
  window.apnaJharokha2 = (onDone, opts = {}) => {
    if (TEX === null) TEX = grain();
    const ov = document.createElement('div'); ov.className = 'jx jx2'; ov.innerHTML = SVG(TEX); (opts.parent || document.body).appendChild(ov);
    const $ = (s) => ov.querySelector(s), $$ = (s) => ov.querySelectorAll(s);
    // gold beads around the arch, placed along the real curve
    const op = $('.j2-op'), cg = $('.j2-cusps');
    try {
      const len = op.getTotalLength(); let s = '';
      for (let d = 0; d < len; d += 9) { const p = op.getPointAtLength(d); if (p.y > 368 || p.y > 639) continue; const x = 300 + (p.x - 300) * 1.05, y = 640 - (640 - p.y) * 1.018; s += `<circle cx="${f(x)}" cy="${f(y)}" r="2.1" fill="url(#g2gold)" stroke="${LINE}" stroke-width=".4"/>`; }
      cg.innerHTML = s;
    } catch (e) { /* older browsers: skip the beads */ }
    const tex = $('.j2-tex'), cam = $('.j2-cam'), build = $('.j2-build'), silk = $('.j2-silk'), back = $('.j2-back'), glow = $('.j2-glow'), halo = $('.j2-halo'), val = $('.j2-val');
    const P = { l: [$('.j2-lbody'), $('.j2-cl'), $$('.j2-ledge'), $('.j2-lhem'), $('.j2-lfold'), $('.j2-ltie')], r: [$('.j2-rbody'), $('.j2-cr'), $$('.j2-redge'), $('.j2-rhem'), $('.j2-rfold'), $('.j2-rtie')] };
    const fl = [...$$('.j2-fl1, .j2-fl2')], flh = [...$$('.j2-fl1h, .j2-fl2h')];
    const S = reduce ? 0.15 : (opts.speed || 1);
    const T = { appear: 1300 * S, hold: 600 * S, lift: 2300 * S, push: 2200 * S };
    const end = T.appear + T.hold + T.lift + T.push, t0 = performance.now();
    let petals = false, dust = false, stopped = false;
    const petal = () => {
      const p = document.createElement('i'); p.className = 'jx-petal'; p.style.left = (36 + Math.random() * 28) + '%'; p.style.top = (24 + Math.random() * 10) + '%';
      p.style.backgroundPosition = ((Math.random() * 12 | 0) / 11 * 100) + '% 0'; ov.appendChild(p);
      p.animate([{ transform: 'translate(0,0) rotate(0deg) scale(.7)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${(Math.random() - .5) * 320}px, ${innerHeight * .85}px) rotate(${Math.random() * 640 - 320}deg) scale(1)`, opacity: 0 }],
        { duration: 2800 + Math.random() * 1800, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' }).onfinish = () => p.remove();
    };
    const mote = () => {
      const p = document.createElement('i'); p.className = 'jx-dust'; p.style.left = (42 + Math.random() * 16) + '%'; p.style.top = (40 + Math.random() * 30) + '%'; ov.appendChild(p);
      p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${-80 - Math.random() * 160}px) scale(1)`, opacity: 0 }],
        { duration: 1800 + Math.random() * 1400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => p.remove();
    };
    const setCurtain = (k, l, sway) => {
      const s = shape(l, sway), m = k === 'r', [body, clip, edges, hem, fold, tie] = P[k];
      const b = m ? mirror(s.body) : s.body; body.setAttribute('d', b); clip.setAttribute('d', b);
      const e = m ? mirror(s.edge) : s.edge; edges.forEach((p) => p.setAttribute('d', e));
      hem.setAttribute('d', m ? mirror(s.hem) : s.hem);
      const sc = 1 - 0.55 * l, ax = m ? 404 : 196; fold.setAttribute('transform', `translate(${ax} 0) scale(${sc.toFixed(3)} 1) translate(${-ax} 0)`);
      tie.setAttribute('transform', `translate(${f(m ? 600 - s.tie[0] : s.tie[0])} ${f(s.tie[1])})`); tie.setAttribute('opacity', clamp((l - 0.45) * 3).toFixed(2));
    };
    const frame = (t) => {
      if (stopped) return;
      const e = t - t0;
      // 1. the jharokha rises gently into place in warm light; the diyas flicker
      const a = easeOut(clamp(e / T.appear));
      build.style.opacity = a; silk.style.opacity = a;
      build.setAttribute('transform', `translate(300 420) scale(${(0.93 + a * 0.07).toFixed(4)}) translate(-300 -420) translate(0 ${f((1 - a) * 18)})`);
      silk.setAttribute('transform', build.getAttribute('transform'));
      halo.setAttribute('opacity', (a * 0.85).toFixed(3));
      fl.forEach((p, i) => { const k = 1 + Math.sin(e / 90 + i * 2) * 0.08 + Math.sin(e / 37 + i) * 0.05; p.setAttribute('transform', `translate(13 -7) scale(${(1 / (k * .9 + .1)).toFixed(3)} ${k.toFixed(3)}) translate(-13 7)`); });
      flh.forEach((p, i) => p.setAttribute('opacity', (0.75 + Math.sin(e / 70 + i * 3) * 0.2).toFixed(2)));
      // 2. the silk curtains swag up and tie back, the pelmet lifts
      const l = ease(clamp((e - T.appear - T.hold) / T.lift));
      const sway = Math.sin(e / 300) * 4 * (1 - l) * a;
      setCurtain('l', l, -sway); setCurtain('r', l, sway);
      val.setAttribute('transform', `translate(0 ${f(-l * 30)})`);
      back.style.opacity = (1 - clamp(l * 1.7)).toFixed(3);
      glow.setAttribute('opacity', (Math.sin(clamp(l * 1.15) * Math.PI) * 0.95).toFixed(3));
      if (l > 0.1 && !petals && !reduce) { petals = true; for (let i = 0; i < 26; i++) setTimeout(petal, i * 85); }
      if (l > 0.25 && !dust && !reduce) { dust = true; for (let i = 0; i < 30; i++) setTimeout(mote, i * 60); }
      // 3. the view moves forward through the window onto the site
      const p = ease(clamp((e - T.appear - T.hold - T.lift) / T.push));
      const k = 1 + p * p * 8;
      if (tex) tex.style.opacity = (0.55 * (1 - clamp(p * 5))).toFixed(3);   // the grain fades as the view moves in (keeps it smooth)
      cam.setAttribute('transform', `translate(300 450) scale(${k.toFixed(4)}) translate(-300 -450)`);
      ov.style.opacity = p > 0.8 ? (1 - (p - 0.8) / 0.2).toFixed(3) : 1;
      if (e < end) requestAnimationFrame(frame); else { ov.remove(); onDone && onDone(); }
    };
    requestAnimationFrame(frame);
    return { stop: () => { stopped = true; ov.remove(); } };
  };
})();
