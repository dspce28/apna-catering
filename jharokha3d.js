/* The royal entrance in real 3D (WebGL): a carved sandstone jharokha with real depth, light and shadow is set into a
   wine plaster wall. Its silk curtains drape in folds, swag up and tie back while the pelmet lifts; two diyas flicker,
   light pours through, and the camera moves forward through the window onto the website (the page shows through the
   opening because the canvas is transparent there). window.apnaJharokha3D(onDone, {parent, speed}) runs it (~6.6s).
   If WebGL is unavailable it falls back to the drawn version (apnaJharokha2). */
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const smooth = (t) => t * t * (3 - 2 * t);
const V2 = (x, y) => new THREE.Vector2(x, y);

// ---------- procedural textures (drawn once on canvases; no downloads) ----------
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c; };
const noise = (x, w, h, base, spread, blobs) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < blobs; i++) { const r = 4 + Math.random() * 40; const g = x.createRadialGradient(0, 0, 0, 0, 0, r); const v = Math.random() < 0.5 ? 0 : 255;
    g.addColorStop(0, `rgba(${v},${v},${v},${spread})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); x.save(); x.translate(Math.random() * w, Math.random() * h); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
  const d = x.getImageData(0, 0, w, h); for (let i = 0; i < d.data.length; i += 4) { const n = (Math.random() - 0.5) * 26; d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n; } x.putImageData(d, 0, 0);
};
const tex = (c, rep = 1, color = true) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

let cache = null;
const materials = () => {
  if (cache) return cache;
  const stoneC = canvas(512, 512, (x, w, h) => {
    noise(x, w, h, '#e2b47c', 0.05, 700);
    x.globalAlpha = 0.12; for (let i = 0; i < 26; i++) { x.strokeStyle = Math.random() < 0.5 ? '#8a5a2a' : '#f4d6a0'; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo((k / 8) * w, y + Math.sin(k + i) * 6); x.stroke(); }
  });
  const stoneB = canvas(512, 512, (x, w, h) => noise(x, w, h, '#808080', 0.35, 900));
  const wallC = canvas(512, 512, (x, w, h) => noise(x, w, h, '#4c0d1b', 0.018, 300));
  const wallB = canvas(512, 512, (x, w, h) => noise(x, w, h, '#808080', 0.12, 400));
  const jali = canvas(512, 96, (x, w, h) => {
    x.fillStyle = '#c9944f'; x.fillRect(0, 0, w, h); const s = 32;
    for (let cx = s / 2; cx < w; cx += s) for (let cy = s / 2 + 8; cy < h - 8; cy += s) {
      x.fillStyle = '#2a0f04'; x.beginPath();
      for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; x.ellipse(cx + Math.cos(a) * 6.5, cy + Math.sin(a) * 6.5, 6, 4, a, 0, Math.PI * 2); }
      x.fill(); x.fillStyle = '#f0cc88'; x.beginPath(); x.arc(cx, cy, 2.2, 0, 7); x.fill();
    }
    x.fillStyle = '#a8743a'; x.fillRect(0, 0, w, 6); x.fillRect(0, h - 6, w, 6);
  });
  const silk = (mirror) => canvas(512, 1024, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e0287a'); g.addColorStop(1, '#b01262'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(255,214,110,.9)';
    for (let yy = 30; yy < h; yy += 46) for (let xx = (yy / 46) % 2 ? 18 : 40; xx < w - 70; xx += 44) { x.beginPath(); x.moveTo(xx, yy - 7); x.lineTo(xx + 5, yy); x.lineTo(xx, yy + 7); x.lineTo(xx - 5, yy); x.fill(); }
    // saffron border with gold zari on the inner edge, a gold hem along the bottom
    const bx = w - 64; const sg = x.createLinearGradient(bx, 0, w, 0); sg.addColorStop(0, '#f39a1e'); sg.addColorStop(1, '#ffbe4d'); x.fillStyle = sg; x.fillRect(bx, 0, 64, h);
    x.fillStyle = '#ffe08a'; x.fillRect(bx, 0, 5, h); x.fillRect(w - 6, 0, 6, h);
    for (let yy = 6; yy < h; yy += 14) { x.fillStyle = 'rgba(255,240,190,.85)'; x.fillRect(bx + 14, yy, 36, 3); }
    x.fillStyle = '#f39a1e'; x.fillRect(0, h - 40, w, 40); x.fillStyle = '#ffe08a'; x.fillRect(0, h - 42, w, 4); x.fillRect(0, h - 6, w, 6);
    if (mirror) { const d = x.getImageData(0, 0, w, h), o = x.createImageData(w, h); for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { const a = (yy * w + xx) * 4, b = (yy * w + (w - 1 - xx)) * 4; for (let k = 0; k < 4; k++) o.data[a + k] = d.data[b + k]; } x.putImageData(o, 0, 0); }
  });
  const pelmet = canvas(1024, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h); const n = 4, sw = w / n;
    x.beginPath(); x.moveTo(0, 0); x.lineTo(w, 0); x.lineTo(w, 120);
    for (let i = n - 1; i >= 0; i--) x.quadraticCurveTo(i * sw + sw / 2, 230, i * sw, 120);
    x.closePath(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#d81f72'); g.addColorStop(1, '#9c0f55'); x.fillStyle = g; x.fill();
    x.lineWidth = 16; x.strokeStyle = '#f39a1e'; x.beginPath(); x.moveTo(0, 120); for (let i = 0; i < n; i++) x.quadraticCurveTo(i * sw + sw / 2, 222, (i + 1) * sw, 120); x.stroke();
    x.lineWidth = 3; x.strokeStyle = '#ffe08a'; x.stroke();
    x.fillStyle = '#f39a1e'; x.fillRect(0, 0, w, 26); x.fillStyle = '#ffe08a'; x.fillRect(0, 24, w, 4);
  });
  const flame = canvas(64, 128, (x, w, h) => { const g = x.createRadialGradient(32, 92, 2, 32, 80, 60); g.addColorStop(0, 'rgba(255,255,235,1)'); g.addColorStop(0.25, 'rgba(255,214,110,.95)'); g.addColorStop(0.6, 'rgba(255,120,30,.45)'); g.addColorStop(1, 'rgba(255,90,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(32, 6); x.bezierCurveTo(54, 60, 50, 110, 32, 118); x.bezierCurveTo(14, 110, 10, 60, 32, 6); x.fill(); });
  const glow = canvas(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,200,110,.7)'); g.addColorStop(1, 'rgba(255,160,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); });

  const stoneMap = tex(stoneC, 0.45), stoneBump = tex(stoneB, 0.45, false);
  cache = {
    stone: new THREE.MeshStandardMaterial({ color: 0xe8b47a, map: stoneMap, bumpMap: stoneBump, bumpScale: 1.2, roughness: 0.82, metalness: 0, envMapIntensity: 0.3 }),
    stoneDark: new THREE.MeshStandardMaterial({ color: 0xb07040, map: stoneMap, bumpMap: stoneBump, bumpScale: 1.2, roughness: 0.9, envMapIntensity: 0.35 }),
    niche: new THREE.MeshStandardMaterial({ color: 0x2c1206, roughness: 1 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex(wallC, 0.12), bumpMap: tex(wallB, 0.12, false), bumpScale: 0.35, roughness: 0.95, envMapIntensity: 0.12 }),
    gold: new THREE.MeshStandardMaterial({ color: 0xe0b45e, metalness: 1, roughness: 0.32, envMapIntensity: 1.1 }),
    jali: new THREE.MeshStandardMaterial({ map: tex(jali, 1), bumpMap: tex(jali, 1, false), bumpScale: 3, roughness: 0.85, envMapIntensity: 0.4 }),
    silkL: new THREE.MeshPhysicalMaterial({ map: tex(silk(false), 1), roughness: 0.42, sheen: 1, sheenColor: new THREE.Color(0xffc2dc), sheenRoughness: 0.32, side: THREE.DoubleSide, envMapIntensity: 0.6 }),
    silkR: new THREE.MeshPhysicalMaterial({ map: tex(silk(true), 1), roughness: 0.42, sheen: 1, sheenColor: new THREE.Color(0xffc2dc), sheenRoughness: 0.32, side: THREE.DoubleSide, envMapIntensity: 0.6 }),
    pelmet: new THREE.MeshPhysicalMaterial({ map: tex(pelmet, 1), alphaTest: 0.5, roughness: 0.45, sheen: 1, sheenColor: new THREE.Color(0xffc2dc), side: THREE.DoubleSide }),
    flame: new THREE.SpriteMaterial({ map: tex(flame, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }),
    glow: new THREE.SpriteMaterial({ map: tex(glow, 1), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }),
  };
  [cache.silkL, cache.silkR].forEach((m) => { m.map.wrapS = m.map.wrapT = THREE.ClampToEdgeWrapping; m.map.repeat.set(1, 1); });
  cache.pelmet.map.wrapS = cache.pelmet.map.wrapT = THREE.ClampToEdgeWrapping; cache.pelmet.map.repeat.set(1, 1);
  return cache;
};

// ---------- the arch (same proportions as the drawn version; 1 unit = 96 drawing px) ----------
const archPath = (P, sx = 1, sy = 1) => {
  const m = (x, y) => [((x - 300) / 96) * sx, ((640 - y) / 96) * sy];
  const mv = (x, y) => P.moveTo(...m(x, y)), ln = (x, y) => P.lineTo(...m(x, y)), bz = (a, b, c, d, e, f) => P.bezierCurveTo(...m(a, b), ...m(c, d), ...m(e, f));
  mv(204, 640); ln(204, 362); bz(204, 326, 220, 304, 242, 292); bz(262, 282, 280, 278, 290, 272); bz(295, 269, 298, 266, 300, 262);
  bz(302, 266, 305, 269, 310, 272); bz(320, 278, 338, 282, 358, 292); bz(380, 304, 396, 326, 396, 362); ln(396, 640); P.closePath(); return P;
};
const rect = (P, x1, y1, x2, y2) => { P.moveTo(x1, y1); P.lineTo(x2, y1); P.lineTo(x2, y2); P.lineTo(x1, y2); P.closePath(); return P; };
const extrude = (shape, depth, bevel = 0.02, segs = 24) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: segs });
const lathe = (pts, segs = 48, sx = 1, sy = 1) => new THREE.LatheGeometry(pts.map(([r, y]) => V2(r * sx, y * sy)), segs);

const build = (M) => {
  const g = new THREE.Group(), add = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; g.add(o); return o; };
  // wall (plaster), with the opening cut through it
  const wall = rect(new THREE.Shape(), -60, -40, 60, 50); wall.holes.push(archPath(new THREE.Path()));
  add(extrude(wall, 0.5, 0, 32), M.wall, 0, 0, -0.5, false);
  // carved frame panel, stepped recess around the arch
  const frame = rect(new THREE.Shape(), -1.58, 0, 1.58, 4.2); frame.holes.push(archPath(new THREE.Path(), 1.12, 1.04));
  add(extrude(frame, 0.16, 0.025), M.stone, 0, 0, 0);
  const ring = archPath(new THREE.Shape(), 1.12, 1.04); ring.holes.push(archPath(new THREE.Path()));
  add(extrude(ring, 0.06, 0.015), M.stoneDark, 0, 0, 0);
  const band = rect(new THREE.Shape(), -1.44, 0, 1.44, 4.06); band.holes.push(rect(new THREE.Path(), -1.36, 0.0, 1.36, 3.98));
  add(extrude(band, 0.05, 0.01), M.stone, 0, 0, 0.18);
  // gold beads around the arch and along the frame
  const beads = []; const ac = archPath(new THREE.Path(), 1.07, 1.02); const pts = ac.getSpacedPoints(130);
  pts.forEach((p) => { if (p.y > 0.05) beads.push([p.x, p.y, 0.1]); });
  for (let x = -1.4; x <= 1.401; x += 0.09) beads.push([x, 4.02, 0.24]);
  for (let y = 0.1; y <= 3.95; y += 0.09) { beads.push([-1.4, y, 0.24]); beads.push([1.4, y, 0.24]); }
  const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 10, 8), M.gold, beads.length), mm = new THREE.Matrix4();
  beads.forEach((b, i) => { mm.makeTranslation(b[0], b[1], b[2]); bi.setMatrixAt(i, mm); }); bi.castShadow = true; g.add(bi);
  // rosettes in the spandrels
  [-1.18, 1.18].forEach((x) => {
    add(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 32).rotateX(Math.PI / 2), M.stoneDark, x, 3.66, 0.2);
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; const p = add(new THREE.SphereGeometry(0.06, 16, 10), M.stone, x + Math.cos(a) * 0.09, 3.66 + Math.sin(a) * 0.09, 0.24); p.scale.set(1.5, 0.65, 0.5); p.rotation.z = a; }
    add(new THREE.SphereGeometry(0.045, 16, 10), M.gold, x, 3.66, 0.27);
  });
  // pillars: pot base, fluted shaft with gold bands, lotus capital
  const shaft = new THREE.CylinderGeometry(0.15, 0.15, 3.5, 128, 1, true); { const p = shaft.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = 0.15 * (1 - 0.07 * Math.pow(0.5 + 0.5 * Math.cos(a * 16), 2)); p.setXYZ(i, Math.cos(a) * r, p.getY(i), Math.sin(a) * r); } shaft.computeVertexNormals(); }
  const pot = lathe([[0, 0], [0.25, 0], [0.25, 0.06], [0.2, 0.09], [0.24, 0.2], [0.25, 0.27], [0.2, 0.37], [0.16, 0.42], [0, 0.42]]);
  const cap = lathe([[0, 0], [0.16, 0], [0.21, 0.06], [0.23, 0.14], [0.18, 0.18], [0.26, 0.22], [0.26, 0.28], [0, 0.28]]);
  [-1.8, 1.8].forEach((x) => {
    add(pot, M.stone, x, 0, 0.22); add(shaft, M.stone, x, 2.17, 0.22); add(cap, M.stone, x, 3.92, 0.22);
    [1.2, 2.2, 3.2].forEach((y) => add(new THREE.TorusGeometry(0.152, 0.016, 8, 48).rotateX(Math.PI / 2), M.gold, x, y, 0.22));
  });
  // eave (chhajja): sloped top, front lip, dentils below
  const eave = new THREE.Shape(); eave.moveTo(0, 4.2); eave.lineTo(0, 4.6); eave.lineTo(0.95, 4.44); eave.lineTo(0.95, 4.34); eave.lineTo(0.85, 4.3); eave.closePath();
  const eg = extrude(eave, 4.9, 0.015).rotateY(-Math.PI / 2); add(eg, M.stone, 2.45, 0, -0.1);
  const den = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 0.08, 0.06), M.stoneDark, 40);
  for (let i = 0; i < 40; i++) { mm.makeTranslation(-2.3 + i * 0.118, 4.25, 0.74); den.setMatrixAt(i, mm); } den.castShadow = true; g.add(den);
  for (let x = -2.36; x <= 2.37; x += 0.118) add(new THREE.SphereGeometry(0.022, 8, 6), M.gold, x, 4.39, 0.975, false);
  // parapet with kanguras
  add(new THREE.BoxGeometry(4.5, 0.22, 0.55), M.stone, 0, 4.7, 0.12);
  const kg = new THREE.Shape(); kg.moveTo(-0.07, 0); kg.lineTo(0.07, 0); kg.quadraticCurveTo(0.07, 0.12, 0, 0.18); kg.quadraticCurveTo(-0.07, 0.12, -0.07, 0); const kgg = extrude(kg, 0.06, 0.008, 8);
  for (let x = -2.15; x <= 2.16; x += 0.195) add(kgg, M.stone, x, 4.81, 0.32);
  // central drum and onion dome with ribs and a kalash finial
  add(new THREE.BoxGeometry(1.55, 0.42, 0.9), M.stone, 0, 5.02, -0.05);
  for (let i = 0; i < 6; i++) { const n = new THREE.Shape(); n.moveTo(-0.07, 0); n.lineTo(-0.07, 0.16); n.quadraticCurveTo(0, 0.26, 0.07, 0.16); n.lineTo(0.07, 0); add(new THREE.ShapeGeometry(n, 8), M.niche, -0.6 + i * 0.24, 4.86, 0.405, false); }
  const domeProfile = [[0, 0], [0.8, 0], [0.82, 0.08], [0.85, 0.25], [0.8, 0.46], [0.68, 0.63], [0.5, 0.77], [0.3, 0.87], [0.13, 0.94], [0.04, 0.99], [0, 1]];
  const dome = (r, h) => { const geo = lathe(domeProfile, 96, r / 0.85, h); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - 0.035 * Math.pow(0.5 + 0.5 * Math.cos(a * 24), 3); p.setX(i, x * k); p.setZ(i, z * k); } geo.computeVertexNormals(); return geo; };
  const kalash = lathe([[0, 0], [0.06, 0], [0.1, 0.05], [0.07, 0.11], [0.03, 0.13], [0.08, 0.19], [0.03, 0.27], [0.015, 0.33], [0.045, 0.36], [0.012, 0.44], [0, 0.46]], 32);
  const petalRing = (cx, y, r, z) => { const n = Math.round(r * 30); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const pp = add(new THREE.SphereGeometry(r * 0.12, 10, 8), M.stone, cx + Math.cos(a) * r, y, z + Math.sin(a) * r, false); pp.scale.set(1, 1.6, 0.6); pp.rotation.y = -a; } };
  add(new THREE.CylinderGeometry(0.86, 0.88, 0.08, 64), M.stoneDark, 0, 5.27, -0.05);
  add(dome(0.82, 1.0), M.stone, 0, 5.31, -0.05); petalRing(0, 5.36, 0.8, -0.05); add(kalash, M.gold, 0, 6.29, -0.05);
  // side chhatris above the pillars
  [-1.8, 1.8].forEach((x) => {
    add(new THREE.BoxGeometry(0.5, 0.3, 0.5), M.stone, x, 4.96, 0.15);
    const n = new THREE.Shape(); n.moveTo(-0.08, 0); n.lineTo(-0.08, 0.12); n.quadraticCurveTo(0, 0.22, 0.08, 0.12); n.lineTo(0.08, 0); add(new THREE.ShapeGeometry(n, 8), M.niche, x, 4.84, 0.405, false);
    add(new THREE.CylinderGeometry(0.32, 0.33, 0.05, 48), M.stoneDark, x, 5.13, 0.15); add(dome(0.3, 0.46), M.stone, x, 5.15, 0.15); add(kalash, M.gold, x, 5.6, 0.15).scale.setScalar(0.6);
  });
  // balcony: ledge, jali railing, posts, moulding, corbels
  add(new THREE.BoxGeometry(4.5, 0.14, 0.78), M.stone, 0, -0.07, 0.24);
  for (let x = -2.2; x <= 2.21; x += 0.088) add(new THREE.SphereGeometry(0.02, 8, 6), M.gold, x, -0.07, 0.635, false);
  add(new THREE.BoxGeometry(4.3, 0.46, 0.5), M.stoneDark, 0, -0.37, 0.12);
  const jp = add(new THREE.PlaneGeometry(4.1, 0.42), M.jali, 0, -0.37, 0.375, false); jp.material.map.repeat.set(4.1 / 2.5, 1); jp.material.bumpMap.repeat.set(4.1 / 2.5, 1);
  [-2.1, -1.05, 0, 1.05, 2.1].forEach((x) => add(new THREE.BoxGeometry(0.12, 0.46, 0.54), M.stone, x, -0.37, 0.13));
  add(new THREE.BoxGeometry(4.4, 0.12, 0.6), M.stone, 0, -0.66, 0.16);
  const cb = new THREE.Shape(); cb.moveTo(0, 0); cb.lineTo(0.5, 0); cb.bezierCurveTo(0.5, -0.16, 0.36, -0.2, 0.3, -0.3); cb.bezierCurveTo(0.24, -0.4, 0.2, -0.5, 0.14, -0.62); cb.bezierCurveTo(0.08, -0.5, 0.04, -0.46, 0, -0.44); cb.closePath();
  const cbg = extrude(cb, 0.28, 0.02, 16).rotateY(-Math.PI / 2);
  { const p = cbg.attributes.position; for (let i = 0; i < p.count; i++) { const k = lerp(1, 0.42, clamp(-p.getY(i) / 0.62)); p.setX(i, (p.getX(i) + 0.14) * k - 0.14); } cbg.computeVertexNormals(); }
  [-1.9, -0.95, 0, 0.95, 1.9].forEach((x) => { add(cbg, M.stone, x + 0.14, -0.72, -0.1); add(new THREE.SphereGeometry(0.05, 16, 12), M.gold, x, -1.36, 0.07); });
  // two brass diyas on the ledge
  const bowl = lathe([[0, 0], [0.07, 0], [0.11, 0.025], [0.13, 0.06], [0.12, 0.065], [0.09, 0.04], [0, 0.035]], 32);
  const diyas = [-1.25, 1.25].map((x) => {
    add(bowl, M.gold, x, 0, 0.42);
    const f = new THREE.Sprite(M.flame); f.scale.set(0.07, 0.14, 1); f.position.set(x, 0.12, 0.43); g.add(f);
    const h = new THREE.Sprite(M.glow); h.scale.set(0.6, 0.6, 1); h.position.set(x, 0.12, 0.44); g.add(h);
    const l = new THREE.PointLight(0xffa040, 0.9, 2.6, 2); l.position.set(x, 0.2, 0.5); g.add(l);
    return { f, h, l };
  });
  return { g, diyas };
};

// ---------- silk curtains: real geometry, pleated, gathered and tied back ----------
const SEG_U = 44, SEG_V = 64, W0 = 1.07, TOP = 4.1, H = 4.12, ZC = -0.16;
const makeCurtain = (mat, side) => {
  const geo = new THREE.PlaneGeometry(1, 1, SEG_U, SEG_V); const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, side < 0 ? uv.getX(i) : 1 - uv.getX(i));
  m.userData.side = side; return m;
};
const poseCurtain = (m, l, t) => {
  const p = m.geometry.attributes.position, s = m.userData.side, vt = 0.5;
  for (let j = 0; j <= SEG_V; j++) {
    const v = j / SEG_V;
    const wv = v < vt ? lerp(0.5, 0.13, smooth(v / vt)) : lerp(0.13, 0.22, (v - vt) / (1 - vt));
    const width = lerp(W0, wv, l), gather = Math.sqrt(W0 / width);
    const bell = Math.exp(-Math.pow((v - vt) / 0.22, 2));
    for (let i = 0; i <= SEG_U; i++) {
      const u = i / SEG_U;                                    // 0 at the outer edge, 1 at the inner (meeting) edge
      let x = -W0 + 0.03 + u * width;
      const breeze = Math.sin(t * 1.4 + v * 2.2) * 0.025 * u * v * (1 - l);
      x += breeze;
      let y = TOP - v * H;
      y += l * 0.32 * Math.pow(v, 2.5) * u;                   // the inner hem lifts as it is swagged up
      const z = ZC + 0.042 * gather * Math.sin(u * Math.PI * 2 * 8.5) * (0.65 + 0.35 * v) + l * 0.14 * Math.sin(Math.PI * u) * bell + 0.015 * Math.sin(t * 1.4 + v * 3) * (1 - l) * u;
      p.setXYZ(j * (SEG_U + 1) + i, s < 0 ? x : -x, y, z);
    }
  }
  p.needsUpdate = true; m.geometry.computeVertexNormals();
  const ti = Math.round(vt * SEG_V) * (SEG_U + 1) + SEG_U;
  return new THREE.Vector3(p.getX(ti), p.getY(ti), p.getZ(ti));
};

const webgl = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } };

window.apnaJharokha3D = (onDone, opts = {}) => {
  if (!webgl()) return window.apnaJharokha2 ? window.apnaJharokha2(onDone, opts) : (onDone && onDone());
  const ov = document.createElement('div'); ov.className = 'jx jx3'; (opts.parent || document.body).appendChild(ov);
  const bg = document.createElement('i'); bg.className = 'jx3-bg'; ov.appendChild(bg);   // wine backdrop: only ever seen through the window, until it opens
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); renderer.setSize(innerWidth, innerHeight); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  ov.appendChild(renderer.domElement);
  const scene = new THREE.Scene(), M = materials();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const { g, diyas } = build(M); scene.add(g);
  // light: warm key from the upper left with soft shadows, cool-warm fill, and light from beyond the window
  scene.add(new THREE.HemisphereLight(0xffe2c0, 0x3a0a14, 0.32));
  // a warm spotlight on the jharokha: soft shadows, and the wall falls off into darkness at the edges
  const key = new THREE.SpotLight(0xffd9a8, 260, 40, 0.42, 0.75, 1.6); key.position.set(-4.5, 8, 10); key.target.position.set(0, 2.3, 0); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.camera.near = 4; key.shadow.camera.far = 30; key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(0xff9a6a, 0.35); rim.position.set(5, 3, 4); scene.add(rim);
  const beyond = new THREE.PointLight(0xfff0d0, 0, 7, 1.5); beyond.position.set(0, 2.2, -1.2); scene.add(beyond);
  const cL = makeCurtain(M.silkL, -1), cR = makeCurtain(M.silkR, 1); scene.add(cL, cR);
  const pel = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.6, 60, 6), M.pelmet); pel.position.set(0, 3.72, -0.08); pel.castShadow = true; scene.add(pel);
  { const p = pel.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.025 * Math.sin(p.getX(i) * 40)); pel.geometry.computeVertexNormals(); }
  const tie = (new THREE.Group()); const tieA = tie.clone();
  [tie, tieA].forEach((t) => { const knot = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.018, 10, 24), M.gold); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M.gold); const tas = new THREE.Mesh(lathe([[0, 0], [0.015, 0], [0.03, -0.03], [0.026, -0.08], [0.045, -0.2], [0, -0.21]], 24), M.gold); ball.position.y = -0.05; tas.position.y = -0.08; t.add(knot, ball, tas); t.visible = false; scene.add(t); });

  const camera = new THREE.PerspectiveCamera(32, innerWidth / innerHeight, 0.03, 200);
  const fitDist = () => { const a = innerWidth / innerHeight, th = Math.tan(THREE.MathUtils.degToRad(16)); return Math.max((8.2 * 1.1) / 2 / th, (4.9 * 1.12) / 2 / (th * a)); };
  const onResize = () => { renderer.setSize(innerWidth, innerHeight); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  addEventListener('resize', onResize);

  const S = reduce ? 0.15 : (opts.speed || 1);
  const T = { appear: 1400 * S, hold: 600 * S, lift: 2400 * S, push: 2200 * S };
  const end = T.appear + T.hold + T.lift + T.push; let t0 = 0;
  let petals = false, dust = false, stopped = false, raf = 0, last = 0, slow = 0;
  const petal = () => {
    const p = document.createElement('i'); p.className = 'jx-petal'; p.style.left = (36 + Math.random() * 28) + '%'; p.style.top = (26 + Math.random() * 12) + '%';
    p.style.backgroundPosition = ((Math.random() * 12 | 0) / 11 * 100) + '% 0'; ov.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0deg) scale(.7)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${(Math.random() - .5) * 320}px, ${innerHeight * .85}px) rotate(${Math.random() * 640 - 320}deg) scale(1)`, opacity: 0 }],
      { duration: 2800 + Math.random() * 1800, easing: 'cubic-bezier(.3,.5,.4,1)', fill: 'forwards' }).onfinish = () => p.remove();
  };
  const mote = () => {
    const p = document.createElement('i'); p.className = 'jx-dust'; p.style.left = (42 + Math.random() * 16) + '%'; p.style.top = (40 + Math.random() * 30) + '%'; ov.appendChild(p);
    p.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: `translate(${(Math.random() - .5) * 160}px, ${-80 - Math.random() * 160}px) scale(1)`, opacity: 0 }],
      { duration: 1800 + Math.random() * 1400, easing: 'ease-out', fill: 'forwards' }).onfinish = () => p.remove();
  };
  const cleanup = () => {
    stopped = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize);
    scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    renderer.dispose(); try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    ov.remove();
  };
  const frame = (now) => {
    if (stopped) return;
    if (!t0) t0 = now;                                    // the clock starts once the scene is compiled and drawn
    // slow device: drop to a lighter render (lower resolution, then no soft shadows) rather than stutter
    if (last && now - last > 70 && ++slow >= 3) { slow = 0; if (renderer.getPixelRatio() > 1) renderer.setPixelRatio(1); else if (renderer.shadowMap.type !== THREE.BasicShadowMap) { renderer.shadowMap.type = THREE.BasicShadowMap; key.shadow.mapSize.set(1024, 1024); key.shadow.map && key.shadow.map.dispose(); key.shadow.map = null; } }
    last = now;
    const e = opts.at != null ? opts.at : now - t0, t = e / 1000, D = fitDist();
    // 1. the jharokha comes out of the dark as the camera settles
    const a = easeOut(clamp(e / T.appear));
    renderer.domElement.style.opacity = a.toFixed(3);
    // 2. the curtains swag up and tie back; light pours in from beyond
    const l = ease(clamp((e - T.appear - T.hold) / T.lift));
    const tl = poseCurtain(cL, l, t), tr = poseCurtain(cR, l, t);
    [[tie, tl], [tieA, tr]].forEach(([o, p]) => { o.position.copy(p); o.position.z += 0.06; o.visible = l > 0.45; o.scale.setScalar(clamp((l - 0.45) * 4)); });
    pel.position.y = 3.72 + l * 0.42;
    bg.style.opacity = (1 - clamp(l * 1.6)).toFixed(3);
    beyond.intensity = Math.sin(clamp(l * 1.1) * Math.PI / 2) * 6;
    if (l > 0.1 && !petals && !reduce) { petals = true; for (let i = 0; i < 26; i++) setTimeout(petal, i * 85); }
    if (l > 0.25 && !dust && !reduce) { dust = true; for (let i = 0; i < 30; i++) setTimeout(mote, i * 60); }
    diyas.forEach((d, i) => { const k = 1 + Math.sin(t * 11 + i * 2) * 0.08 + Math.sin(t * 27 + i) * 0.05; d.f.scale.set(0.07 / k, 0.14 * k, 1); d.l.intensity = 0.8 + Math.sin(t * 13 + i * 3) * 0.15; d.h.material.opacity = 0.7 + Math.sin(t * 9 + i) * 0.1; });
    // 3. the camera moves forward through the window
    const p = ease(clamp((e - T.appear - T.hold - T.lift) / T.push));
    const settle = 1 - a, z = lerp(D * (1.06 + settle * 0.06), -1.4, p * p * (1.4 - 0.4 * p));
    camera.position.set(Math.sin(t * 0.4) * 0.08 * (1 - p), lerp(2.55 + settle * 0.3, 1.75, p), z);
    camera.lookAt(0, lerp(2.45, 1.75, p), lerp(0, -6, p));
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    if (p > 0.86) ov.style.opacity = (1 - (p - 0.86) / 0.14).toFixed(3);
    if (opts.at != null) return;                          // test hook: draw one moment and hold it
    if (e < end) raf = requestAnimationFrame(frame); else { cleanup(); onDone && onDone(); }
  };
  // compile the shaders and draw one hidden frame first, so the timeline never starts with a stall
  camera.position.set(0, 2.6, fitDist()); camera.lookAt(0, 2.45, 0); renderer.domElement.style.opacity = 0;
  try { renderer.compile(scene, camera); renderer.render(scene, camera); } catch (e) { /* draw on the first frame instead */ }
  raf = requestAnimationFrame(() => { raf = requestAnimationFrame(frame); });
  return { stop: cleanup };
};
window.dispatchEvent(new Event('apna-3d-ready'));
