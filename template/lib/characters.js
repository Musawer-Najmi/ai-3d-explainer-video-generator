// Characters. Rigid parts on pivots, no skinning. Every factory returns a Group: origin on the ground, facing +Z.
// Animate with g.userData.pose(t, {act, mood, talk, look, tilt, age, seed, blink, lean, bob}). Pure function of t.
//   act:  idle | write | cheer | rest | run | fly | hero | grab      mood: neutral | happy | surprised | dizzy | sad | angry
import * as THREE from 'three'; import { toon, flat, paint } from './toon.js'; import { shadows } from './engine.js'; import { clamp, lerp, ease, hash } from './anim.js';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js'; import { mergeGeometries } from '../vendor/BufferGeometryUtils.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), DOWN = V(0, -1, 0);
let low = false; // crowd detail while a {low:true} figure is being built
const sphere = (...a) => new THREE.SphereGeometry(1, low ? 14 : 40, low ? 10 : 28, ...a), cyl = (a, b, h) => new THREE.CylinderGeometry(a, b, h, low ? 8 : 20), cap = (r, l) => new THREE.CapsuleGeometry(r, l, low ? 2 : 6, low ? 7 : 16);
const rbox = (w, h, d, r = .04) => low ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 4, r), tor = (R, r, arc = 7) => new THREE.TorusGeometry(R, r, low ? 5 : 12, low ? 14 : 40, Math.min(arc, Math.PI * 2));
const lathe = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), low ? 12 : 36);
const tube = (pts, r, n = 24) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), low ? 8 : n, r, low ? 4 : 8);
const M = c => c.isMaterial ? c : toon(c);
const add = (par, geo, c, p = [0, 0, 0], s = 1, r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, M(c)); m.position.set(...p); Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); m.rotation.set(...r); par.add(m); return m; };
const grp = (par, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); par.add(g); return g; };
const INK = '#1b1719', dot = c => toon(c, { transparent: true, mottle: 0, hatch: 0, lit: 0 }); // transparent = no ink line around it
/** Put o on an ellipsoid of radii R at yaw/pitch (rad), facing outwards. */
const stick = (o, R, yaw, pitch, lift = 0) => { const d = V(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)), n = V(d.x / R[0], d.y / R[1], d.z / R[2]).normalize(); o.position.set(d.x * R[0], d.y * R[1], d.z * R[2]).addScaledVector(n, lift); o.rotation.set(-Math.asin(n.y), Math.atan2(n.x, n.z), 0, 'YXZ'); return o; };
const spiral = () => paint(128, 128, (c, w) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, w); c.strokeStyle = '#1b1719'; c.lineWidth = 9; c.beginPath(); for (let a = 0; a < 19; a += .2) c.lineTo(64 + Math.cos(a) * a * 3.1, 64 + Math.sin(a) * a * 3.1); c.stroke(); });
/** Face on an ellipsoid head. Sizes are relative to s. Returns set(t, opts). */
export function face(head, R, { s = 1, eyes = 'dot', yaw = .38, pitch = -.17, brow = INK, browSize = [.1, .022], browPitch = .03, blush = '#e8837f', nose = null, noseR = .036, nosePitch = -.3, mouthPitch = -.56, lip = '#7d2320', smile = INK, iris = INK, wideR = .075 } = {}) {
  const E = [-1, 1].map(k => { const g = grp(head), dotG = grp(g), wide = grp(g), diz = grp(g);
    add(dotG, sphere(), toon(INK, { gloss: 0 }), [0, 0, 0], [.044 * s, .062 * s, .016 * s]); add(dotG, sphere(), dot('#ffffff'), [-.01 * s, .022 * s, .014 * s], [.014 * s, .016 * s, .006 * s]);
    add(wide, sphere(), toon('#ffffff', { hatch: 0 }), [0, 0, 0], [wideR * s, wideR * 1.18 * s, .03 * s]); const pu = grp(wide); add(pu, sphere(), iris, [0, 0, .024 * s], [wideR * .52 * s, wideR * .62 * s, .012 * s]); add(pu, sphere(), dot('#ffffff'), [-.012 * s, .02 * s, .036 * s], wideR * .17 * s);
    if (!low) add(diz, new THREE.CylinderGeometry(1, 1, 1, 32), toon('#ffffff', { map: spiral(), lit: 0 }), [0, 0, 0], [wideR * 1.1 * s, .03 * s, wideR * 1.1 * s], [Math.PI / 2, 0, 0]);
    const hap = add(g, tor(.042, .011, Math.PI), INK, [0, -.012 * s, .004 * s], s); const br = brow && add(head, rbox(browSize[0] * s, browSize[1] * s, .02 * s, .008 * s), brow);
    if (blush) stick(add(head, sphere(), toon(blush, { transparent: true, opacity: .75, mottle: .3, hatch: 0 }), [0, 0, 0], [.036 * s, .024 * s, .006 * s]), R, k * (yaw + .26), pitch - .16); return { k, g, dotG, wide, pu, diz, hap, br }; });
  if (nose) stick(add(head, sphere(), nose, [0, 0, 0], noseR * s), R, 0, nosePitch, noseR * .35 * s);
  const mG = grp(head); stick(mG, R, 0, mouthPitch); const open = add(mG, sphere(), lip, [0, 0, 0], [.05 * s, .02 * s, .016 * s]), arc = add(mG, tor(.075, .013, 2.1), smile, [0, .055 * s, .006 * s], s, [0, 0, -Math.PI / 2 - 1.05]);
  return (t, { mood = 'neutral', talk = 0, look = [0, 0], blink = true, seed = 0 } = {}) => {
    const per = 2.6 + hash(seed, 3) * 1.6, b = (t + hash(seed, 4) * per) % per, lid = blink && b < .12 ? Math.abs(b - .06) / .06 : 1, kind = mood === 'dizzy' ? 'dizzy' : mood === 'surprised' ? 'wide' : mood === 'grin' ? 'hap' : eyes;
    for (const e of E) { stick(e.g, R, e.k * yaw + look[0] * (kind === 'dot' ? .12 : 0), pitch + look[1] * (kind === 'dot' ? .1 : 0), 0); e.g.scale.set(1, Math.max(.1, lid), 1); e.dotG.visible = kind === 'dot'; e.wide.visible = kind === 'wide'; e.diz.visible = kind === 'dizzy'; e.hap.visible = kind === 'hap';
      e.pu.position.set(look[0] * wideR * .35 * s, look[1] * wideR * .4 * s, 0); e.diz.rotation.z = -t * 9 * e.k;
      if (e.br) { stick(e.br, R, e.k * yaw, pitch + .2 + browPitch + (mood === 'surprised' ? .13 : 0), .004); e.br.rotateZ(e.k * ({ angry: .3, sad: -.3, dizzy: -.25 }[mood] || (browSize[1] > .03 ? .22 : -.2))); } }
    const fl = talk ? talk * (.5 + .5 * Math.sin(t * 27 + seed)) * (.6 + .4 * Math.sin(t * 11.3 + seed)) : 0, sm = (mood === 'happy' || mood === 'grin' || mood === 'sad') && fl < .15; arc.visible = sm; open.visible = !sm; mG.rotation.z = mood === 'sad' ? Math.PI : 0;
    mood === 'surprised' ? open.scale.set(.042 * s, .055 * s, .016 * s) : open.scale.set((.05 - .012 * fl) * s, (.02 + .038 * fl) * s, .016 * s); };
}
/** Hair styles on a head of radii R: short, curly, turban, plaits, pony, bun, none. */
function hairdo(head, R, style, mat, ribbon = '#8cc81a') {
  const X = R.map(r => r * 1.035), lump = (y, p, r, f = .6) => { const g = grp(head); stick(g, X, y, p, -r * .15); add(g, sphere(), mat, [0, 0, 0], [r, r * .9, r * f]); };
  if (style === 'turban') { add(head, sphere(0, 7, 0, 1.5), '#e8862a', [0, .02, 0], R.map(r => r * 1.1), [-.12, 0, 0]); add(head, tor(1, .075), '#e07c20', [0, .035, .01], [R[0] * 1.07, R[2] * 1.07, .5], [Math.PI / 2 - .12, 0, 0]); add(head, tor(1, .03), '#c96a18', [0, .09, .005], [R[0] * 1.06, R[2] * 1.06, .5], [Math.PI / 2 - .12, 0, 0]); add(head, sphere(), '#e8862a', [0, R[1] * 1.12, .02], [.09, .075, .09]); return; }
  add(head, sphere(0, 7, 0, Math.PI * .5), mat, [0, .005, 0], X, [-.05, 0, 0]); add(head, sphere(0, Math.PI, 0, Math.PI * .68), mat, [0, 0, -.004], X, [0, Math.PI, 0]);
  if (style === 'short') { for (let i = 0; i < 4; i++) lump((i - 1.5) * .68, .86 - (i % 3 ? 0 : .12), .165, .36); for (let i = 0; i < 3; i++) lump(i * 2.1 + .5, 1.3, .15, .3); for (let i = 0; i < 3; i++) lump(Math.PI + (i - 1) * .8, .62, .15, .36); }
  if (style === 'curly') { const n = low ? 7 : 13; for (let i = 0; i < n; i++) lump(i / n * 6.283 + .24, .5 + (i % 2) * .16, .115, .9); for (let i = 0; i < 7; i++) lump(i / 7 * 6.283, .98, .12, .9); lump(0, 1.5, .12, .9); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) lump(k * (1.5 + i * .35), .1 - i * .15, .09, .9); }
  if (style === 'plaits') for (const k of [-1, 1]) { for (let i = 0; i < 5; i++) add(head, sphere(), mat, [k * (R[0] * .98 + .03 * Math.sin(i)), -.1 - i * .085, -.06], [.055 - i * .004, .055, .055 - i * .004]); add(head, sphere(), ribbon, [k * R[0], -.5, -.06], .035); }
  if (style === 'pony') { add(head, sphere(), mat, [0, .1, -R[2] * 1.06], [.1, .1, .09]); add(head, cap(.07, .24), mat, [0, -.12, -R[2] * 1.22], 1, [.15, 0, 0]); add(head, sphere(), mat, [0, -.3, -R[2] * 1.25], [.055, .09, .055]); }
  if (style === 'bun') add(head, sphere(), mat, [0, R[1] * 1.15, -.06], [.14, .13, .14]);
}
/** Shared body: two-bone IK arms, pivots for head, hips and knees. */
function person({ sit = true, skin = '#cd946e', top = '#4c7de2', sleeve = top, shortSleeve = false, bottom = '#243b66', shoe = '#f4f4f6', R = [.352, .345, .34], bones = false, fingers = false, coat = false, cuff = null, hands = skin }) {
  const g = new THREE.Group(), hipY = sit ? .62 : coat ? .46 : .47, body = grp(g, [0, hipY, 0]), tk = sit || coat ? 1 : .86, tor_ = grp(body), armR = bones ? .03 : .085; tor_.scale.y = tk;
  if (!bones) add(tor_, coat ? lathe([[0, -.2], [.33, -.2], [.335, -.17], [.25, .3], [.22, .52], [.17, .63], [0, .67]]) : lathe([[0, -.08], [.255, -.08], [.28, -.02], [.27, .2], [.25, .46], [.2, .58], [.1, .64], [0, .65]]), top, [0, 0, 0], [1, 1, .82]);
  const S = .53 * tk, head = grp(body, [0, .66 * tk, 0]), skull = grp(head, [0, R[1] * .97, 0]), L1 = .3, L2 = .28;
  const arms = [-1, 1].map(k => { const sh = V(k * (bones ? .25 : .265), S, 0), up = grp(body), fo = grp(body), ha = grp(body); up.position.copy(sh);
    if (bones) { for (const q of [up, fo]) add(q, cap(armR, .2), skin, [0, -.14, 0]); add(up, sphere(), skin, [0, 0, 0], .06); add(fo, sphere(), skin, [0, 0, 0], .045); }
    else { add(up, cap(armR, L1 - .1), sleeve, [0, -L1 / 2, 0], [1.08, 1, 1.08]); add(fo, cap(armR * (shortSleeve ? .7 : .95), L2 - .1), shortSleeve ? skin : sleeve, [0, -L2 / 2, 0]); if (!shortSleeve) { add(fo, tor(armR * .88, .02), cuff || sleeve, [0, -L2 + .05, 0], 1, [Math.PI / 2, 0, 0]); if (!low) add(fo, tor(armR * .9, .017), cuff || sleeve, [0, -L2 + .085, 0], 1, [Math.PI / 2 + .2, 0, 0]); } }
    add(ha, sphere(), hands, [0, 0, 0], bones ? [.06, .035, .06] : fingers ? [.06, .065, .035] : [.08, .065, .085]);
    if (fingers) { for (let i = 0; i < 4; i++) add(ha, cap(.014, .05), hands, [(i - 1.5) * .03, -.085 + Math.abs(i - 1.5) * .007, 0], 1, [0, 0, (i - 1.5) * .16]); add(ha, cap(.015, .04), hands, [-k * .07, -.03, 0], 1, [0, 0, -k * .9]); } else if (!bones) add(ha, sphere(), hands, [-k * .062, .006, .035], [.032, .034, .045]);
    return { k, sh, up, fo, ha }; });
  const th = sit ? .32 : .2, sn = sit ? hipY - .1 : hipY - .3, legs = [-1, 1].map(k => { const hip = grp(body, [k * .135, sit ? -.01 : 0, .02]), r = bones ? .04 : .095; add(hip, cap(r, th - .06), bones ? skin : bottom, [0, -th / 2, 0]); const knee = grp(hip, [0, -th, 0]); add(knee, bones ? cyl(r, r, sn + .04) : rbox(.19, sn + .1, .19, .05), bones ? skin : bottom, [0, -sn / 2, 0]); const foot = grp(knee, [0, -sn, 0]); add(foot, rbox(.19, .13, .28, .05), shoe, [0, -.035, .05]); return { k, hip, knee, foot }; });
  const reach = (a, T, pole, follow = true) => { const d = T.clone().sub(a.sh), D = clamp(d.length(), .12, L1 + L2 - .004); d.normalize(); const along = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - along * along)), p = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(), el = a.sh.clone().addScaledVector(d, along).addScaledVector(p, h), end = a.sh.clone().addScaledVector(d, D);
    a.up.quaternion.setFromUnitVectors(DOWN, el.clone().sub(a.sh).normalize()); a.fo.position.copy(el); a.fo.quaternion.setFromUnitVectors(DOWN, end.clone().sub(el).normalize()); a.ha.position.copy(end); follow ? a.ha.quaternion.copy(a.fo.quaternion) : a.ha.quaternion.identity(); };
  const pose = (t, { act = sit ? 'write' : 'idle', look = [0, 0], tilt = 0, seed = 0, lean = 0, bob = 1, deskY = .865 } = {}) => {
    const w = Math.sin(t * 2.2 + seed * 2) * bob; body.position.y = hipY; body.rotation.set(lean, 0, 0); body.scale.set(1 - w * .004, 1 + w * .008, 1 - w * .004);
    head.rotation.set(-look[1] * .25 + (act === 'write' ? -.05 : 0) + Math.sin(t * 1.7 + seed) * .018 * bob, look[0] * .5, tilt + Math.sin(t * 1.25 + seed * 3) * .022 * bob); g.rotation.x = 0;
    legs.forEach(l => { l.hip.rotation.set(sit ? -Math.PI / 2 : 0, 0, 0); l.knee.rotation.x = sit ? Math.PI / 2 : 0; });
    for (const a of arms) { const k = a.k, P = V(k * .8, -.2, -.5); let T, f = true;
      if (act === 'write') { const j = k > 0 ? t * 15 : 0; T = V(k * .165 + (k > 0 ? Math.sin(j) * .02 + Math.sin(t * 2.6) * .03 : 0), deskY + .02 - hipY + (k > 0 ? Math.abs(Math.cos(j)) * .008 : 0), .46); f = false; }
      else if (act === 'rest') { T = V(k * .2, .885 - hipY, .44); f = false; }
      else if (act === 'cheer') { const c = Math.sin(t * 13 + seed * 5 + k * .6); T = V(k * (.46 + .05 * c), S + .46 + .04 * c, .04); body.position.y = hipY + Math.abs(Math.sin(t * 7 + seed * 5)) * .07; }
      else if (act === 'run') { const c = Math.sin(t * 16 + seed * 5) * k; T = V(k * .46, S + .46 + .05 * c, .06 + .08 * c); }
      else if (act === 'fly') T = k > 0 ? V(.2, S + .58, .1) : V(k * .42, S + .1, .2);
      else if (act === 'hero') T = k > 0 ? V(.66, S + .42, .1) : V(-.37, S - .54, .05);
      else if (act === 'grab') { T = V(k * .3, S + .42, .16); P.set(k, .1, .1); }
      else T = V(k * .36, S - .52 + .01 * w, .05);
      reach(a, T, P, f); }
    if (act === 'run') { legs.forEach(l => { const c = Math.sin(t * 16 + seed * 5) * l.k; l.hip.rotation.x = -c * .9; l.knee.rotation.x = Math.max(0, c) * 1.1; }); body.position.y += Math.abs(Math.cos(t * 16 + seed * 5)) * .05; }
    if (act === 'fly') legs.forEach(l => { l.hip.rotation.x = .15 + .1 * Math.sin(t * 20 + l.k); }); };
  return { g, body, tor: tor_, head, skull, arms, legs, R, S, hipY, tk, pose };
}
const pencil = h => { const p = grp(h, [-.045, .03, .05]); p.rotation.set(-.28, 0, .3); add(p, new THREE.CylinderGeometry(.022, .022, .3, 6), '#d8352f', [0, .15, 0]); add(p, cyl(.024, .024, .035), '#e9a0ad', [0, .315, 0]); add(p, new THREE.ConeGeometry(.022, .05, 6), '#efd2a0', [0, -.02, 0], 1, [Math.PI, 0, 0]); return p; };
const done = (g, pose, extra = {}) => { shadows(g); Object.assign(g.userData, { pose, ...extra }); pose(0); low = false; return g; };
const fullHead = (q, skin) => { add(q.skull, sphere(), skin, [0, 0, 0], q.R); for (const k of [-1, 1]) add(q.skull, sphere(), skin, [k * q.R[0] * .99, -.05, 0], [.035, .055, .045]); };

/** Hoodie boy. pose opts.age: 0 young, .5 grey with beard, 1 old and white. */
export function boy({ hair = '#271f1e', skin = '#cd946e', top = '#4c7de2', bottom = '#243b66', shoe = '#f4f4f6', style = 'short', sit = true, pen = true } = {}) {
  const q = person({ sit, skin, top, bottom, shoe }), soft = toon(hair, { line: 0 }), hm = toon(hair, { unique: true }), bm = toon(hair, { unique: true }); fullHead(q, skin); const dark = grp(q.skull), grey = grp(q.skull); hairdo(dark, q.R, style, soft); hairdo(grey, q.R, style, hm); // black hair has no inner ink lines, grey hair does
  const f = face(q.skull, q.R, { nose: skin, noseR: .032, browPitch: .065, lip: '#84352a' }), T = q.tor;
  add(T, lathe([[.13, 0], [.235, .0], [.262, .05], [.24, .11], [.15, .13]]), top, [0, .525, -.005], [1, 1.05, .95]); add(T, sphere(), top, [0, .5, -.2], [.2, .15, .1]);
  for (const k of [-1, 1]) { add(T, cap(.011, .22), '#f2f2f4', [k * .075, .36, .207], 1, [-.13, 0, k * .03]); add(T, cap(.017, .035), '#f2f2f4', [k * .079, .235, .228], 1); }
  const beard = grp(q.skull, [0, -.2, .2]), n = 11; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / ((n - 1) / 2), L = .44 - .1 * a * a; add(beard, new THREE.CylinderGeometry(.03, .021, L, 10), bm, [a * .19, -L / 2 + .02 * (1 - a * a), .16 * Math.sqrt(1 - a * a * .8)], 1, [.05, 0, -a * .16]); }
  const mous = grp(q.skull); stick(mous, q.R, 0, -.47, .02); for (const k of [-1, 1]) add(mous, sphere(), bm, [k * .075, -.01, 0], [.09, .032, .03], [0, 0, -k * .18]);
  if (pen) pencil(q.arms[1].ha); const c0 = new THREE.Color(hair), c1 = new THREE.Color('#8b8b90'), c2 = new THREE.Color('#ececf2'), b1 = new THREE.Color('#4a4647');
  return done(q.g, (t, o = {}) => { const a = o.age ?? 0; dark.visible = a < .03; grey.visible = !dark.visible; q.pose(t, o); f(t, o); a < .5 ? hm.color.lerpColors(c0, c1, a * 2) : hm.color.lerpColors(c1, c2, a * 2 - 1); bm.color.lerpColors(a < .5 ? c0 : b1, a < .5 ? b1 : c2, a < .5 ? a * 2 : a * 2 - 1); const k = clamp(a * 2.6 - .25); beard.visible = k > 0; beard.scale.set(.85 + .15 * k, Math.max(.05, k), 1); mous.visible = a > .7; mous.scale.setScalar(clamp((a - .7) * 5)); }, { parts: q });
}
/** Chain of leaf lumps along a curve. userData.grow(k). */
export function vine(pts, n = 30, r = .075, seed = 1, color = '#3f8f35') {
  const g = new THREE.Group(), c = new THREE.CatmullRomCurve3(pts.map(p => V(...p))), m = toon(color, { flatShading: true }), B = [], geo = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < n; i++) { const p = c.getPoint(i / (n - 1)), s = r * (.75 + .6 * hash(i, seed)) * (1 - .45 * i / n); const b = add(g, geo, m, [p.x + (hash(i, seed + 1) - .5) * r, p.y + (hash(i, seed + 2) - .5) * r, p.z + (hash(i, seed + 3) - .5) * r], 1, [i, i * 2, 0]); b.userData.s = s; B.push(b); }
  g.userData.grow = k => B.forEach((b, i) => { const s = ease.back(clamp(k * (n + 5) - i, 0, 5) / 5); b.visible = s > .01; b.scale.set(b.userData.s * s, b.userData.s * s * .85, b.userData.s * s); }); g.userData.grow(1); return shadows(g);
}
/** Same seat and desk position as boy(). pose opts: vines 0..1, web 0..1. */
export function skeleton({ bone = '#ded8cc', vines = true } = {}) {
  const q = person({ sit: true, skin: bone, bones: true, shoe: bone, hands: bone }), dark = '#211d20', s = q.skull; add(s, sphere(), bone, [0, .02, 0], [.33, .335, .32]); const SR = [.33, .335, .32];
  for (const k of [-1, 1]) { stick(add(s, sphere(), dark, [0, 0, 0], [.066, .1, .02]), SR, k * .46, -.1, .002); stick(add(s, sphere(), '#565157', [0, 0, 0], [.03, .022, .006]), SR, k * .46, .06, .016); }
  stick(add(s, sphere(), dark, [0, 0, 0], [.03, .05, .016]), SR, 0, -.3, .002); add(s, rbox(.34, .18, .2, .05), bone, [0, -.29, .19]); for (let i = 0; i < 5; i++) add(s, rbox(.014, .1, .012, .004), dark, [(i - 2) * .056, -.285, .292]);
  add(q.tor, cyl(.045, .045, .72), bone, [0, .28, -.03]); for (let i = 0; i < 4; i++) add(q.tor, tor(.2 - Math.abs(i - 1) * .02, .022), bone, [0, .47 - i * .11, .01], [1, .8, 1], [Math.PI / 2 + .1, 0, 0]); add(q.tor, rbox(.44, .05, .06, .02), bone, [0, .54, 0]); add(q.tor, rbox(.3, .12, .18, .05), bone, [0, -.02, 0]);
  const web = grp(q.g, [-.36, 1.02, .36]), wm = flat('#ffffff', { opacity: .9 }), A = i => .03 + i * .21; web.rotation.x = -.15; web.scale.setScalar(1.25); for (let i = 0; i < 8; i++) { const L = .5 + .12 * hash(i, 2); add(web, rbox(.011, L, .011, .003), wm, [Math.cos(A(i)) * L / 2, Math.sin(A(i)) * L / 2, 0], 1, [0, 0, A(i) - Math.PI / 2]); if (i < 7) for (let j = 1; j < 5; j++) { const r = j * .115, a = A(i + .5); add(web, rbox(.009, r * .208, .009, .003), wm, [Math.cos(a) * r * .985, Math.sin(a) * r * .985, 0], 1, [0, 0, a]); } }
  const VN = !vines ? [] : [[[[-2.4, .06, .9], [-1.5, .1, 1.05], [-.95, .25, .9], [-.72, .62, .7], [-.6, .84, .5]], 46, .095, 0, .45], [[[1.5, .02, 1.1], [1.15, .1, .95], [.95, .3, .75], [.72, .7, .5], [.62, .86, .45]], 40, .095, .1, .5], [[[.68, .88, .52], [.45, .9, .55], [.2, .95, .5], [-.05, .97, .42], [-.2, .92, .42]], 26, .07, .35, .75], [[[-.1, .95, .36], [-.12, 1.15, .28], [-.3, 1.35, .15], [-.34, 1.55, .08], [-.34, 1.75, 0]], 24, .065, .5, .9], [[[.15, .95, .4], [.33, 1.1, .25], [.42, 1.25, .12], [.38, 1.4, .1], [.44, 1.3, .2]], 22, .085, .55, 1]].map(([p, n, r, a, b], i) => { const v = vine(p, n, r, i * 7 + 1); q.g.add(v); return { v, a, b }; });
  return done(q.g, (t, o = {}) => { q.pose(t, { act: 'rest', ...o }); VN.forEach(({ v, a, b }) => v.userData.grow(clamp(((o.vines ?? 0) - a) / (b - a)))); web.visible = (o.web ?? 0) > .01; wm.uniforms.a.value = .9 * (o.web ?? 0); }, { parts: q });
}
const SKINS = ['#d9a077', '#cd946e', '#a8744f', '#e0ad86'];
/** School uniform. variant: short | curly | turban | plaits | pony | bun | glasses. Seated by default; {sit:false, pack:'#d9a520'} for the cheering crowd. */
export function student({ variant = 'short', skin = { turban: '#d9a077', curly: '#a8744f' }[variant] || '#cd946e', hair = variant === 'pony' ? '#4a2c1e' : '#1f1a1b', sit = true, pack = null, pen = sit, tie = '#84c41c', low: lo = false } = {}) {
  low = lo; const q = person({ sit, skin, top: '#f2f2f5', shortSleeve: true, bottom: '#27304a', shoe: '#1d1c22', fingers: !sit && !lo }), T = q.tor; fullHead(q, skin); hairdo(q.skull, q.R, variant === 'glasses' ? 'short' : variant, toon(hair));
  const f = face(q.skull, q.R, { nose: skin, brow: variant === 'turban' ? null : INK });
  for (const k of [-1, 1]) { add(T, rbox(.15, .05, .05, .015), '#ffffff', [k * .09, .575, .16], 1, [.5, 0, -k * .35]); if (variant === 'glasses') stick(add(q.skull, tor(.085, .013), '#26232a'), q.R, k * .38, -.17, .03); }
  add(T, rbox(.075, .36, .025, .008), tie, [0, .36, .205], 1, [-.12, 0, 0]); add(T, rbox(.06, .06, .04, .012), tie, [0, .55, .18]);
  if (pack) { const p = grp(T, [0, .28, -.3]); add(p, rbox(.42, .5, .2, .08), pack); add(p, rbox(.32, .2, .07, .04), pack, [0, -.1, -.12]); add(p, rbox(.24, .018, .012, .004), '#f4f0e6', [0, .04, -.155]); add(p, tor(.05, .012), pack, [0, .27, 0]); add(p, cap(.045, .12), '#9be02a', [-.25, -.1, 0]); for (const k of [-1, 1]) add(T, rbox(.05, .44, .03, .012), pack, [k * .17, .36, .185], 1, [-.15, 0, 0]); }
  if (pen && !lo) pencil(q.arms[1].ha); return done(q.g, (t, o = {}) => { q.pose(t, o); f(t, o); }, { parts: q });
}
/** Einstein-like professor. {hero:true} = navy coat, cape and pi badge. */
export function professor({ jacket = '#2f6b47', hero = false, skin = hero ? '#f0d2a8' : '#e3b18e', sit = !hero, low: lo = false } = {}) {
  low = lo; if (hero) { jacket = '#33478c'; } const R = [.34, .395, .33], q = person({ sit, skin, top: jacket, bottom: '#252c44', shoe: hero ? '#c5342a' : '#2a2024', R, coat: hero, cuff: '#f4f4f6' }), T = q.tor, s = q.skull, white = '#f4f4f6'; add(s, lathe([[0, -1], [.45, -.93], [.78, -.68], [.96, -.3], [1, .05], [.93, .4], [.72, .72], [.4, .93], [0, 1]]), skin, [0, 0, 0], R);
  for (const k of [-1, 1]) for (const [x, y, z, r] of [[.38, .26, -.06, .13], [.46, .12, -.05, .14], [.44, -.04, -.06, .13], [.37, -.17, -.07, .1], [.35, .1, -.2, .16], [.25, -.02, -.28, .16], [.2, .2, -.24, .15]]) add(s, sphere(), white, [k * (x * (hero ? .9 : .8) + .03), y * .9 + .02, z * .8], r * .8);
  add(s, sphere(), white, [0, .05, -.3], .16);
  const f = face(s, R, { eyes: hero ? 'wide' : 'dot', wideR: .07, yaw: .36, pitch: -.02, iris: '#4a3527', brow: white, browSize: [.13, .042], browPitch: .11, blush: null, nose: '#d98b78', noseR: .05, nosePitch: -.24, mouthPitch: -.72 });
  const rim = '#b89a4e'; if (!hero && !lo) { const pen = grp(q.arms[1].ha, [-.04, .03, .06]); pen.rotation.set(-.3, 0, -.45); add(pen, cyl(.018, .018, .22), '#1f2636', [0, .09, 0]); } for (const k of [-1, 1]) { stick(add(s, tor(.1, hero ? .017 : .012), rim), R, k * .36, -.02, .035); stick(add(s, sphere(), white, [0, 0, 0], [.13, .055, .05]), R, k * .3, -.46, .02).rotateZ(-k * .2); stick(add(s, sphere(), white, [0, 0, 0], [.06, .028, .03]), R, k * .68, -.5, .02); }
  add(s, rbox(.07, .018, .02, .006), rim, [0, .0, .36]);
  for (const k of [-1, 1]) { const l = new THREE.Shape([[0, 0], [.17, .2], [.2, .36], [.06, .42]].map(p => new THREE.Vector2(k * p[0], p[1]))); add(T, new THREE.ExtrudeGeometry(l, { depth: .015, bevelEnabled: false }), jacket, [0, .2, .212], 1, [-.1, 0, 0]); add(T, new THREE.ConeGeometry(.055, .1, 4), '#d23a34', [k * .05, .58, .225], 1, [0, 0, k * Math.PI / 2]); }
  add(T, new THREE.ExtrudeGeometry(new THREE.Shape([[0, 0], [.1, .36], [-.1, .36]].map(p => new THREE.Vector2(...p))), { depth: .012, bevelEnabled: false }), white, [0, .24, .232], 1, [-.1, 0, 0]); add(T, sphere(), '#d23a34', [0, .58, .235], .03);
  let cape; if (hero) { add(T, new THREE.CylinderGeometry(.14, .14, .025, 40), toon('#c8f020', { lit: 0 }), [0, .09, .245], 1, [Math.PI / 2 - .17, 0, 0]); add(T, tor(.14, .008), INK, [0, .091, .258], 1, [-.17, 0, 0]);
    const pi = grp(T, [0, .09, .262]); pi.rotation.x = -.17; add(pi, rbox(.14, .022, .012, .005), '#1d2440', [0, .042, 0]); for (const k of [-1, 1]) add(pi, rbox(.022, .1, .012, .005), '#1d2440', [k * .032, -.008, 0], 1, [0, 0, -k * .08]);
    const geo = new THREE.PlaneGeometry(1, 1, 10, 10); geo.translate(0, -.5, 0); cape = add(T, geo, toon('#d8352f', { side: THREE.DoubleSide, unique: true }), [0, .58, -.17]); cape.userData.p = geo.attributes.position.array.slice(); }
  else add(T, rbox(.26, .2, .05, .02), '#9c2f35', [0, .3, .19], 1, [-.15, 0, 0]);
  return done(q.g, (t, o = {}) => { q.pose(t, hero && !o.act ? { act: 'hero', ...o } : o); f(t, o); if (cape) { const p = cape.geometry.attributes.position, b = cape.userData.p, F = o.act === 'fly' ? 2.2 : .25; for (let i = 0; i < p.count; i++) { const u = b[i * 3], v = -b[i * 3 + 1]; p.setXYZ(i, u * (.34 + .75 * v), -v * .78, -v * (.1 + .25 * F) + Math.sin(v * 6 - t * 16 + u * 3) * .07 * F * v); } p.needsUpdate = true; cape.geometry.computeVertexNormals(); } }, { parts: q });
}
const squiggle = (R, y, p, w, h, n, r, c, par, centre = [0, 0, 0]) => { const pts = []; for (let i = 0; i <= n * 6; i++) { const u = i / (n * 6), o = grp(par); stick(o, R, y + (u - .5) * w, p + Math.sin(u * n * Math.PI * 2) * h, r * .35); pts.push(o.position.clone().add(V(...centre))); par.remove(o); } return add(par, tube(pts, r, n * 14), c); };
/** Big pink brain, about 2 wide, hovers. {graduate:true} adds the cap. */
export function brain({ graduate = true, pink = '#e07fa0' } = {}) {
  const g = new THREE.Group(), b = grp(g, [0, .78, 0]), R = [.64, .78, .74], fold = '#cf6288'; for (const k of [-1, 1]) { add(b, sphere(), pink, [k * .38, 0, 0], R);
    for (const [y, p, w, h, n] of [[.15, .86, 1.3, .13, 3], [.3, .58, .95, .1, 2], [1.15, .45, .8, .16, 2], [1.35, 0, .7, .2, 2], [1.3, -.45, .7, .15, 2], [2.1, .5, 1, .2, 3], [2.3, 0, 1.3, .2, 3], [2.4, -.5, 1, .2, 2]]) squiggle(R, k * y, p, w, h, n, .034, fold, b, [k * .38, 0, 0]); }
  add(b, tor(.76, .035, 2.5), fold, [0, 0, -.02], [1, .98, 1], [0, -Math.PI / 2, 0]);
  const FR = [1, .8, .76], f = face(b, FR, { s: 2.4, eyes: 'wide', wideR: .078, yaw: .33, pitch: -.02, brow: null, blush: null, mouthPitch: -.6, smile: '#5d1f35' });
  for (const k of [-1, 1]) { const e = add(b, tor(.235, .03), '#d9b13f'); stick(e, FR, k * .33, -.02, .07); add(b, rbox(.34, .03, .03, .01), '#d9b13f', [k * .72, .02, .58], 1, [0, k * .95, 0]); } add(b, rbox(.17, .035, .035, .01), '#d9b13f', [0, .03, .84]);
  let tas; if (graduate) { const c = grp(b, [0, .74, 0]); c.rotation.set(.1, 0, .07); add(c, cyl(.42, .46, .24), '#23252f', [0, .06, 0]); add(c, rbox(1.35, .05, 1.35, .02), '#23252f', [0, .2, 0], 1, [0, .7, 0]); tas = grp(c, [.05, .24, .05]); add(tas, tube([[0, 0, 0], [.3, .01, .3], [.46, -.03, .46], [.47, -.28, .47]], .014), '#e0b23c'); add(tas, new THREE.ConeGeometry(.05, .14, 10), '#e0b23c', [.47, -.33, .47]); }
  return done(g, (t, o = {}) => { const w = Math.sin(t * 2.4); b.position.y = .78 + w * .03 * (o.bob ?? 1); b.rotation.set(0, (o.look?.[0] ?? 0) * .35, (o.tilt ?? 0) + Math.sin(t * 1.6) * .03); b.scale.set(1 - w * .008, 1 + w * .012, 1); if (tas) tas.rotation.z = Math.sin(t * 2.1) * .05; f(t, { mood: 'happy', ...o }); });
}
/** Pink ball worker, 1 tall. eyes: dot | wide. */
export function miniBrain({ eyes = 'dot', cap: hat = '#84c91c', pink = '#e58aa6', low: lo = false } = {}) {
  low = lo; const g = new THREE.Group(), b = grp(g, [0, .56, 0]), R = [.44, .42, .43]; add(b, sphere(), pink, [0, 0, 0], R); add(b, sphere(0, 7, 0, 1.36), hat, [0, .015, 0], R.map(r => r * 1.05), [-.1, 0, 0]);
  const n = lo ? 9 : 16; for (let i = 0; i < n; i++) { const a = i / n * 6.283; add(b, sphere(), hat, [Math.sin(a) * .445, .09 + Math.cos(a) * .045, Math.cos(a) * .435], [.075, .04, .04], [0, a, 0]); }
  add(b, tor(.424, .012, 1.3), '#c65f84', [0, 0, 0], 1, [0, -Math.PI / 2, 0]).rotation.z = -.45; if (!lo) for (const k of [-1, 1]) for (const p of [0, -.3]) squiggle(R, k * 1.25, p, .7, .13, 2, .018, '#c65f84', b);
  const f = face(b, R, { s: 1.15, eyes, yaw: .33, pitch: -.22, brow: null, blush: null, mouthPitch: -.48, smile: '#5d1f35', lip: '#8d2c48' }), legs = [-1, 1].map(k => { const l = grp(g, [k * .13, .2, 0]); add(l, cap(.05, .09), '#2a2530', [0, -.08, 0]); add(l, sphere(), '#2a2530', [0, -.155, .03], [.07, .045, .1]); return l; });
  return done(g, (t, o = {}) => { const s = (o.seed ?? 0) * 5, c = Math.sin(t * 14 + s), run = o.act === 'run'; b.position.y = .56 + (run ? Math.abs(c) * .05 : Math.sin(t * 3 + s) * .012); b.rotation.z = (o.tilt ?? 0) + (run ? c * .06 : 0); legs.forEach((l, i) => l.rotation.x = run ? c * (i ? 1 : -1) * .8 : 0); f(t, { mood: 'happy', ...o }); });
}
/** CUDA core cube, about 1.5 wide. */
export function coreCube({ body = '#3a4470', top = '#c8f01a', low: lo = false, face: hasFace = true } = {}) {
  low = lo; const g = new THREE.Group(), b = grp(g, [0, .22, 0]); add(b, rbox(1.5, 1.3, 1.5, .14), body, [0, .65, 0]); add(b, rbox(1.2, .07, .03, .02), dot('#8d97bd'), [0, 1.2, .722], 1, [-.75, 0, 0]); add(b, rbox(1.28, .09, 1.28, .04), '#272d4c', [0, 1.32, 0]); const tp = toon(top, { unique: true, lit: .5 }); add(b, rbox(1.08, .1, 1.08, .05), tp, [0, 1.4, 0]); add(b, rbox(.74, .04, .07, .01), tp, [0, 1.46, 0]); add(b, rbox(.07, .04, .74, .01), tp, [0, 1.46, 0]);
  for (let s = 0; s < 4; s++) { const e = grp(b); e.rotation.y = s * Math.PI / 2; for (let i = 0; i < 4; i++) add(e, rbox(.12, .36, .07, .015), '#d9a94e', [(i - 1.5) * .34, .04, .78]); }
  const E = hasFace ? [-1, 1].map(k => { const e = grp(b, [k * .3, .82, .75]); add(e, sphere(), toon('#ffffff', { hatch: 0 }), [0, 0, 0], [.16, .2, .05]); const p = grp(e); add(p, sphere(), INK, [0, 0, .035], [.085, .11, .03]); add(p, sphere(), dot('#ffffff'), [-.03, .045, .066], .024); return { e, p }; }) : [], m = hasFace && add(b, tor(.14, .034, 2.2), toon(top, { unique: true, lit: 0 }), [0, .52, .76], 1, [0, 0, -Math.PI / 2 - 1.1]);
  return done(g, (t, o = {}) => { const s = (o.seed ?? 0) * 3, w = Math.sin(t * 3 + s), bl = (t + hash(o.seed ?? 0, 4) * 3) % 3, L = o.look || [0, 0]; b.scale.set(1 - w * .01, 1 + w * .015, 1 - w * .01); b.rotation.z = o.tilt ?? 0; tp.userData.u && (tp.userData.u.uEmi.value = o.on ?? .1); for (const { e, p } of E) { e.scale.y = bl < .12 && o.blink !== false ? Math.max(.1, Math.abs(bl - .06) / .06) : 1; p.position.set(L[0] * .05, L[1] * .06, 0); } if (m) m.scale.y = 1 + (o.talk ?? 0) * .6 * Math.abs(Math.sin(t * 19)); });
}
/** White robot, about 1.9 tall. eyes: pose opts.sleep = flat dashes. */
export function robot({ purple = '#9a5be0' } = {}) {
  const g = new THREE.Group(), b = grp(g, [0, 0, 0]), white = toon('#f3f2fa'), cy = toon('#5fe6ea', { transparent: true, lit: 0, mottle: 0, emissive: .25 }); add(b, sphere(), white, [0, .45, 0], [.42, .44, .38]); add(b, tor(.1, .016), '#3a3a52', [0, .5, .375], 1, [-.1, 0, 0]); add(b, sphere(), toon(purple, { gloss: 1 }), [0, .5, .365], [.08, .08, .04]); add(b, cyl(.16, .2, .1), '#4a4d66', [0, .88, 0]);
  const h = grp(b, [0, .93, 0]); add(h, rbox(1.16, .82, .8, .2), white, [0, .42, 0]); add(h, rbox(.92, .56, .06, .07), toon('#2b303c', { gloss: .15 }), [0, .41, .39]); for (const k of [-1, 1]) { add(h, cyl(.13, .13, .1), '#8f9cc9', [k * .62, .42, 0], 1, [0, 0, Math.PI / 2]); add(h, cyl(.07, .07, .14), '#c9d0ea', [k * .64, .42, 0], 1, [0, 0, Math.PI / 2]); }
  add(h, cyl(.014, .014, .22), '#4a4d66', [0, .93, 0]); add(h, sphere(), toon(purple, { gloss: 1 }), [0, 1.07, 0], .065);
  const E = [-1, 1].map(k => add(h, sphere(), cy, [k * .21, .46, .425], [.075, .1, .012])), sm = add(h, tor(.1, .016, 2.2), cy, [0, .34, .425], 1, [0, 0, -Math.PI / 2 - 1.1]), ln = add(h, rbox(.2, .025, .012, .005), cy, [0, .25, .425]), A = [-1, 1].map(k => { const a = grp(b, [k * .36, .72, 0]); add(a, tube([[0, 0, 0], [k * .14, -.06, .02], [k * .3, .06, .05]], .03), '#4a4d66'); add(a, sphere(), white, [k * .34, .1, .05], .1); return a; });
  return done(g, (t, o = {}) => { const w = Math.sin(t * 3), bl = t % 2.7, shut = o.sleep || (o.blink !== false && bl < .1), L = o.look || [0, 0]; b.position.y = .03 + w * .02; h.rotation.set(-L[1] * .2, L[0] * .4, (o.tilt ?? 0) + Math.sin(t * 1.7) * .03); E.forEach((e, i) => { e.scale.set(shut ? .095 : .075, shut ? .014 : .1, .012); e.position.x = (i ? 1 : -1) * .21 + L[0] * .05; }); sm.visible = !shut; ln.visible = !!shut; sm.scale.y = 1 + (o.talk ?? 0) * Math.abs(Math.sin(t * 21)); A.forEach((a, i) => a.rotation.z = (i ? 1 : -1) * ((o.act === 'cheer' ? .9 + .3 * Math.sin(t * 14) : .1 + .12 * Math.sin(t * 3.3 + i)))); });
}
/** Ant, 1 long, walks toward +Z. */
export function ant({ color = '#8a3a22' } = {}) {
  const g = new THREE.Group(), b = grp(g, [0, .26, 0]), m = toon(color, { gloss: 1 }); add(b, sphere(), m, [0, .05, .42], [.14, .13, .15]); add(b, sphere(), m, [0, .02, .14], [.1, .1, .16]); add(b, sphere(), m, [0, .07, -.28], [.2, .19, .27]); for (const z of [-.2, -.33]) add(b, tor(1, .03), '#5f2415', [0, .07, z], [.19, .18, .3]);
  const L = []; for (const k of [-1, 1]) { add(b, sphere(), INK, [k * .09, .09, .51], .028); add(b, sphere(), m, [k * .035, -.03, .56], [.02, .02, .05]); add(b, tube([[k * .05, .14, .5], [k * .12, .34, .56], [k * .16, .3, .78]], .013), m); for (let i = 0; i < 3; i++) { const l = grp(b, [k * .07, .02, .24 - i * .11]); add(l, tube([[0, 0, 0], [k * .2, .16, (1 - i) * .1], [k * .34, -.24, (1 - i) * .24]], .019), m); L.push({ l, p: (i + (k > 0)) % 2 }); } }
  return done(g, (t, o = {}) => { const s = o.act === 'idle' ? 0 : 1; b.position.y = .26 + Math.abs(Math.sin(t * 20)) * .012 * s; for (const { l, p } of L) { const c = t * 20 + p * Math.PI; l.rotation.set(Math.max(0, Math.cos(c)) * -.1 * s, Math.sin(c) * .3 * s, 0); } });
}
/** Merge a posed figure into one geometry (vertex colours + aPart). Use with toon('#ffffff',{vertexColors:true,part:true}) in an InstancedMesh. */
export function bake(group) {
  group.updateMatrixWorld(true); const inv = group.matrixWorld.clone().invert(), out = []; let n = 0;
  (function walk(o) { if (!o.visible) return; if (o.isMesh && o.material.userData.u) { const s = o.geometry, c = new THREE.BufferGeometry(), N = s.attributes.position.count, k = o.material.color, col = new Float32Array(N * 3), part = new Float32Array(N).fill(n++); for (let i = 0; i < N; i++) k.toArray(col, i * 3);
      c.setAttribute('position', s.attributes.position.clone()); c.setAttribute('normal', s.attributes.normal.clone()); c.setAttribute('color', new THREE.BufferAttribute(col, 3)); c.setAttribute('aPart', new THREE.BufferAttribute(part, 1)); c.setIndex(s.index ? s.index.clone() : [...Array(N).keys()]); c.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); out.push(c); } o.children.forEach(walk); })(group);
  return mergeGeometries(out);
}
