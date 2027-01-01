// Keyframed camera. One continuous rig per shot: pos + look + roll + fov, plus drift, shake, and focus.
import { ease, clamp, lerp, noise } from './anim.js';
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** track([{t,pos,look,fov,roll,focus,aperture,ease,blur}]) -> t => camera state. `ease` shapes the move INTO that key. Omitted fields carry forward, except blur (0..1, default 1): set blur: 0 to keep a tilt or orbit sharp, as the reference does. */
export function track(keys, { drift = .004, driftHz = .35, seed = 1, shakes = [], creep = 0, rollCreep = 0 } = {}) {
  let prev = { pos: [0, 2, 8], look: [0, 1, 0], fov: 32, roll: 0, focus: null, aperture: 0 };
  const K = keys.map(k => prev = { ...prev, ease: 'cam', ...k });
  return t => {
    let i = 0; while (i < K.length - 1 && t >= K[i + 1].t) i++;
    const a = K[i], b = K[Math.min(i + 1, K.length - 1)];
    const e = typeof b.ease === 'function' ? b.ease : ease[b.ease];
    const k = a === b ? 0 : e(clamp((t - a.t) / (b.t - a.t)));
    const look = mix3(a.look, b.look, k), oa = a.pos.map((v, j) => v - a.look[j]), ob = b.pos.map((v, j) => v - b.look[j]), la = Math.hypot(...oa), lb = Math.hypot(...ob);
    const dir = mix3(oa.map(v => v / la), ob.map(v => v / lb), k); let D = la * (lb / la) ** k / (Math.hypot(...dir) || 1); // distance moves on a log scale, so zoom speed looks even
    D *= Math.exp(-creep * 60 * t); // holds never stop: creep .0015 = 0.15 % zoom per frame, rollCreep .15 = degrees per frame
    const s = { pos: look.map((v, j) => v + dir[j] * D), look, fov: lerp(a.fov, b.fov, k), roll: lerp(a.roll, b.roll, k) + rollCreep * 60 * t, aperture: lerp(a.aperture, b.aperture, k), motionBlur: keys[Math.min(i + 1, K.length - 1)].blur ?? 1 };
    const dist = Math.hypot(...s.pos.map((v, j) => v - s.look[j])); 
    s.focus = lerp(a.focus ?? dist, b.focus ?? dist, k);
    for (let j = 0; j < 3; j++) { s.pos[j] += noise(t * driftHz, seed + j) * drift * dist; s.look[j] += noise(t * driftHz * 1.3, seed + 5 + j) * drift * .4 * dist; }
    for (const q of shakes) { // impact shake, fitted to 19 landings in the reference: jumps on the hit, swings with a 9-frame period, halves every 10 frames. amp .005 = 13 px (normal), .017 = 45 px (biggest)
      const d = t - q.t, A = q.amp ?? .005; if (d < 0 || d > .8) continue; const e = Math.exp(-4.2 * d) * (1 - d / .8), w = 41.9 * d;
      s.look[0] += A * dist * e * Math.cos(w); s.look[1] += A * dist * e * Math.cos(w + .9); s.roll += A * 130 * e * Math.cos(w + .4); }
    return s;
  };
}
/** Orbit helper: position from target, yaw, pitch (deg) and distance. Use it to write keys. */
export const orbit = (look, yaw, pitch, d) => { const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180; return [look[0] + Math.sin(y) * Math.cos(p) * d, look[1] + Math.sin(p) * d, look[2] + Math.cos(y) * Math.cos(p) * d]; };
/** A track() key that puts world point P at pixel (px,py) of the 1080x1920 frame. dist = distance, yaw in degrees (+ = camera to the right), height = lens height.
 *  Example: frame(1.2, -12, [0,3,0], 540, 900, 15, 4.5, { roll: 2 }) */
export const frame = (t, yaw, P, px, py, dist, height, o = {}) => {
  const fov = o.fov ?? 40, f = 960 / Math.tan(fov / 2 * Math.PI / 180), a = yaw * Math.PI / 180, s = Math.sin(a), c = Math.cos(a), lat = (px - 540) / f * dist, x = P[0] - lat * c + dist * s, z = P[2] + lat * s + dist * c;
  return { t, pos: [x, height, z], look: [x - dist * s, P[1] + (py - 960) / f * dist, z - dist * c], ...o, fov };
};
