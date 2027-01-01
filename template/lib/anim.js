// Pure functions of time. Nothing here keeps state, so any frame can be rendered on its own.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, d) => clamp((t - a) / d);                  // 0..1 from time a over d seconds
export const F = n => n / 60;                                         // frames to seconds
export const ease = {
  lin: x => x, in2: x => x * x, in3: x => x ** 3, in4: x => x ** 4, out2: x => 1 - (1 - x) ** 2, out3: x => 1 - (1 - x) ** 3, out4: x => 1 - (1 - x) ** 4, out5: x => 1 - (1 - x) ** 5,
  io: x => x * x * (3 - 2 * x), io3: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, io5: x => x < .5 ? 16 * x ** 5 : 1 - (-2 * x + 2) ** 5 / 2,
  expo: x => x >= 1 ? 1 : 1 - 2 ** (-10 * x), ioExpo: x => x <= 0 ? 0 : x >= 1 ? 1 : x < .5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2,
  /** Measured reference camera move: peaks early (1/k of the way), long exponential settle, no overshoot. */
  cam: x => x >= 1 ? 1 : (1 - (1 + 7 * x) * Math.exp(-7 * x)) / (1 - 8 * Math.exp(-7)),
  /** Hero push-in, sampled from reference frames 4738-4778 (x7.8 zoom in about 0.7 s). Use with track(). */
  push: x => { const T = [0,0.013,0.030,0.061,0.088,0.120,0.199,0.315,0.437,0.552,0.650,0.732,0.799,0.853,0.895,0.928,0.953,0.973,0.988,0.996,1.000], i = clamp(x) * (T.length - 1), j = Math.min(T.length - 2, Math.floor(i)); return lerp(T[j], T[j + 1], i - j); },
  settle: x => (1 - Math.exp(-6 * x)) / (1 - Math.exp(-6)),
  back: (x, s = 1.70158) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
};
export const hash = (i, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7 + 17.13) * 43758.5453; return x - Math.floor(x); };
export const rnd = (i, s, a, b) => a + (b - a) * hash(i, s);
export const noise = (t, s = 0) => { const i = Math.floor(t), f = ease.io(t - i); return lerp(hash(i, s), hash(i + 1, s), f) * 2 - 1; };
/** Scale for an object popping in at t0: 0 -> overshoot -> 1. */
export const pop = (t, t0 = 0, d = .3, over = 1.9) => t <= t0 ? 0 : t >= t0 + d ? 1 : Math.max(0, ease.back(prog(t, t0, d), over));
export const popOut = (t, t0, d = .15) => 1 - ease.in3(prog(t, t0, d));
/** Damped wobble after an impact: add to rotation or squash. */
export const ring = (t, t0, amp = 1, freq = 5, decay = 9) => t < t0 ? 0 : amp * Math.exp(-decay * (t - t0)) * Math.sin((t - t0) * freq * Math.PI * 2);
/** Volume-preserving squash: k>0 flattens, k<0 stretches. */
export const squash = (obj, k, base = 1) => { const y = Math.max(.05, 1 - k); obj.scale.set(base / Math.sqrt(y), base * y, base / Math.sqrt(y)); };
/** Fall from height h landing at t0+d, then bounces. Returns height above rest. */
export const drop = (t, t0, h, d = .2, bounce = .12) => { if (t < t0) return h; const x = (t - t0) / d; if (x < 1) return h * (1 - x * x); const y = (x - 1) / .9; return y < 1 ? h * bounce * 4 * y * (1 - y) : 0; };
/** Ballistic arc position for particles. */
export const arc = (p, v, t, g = 9.8) => [p[0] + v[0] * t, p[1] + v[1] * t - g * t * t / 2, p[2] + v[2] * t];
