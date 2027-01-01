// Starter episode. Copy it, rename it, replace the topic. Shows the house pattern: macro -> rip back -> swarm -> flash -> new set -> flash -> home -> loop.
// Topic here: counting to 1,000,000,000 at one number per second takes 31.7 years.
// Script: "If you count one number every second, how long would it take to reach 1 billion? No breaks, no sleep, from childhood all the way to old age. 31 whole years. So you better start now."
import { phrase } from '../lib/captions.js';           // with a voiceover use fromWords(words, lines) instead
import { track, frame } from '../lib/camera.js';
import { F, pop, popOut, drop, squash, ring, prog, ease, rnd, lerp } from '../lib/anim.js';
import { workbench, meadow } from '../lib/sets.js';
import { stopwatch, numberTile, questionCube, desk, checkmark, TILES } from '../lib/props.js';
import { boy } from '../lib/characters.js';
import { poof, sparkle, confetti, swarm, glow, pulse, whiteCut } from '../lib/fx.js';

const CUT1 = 4.4, CUT2 = 8.1, END = 11.2;
const DIAL = [0, 1.75, 2.35], HOME = frame(0, 0, DIAL, 540, 960, 2.2, 1.9);   // the first and last camera pose: this is what makes the reel loop

// ---- Shot 1: workbench. Macro on a stopwatch, rip back, a storm of numbers, the question ----
function question() {
  const W = workbench(), s = W.scene, watch = stopwatch(), cube = questionCube({ size: 2.6 }); watch.position.set(0, 0, 2);
  const light = glow({ at: [0, 3.5, -1], r: 7, color: '#e6ff3a', opacity: .5 });
  const shapes = [...TILES].map(c => numberTile(c).children[0]), N = 420;
  const tiles = swarm(shapes, N, (i, t, o) => {                               // one launch time per tile, position from age only
    const a = t - lerp(F(100), F(190), i / N); if (a < 0) return false; const k = 1 - Math.exp(-5 * a);
    o.p[0] = rnd(i, 1, -4, 4) * k; o.p[1] = Math.max(.3, 2 + rnd(i, 2, -1.5, 4.5) * k - 1.2 * a * a); o.p[2] = 2 + rnd(i, 3, 0, 7) * a;
    o.r[0] = i + a * rnd(i, 4, -5, 5); o.r[1] = i * 2 + a * rnd(i, 5, -5, 5); o.r[2] = i * 3; o.s = Math.min(1, a * 8);
  });
  s.add(watch, cube, light, tiles);
  const cam = track([HOME, { ...HOME, t: F(6) }, frame(F(50), -10, [0, 1.8, 2], 540, 1120, 11, 4), frame(F(185), 4, [0, 2, 2], 540, 1060, 13, 4.6, { ease: 'io' }), frame(F(228), 16, [0, 1.6, 4], 540, 1130, 11.5, 4.6), frame(CUT1, 20, [0, 1.6, 4], 540, 1130, 10.5, 4.5, { ease: 'lin' })], { creep: .0006 });
  return { scene: s, cam, update(t) {
    watch.userData.sweep(t % 1); tiles.userData.at(t); light.userData.on(.3 + .7 * pulse(t, F(98), F(200)));
    const q = pop(t, F(206), F(16)); cube.visible = q > .01; cube.scale.setScalar(Math.max(.01, q)); cube.position.set(0, .05, 4.2); cube.rotation.set(-.15, .35, ring(t, F(208), .09, 2.2, 7));
  } };
}

// ---- Shot 2: meadow. One clock drives sun, moon, seasons and age ----
function years() {
  const M = meadow(), s = M.scene, B = boy(), D = desk({ w: 2, d: .8, h: .86 }), puff = poof({ at: [0, 0, .6], t0: F(4), n: 7, size: .3, spread: 1.6 }); D.position.z = .62; s.add(B, D, puff);
  const cam = track([frame(0, 14, [0, 1.3, 0], 470, 1180, 14, 2.6, { fov: 36 }), frame(F(70), 4, [0, 1.3, 0], 500, 1150, 6.5, 2.2, { fov: 36 }), frame(F(130), -6, [0, 1.3, 0], 430, 1260, 15, 3.2, { fov: 36 }), frame(CUT2 - CUT1, -10, [0, 1.3, 0], 430, 1260, 13.5, 3, { fov: 36, ease: 'lin' })], { creep: .001 });
  return { scene: s, cam, update(t) {
    const go = Math.max(0, t - F(70)), day = (go / F(25)) % 1, age = ease.io(prog(t, F(115), F(75)));                 // 25 frames per day, as in the reference
    M.season(age < .35 ? 'summer' : age < .75 ? 'autumn' : 'winter'); M.sun(200 - 220 * Math.min(1, day * 1.6 + (go ? 0 : .35))); M.moon(200 - 220 * Math.max(0, day * 2 - 1)); M.night(go ? .6 * pulse(day, .5, .95, .15, .15) : 0);
    M.city(prog(t, F(125), F(20))); M.snow(t, age > .75 ? 1 : 0);
    B.userData.pose(t, { act: 'write', age, mood: t > F(170) ? 'surprised' : 'neutral', talk: 0, look: [0, -.2] }); puff.userData.at(t);
  } };
}

// ---- Shot 3: back home. The answer lands, then the crash push into frame 0 ----
function answer() {
  const W = workbench(), s = W.scene, watch = stopwatch(), tick = checkmark(); watch.position.set(0, 0, 2); tick.position.set(0, 4.1, 1.2);
  const star = sparkle({ at: [1.5, 5.6, 1.8], t0: F(26), r: 1.8 }), bits = confetti({ at: [0, 4.6, 1.5], t0: F(24) }), dust = poof({ at: [0, 0, 2.4], t0: F(13), n: 7, size: .35, spread: 1.8 }), light = glow({ at: [0, 4.5, -1], r: 6, color: '#e6ff3a', opacity: .5 });
  s.add(watch, tick, star, bits, dust, light); const L = END - CUT2;
  return { scene: s, cam: track([frame(0, -14, [0, 2.6, 2], 540, 1010, 14, 4.4), frame(F(132), -4, [0, 2.6, 2], 540, 1010, 12, 4.2, { ease: 'io' }), { ...HOME, t: L, ease: 'push' }], { shakes: [{ t: F(12), amp: .006 }] }), update(t) {
    watch.position.y = drop(t, F(5), 7, F(7), .05); squash(watch, .1 * pulse(t, F(12), F(17), F(1), F(3))); watch.userData.sweep((t + CUT2 - END + 1) % 1);
    const k = pop(t, F(22), F(14)) * popOut(t, F(126), F(8)); tick.visible = k > .01; tick.scale.setScalar(Math.max(.01, k * 1.1)); tick.userData.draw(prog(t, F(20), F(8)));
    light.userData.on(pulse(t, F(22), F(130))); star.userData.at(t); bits.userData.at(t); dust.userData.at(t);
  } };
}

export default {
  duration: 11.2,
  post: t => ({ flash: Math.max(whiteCut(t, CUT1), whiteCut(t, CUT2)) }),     // the set changes on the flash peak
  captions: [
    phrase('if you count', [0.1, 0.27, 0.35], 0.57),
    phrase('one number', [0.57, 0.7], 0.96),
    phrase('every *second*', [0.96, 1.16], 1.79),
    phrase('how long', [1.79, 1.9], 2.15),
    phrase('would it take', [2.15, 2.26, 2.33], 2.53),
    phrase('to reach *1 billion*', [2.53, 2.61, 2.82, 2.98], 3.7),
    phrase('no *breaks*', [4.5, 4.72], 5.22),
    phrase('no *sleep*', [5.22, 5.44], 6.01),
    phrase('from *childhood*', [6.01, 6.15], 6.67),
    phrase('all the way', [6.67, 6.84, 6.92], 7.03),
    phrase('to *old age*', [7.03, 7.11, 7.38], 8.08),
    phrase('*31 whole years*', [8.3, 8.78, 9.04], 9.77),
    phrase('so you better', [9.77, 9.99, 10.08], 10.26),
    phrase('*start now*', [10.26, 10.49], 11.09),
  ],
  shots: [{ start: 0, build: question }, { start: CUT1, build: years }, { start: CUT2, build: answer }],
};
