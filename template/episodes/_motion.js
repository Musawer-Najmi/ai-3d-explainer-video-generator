// Moving props in action, one per second: candle, chip car, knot to check mark, factory, card stream, gauge and lever. Preview to see how each setter behaves.
import { workbench } from '../lib/sets.js'; import { candle, chipCar, knot, factory, gauge, lever, card, gpu } from '../lib/props.js'; import { stream, swarm } from '../lib/fx.js'; import { track, orbit } from '../lib/camera.js'; import { clamp } from '../lib/anim.js';
const show = (i, make, y = 1.5, d = 11) => ({ start: i, build() { const W = workbench(), [o, up] = make(); W.scene.add(...[o].flat()); return { scene: W.scene, update: up, cam: track([{ t: 0, pos: orbit([0, y, 1], 12, 14, d), look: [0, y, 1], fov: 40 }, { t: 1, pos: orbit([0, y, 1], -4, 14, d), look: [0, y, 1], ease: 'io' }]) }; } });
export default { duration: 6, shots: [
  show(0, () => { const c = candle(); c.scale.setScalar(1.6); c.position.z = 2; return [c, t => { c.userData.burn(t); c.userData.flame(clamp(t * 4), t); }]; }),
  show(1, () => { const c = chipCar(); c.position.set(0, 0, 2); return [c, t => { c.position.x = -2 + 4 * t; c.rotation.y = .6; c.userData.flames(.4 + t, t); c.userData.drive(t * 12); }]; }, 1, 9),
  show(2, () => { const k = knot(); k.position.z = 2; return [k, t => k.userData.set(t, clamp((t - .5) * 3))]; }, 2.5),
  show(3, () => { const f = factory(), g = gpu({ lying: true }); g.position.y = f.userData.roof; return [[f, g], t => { f.userData.spin(t * 3); f.userData.chimneys(clamp(t * 2)); f.userData.belts(clamp(t * 2 - .4)); }]; }, 3.5, 17),
  show(4, () => { const s = swarm([card({ solved: true }).children[0]], 120, stream({ from: [-3, 1, 1], to: [3, .5, 3], rate: 120, dur: .9, n: 120 })); return [s, t => s.userData.at(t)]; }),
  show(5, () => { const g = gauge(), l = lever(); g.position.x = 1.2; l.position.set(-2, 0, 2.5); return [[g, l], t => { g.userData.set(t); l.userData.pull(t * 2 - 1); }]; }, 2),
] };
