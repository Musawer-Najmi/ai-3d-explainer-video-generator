#!/usr/bin/env node
// Built-in bed: --bed phonk (default, hard edit beat) or --bed pad (what the reference reel measures as), or your own --music. + optional --vo with ducking + synthesised SFX cues -> mastered WAV.
// node make_audio.mjs --cues cues.json --dur 79.8 [--bpm 130] [--music x.mp3] [--vo vo.wav] [--under 18 = quieter music, default 12] --out audio.wav
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const SR = 48000, TAU = Math.PI * 2;
const TARGET_LUFS = -14, MAX_TP = -1;
const VO_LUFS = -16;

const die = (m) => { console.error('error: ' + m); process.exit(1); };
const { values: a } = parseArgs({ options: Object.fromEntries(
  ['cues', 'dur', 'bpm', 'bed', 'music', 'vo', 'under', 'out'].map((k) => [k, { type: 'string' }])) });
const DUR = Number(a.dur), BPM = Number(a.bpm ?? 130);
const BED_UNDER_VO = Number(a.under ?? 12); // dB in pauses; the sidechain takes it further down while the voice speaks
if (!a.cues || !a.out) die('--cues, --dur and --out are required');
if (!(DUR >= 1 && DUR <= 1800)) die('--dur must be 1 to 1800 seconds');
if (!['phonk', 'pad'].includes(a.bed ?? 'phonk')) die('--bed must be phonk or pad');
if (!(BED_UNDER_VO >= 0 && BED_UNDER_VO <= 40)) die('--under must be 0 to 40 (dB)');
if (!(BPM >= 60 && BPM <= 220)) die('--bpm must be 60 to 220');
for (const k of ['cues', 'music', 'vo']) {
  if (a[k] && !existsSync(a[k])) die(`--${k} file not found: ${a[k]}`);
  if (a[k] && resolve(a[k]) === resolve(a.out)) die(`--out would overwrite --${k}`);
}
const N = Math.round(DUR * SR);

// ---------- DSP helpers ----------
const rng = (s) => () => { // mulberry32: same seed, same noise
  s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (((t ^ (t >>> 14)) >>> 0) / 2147483648) - 1;
};
const make = (sec, f) => Float32Array.from({ length: Math.round(sec * SR) }, (_, i) => f(i / SR));
// state-variable filter, cutoff may be a function of time
const filt = (x, type, fc, q = 0.8) => {
  let lo = 0, bp = 0;
  return x.map((v, i) => {
    const g = Math.tan(Math.PI * Math.min(typeof fc === 'function' ? fc(i / SR) : fc, SR * 0.45) / SR), k = 1 / q;
    const hi = (v - (g + k) * bp - lo) / (1 + g * (g + k));
    const b = g * hi + bp; bp = g * hi + b; const l = g * b + lo; lo = g * b + l;
    return type === 'lp' ? l : type === 'bp' ? b * k : hi;
  });
};
const sweep = (sec, f, env) => { let p = 0; return make(sec, (t) => { p += f(t) / SR; return Math.sin(TAU * p) * env(t); }); };
const noise = (sec, seed) => { const r = rng(seed); return make(sec, r); };
const shape = (x, env) => x.map((v, i) => v * env(i / SR));
const sum = (...xs) => xs.reduce((o, x) => { x.forEach((v, i) => { o[i] += v; }); return o; }, new Float32Array(Math.max(...xs.map((x) => x.length))));
const norm = (x, peak = 1) => { const m = x.reduce((p, v) => Math.max(p, Math.abs(v)), 1e-9); return x.map((v) => (v / m) * peak); };
const stereo = () => [new Float32Array(N), new Float32Array(N)];
// pan: -1..1, or [from, to] for a moving sound
const put = ([L, R], x, at, gain = 1, pan = 0) => {
  const s = Math.round(at * SR), [p0, p1] = Array.isArray(pan) ? pan : [pan, pan];
  for (let i = Math.max(0, -s); i < x.length && s + i < N; i++) {
    const th = ((p0 + (p1 - p0) * (i / x.length) + 1) * Math.PI) / 4;
    L[s + i] += x[i] * gain * Math.cos(th) * Math.SQRT2; R[s + i] += x[i] * gain * Math.sin(th) * Math.SQRT2;
  }
};

// ---------- default bed: original 8-bar loop in F minor ----------
function phonkBed() {
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), step = 60 / BPM / 4;
  const kick = norm(sum(sweep(0.3, (t) => 46 + 150 * Math.exp(-t / 0.025), (t) => Math.exp(-t / 0.11)),
    shape(filt(noise(0.01, 1), 'hp', 2000), () => 0.3)).map((v) => Math.tanh(v * 2.5)));
  const clap = norm(shape(filt(noise(0.22, 2), 'bp', 1700, 1),
    (t) => (t < 0.03 ? Math.exp(-(t % 0.01) / 0.004) : Math.exp(-(t - 0.03) / 0.06))));
  const hat = norm(shape(filt(noise(0.05, 3), 'hp', 8000), (t) => Math.exp(-t / 0.012)));
  const open = norm(shape(filt(noise(0.2, 4), 'hp', 7000), (t) => Math.exp(-t / 0.07)));
  const bell = (m) => norm(filt(make(0.32, (t) => (Math.sign(Math.sin(TAU * hz(m) * t)) + 0.8 * Math.sign(Math.sin(TAU * hz(m) * 1.504 * t)))
    * Math.exp(-t / 0.085) * Math.min(1, t / 0.001)), 'bp', hz(m) * 1.8, 1.1));
  const bells = new Map();
  const KICK = [0, 3, 6, 10, 13], ROOT = [29, 29, 32, 28, 29, 29, 34, 28]; // F F Ab E / F F Bb E
  const BASS = [[0, 3, 0], [3, 3, 0], [6, 4, 12], [10, 3, 0], [13, 3, 7]]; // step, length, semitones
  const MEL = [[[0, 65], [2, 65], [3, 72], [6, 68], [8, 65], [11, 63], [14, 64]], [[0, 65], [3, 68], [4, 70], [7, 68], [10, 73], [12, 72], [14, 68]]];
  const drums = stereo(), tone = stereo(), kicks = [];
  let from = 29;
  for (let bar = 0; bar * 16 * step < DUR; bar++) {
    const t0 = bar * 16 * step, b = bar % 8, drop = (s) => b === 7 && s >= 12; // one-beat gap before the loop restarts
    for (const s of KICK) if (!drop(s)) { put(drums, kick, t0 + s * step, 0.95); kicks.push(t0 + s * step); }
    for (const s of [4, 12]) if (!drop(s)) put(drums, clap, t0 + s * step, 0.5);
    for (let s = 0; s < 16; s++) if (!drop(s)) put(drums, s % 8 === 6 ? open : hat, t0 + s * step, s % 2 ? 0.1 : 0.18, s % 2 ? 0.35 : -0.35);
    for (const [s, len, semi] of BASS) if (!drop(s)) {
      const to = ROOT[b] + semi, f0 = hz(from), f1 = hz(to), d = len * step; from = to;
      put(tone, sweep(d, (t) => f1 * (f0 / f1) ** Math.exp(-t / 0.035), (t) => Math.min(1, t / 0.004, (d - t) / 0.012) * Math.exp(-t / 0.5))
        .map((v) => Math.tanh(v * 2.8)), t0 + s * step, 0.5);
    }
    for (const [s, m] of MEL[bar % 2]) {
      const n = m + (b % 4 === 3 ? -1 : 0); if (!bells.has(n)) bells.set(n, bell(n));
      put(tone, bells.get(n), t0 + s * step, 0.34, -0.15); put(tone, bells.get(n), t0 + (s + 3) * step, 0.1, 0.7);
    }
  }
  const pump = new Float32Array(N).fill(1); // side-chain feel: bass and bells dip on every kick
  for (const k of kicks) { const s = Math.round(k * SR); for (let i = 0; i < 0.3 * SR && s + i < N; i++) pump[s + i] = Math.min(pump[s + i], 1 - 0.75 * Math.exp(-i / SR / 0.07)); }
  return drums.map((d, c) => d.map((v, i) => Math.tanh((v + tone[c][i] * pump[i]) * 1.3) * 0.8));
}

// ---------- pad bed: original soft loop in D# minor, no drums, energy at 200-1500 Hz ----------
function padBed() {
  const hz = (m) => 440 * 2 ** ((m - 69) / 12), out = stereo(), bar = 4;
  const CH = [[51, 58, 66, 70], [47, 59, 66, 70], [54, 58, 66, 73], [49, 61, 65, 70]];
  const notes = new Map();
  for (let b = 0; b * bar < DUR; b++) CH[b % 4].forEach((m, k) => {
    if (!notes.has(m)) { const f = hz(m), d = bar + 1.2;
      notes.set(m, [-1, 1].map((side) => norm(filt(make(d, (t) => { let v = 0; for (const c of [0.996, 1.003]) { const x = (f * (c + side * 0.0012) * t) % 1; v += 2 * x - 1; } return v * Math.min(1, t / 0.5, (d - t) / 1.2); }), 'lp', (t) => 750 + 350 * Math.sin(t * 1.3 + k), 0.9)))); }
    notes.get(m).forEach((x, i) => put(out, x, b * bar, k ? 0.2 : 0.12, i ? 0.7 : -0.7));
  });
  return out;
}
// Tape-stops: {"t":26.6,"sfx":"tapestop","len":1.0} slows the bed to a halt, leaves len seconds without music, restarts the clip from its top.
function tapeStops(bed, cues) {
  const stops = cues.filter((c) => c.sfx === 'tapestop').sort((x, y) => x.t - y.t), D = 0.35 * SR; if (!stops.length) return bed;
  const out = stereo(); let pos = 0, k = 0, hold = -1;
  for (let i = 0; i < N; i++) {
    const c = stops[k], s = c ? Math.round(c.t * SR) : Infinity; if (i < hold) continue;
    const q = i < s ? 0 : (i - s) / D; if (q >= 1) { hold = s + Math.round(Math.max(0.4, c.len ?? 1) * SR); pos = 0; k++; continue; }
    const j = Math.floor(pos), f = pos - j; for (let ch = 0; ch < 2; ch++) out[ch][i] = ((bed[ch][j] ?? 0) * (1 - f) + (bed[ch][j + 1] ?? 0) * f) * (1 - q ** 3);
    pos += (1 - q) ** 1.5;
  }
  return out;
}
const readWav = (file) => { const b = readFileSync(file), at = b.indexOf('data', 12, 'latin1') + 8, out = stereo(); for (let i = 0; i < N && at + i * 8 + 8 <= b.length; i++) { out[0][i] = b.readFloatLE(at + i * 8); out[1][i] = b.readFloatLE(at + i * 8 + 4); } return out; };

// ---------- SFX. `lead` = seconds before the cue time at which the sound starts ----------
const SFX = {
  whoosh: (s) => ({ lead: 0.24, pan: s % 2 ? [-0.8, 0.8] : [0.8, -0.8], x: shape(filt(noise(0.48, s), 'bp', (t) => 350 + 3200 * Math.sin((Math.PI * t) / 0.48) ** 2, 1.2), (t) => Math.sin((Math.PI * t) / 0.48) ** 2) }),
  riser: (s) => ({ lead: 0.8, pan: [-0.5, 0.5], x: shape(filt(noise(0.8, s), 'bp', (t) => 300 * 20 ** (t / 0.8), 2), (t) => (t / 0.8) ** 2 * Math.min(1, (0.8 - t) / 0.01)) }),
  pop: () => ({ x: sweep(0.09, (t) => 320 + 7000 * t, (t) => Math.min(1, t / 0.002) * Math.exp(-t / 0.022)) }),
  impact: (s) => ({ x: sum(sweep(0.7, (t) => 36 + 75 * Math.exp(-t / 0.05), (t) => Math.exp(-t / 0.18)), shape(filt(noise(0.25, s), 'lp', 900), (t) => 0.6 * Math.exp(-t / 0.04))) }),
  ding: () => ({ x: sum(...[[1318.5, 1, 0.35], [2637, 0.45, 0.2], [3640, 0.25, 0.1]].map(([f, g, d]) => sweep(1, () => f, (t) => g * Math.min(1, t / 0.001) * Math.exp(-t / d)))) }),
  poof: (s) => ({ x: shape(filt(noise(0.35, s), 'lp', (t) => 250 + 2600 * Math.exp(-t / 0.07)), (t) => Math.min(1, t / 0.008) * Math.exp(-t / 0.08)) }),
  tick: (s) => ({ x: shape(filt(noise(0.03, s), 'bp', 4200, 2), (t) => Math.exp(-t / 0.004)) }),
  swarm: (s) => { // a second of small pops that gets denser
    const r = rng(s), x = new Float32Array(1.1 * SR);
    for (let i = 0; i < 45; i++) {
      const at = Math.round(Math.sqrt((r() + 1) / 2) * SR), f = 700 + 600 * (r() + 1);
      sweep(0.05, (t) => f + 5000 * t, (t) => Math.min(1, t / 0.002) * Math.exp(-t / 0.012)).forEach((v, j) => { x[at + j] += v * 0.5; });
    }
    return { x };
  },
};
function sfxStem() {
  let cues; try { cues = JSON.parse(readFileSync(a.cues, 'utf8')); } catch (e) { die(`--cues is not valid JSON: ${e.message}`); }
  if (!Array.isArray(cues)) die('--cues must be a JSON array');
  const out = stereo();
  cues.forEach((c, i) => {
    if (!Number.isFinite(c?.t) || c.t < 0) die(`cue ${i}: "t" must be a number >= 0`);
    if (c.sfx === 'tapestop') return;
    if (!Object.hasOwn(SFX, c.sfx)) die(`cue ${i}: unknown sfx "${c.sfx}" (use ${Object.keys(SFX).join(', ')})`);
    if (!Number.isFinite(c.gain ?? 1)) die(`cue ${i}: "gain" must be a number`);
    if (c.t >= DUR) return console.warn(`warning: cue ${i} at ${c.t}s is past --dur, skipped`);
    const { x, lead = 0, pan = 0 } = SFX[c.sfx](1000 + i);
    put(out, norm(x, 0.35), c.t - lead, c.gain ?? 1, pan);
  });
  return [out, cues];
}

// ---------- ffmpeg ----------
const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostdin', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.error) throw new Error('cannot run ffmpeg (is it on PATH?): ' + r.error.message);
  if (r.status) throw new Error('ffmpeg failed:\n' + r.stderr.slice(-1500));
  return r.stderr;
};
const meter = (f) => {
  const s = ff(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).split('Summary:').pop();
  const num = (re) => Number(s.match(re)?.[1].replace('inf', 'Infinity') ?? NaN);
  return { I: num(/I:\s+(-?[\d.]+|-inf) LUFS/), TP: num(/Peak:\s+(-?[\d.]+|-inf) dBFS/) };
};
const writeWav = (file, [L, R]) => { // 32-bit float stereo
  const h = Buffer.alloc(44), d = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { d[2 * i] = L[i]; d[2 * i + 1] = R[i]; }
  h.write('RIFF', 0); h.writeUInt32LE(36 + d.byteLength, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16);
  h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28);
  h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(d.byteLength, 40);
  writeFileSync(file, Buffer.concat([h, Buffer.from(d.buffer)]));
};

const dir = mkdtempSync(join(tmpdir(), 'reel-audio-'));
try {
  const T = (n) => join(dir, n), WAV = ['-ar', SR, '-ac', 2, '-c:a', 'pcm_f32le'].map(String);
  const fit = `aresample=${SR},aformat=channel_layouts=stereo,apad,atrim=end_sample=${N}`; // exact length
  const load = (src, dst, loop) => ff([...(loop ? ['-stream_loop', '-1'] : []), '-i', src, '-map', '0:a:0', '-af', fit, ...WAV, dst]);
  const gainTo = (f, lufs, name) => { const { I } = meter(f); if (!(I > -60)) throw new Error(`${name} is silent`); return lufs - I; };

  const [fx, cues] = sfxStem(), count = cues.length; let music;
  if (a.music) { load(a.music, T('raw.wav'), true); music = readWav(T('raw.wav')); } else music = a.bed === 'pad' ? padBed() : phonkBed();
  writeWav(T('bed.wav'), tapeStops(music, cues)); writeWav(T('sfx.wav'), fx);
  const bedLufs = a.vo ? VO_LUFS - BED_UNDER_VO : TARGET_LUFS - 2;
  const bed = `[0:a]volume=${gainTo(T('bed.wav'), bedLufs, 'music')}dB`;
  if (a.vo) {
    load(a.vo, T('vo.wav'), false);
    ff(['-i', T('bed.wav'), '-i', T('sfx.wav'), '-i', T('vo.wav'), '-filter_complex',
      `${bed}[b];[2:a]volume=${gainTo(T('vo.wav'), VO_LUFS, 'voiceover')}dB,asplit[v][k];` +
      '[b][k]sidechaincompress=threshold=0.03:ratio=1.7:attack=15:release=250[d];[d][1:a][v]amix=inputs=3:normalize=0[o]',
      '-map', '[o]', ...WAV, T('mix.wav')]);
  } else ff(['-i', T('bed.wav'), '-i', T('sfx.wav'), '-filter_complex', `${bed}[b];[b][1:a]amix=inputs=2:normalize=0[o]`, '-map', '[o]', ...WAV, T('mix.wav')]);

  // Master: gain into a 4x-oversampled limiter; repeat because limiting takes loudness away.
  let gain = gainTo(T('mix.wav'), TARGET_LUFS, 'mix'), m;
  for (let i = 0; i < 6; i++) {
    ff(['-i', T('mix.wav'), '-af', `aresample=${SR * 4},volume=${gain}dB,alimiter=limit=0.84:attack=3:release=60:level=disabled,aresample=${SR},` +
      `afade=t=in:d=0.005,afade=t=out:st=${DUR - 0.01}:d=0.01,apad,atrim=end_sample=${N}`, '-c:a', 'pcm_s16le', '-bitexact', T('out.wav')]);
    m = meter(T('out.wav')); if (Math.abs(m.I - TARGET_LUFS) <= 0.2) break;
    gain += TARGET_LUFS - m.I;
  }
  copyFileSync(T('out.wav'), a.out);
  console.log(`${a.out}: ${(N / SR).toFixed(3)} s, ${m.I} LUFS, ${m.TP} dBTP, ${count} cues, bed ${a.music ? 'from --music' : a.bed === 'pad' ? 'pad' : `phonk ${BPM} BPM`}`);
  if (Math.abs(m.I - TARGET_LUFS) > 1 || !(m.TP <= MAX_TP)) { console.error('error: the master missed -14 LUFS +/-1 or -1 dBTP'); process.exitCode = 1; }
} catch (e) { console.error('error: ' + e.message); process.exitCode = 1; } finally { rmSync(dir, { recursive: true, force: true }); }
