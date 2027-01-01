// Contact sheet of every set: one second each. node compare.mjs _sets --times .5 --offset <ref - .5>
import * as sets from '../lib/sets.js';
const list = [
  ['workbench', s => s.mood('day'), { pos: [-.6, 3.9, 12.6], look: [-.1, 3, 0], fov: 50 }],
  ['workbench', s => s.mood('evening'), { pos: [-1.5, 3.4, 12], look: [-1.2, 3.2, 0], fov: 58 }],
  ['workbench', s => { s.mood('purple'); s.beam(1); }, { pos: [0, 4.6, 13], look: [0, 1.8, 0], fov: 50 }],
  ['meadow', s => s.season('summer'), { pos: [.4, 2.2, 11], look: [.1, 2.3, 0], fov: 50 }],
  ['meadow', s => { s.night(1); s.moon(118); }, { pos: [1, 2.9, 12], look: [1, 2.6, 0], fov: 52 }],
  ['meadow', s => { s.season('autumn'); s.city(1); s.sun(100); }, { pos: [1, 2.9, 12], look: [1, 2.9, 0], fov: 52 }],
  ['meadow', s => { s.season('winter'); s.snow(.5); }, { pos: [1, 2.9, 12], look: [1, 2.9, 0], fov: 52 }],
  ['examHall', s => { s.platform(0); }, { pos: [-1.9, 7.6, 16.5], look: [-.8, 5.9, 6.4], fov: 74 }],
  ['circuitPlain', s => s.lit((i, x, z) => +(Math.hypot(x, z) < 3)), { pos: [-.5, 1.25, 2.9], look: [.05, .55, 0], fov: 46 }],
  ['circuitPlain', s => s.lit(() => 1), { pos: [-3, 5, 9], look: [1, .2, -3], fov: 48 }],
  ['neonGrid', s => s.update(1), { pos: [0, 3.6, 10], look: [0, 3.6, 0], fov: 50 }],
  ['skyStack', s => { s.climb(.5); s.clouds(1, 0); s.streaks(1, 1); }, { pos: [0, 3, 13], look: [0, 3.4, 0], fov: 46 }],
  ['skyStack', s => { s.climb(1); s.clouds(0, 0); }, { pos: [0, 3, 13], look: [0, 3.4, 0], fov: 46 }],
  ['skyStack', () => {}, { pos: [0, 3, 13], look: [0, 3.4, 0], fov: 46 }, { mode: 'purple' }],
  ['pixelScreen', s => s.update(1), null],
].filter(l => sets[l[0]]);
export default { duration: 20, captions: [], shots: list.map(([n, f, c, opt], i) => ({ start: i, build() { const s = sets[n](...(opt ? [opt] : [])); f(s); return { scene: s.scene, update: lt => s.update?.(lt), cam: () => c ? { roll: 0, aperture: 0, focus: 10, ...c } : s.cam() }; } })) };
