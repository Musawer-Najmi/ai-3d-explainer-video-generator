// Environments. Every export returns {scene, ...handles}; every handle is a pure function of its arguments.
import * as THREE from 'three';
import { stage, shadows } from './engine.js';
import { LOOK, toon, flat, paint } from './toon.js';
import { clamp, lerp, rnd, hash, ease } from './anim.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
const V3 = THREE.Vector3, TAU = Math.PI * 2;
const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), R = (w, h, d, r = .05) => new RoundedBoxGeometry(w, h, d, 2, r), C = (a, b, h, n = 20) => new THREE.CylinderGeometry(a, b, h, n), S = (r, n = 20) => new THREE.SphereGeometry(r, n, n * .7 | 0), T = (r, a, arc = TAU) => new THREE.TorusGeometry(r, a, 10, 40, arc);
const E = new THREE.Euler(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), cA = new THREE.Color();
const mat4 = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const k = Array.isArray(s) ? s : [s, s, s]; return new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new V3(...k)); };
/** One coloured piece for fuse(): geometry, colour, position, rotation, scale. */
export const at = (g, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { const o = (g.index ? g.toNonIndexed() : g.clone()).applyMatrix4(mat4(x, y, z, rx, ry, rz, s)); o.color = color; return o; };
/** Printed detail: takes the ink id of the piece before it, so it gets no outline. */
export const print = o => { o.same = true; return o; };
/** Many coloured pieces -> one geometry (one draw call). Each piece keeps its own ink outline. */
export function fuse(parts) {
  let id = -1; const gs = parts.map(g => { const i = g.same ? id : ++id; const n = g.attributes.position.count, c = new Float32Array(n * 3), a = new Float32Array(n).fill(i), k = new THREE.Color(g.color); for (let j = 0; j < n; j++) c.set([k.r, k.g, k.b], j * 3); const o = new THREE.BufferGeometry(); o.setAttribute('position', g.attributes.position); o.setAttribute('normal', g.attributes.normal); o.setAttribute('color', new THREE.BufferAttribute(c, 3)); o.setAttribute('aPart', new THREE.BufferAttribute(a, 1)); return o; });
  return mergeGeometries(gs);
}
const PAINTED = toon('#ffffff', { vertexColors: true, part: true });
export const fused = parts => new THREE.Mesh(fuse(parts), PAINTED);
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
/** InstancedMesh with set(fn): fn(i, {p:[x,y,z], r:[x,y,z], s}) fills the pose of copy i (s:0 hides it). */
export function swarm(geo, mat, n, cast = true) {
  const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = cast; const p = new V3(), s = new V3();
  m.userData.set = fn => { for (let i = 0; i < n; i++) { const o = { p: [0, 0, 0], r: [0, 0, 0], s: 1 }; fn(i, o); p.set(...o.p); Q.setFromEuler(E.set(...o.r)); Array.isArray(o.s) ? s.set(...o.s) : s.setScalar(o.s || 1e-5); m.setMatrixAt(i, M.compose(p, Q, s)); } m.instanceMatrix.needsUpdate = true; return m; };
  return m;
}
const grain = (c, w, h, base, lines, seed) => { c.fillStyle = base; c.fillRect(0, 0, w, h); for (let i = 0; i < lines; i++) { c.strokeStyle = `rgba(70,32,8,${rnd(i, seed, .08, .3)})`; c.lineWidth = rnd(i, seed + 1, 1, 4); c.beginPath(); const y = hash(i, seed + 2) * h; c.moveTo(0, y); for (let x = 0; x <= w; x += w / 8) c.lineTo(x, y + Math.sin(x / w * 7 + i) * h * .02); c.stroke(); } };
// negative glow darkens; hatching is applied before glow, so it is softened in the dark to keep the same contrast
const mood = (scene, { glow = [0, 0, 0], tint = [.62, .65, .72] } = {}) => { scene.userData.glow = glow; scene.userData.shadowTint = tint; const h = .34 * clamp(1 + 1.5 * Math.min(...glow), .12, 1); scene.onBeforeRender = () => { LOOK.uHatch.value = h; }; scene.onAfterRender = () => { LOOK.uHatch.value = .34; }; };
const skyCol = (scene, low, high) => { const u = scene.userData.dome.material.uniforms; u.c.value.set(low); u.c2.value.set(high); };

/** Workbench. Mat top is y=0, GPU (6 wide) stands at the origin. mood('day'|'evening'|'purple'), beam(k) purple light cone 0..1, lamp/monitor/clock-free wall. */
export function workbench() {
  const scene = stage({ size: 11, center: [0, 1.5, 0], sky: ['#3a3036', '#c0d9c4'], light: [-3.4, 9, 6] }), g = new THREE.Group(); scene.add(g); scene.userData.sat = .95;
  const matTex = paint(2048, 1024, (c, w, h) => {
    c.fillStyle = '#8fb8d0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) { const x = hash(i, 1) * w, y = hash(i, 2) * h, r = rnd(i, 3, 40, 190); const q = c.createRadialGradient(x, y, r * .2, x, y, r), d = i % 3; q.addColorStop(0, d ? 'rgba(190,222,232,.20)' : 'rgba(80,120,160,.16)'); q.addColorStop(.85, d ? 'rgba(190,222,232,.16)' : 'rgba(80,120,160,.14)'); q.addColorStop(1, 'rgba(120,160,190,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    const u = w / 24; for (let i = 0; i <= 24 * 5; i++) { const big = i % 5 === 0 && (i / 5) % 1 === 0 && i % 5 === 0, p = i * u * .3; c.fillStyle = i % 5 ? 'rgba(84,130,166,.42)' : 'rgba(54,101,140,.95)'; const lw = i % 5 ? 1.6 : 5; if (p <= w) c.fillRect(p - lw / 2, 0, lw, h); if (p <= h) c.fillRect(0, p - lw / 2, w, lw); }
    c.strokeStyle = '#3f759c'; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28); });
  const mat = mesh(B(24, .08, 9.2), toon('#ffffff', { map: matTex, line: 0, mottle: .6 }), 0, -.04, .55); g.add(mat);
  const wood = (rx, seed, base) => toon('#ffffff', { map: paint(1024, 128, (c, w, h) => grain(c, w, h, base, 34, seed)), hatch: .4 });
  g.add(mesh(B(25, .5, 10.4), wood(1, 5, '#c98f45'), 0, -.33, .8), mesh(B(25, .9, 9.9), wood(1, 9, '#8f552b'), 0, -1.03, .7));
  g.add(fused([at(R(5, 1.3, .2), '#a5672f', -6.5, -1.95, 5.5), at(S(.2), '#d9ab4a', -6.5, -1.95, 5.72), at(R(5, 1.3, .2), '#a5672f', 5, -1.95, 5.5), at(S(.2), '#d9ab4a', 5, -1.95, 5.72), at(B(.8, 8, .8), '#8a5228', -11.5, -5.4, 4.6), at(B(.8, 8, .8), '#8a5228', 11.5, -5.4, 4.6), at(B(25, .22, .3), '#cf9d50', 0, .1, -4.25)]));
  g.add(mesh(B(44, 26, .3), toon('#c1dac5', { mottle: .7 }), 0, 6, -4.6), mesh(B(60, .4, 40), toon('#5b4a48'), 0, -9.5, 14));
  const pegs = paint(2048, 1024, (c, w, h) => { c.fillStyle = '#e2caa3'; c.fillRect(0, 0, w, h); const u = w / 20; for (let y = .5; y < 10; y++) for (let x = .5; x < 20; x++) { const X = x * u, Y = y * u; c.fillStyle = '#b79c71'; c.beginPath(); c.arc(X - 2, Y - 3, 16, 0, 7); c.fill(); c.fillStyle = '#6b5436'; c.beginPath(); c.arc(X, Y, 14, 0, 7); c.fill(); } });
  g.add(mesh(B(15, 7.5, .22), toon('#ffffff', { map: pegs, mottle: .8 }), 1, 7.75, -4.32));
  // tools: x, y are board positions; the yellow tape hangs above the centre fan
  const pl = '#c93a30', st = '#a9afba', z = -4.05;
  g.add(shadows(fused([
    at(R(.3, 1.05, .16), st, -5.05, 9.75, z, 0, 0, .18), at(R(.3, 1.05, .16), '#8f96a3', -4.75, 9.75, z + .02, 0, 0, -.18), at(C(.2, .2, .2), '#8b929e', -4.9, 9.3, z + .05, Math.PI / 2), at(new THREE.TorusGeometry(2.1, .13, 10, 20, .95), pl, -3.25, 7.85, z, 0, 0, Math.PI - .55), at(new THREE.TorusGeometry(2.1, .13, 10, 20, .95), pl, -6.55, 7.85, z, 0, 0, -.4),
    at(B(.34, 3.6, .12), st, -3, 8.2, z), at(T(.36, .15), st, -3, 6.15, z), at(T(.38, .17, 4.6), st, -3, 10.3, z, 0, 0, -.7),
    at(T(.55, .28), '#eab62f', -.75, 9.1, z + .08, 0, 0, 0, [1, 1, .8]), at(C(.32, .32, .1), '#2b2622', -.75, 9.1, z - .1, Math.PI / 2), at(T(.42, .17), '#e9e8ee', .95, 9.3, z + .05), at(C(.1, .1, 1.8), st, 2.95, 8.1, z, 0, 0, -.28), at(C(.22, .2, 1.1), '#3f78d8', 3.32, 9.4, z, 0, 0, -.28),
    at(B(1, .42, .3), '#8d93a0', 4.55, 9.5, z + .1, 0, 0, .1), at(new THREE.ConeGeometry(.22, .6, 4), '#8d93a0', 3.78, 9.4, z + .1, 0, 0, Math.PI / 2 + .1), at(C(.1, .13, 2.6), '#9a6032', 4.75, 8.1, z, 0, 0, .1),
    at(R(1.35, .68, .7), '#d2733a', -5.4, 5.55, z + .2), at(B(.5, .32, .03), '#f3efe6', -5.35, 5.5, z + .57), ...['#c93a30', '#eab62f', '#8fd03c', '#3f78d8', '#7a4bc4', '#e77f32'].map((c, i) => at(C(.07, .07, .9, 8), c, -5.85 + i * .18, 6.1 + (i % 2) * .08, z + .15, 0, 0, (i - 2.5) * .03)),
    at(R(2.3, .12, .9), '#cdbfe0', .95, 5.02, z + .3), at(R(.76, .72, .6), '#54a897', .3, 5.44, z + .3), at(R(.72, .5, .6), '#d0648d', 1.07, 5.33, z + .3), at(R(.56, .88, .6), '#dcc65c', 1.72, 5.52, z + .3)])));
  const mon = fused([at(R(4.6, 3, .25), '#3d4859', -7.4, 2.5, -3.2, 0, .3), at(B(4.2, 2.55, .05), '#2a3242', -7.36, 2.52, -3.05, 0, .3), at(B(.5, 1.1, .3), '#2d3544', -7.4, .6, -3.4, 0, .3), at(R(2, .12, 1.2), '#2d3544', -7.4, .06, -3.2, 0, .3)]);
  const lamp = fused([at(C(.9, 1, .2), '#e8e8ea', -8.6, .1, -1.6), at(C(.07, .07, 3.6, 8), '#5a616e', -8.9, 1.9, -1.8, 0, 0, .16), at(C(.07, .07, 2.6, 8), '#5a616e', -8.4, 4.4, -1.8, 0, 0, -.9), at(C(.27, .27, .5), '#f0eee6', -7.45, 5.75, -1.95, -.5, 0, .8)]);
  const shade = mesh(new THREE.LatheGeometry([[.27, .95], [.5, .78], [.62, .45], [.8, 0], [1.12, -.55], [1.16, -.6]].map(p => new THREE.Vector2(...p)), 36), toon('#f6f4ec', { side: THREE.DoubleSide, emissive: .12 }), -6.85, 5.2, -1.6); shade.rotation.set(-.5, 0, .8); lamp.add(shade);
  g.add(mon, lamp); shadows(g);
  const beamM = flat('#d9a8ff', { color2: '#ffd9ff', opacity: .2, fadeY: true, additive: true }), beam = mesh(new THREE.CylinderGeometry(1.7, 4.2, 11, 40, 1, true), beamM, 0, 5.4, 0); beam.visible = false; g.add(beam);
  const moods = { day: {}, evening: { glow: [-.72, -.70, -.52], tint: [.88, .87, .82] }, purple: { glow: [-.16, -.24, .16], tint: [.70, .66, .80] } };
  return { scene, group: g, lamp, monitor: mon, mood: (n, k = 1) => { const a = moods.day, b = moods[n]; const G = b.glow || [0, 0, 0], t0 = [.62, .65, .72], t1 = b.tint || t0; mood(scene, { glow: G.map(v => v * k), tint: t0.map((v, i) => lerp(v, t1[i], k)) }); }, beam: (k = 1, x = 0, z = 0) => { beam.visible = k > .01; beamM.uniforms.a.value = .2 * k; beam.position.set(x, 5.4, z); } };
}

/** Meadow. The student sits at the origin. season('summer'|'autumn'|'winter', k) blends from summer by k, night(0..1), sun(deg)/moon(deg) 0 = left horizon, 90 = overhead, 180 = right horizon, setPile(0..1) paper mountain height (default 0 = hidden), city(0..1), snow(t, 0..1). */
export function meadow() {
  const scene = stage({ size: 11, center: [0, 2, -1], sky: ['#a9d3ee', '#4aa3e0'], light: [-5, 9, 6] }), g = new THREE.Group(); scene.add(g);
  const u = (c, o) => toon(c, { unique: true, ...o }), grass = u('#78bb5a'), hills = u('#82c088', { mottle: 1.6 }), crownM = u('#63b84a'), tuftM = u('#86b858', { hatch: 0, lit: .55 }), bark = toon('#7a4a33');
  g.add(mesh(C(70, 70, .4, 64), grass, 0, -.2, 0));
  g.add(mesh(S(1, 48), hills, -15, -9, -36), mesh(S(1, 48), hills, 14, -10, -40), mesh(S(1, 48), hills, 42, -12, -50), mesh(S(1, 48), hills, -46, -12, -48)); g.children.slice(1).forEach((m, i) => m.scale.set([24, 29, 32, 30][i], [21, 26, 27, 25][i], 14));
  const tree = new THREE.Group(); tree.position.set(-4, 0, -1.6); g.add(tree);
  tree.add(shadows(fused([at(C(.24, .42, 2.6, 14), '#7a4a33', 0, 1.3, 0, 0, 0, .05), at(C(.13, .2, 2.4, 10), '#7a4a33', .75, 3, 0, 0, 0, -.85), at(C(.14, .2, 2.2, 10), '#7a4a33', -.7, 3.2, 0, 0, 0, .7), at(C(.12, .2, 2.4, 10), '#7a4a33', 0, 3.4, 0, 0, 0, -.08), at(C(.06, .1, 1.1, 8), '#7a4a33', 1.9, 3.95, 0, 0, 0, -.2), at(C(.06, .1, 1.1, 8), '#7a4a33', -1.5, 4.3, 0, 0, 0, .15)])));
  const crown = new THREE.Group(); tree.add(crown); [[0, 5.2, 0, 1.75], [1.35, 4.6, .3, 1.3], [-1.4, 4.7, .2, 1.4], [.55, 4.4, 1.1, 1.35], [-.7, 4.45, 1.1, 1.25], [1.2, 5.6, -.3, 1.15], [-1.1, 5.9, -.3, 1.2], [.2, 6.25, .2, 1.25]].forEach(p => { const m = mesh(S(p[3], 28), crownM, p[0], p[1], p[2]); crown.add(m); });
  const apples = swarm(S(.15, 14), toon('#cf2b2b', { gloss: 1 }), 9).userData.set((i, o) => { const a = [[.3, 3.45, 1.95], [1.1, 3.55, 1.5], [1.95, 3.9, 1.1], [-.8, 3.6, 2], [.6, 4.9, 2.4], [-1.9, 4.2, 1.4], [1.3, 4.9, 1.6], [-.3, 5.6, 1.75], [2.4, 4.7, .9]][i]; o.p = a; }); tree.add(apples);
  const fence = []; for (let i = -9; i < 10; i++) { fence.push(at(B(.24, 1.15, .14), '#d9d6c2', i * 1.5, .57, -5.6), at(new THREE.ConeGeometry(.17, .28, 4), '#d9d6c2', i * 1.5, 1.28, -5.6, 0, .785)); } for (const y of [.5, .92]) fence.push(at(B(28, .1, .08), '#cfccb8', 0, y, -5.5)); g.add(fused(fence));
  const tuft = mergeGeometries([0, 1, 2, 3, 4, 5, 6].map(i => { const q = new THREE.ConeGeometry(.06, rnd(i, 4, .5, 1), 3, 1); q.translate(0, .36, 0); return q.applyMatrix4(mat4((i - 3) * .05, 0, rnd(i, 6, -.08, .08), rnd(i, 5, -.3, .3), i, (3 - i) * .14)); }));
  const spot = (i, s, r0 = 1.8, r1 = 12) => { const a = hash(i, s) * TAU, r = lerp(r0, r1, hash(i, s + 1) ** .7); return [Math.cos(a) * r, 0, Math.sin(a) * r * .8 + 1]; };
  g.add(swarm(tuft, tuftM, 210).userData.set((i, o) => { o.p = spot(i, 11); o.r = [0, hash(i, 13) * 6, 0]; o.s = rnd(i, 14, .28, .66); }));
  const shroom = fuse([at(C(.05, .07, .18), '#efe6d2', 0, .09), at(new THREE.SphereGeometry(.15, 16, 8, 0, TAU, 0, 1.6), '#cf2b2b', 0, .16)]), fl = c => fuse([at(C(.015, .015, .34, 6), '#4d8a3a', 0, .17), ...[0, 1, 2, 3, 4].map(i => at(S(.065, 8), c, Math.cos(i * 1.257) * .09, .36, Math.sin(i * 1.257) * .09, 0, 0, 0, [1, .45, 1])), at(S(.05, 8), '#f0cf4a', 0, .38)]);
  g.add(swarm(shroom, PAINTED, 12).userData.set((i, o) => { o.p = spot(i, 31, 2.6, 6); o.s = rnd(i, 32, .45, .75); }), swarm(new THREE.DodecahedronGeometry(.2), toon('#8d95a8', { flatShading: true }), 12).userData.set((i, o) => { o.p = spot(i, 41, 2.5, 9); o.r = [i, i * 2, 0]; o.s = [1.2, .7, 1]; }));
  const flowers = ['#d8477f', '#8a5bd0', '#6fb4e0', '#e98a2f'].map((c, k) => swarm(fl(c), PAINTED, 9).userData.set((i, o) => { o.p = spot(i, 51 + k * 3, 2.4, 9); o.r = [.1, i, 0]; o.s = rnd(i, 52, .5, .85); })); g.add(...flowers);
  // paper mountain: lathe core + equation cards
  const pile = new THREE.Group(); pile.position.set(2.5, 0, -4.2); g.add(pile); const H = 7.6, rad = y => 3.9 * (1 - y / H) ** 1.18 + .1;
  pile.add(mesh(new THREE.LatheGeometry([...Array(15).keys()].map(i => new THREE.Vector2(rad(i / 14 * H) * (1 + .03 * Math.sin(i * 2.2)), i / 14 * H)), 40), toon('#e8e6e0', { side: THREE.DoubleSide })));
  const eq = ['2+3=', '4×2=', '7−4=', '6+1='].map(s => toon('#ffffff', { map: equation(s), mottle: .5, hatch: .2, lit: .75 }));
  const cards = eq.map((m, k) => swarm(B(.62, .025, .3), m, 135)); cards.forEach((c, k) => { pile.add(c); });
  const setPile = (k = 1) => { pile.visible = k > .01; pile.scale.set(.35 + .65 * k, Math.max(k, .01), .35 + .65 * k); };
  cards.forEach((c, k) => c.userData.set((i, o) => { const y = (1 - Math.sqrt(hash(i, 61 + k))) * H * .97, a = hash(i, 71 + k) * TAU, r = rad(y) + .07; o.p = [Math.cos(a) * r, y + .05, Math.sin(a) * r]; const flatK = hash(i, 81 + k) < .55; o.r = flatK ? [rnd(i, 82, -.2, .2), hash(i, 83) * 6, rnd(i, 84, -.2, .2)] : [.95, Math.PI / 2 - a, rnd(i, 85, -.7, .7), 'YXZ']; }));
  const city = new THREE.Group(), cols = ['#7c6bb5', '#8a78c0', '#6f86b8', '#4f9ab0', '#b08a68', '#a86fa8']; city.position.set(-5, 0, -11); g.add(city);
  for (let i = 0; i < 13; i++) { const h = rnd(i, 91, 3.5, 9), w = rnd(i, 92, 1.1, 1.9), p = [at(R(w, h, 1.3, .12), cols[i % 6], 0, h / 2, 0)]; for (let j = 0; j < 9; j++) p.push(at(B(.12, .2, .04), '#f7e27a', rnd(j, i + 93, -.38, .38) * w, rnd(j, i + 94, .2, .92) * h, .66)); const m = fused(p); m.position.set(-9 + i * 1.5, 0, (i % 3) * -1.2); city.add(m); }
  const disc = (c, r, halo) => { const o = new THREE.Group(); o.add(mesh(S(r, 32), c.isMaterial ? c : flat(c, { transparent: false, depthWrite: true }))); if (halo) { const p = mesh(new THREE.PlaneGeometry(r * 7, r * 7), flat(halo, { radial: 2, additive: true, opacity: .8 })); o.add(p); } scene.add(o); o.visible = false; return o; };
  const sun = disc('#fff3b0', 3.4, '#fff0b0'), moon = disc(moonMat(), 2.6, null), arc = (o, d, y0 = -3) => { if (d == null) return void (o.visible = false); o.visible = true; const a = (180 - d) * Math.PI / 180; o.position.set(Math.cos(a) * 30, Math.sin(a) * 30 + y0, -62); o.lookAt(0, 3, 10); };
  const flakes = swarm(S(.07, 8), flat('#ffffff', { transparent: false, depthWrite: true }), 420, false); g.add(flakes); flakes.visible = false;
  shadows(g); pile.children[0].receiveShadow = true;
  const SE = { summer: ['#78bb5a', '#82c088', '#63b84a', '#6d9f45', ['#a9d3ee', '#4aa3e0']], autumn: ['#a89a45', '#8f9a5c', '#d9852a', '#9c9444', ['#a6c8de', '#4f8bb8']], winter: ['#e3e6f2', '#dfe3f0', '#dfe3f0', '#b9bda6', ['#8fb6d4', '#4f86b4']] };
  let day = SE.summer[4];
  const api = { scene, group: g, tree, pile, city: (k = 1) => { city.visible = k > .01; city.scale.y = Math.max(k, .01); }, setPile, sun: d => arc(sun, d), moon: d => arc(moon, d),
    season: (n, k = 1) => { const a = SE.summer, b = SE[n], mix = (x, y) => new THREE.Color(x).lerp(cA.set(y), k); [grass, hills, crownM, tuftM].forEach((m, i) => m.color.copy(mix(a[i], b[i]))); const leaf = n === 'winter' ? 1 - ease.io(clamp(k * 1.4)) : 1; crown.visible = leaf > .01; crown.scale.setScalar(Math.max(leaf, .01)); crown.position.y = 4.6 * (1 - leaf); apples.visible = leaf > .8; flowers.forEach(f => f.visible = n === 'summer' || k < .5); day = [0, 1].map(i => mix(a[4][i], b[4][i]).getHex()); api.night(0); },
    night: k => { skyCol(scene, cA.set(day[0]).lerp(new THREE.Color('#2a3468'), k).getHex(), new THREE.Color(day[1]).lerp(new THREE.Color('#10143c'), k).getHex()); mood(scene, { glow: [-.52 * k, -.5 * k, -.36 * k], tint: [lerp(.62, .75, k), lerp(.65, .74, k), lerp(.72, .9, k)] }); },
    snow: (t, k = 1) => { flakes.visible = k > .01; flakes.userData.set((i, o) => { const v = rnd(i, 2, 1.2, 2.6); o.p = [rnd(i, 3, -9, 9) + Math.sin(t * 1.5 + i) * .3, 9 - (t * v + hash(i, 4) * 9) % 9, rnd(i, 5, -8, 7)]; o.s = i / 420 < k ? rnd(i, 6, .6, 1.3) : 0; }); } };
  api.city(0); api.season('summer'); setPile(0); return api;
}
/** Small card texture with a sum on it. */
export const equation = (s, bg = '#f4f4f0', ink = '#1c2440') => paint(256, 128, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(20,24,60,.5)'; c.lineWidth = 4; c.strokeRect(3, 3, w - 6, h - 6); c.fillStyle = ink; c.font = '700 62px Cap, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h / 2 + 4); });
let moonM; const moonMat = () => moonM ||= toon('#ffffff', { mottle: 1.5, map: paint(1024, 512, (c, w, h) => { c.fillStyle = '#d5d8e0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = hash(i, 1) * w, y = rnd(i, 2, .12, .88) * h, r = rnd(i, 3, 5, 34); c.fillStyle = '#b4b8c6'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#c6cad6'; c.beginPath(); c.arc(x + r * .18, y + r * .18, r * .8, 0, 7); c.fill(); c.strokeStyle = 'rgba(70,74,100,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke(); } }) });

// ---------- exam hall ----------
const HALL = { half: 10, wallZ: -24, bay: 4.4, bays: 11, top: 15.6 };
const deskParts = () => [at(B(1.33, .07, .72), '#d6a05f', 0, 1.06, 0), at(B(1.2, .16, .6), '#b87f45', 0, .95, 0), ...[[-.58, .28], [.58, .28], [-.58, -.28], [.58, -.28]].map(([x, z]) => at(B(.06, .95, .06), '#343a4c', x, .47, z)),
  at(B(.42, .012, .3), '#f6f6f4', .02, 1.103, -.04), ...[0, 1, 2].map(i => print(at(B(.3, .004, .012), '#8fa0c8', .02, 1.112, -.12 + i * .07))), at(R(.3, .06, .1, .02), '#e5b630', -.4, 1.13, .16, 0, .15), at(B(.07, .04, .05), '#f0e9ea', .3, 1.11, .14, 0, .4), at(C(.055, .055, .24, 12), '#8fd01f', .53, 1.21, -.02), at(C(.045, .05, .07, 12), '#2c4468', .53, 1.36, -.02),
  at(R(.56, .34, .06, .03), '#d9793f', 0, 1.3, -.92, -.08), at(B(.56, .06, .5), '#c96c36', 0, .62, -.66), ...[[-.25, -.9], [.25, -.9]].map(([x, z]) => at(B(.045, 1.15, .045), '#343a4c', x, .58, z)), ...[[-.25, -.45], [.25, -.45]].map(([x, z]) => at(B(.045, .6, .045), '#343a4c', x, .3, z))];
let deskG; /** One student desk with chair, paper, case and bottle (student sits at z = -.66). */
export const deskGeo = () => deskG ||= fuse(deskParts());
let profG; /** Professor's desk, 1.62 wide, top at 1.2: three panels, paper, ink, cup, four books and a banker's lamp. The professor sits at z = -.6. */
export const profDeskGeo = () => profG ||= fuse([at(R(1.62, .1, .84, .04), '#9a5c31', 0, 1.16, 0), at(B(1.5, 1.12, .7), '#8a502b', 0, .56, 0), ...[-1, 0, 1].flatMap(i => [at(B(.4, .86, .04), '#814827', i * .48, .56, .345), at(S(.028, 12), '#d9ab4a', i * .48, .58, .38)]),
  at(B(.5, .012, .24), '#f8f8f6', .02, 1.22, .06), ...[0, 1, 2, 3].map(i => print(at(B(.36, .004, .01), '#9aa9da', .02, 1.229, -.01 + i * .04))), at(C(.055, .07, .11, 16), '#2b2c34', -.55, 1.26, .1), at(C(.055, .06, .09, 16), '#3f72d0', .38, 1.25, .2), at(C(.03, .03, .05, 12), '#f2f2f2', .38, 1.32, .2),
  ...[['#c8282f', 0], ['#3f78dc', -.12], ['#86cc1c', .16], ['#edb52c', -.2]].flatMap(([c, a], i) => [at(B(.4, .085, .3), c, .6, 1.255 + i * .088, .0, 0, a), at(B(.36, .055, .31), '#f2efe4', .61, 1.255 + i * .088, .006, 0, a)]), at(S(.1, 16), '#fff0b0', .58, 1.6, 0), at(new THREE.SphereGeometry(.15, 20, 8, 0, TAU, 0, 1.25), '#2f8f5c', .58, 1.6, 0)]);
/** Blackboard texture with the three chalk doodles. */
const chalk = () => paint(1024, 512, (c, w, h) => { c.fillStyle = '#34684f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const q = c.createRadialGradient(hash(i, 1) * w, hash(i, 2) * h, 0, hash(i, 1) * w, hash(i, 2) * h, 170); q.addColorStop(0, i % 2 ? 'rgba(255,255,255,.045)' : 'rgba(0,30,20,.10)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
  c.strokeStyle = '#dff0e6'; c.lineWidth = 6; c.lineCap = 'round'; const L = (...p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); };
  L([70, 90], [70, 390]); L([46, 366], [380, 366]); c.beginPath(); for (let i = 0; i <= 60; i++) { const x = i / 60, y = 235 - 110 * Math.sin(x * 7.2 + .15); i ? c.lineTo(74 + x * 290, y) : c.moveTo(74, y); } c.stroke();
  L([440, 366], [620, 366], [620, 166], [440, 366]); L([596, 366], [596, 342], [620, 342]); for (let i = 0; i < 6; i++) L([446 + i * 21, 92], [458 + i * 21, 114]);
  c.beginPath(); c.arc(810, 246, 106, 0, 7); c.stroke(); L([704, 246], [916, 246]); L([810, 246], [886, 172]); });
const clockTex = () => paint(512, 512, (c, w) => { c.fillStyle = '#f4f2ee'; c.fillRect(0, 0, w, w); c.translate(256, 256); c.fillStyle = c.strokeStyle = '#23283a'; c.font = '700 46px Cap, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * TAU / 60); c.lineWidth = i % 5 ? 3 : 8; c.beginPath(); c.moveTo(0, -222); c.lineTo(0, i % 5 ? -208 : -198); c.stroke(); c.restore(); } for (let i = 1; i <= 12; i++) c.fillText(i, Math.sin(i * TAU / 12) * 164, -Math.cos(i * TAU / 12) * 164); for (const [a, l, q] of [[-1.05, 112, 15], [.6, 168, 10]]) { c.save(); c.rotate(a); c.lineWidth = q; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -l); c.stroke(); c.restore(); } c.fillStyle = '#c8322c'; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); });
/** Exam hall. Floor y=0, end wall z=-24, half width 10. Desk grid 7 x 12 (2.35 x 1.8 apart), first row z=-9.4. CPU slab centre (0,0,5), lid top y=1.
 *  build(k): all parts at once 0..1; or floor(fn) walls(fn) trusses(fn) lamps(fn) desks(fn) for your own timing, fn(i) -> 0..1 (1 = in place; values over 1 overshoot).
 *  desk(fn): fn(i,o,row,col) edits the pose of each desk. platform(y, visible) height above rest. spin(t) turns the fans. */
export function examHall({ rows = 12, cols = 7, bays = HALL.bays, desks = true, platform = true } = {}) {
  const scene = stage({ size: 21, center: [0, 3, -1], sky: ['#a9d4ec', '#79b6e2'], light: [-3.4, 9, 5] }), g = new THREE.Group(); scene.add(g); scene.userData.inkFar = 90;
  const { half, wallZ, bay, top } = HALL, cream = '#e0d9c4', trim = '#eeeadd';
  // floor: 6.25-wide sections of 6 x 6 tiles
  const tile = k => toon('#ffffff', { line: 0, mottle: .8, map: paint(768, 768, (c, w) => { const P = ['#bdd6e3', '#9dbfd2', '#c9dfe9', '#aac9d8']; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) { c.fillStyle = P[(x + y) % 2 ? 1 + ((x * 3 + y + k) % 5 === 0) * 2 : ((x * 2 + y * 3 + k) % 4 === 0) * 2]; c.fillRect(x * 128, y * 128, 128, 128); c.strokeStyle = 'rgba(40,66,92,.75)'; c.lineWidth = 3; c.strokeRect(x * 128, y * 128, 128, 128); } }) });
  const fz = Math.ceil(bays * bay / 6.25) + 1, secs = [0, 1].map(k => swarm(B(6.25, .3, 6.25), tile(k), fz * 2)); g.add(...secs);
  const floor = fn => secs.forEach((m, k) => m.userData.set((i, o) => { const r = i >> 1, c = (i % 2) * 2 + (r + k) % 2, e = ease.out3(clamp(fn(r, c))); o.p = [(c - 1.5) * 6.25, -.15 - (1 - e) * 7, wallZ + 3.1 + r * 6.25 + (1 - e) * 5]; o.r = [(1 - e) * .8, 0, 0]; o.s = e > .01 ? 1 : 0; }));
  // end wall
  const end = new THREE.Group(); end.position.z = wallZ; g.add(end);
  end.add(mesh(B(half * 2 + 1, top, .3), toon(cream, { mottle: 1.2, hatch: .5 }), 0, top / 2, -.15), mesh(B(half * 2, 3.3, .1), toon('#5ca792', { mottle: 1.3 }), 0, 1.65, .05),
    fused([at(B(half * 2, .18, .22), trim, 0, 3.4, .1), at(B(half * 2 + 1, .5, .6), trim, 0, top - .1, .1), ...[-1, 1].flatMap(s => [at(B(2, 7.1, .2), '#8a4526', s * 8.9, 3.55, .1), at(B(1.25, 2.7, .1), '#6f3319', s * 8.9, 5.2, .2), at(B(1.25, 2.6, .1), '#6f3319', s * 8.9, 1.9, .2), at(S(.16, 12), '#d9ab4a', s * 8.1, 3.5, .3)]), at(B(11.7, 5.9, .22), '#a25a30', 0, 6.45, .1), at(B(11.9, .16, .5), '#8a4526', 0, 3.58, .3), at(B(.5, .1, .16), '#f4f0ee', -1.9, 3.72, .4), at(B(.5, .1, .16), '#e58aa0', .5, 3.72, .4), at(B(.4, .1, .16), '#f4f0ee', 1.5, 3.72, .4), at(B(.85, .2, .24), '#2f5bd0', 3.5, 3.76, .4), at(T(1.32, .12), '#a8322c', 0, 11.2, .2), at(C(1.32, 1.32, .2, 40), '#a8322c', 0, 11.2, .1, Math.PI / 2)]),
    mesh(new THREE.PlaneGeometry(11.1, 5.35), toon('#ffffff', { map: chalk(), line: 0, hatch: .5 }), 0, 6.5, .23), mesh(new THREE.CircleGeometry(1.26, 48), toon('#ffffff', { map: clockTex(), mottle: 0 }), 0, 11.2, .24));
  // side bays: wall with an arched window, pilaster, radiator. Built for the right side, mirrored for the left.
  const w = 2.3, y0 = 5, y1 = 11.2, arch = new THREE.Shape([new THREE.Vector2(-bay / 2, 0), new THREE.Vector2(bay / 2, 0), new THREE.Vector2(bay / 2, top), new THREE.Vector2(-bay / 2, top)]), hole = new THREE.Path(); hole.moveTo(-w / 2, y0); hole.lineTo(w / 2, y0); hole.lineTo(w / 2, y1); hole.absarc(0, y1, w / 2, 0, Math.PI); hole.lineTo(-w / 2, y0); arch.holes.push(hole);
  const wallG = new THREE.ExtrudeGeometry(arch, { depth: .4, bevelEnabled: false, curveSegments: 14 }), archT = new THREE.TorusGeometry(w / 2 + .12, .13, 6, 20, Math.PI), px = bay / 2;
  const bp = [at(wallG, cream), at(archT, trim, 0, y1, .45), ...[-1, 1].map(s => at(B(.26, y1 - y0, .24), trim, s * (w / 2 + .12), (y0 + y1) / 2, .45)), at(B(w + .9, .28, .6), trim, 0, y0 - .1, .5),
    ...[-.38, .38].map(x => at(B(.08, y1 - y0 + 1, .08), trim, x, (y0 + y1) / 2 + .5, .2)), ...[0, 1, 2, 3, 4].map(i => at(B(w, .08, .08), trim, 0, y0 + .2 + i * 1.5, .2)),
    at(B(bay - 1, 3.7, .12), '#4f9a82', 0, 1.9, .42), at(B(bay - .9, .22, .3), trim, 0, 3.85, .5), ...[...Array(11).keys()].map(i => at(R(.17, 2.3, .22, .05), '#8a98a6', -1 + i * .2, 1.75, .7)), at(B(2.3, .14, .16), '#76838f', 0, .8, .68), at(B(2.3, .14, .16), '#76838f', 0, 2.7, .68),
    at(B(1, top - 1.2, .7), trim, px, top / 2, .55), at(B(1.3, 1.5, 1), trim, px, .75, .6), at(B(1.3, .3, .95), trim, px, top - 1.6, .6), at(B(1.15, .25, .85), trim, px, top - 2.1, .6), at(B(bay, .6, 1), trim, 0, top - .1, .5), at(B(bay, .35, .75), trim, 0, top - .65, .42)];
  const bayG = fuse(bp), glassM = flat('#cfe6f2', { opacity: .55 }), sides = [];
  for (let i = 0; i < bays; i++) for (const s of [1, -1]) { const h = new THREE.Group(), m = mesh(bayG, PAINTED); m.rotation.y = -s * Math.PI / 2; h.add(m); const gl = mesh(new THREE.PlaneGeometry(w, 7.4), glassM, s * .1, 8.6, 0); gl.rotation.y = -s * Math.PI / 2; h.add(gl); h.position.set(s * half, 0, wallZ + bay / 2 + i * bay); m.receiveShadow = true; g.add(h); sides.push({ h, i, s }); }
  const walls = fn => sides.forEach(({ h, i, s }) => { const e = fn(i, s); h.visible = e > 0; h.rotation.z = -s * (1 - ease.back(clamp(e), 1)) * Math.PI / 2; });
  // trusses
  const tp = [], rise = 2.3, yc = x => rise * (1 - (x / half) ** 2), N = 11, col = '#4f6684'; tp.push(at(B(half * 2, .32, .3), col, 0, 0, 0)); for (let i = 0; i < 16; i++) { const a = -half + i * half / 8, b = a + half / 8, d = Math.hypot(b - a, yc(b) - yc(a)); tp.push(at(B(d + .08, .32, .3), col, (a + b) / 2, yc((a + b) / 2) + .25, 0, 0, 0, Math.atan2(yc(b) - yc(a), b - a))); }
  for (let i = 0; i < N * 2; i++) { const a = -half + .4 + i * (half * 2 - .8) / (N * 2), b = a + (half * 2 - .8) / (N * 2), A = i % 2 ? yc(a) + .2 : 0, D = i % 2 ? 0 : yc(b) + .2; tp.push(at(B(Math.hypot(b - a, D - A), .15, .15), '#3e5270', (a + b) / 2, (A + D) / 2, 0, 0, 0, Math.atan2(D - A, b - a))); }
  const nT = Math.max(4, Math.floor(bays * bay / 6.6)), truss = swarm(fuse(tp), PAINTED, nT); g.add(truss);
  const trusses = fn => truss.userData.set((i, o) => { const e = fn(i); o.p = [0, top + .15 + (1 - ease.back(clamp(e), .8)) * 9, wallZ + 3.4 + i * 6.6]; o.s = e > 0 ? 1 : 0; });
  // lamps and fans on cables
  const lampG = fuse([at(C(.018, .018, 8, 5), '#22303c', 0, 4.5), at(C(.12, .16, .35, 12), '#2b7d5b', 0, .55), at(C(.16, .78, .5, 24), '#2f8f68', 0, .2), at(C(.8, .8, .06, 24), '#256f52', 0, -.06), at(S(.22, 14), '#fff3b8', 0, -.1)]), nL = Math.max(6, Math.floor(bays * .5));
  const lampM = swarm(lampG, PAINTED, nL * 2), fanG = fuse([at(C(.07, .07, 5, 8), '#6c7684', 0, 2.7), at(C(.3, .42, .35, 18), '#c9ccd2', 0, .1), at(S(.24, 14), '#e2e3e6', 0, -.12), ...[0, 1, 2].map(i => at(B(1.9, .05, .42).translate(1.25, 0, 0), '#8b8f98', 0, .05, 0, .18, i * TAU / 3))]), nF = Math.max(6, Math.floor(bays / 2)), fanM = swarm(fanG, PAINTED, nF); g.add(lampM, fanM);
  const lamps = (fn, t = 0) => { lampM.userData.set((i, o) => { const r = i >> 1, e = fn(r), k = ease.back(clamp(e), .8); o.p = [(i % 2 ? 1 : -1) * 6.3, 11.7 + (1 - k) * 9, wallZ + 3 + r * 4.4]; o.r = [0, 0, (1 - clamp(e)) * .5 * Math.sin(e * 9 + r) + .015 * Math.sin(t * 2 + i)]; o.s = e > 0 ? 1 : 0; }); fanM.userData.set((i, o) => { const e = fn(i * 2); o.p = [0, 13 + (1 - ease.back(clamp(e), .8)) * 9, wallZ + 4 + i * 5]; o.r = [0, t * 3 + i, 0]; o.s = e > 0 ? 1 : 0; }); };
  // desks
  const nD = rows * cols, deskM = desks ? swarm(deskGeo(), PAINTED, nD) : null; if (deskM) g.add(deskM);
  const desk = (fn = () => { }) => deskM && deskM.userData.set((i, o) => { const r = Math.floor(i / cols), c = i % cols; o.p = [(c - (cols - 1) / 2) * 2.35, 0, -9.4 + r * 1.8]; fn(i, o, r, c); });
  // CPU slab
  const slab = new THREE.Group(); g.add(slab); slab.position.set(0, 0, 5); slab.visible = false;
  if (platform) { const gw = 10.4, gd = 8.5, pads = [], pins = []; const n = 22, nz = 19;
    for (const s of [-1, 1]) { for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * gw / n; pads.push(at(B(.27, .05, .42), '#eccb45', x, .5, s * (gd / 2 - .36))); } for (let i = 0; i < nz; i++) pads.push(at(B(.42, .05, .27), '#eccb45', s * (gw / 2 - .36), .5, (i - (nz - 1) / 2) * gd / nz)); for (let i = 0; i < 34; i++) pins.push(at(B(.13, .26, .06), '#cda24b', (i - 16.5) * gw / 34.5, .13, s * gd / 2)); for (let i = 0; i < 8; i++) pads.push(at(B(.13, .16, .18), '#a8713d', (i - 3.5) * 1.22 - .1, .56, s * (gd / 2 - .68)), at(B(.11, .17, .19), '#f1eee8', (i - 3.5) * 1.22, .56, s * (gd / 2 - .68)), at(B(.13, .16, .18), '#a8713d', (i - 3.5) * 1.22 + .1, .56, s * (gd / 2 - .68))); for (let i = 0; i < 28; i++) pins.push(at(B(.06, .26, .13), '#cda24b', s * gw / 2, .13, (i - 13.5) * gd / 28.5)); }
    const rr = (W, D, r, h, y, c) => { const q = new THREE.Shape(), a = W / 2 - r, b = D / 2 - r; q.absarc(a, b, r, 0, Math.PI / 2); q.absarc(-a, b, r, Math.PI / 2, Math.PI); q.absarc(-a, -b, r, Math.PI, Math.PI * 1.5); q.absarc(a, -b, r, Math.PI * 1.5, TAU); return at(new THREE.ExtrudeGeometry(q, { depth: h, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 10 }), c, 0, y, 0, -Math.PI / 2); };
    slab.add(shadows(fused([at(B(gw, .42, gd), '#2f7d57', 0, .25, 0), ...pads, ...pins, rr(9.1, 6.95, .8, .1, .46, '#c9cbdb'), rr(8.75, 6.65, .78, .1, .61, '#d3d4e2'), rr(8.4, 6.35, .74, .14, .76, '#dcdce9'),
      ...[[-2.6, -2.75, 1.7], [-2.85, -2.5, 1.2], [-2.5, -2.25, 1.9], [-2.9, 2.5, 1.2], [-2.6, 2.72, 1.8]].map(([x, z, l]) => print(at(B(l, .012, .06), '#a5a8bb', x, .955, z))), ...[...Array(60).keys()].filter(i => hash(i, 77) < .58).map(i => print(at(B(.1, .012, .1), '#9b9eb2', 1.9 + (i % 12) * .1, .955, -2.75 + Math.floor(i / 12) * .1))), print(at(C(.14, .14, .012, 20), '#a5a8bb', 3.2, .955, 1.9))]))); }
  const api = { scene, group: g, end, sides: sides.map(s => s.h), slab, floor, walls, trusses, lamps, desk, platform: (y = 0, v = true) => { slab.visible = v; slab.position.y = y; }, spin: t => lamps(() => 1, t),
    build: (k = 1, t = 0) => { const q = (a, d) => clamp((k - a) / d); floor((r) => q(r * .02, .12)); walls(i => q(.05 + i * .05, .2)); trusses(i => q(.3 + i * .05, .25)); lamps(i => q(.5 + i * .03, .25), t); desk((i, o, r) => { const e = q(.55 + r * .025, .12); o.p[1] = (1 - e * e) * 2; o.s = e > 0 ? 1 : 0; }); } };
  api.build(1); g.traverse(m => { if (m.isMesh && !m.material.transparent) m.receiveShadow = true; }); end.traverse(m => { m.receiveShadow = false; }); return api;
}

/** Dark navy circuit board with a field of chips to the horizon. lit(fn) fn(i,x,z)->0..1 lime top; rise(fn) fn(i,x,z)->height. Chip 0 stands at the origin; field looks toward -Z. */
export function circuitPlain({ nx = 128, nz = 170, pitch = 1.5, faces = 260 } = {}) {
  const scene = stage({ size: 13, center: [0, 0, -5], sky: ['#1b2138', '#0e1226'], light: [-4, 9, 5], fog: [45, 190], fogColor: '#3a4270', shadowTint: [.5, .52, .74] }), g = new THREE.Group(); scene.add(g); scene.userData.inkFar = 26;
  const trace = paint(2048, 2048, (c, w) => { c.fillStyle = '#1a203e'; c.fillRect(0, 0, w, w); c.lineCap = 'round'; c.lineJoin = 'round'; for (let i = 0; i < 210; i++) { let x = Math.round(hash(i, 1) * 32) * 64, y = Math.round(hash(i, 2) * 32) * 64, a = Math.floor(hash(i, 3) * 4); c.strokeStyle = c.fillStyle = i % 3 ? '#4a59a8' : '#6475cf'; c.lineWidth = i % 4 ? 10 : 20; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 4; j++) { const l = (1 + Math.floor(hash(i * 7 + j, 4) * 4)) * 64; x += [1, 0, -1, 0][a] * l; y += [0, 1, 0, -1][a] * l; c.lineTo(x, y); a = (a + (hash(i + j, 5) < .5 ? 1 : 3)) % 4; } c.stroke(); c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); } });
  trace.wrapS = trace.wrapT = THREE.RepeatWrapping; trace.repeat.set(24, 24); g.add(mesh(B(400, .2, 400), toon('#ffffff', { map: trace, line: 0, hatch: .5 }), 0, -.1, -120));
  const body = '#39415f', F = .505, eye = s => [at(C(.085, .085, .02, 18), '#f8f8fa', s * .17, .62, F, Math.PI / 2, 0, 0, [1, 1, 1.25]), at(C(.05, .05, .02, 14), '#1a1a20', s * .17 + .005, .61, F + .012, Math.PI / 2, 0, 0, [1, 1, 1.25]), at(C(.017, .017, .02, 8), '#ffffff', s * .17 + .02, .655, F + .022, Math.PI / 2)], pin = [...Array(4).keys()].flatMap(i => { const a = -.3 + i * .2; return [at(B(.075, .22, .03), '#d9aa4c', a, .11, .52), at(B(.03, .22, .075), '#d9aa4c', .52, .11, a), at(B(.03, .22, .075), '#d9aa4c', -.52, .11, a)]; });
  const near = fuse([at(new RoundedBoxGeometry(1, .86, 1, 3, .09), body, 0, .53, 0), at(B(.8, .05, .8), '#2a3049', 0, .975, 0), ...eye(-1), ...eye(1), at(new THREE.TorusGeometry(.085, .018, 6, 14, 2.3), '#b9ea1c', 0, .45, F + .01, 0, 0, Math.PI + .42), ...pin]), far = fuse([at(B(.96, .86, .96), body, 0, .53, 0)]), topG = fuse([at(B(.7, .05, .7), '#ffffff', 0, 1.02, 0), at(B(.62, .03, .05), '#dddddd', 0, 1.06, 0), at(B(.05, .03, .62), '#dddddd', 0, 1.06, 0)]), topFar = fuse([at(B(.72, .06, .72), '#ffffff', 0, 1.02, 0)]);
  const n = nx * nz, xz = [...Array(n).keys()].map(i => { const c = i % nx, r = Math.floor(i / nx); return [(c % 2 ? 1 : -1) * Math.ceil(c / 2) * pitch, -r * pitch]; }).sort((a, b) => Math.hypot(...a) - Math.hypot(...b)), cut = Math.min(faces, n);
  const A = swarm(near, PAINTED, cut), D = swarm(far, PAINTED, n - cut, false), TA = swarm(topG, PAINTED, cut), TD = swarm(topFar, PAINTED, n - cut, false); g.add(A, D, TA, TD); const off = new THREE.Color('#4a5484'), on = new THREE.Color('#b9ea1c');
  const rise = (fn = () => 0) => { const f = o0 => (i, o) => { const [x, z] = xz[i + o0]; o.p = [x, fn(i + o0, x, z), z]; }; A.userData.set(f(0)); TA.userData.set(f(0)); D.userData.set(f(cut)); TD.userData.set(f(cut)); };
  const lit = (fn = () => 1) => [[TA, 0, cut], [TD, cut, n - cut]].forEach(([m, o0, c]) => { for (let i = 0; i < c; i++) m.setColorAt(i, cA.copy(off).lerp(on, clamp(fn(i + o0, ...xz[i + o0])))); m.instanceColor.needsUpdate = true; });
  rise(); lit(() => 0); return { scene, group: g, count: n, positions: xz, rise, lit };
}

/** Dark purple space over a grid floor with a network of glowing balls. update(t) moves light pulses; grow(k) builds the network 0..1. net group can be moved. */
export function neonGrid({ layers = 6, per = 6, seed = 3 } = {}) {
  const scene = stage({ size: 12, center: [0, 3, 0], sky: ['#241046', '#140a30'], light: [-4, 9, 6], fog: [26, 120], fogColor: '#2a1252', shadowTint: [.5, .45, .75] }), g = new THREE.Group(); scene.add(g);
  const tx = paint(1024, 1024, (c, w) => { c.fillStyle = '#33186a'; c.fillRect(0, 0, w, w); for (let i = 0; i <= 10; i++) { const b = i % 5 === 0; c.fillStyle = b ? '#8f5cf2' : '#5a37a8'; const l = b ? 11 : 5, p = i * w / 10; c.fillRect(p - l / 2, 0, l, w); c.fillRect(0, p - l / 2, w, l); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(24, 24);
  g.add(mesh(B(240, .2, 240), toon('#ffffff', { map: tx, line: 0, hatch: 0, emissive: .15 }), 0, -.1, -60));
  const net = new THREE.Group(); net.position.set(0, 0, -5); g.add(net); const P = []; for (let l = 0; l < layers; l++) for (let i = 0; i < per; i++) P.push([(l - (layers - 1) / 2) * 2.3 + rnd(l * 9 + i, seed, -.35, .35), .9 + i * 1.75 + rnd(l * 9 + i, seed + 1, -.35, .35), rnd(l * 9 + i, seed + 2, -1.6, 1.6)]);
  const links = []; for (let l = 0; l < layers - 1; l++) for (let i = 0; i < per; i++) for (let j = 0; j < per; j++) if (hash(l * 50 + i * 7 + j, seed + 4) < .55) links.push([l * per + i, (l + 1) * per + j]);
  const cols = ['#6f8ff0', '#58cfe0', '#8a4be8'], balls = cols.map((c, k) => swarm(S(.34, 24), toon(c, { gloss: 1, emissive: .18, hatch: .3 }), P.length)), rings = swarm(new THREE.TorusGeometry(.5, .012, 6, 40), flat('#7f8cf0', { opacity: .8 }), P.length, false), rod = swarm(C(.022, .022, 1, 5), toon('#7d55dc', { emissive: .2, line: 0, hatch: 0 }), links.length, false), pulse = swarm(S(.085, 10), flat('#6ff0f4', { transparent: false, depthWrite: true }), links.length, false); net.add(...balls, rings, rod, pulse);
  const q = new THREE.Quaternion(), a = new V3(), b = new V3(), e = new THREE.Euler(), up = new V3(0, 1, 0); let K = 1;
  const grow = (k = 1) => { K = k; const f = i => ease.back(clamp(k * (layers + 1) - Math.floor(i / per)), 1.6); balls.forEach((m, c) => m.userData.set((i, o) => { o.p = P[i]; o.s = (i * 7 + (i >> 2)) % 3 === c ? f(i) : 0; })); rings.userData.set((i, o) => { o.p = P[i]; o.s = f(i); });
    rod.userData.set((i, o) => { a.set(...P[links[i][0]]); b.set(...P[links[i][1]]); const d = b.clone().sub(a), s = clamp(k * (layers + 1) - Math.floor(links[i][0] / per) - .4); e.setFromQuaternion(q.setFromUnitVectors(up, d.clone().normalize())); o.p = a.clone().addScaledVector(d, s / 2).toArray(); o.r = [e.x, e.y, e.z]; o.s = [1, d.length() * s, 1]; }); };
  const update = t => pulse.userData.set((i, o) => { const s = (t * rnd(i, 21, .5, 1.1) + hash(i, 22)) % 1; a.set(...P[links[i][0]]); b.set(...P[links[i][1]]); o.p = a.lerp(b, s).toArray(); o.s = K > .95 ? 1 : 0; });
  grow(1); update(0); return { scene, group: g, net, nodes: P, grow, update };
}

/** Sky that goes from day to space. climb(k): 0 day blue, .5 dusk, 1 space (stars, moon). clouds(y): height of the cloud deck. streaks(t,k): vertical speed lines. mode 'purple' gives the lilac sky with a white cloud floor. */
export function skyStack({ mode = 'space' } = {}) {
  const P = mode === 'purple', scene = stage({ size: 12, center: [0, 3, 0], sky: P ? ['#b98be0', '#1d1084'] : ['#9fd0ee', '#5fa9dc'], light: [-5, 7, 5], shadowTint: [.62, .58, .86] }), g = new THREE.Group(); scene.add(g);
  const puff = fuse([[0, 0, 0, 1], [1, -.1, .1, .75], [-1, -.1, .1, .8], [.5, .45, 0, .75], [-.45, .5, .1, .7], [1.7, -.3, 0, .5], [-1.7, -.3, 0, .5], [.2, -.15, .7, .7]].map(p => at(S(p[3], 18), '#f4f3fa', p[0], p[1], p[2])));
  const cl = swarm(puff, PAINTED, 46, false), deck = swarm(S(1, 26), toon('#f2effb', { mottle: .6, hatch: .3 }), 90); g.add(cl, deck);
  const clouds = (y = 0, k = 1) => cl.userData.set((i, o) => { const a = rnd(i, 1, -14, 14); o.p = [a, y + rnd(i, 2, -2, 2), rnd(i, 3, -16, -4)]; o.r = [0, hash(i, 4) * 6, 0]; o.s = rnd(i, 5, .5, 1.5) * k; });
  deck.userData.set((i, o) => { const z = 5 - (i % 10) * 4.5; o.p = [(Math.floor(i / 10) - 4) * 4.4 + rnd(i, 6, -1.6, 1.6), -1.5 + rnd(i, 7, -.5, .2), z]; o.s = [rnd(i, 8, 2.6, 4), rnd(i, 9, 1, 1.9), rnd(i, 10, 2, 3)]; }); deck.visible = P;
  const stars = swarm(S(.16, 8), flat('#ffffff', { transparent: false, depthWrite: true }), 90, false); g.add(stars);
  const moon = mesh(S(1, 48), moonMat(), 5, 7, -14); moon.scale.setScalar(1.6); g.add(moon);
  const sat = new THREE.Group(); sat.position.set(-4.2, 5, -4); sat.rotation.z = .28; g.add(sat); const cells = []; for (const s of [-1, 1]) { cells.push(at(B(1.7, .5, .05), '#dfe3f2', s * 1.35, 0, 0)); for (let i = 0; i < 5; i++) cells.push(at(B(.29, .42, .07), '#3f66c8', s * (.72 + i * .32), 0, 0)); } sat.add(shadows(fused([at(R(.55, .6, .5), '#e0b04a'), at(C(.05, .05, .5, 8), '#9aa2b0', 0, -.45), at(new THREE.SphereGeometry(.28, 18, 8, 0, TAU, 0, 1.1), '#cfd4e0', 0, -.9), ...cells])));
  const lines = swarm(B(.035, 1, .01), flat('#dfe6ff', { opacity: .8 }), 40, false); g.add(lines);
  const streaks = (t, k = 1) => lines.userData.set((i, o) => { const L = rnd(i, 31, 1, 3); o.p = [rnd(i, 32, -6, 6), 14 - ((t * 26 + hash(i, 33) * 22) % 22), rnd(i, 34, -6, 2)]; o.s = k > hash(i, 35) ? [1, L, 1] : 0; });
  const ramp = [['#a9d6f0', '#5fa9dc'], ['#4a5a86', '#16304e'], ['#141a52', '#03040f']].map(a => a.map(c => new THREE.Color(c)));
  const climb = (k = 1) => { if (!P) { const i = k < .5 ? 0 : 1, f = k * 2 - i, c = j => ramp[i][j].clone().lerp(ramp[i + 1][j], f); skyCol(scene, c(0).getHex(), c(1).getHex()); } const s = clamp(k * 2 - 1); stars.visible = P || s > 0; stars.userData.set((i, o) => { o.p = [rnd(i, 41, -34, 34), rnd(i, 42, P ? 8 : -36, 48), -48]; o.s = s * rnd(i, 43, .4, 1.5); }); };
  climb(P ? 1 : 0); clouds(0, P ? 0 : 1); streaks(0, 0); moon.visible = sat.visible = !P; return { scene, group: g, climb, clouds, streaks, moon, sat, deck };
}

/** Sunset driving game, the reference picture. draw(ctx, t, w, h) on a 72 x 128 canvas. */
export function sunsetGame(c, t, w, h) {
  ['#3c2483', '#552a96', '#7b329f', '#a93d9c', '#d8528c', '#ee7a67', '#f6a75c'].forEach((k, i) => { c.fillStyle = k; c.fillRect(0, i * 8, w, 9); }); const cx = 41, cy = 43;
  c.fillStyle = 'rgba(255,214,180,.38)'; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .12; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * 99, cy + Math.sin(a) * 99); c.lineTo(cx + Math.cos(a + .15) * 99, cy + Math.sin(a + .15) * 99); c.fill(); }
  c.fillStyle = '#ffe98f'; c.beginPath(); c.arc(cx, cy, 13, 0, 7); c.fill(); for (const [x, y, s, k, d] of [[10, 36, 15, '#7a4bb0', '#5a3795'], [27, 41, 10, '#8a58ba', '#6641a0'], [66, 42, 11, '#5f3c9a', '#45297e']]) { c.fillStyle = k; c.beginPath(); c.moveTo(x - s, 58); c.lineTo(x, y); c.lineTo(x + s, 58); c.fill(); c.fillStyle = d; c.beginPath(); c.moveTo(x - s, 58); c.lineTo(x, y); c.lineTo(x - s * .2, 58); c.fill(); }
  const hz = 56, X = (y, k) => 42 + k * (1.5 + (y - hz) * .55) - (y - hz) * .09; c.fillStyle = '#48b457'; c.fillRect(0, hz, w, h); for (let y = hz; y < h; y++) { const d = 90 / (y - hz + 1.5) + t * 9, b = Math.floor(d) % 2; c.fillStyle = b ? '#57c65f' : '#43ad55'; c.fillRect(0, y, w, 1); c.fillStyle = b ? '#d8323a' : '#f2f2f2'; c.fillRect(X(y, -1.08), y, X(y, 1.08) - X(y, -1.08), 1); c.fillStyle = '#5d5f78'; c.fillRect(X(y, -1), y, X(y, 1) - X(y, -1), 1); c.fillStyle = 'rgba(255,214,150,.30)'; c.fillRect(X(y, .05), y, (y - hz) * .22 + 2, 1); if (b) { c.fillStyle = '#f4f0e4'; c.fillRect(X(y, -.05), y, Math.max(1, (y - hz) * .035), 1); } }
  for (let i = 0; i < 6; i++) { const f = ((i / 6 + t * .35) % 1) ** 2.2, y = hz + f * 72, s = 2 + f * 30, x = X(y, i % 2 ? 1.5 : -1.5); c.fillStyle = '#8a4a34'; c.fillRect(x - s * .05, y - s, Math.max(1, s * .1), s); c.fillStyle = i % 2 ? '#1f8d5c' : '#27a066'; c.beginPath(); c.arc(x, y - s, s * .42, 0, 7); c.fill(); c.fillStyle = 'rgba(20,50,40,.5)'; c.fillRect(x - s * .5, y, s * .5, Math.max(1, s * .06)); }
  const bx = 37.5 + Math.sin(t * 2) * .8, q = (k, x, y, W, H) => { c.fillStyle = k; c.fillRect(Math.round(bx + x), y, W, H); }; q('#2c2c3a', -20, 101, 40, 3); q('#c9dd2c', -10, 97, 20, 6); q('#3a4152', -8, 99, 16, 4); q('#d8ea38', -15, 104, 30, 5); q('#c2d629', -19, 108, 38, 10); q('#d8413a', -17, 110, 9, 4); q('#d8413a', 8, 110, 9, 4); q('#f4f4f4', -5, 109, 10, 5); q('#a5b71f', -18, 117, 36, 5); q('#2a2a34', -9, 116, 18, 6);
}
/** Pixel-grid screen: draw(ctx, t, w, h) paints 72 x 128 cells, shown unlit with seams. update(t) repaints, cam() frames it exactly. mix(fn): fn(x,y)->null or css colour overrides single cells (noise, dissolves). */
export function pixelScreen(draw = sunsetGame, { w = 72, h = 128 } = {}) {
  const scene = stage({ sky: ['#101018', '#101018'] }); let c2; const tex = paint(w, h, c => { c2 = c; }); tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  const k = 15, seam = paint(w * k, h * k, c => { c.fillStyle = 'rgba(16,18,40,.34)'; for (let i = 0; i <= w; i++) c.fillRect(i * k - 1, 0, 2, h * k); for (let i = 0; i <= h; i++) c.fillRect(0, i * k - 1, w * k, 2); });
  const a = mesh(new THREE.PlaneGeometry(w / 8, h / 8), flat('#ffffff', { map: tex, transparent: false, depthWrite: true })), b = mesh(new THREE.PlaneGeometry(w / 8, h / 8), flat('#ffffff', { map: seam }), 0, 0, .01); scene.add(a, b); let over = null;
  const update = t => { c2.globalAlpha = 1; draw(c2, t, w, h); if (over) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = over(x, y); if (o) { c2.fillStyle = o; c2.fillRect(x, y, 1, 1); } } tex.needsUpdate = true; };
  update(0); return { scene, screen: a, update, mix: fn => { over = fn; }, cam: (zoom = 1, x = 0, y = 0) => ({ pos: [x, y, h / 16 / Math.tan(Math.PI / 12) / zoom], look: [x, y, 0], fov: 30, roll: 0, aperture: 0, focus: 10 }) };
}
