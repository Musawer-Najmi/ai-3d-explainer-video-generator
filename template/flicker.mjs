// Finds small spots that appear for one frame and vanish again: node flicker.mjs video.mp4
// Two surfaces in exactly the same plane cause this (black scribbles on shelf joints, box lids). Whole-picture averages do not show it.
// Moving things are listed too: look at the worst spots in full-size frames before you change anything.
import { spawn } from 'node:child_process';
const file = process.argv[2], W = 540, H = 960, B = 12, NX = W / B, NY = H / B, cells = new Map(); if (!file) { console.error('usage: node flicker.mjs video.mp4'); process.exit(1); }
let hold = Buffer.alloc(0), a, b, n = 0, events = 0;
const look = c => {
  if (a) for (let Y = 0; Y < NY; Y++) for (let X = 0; X < NX; X++) {
    let s = 0; for (let y = Y * B; y < Y * B + B; y++) for (let i = y * W + X * B, e = i + B; i < e; i++) { const p = b[i] - a[i], q = b[i] - c[i]; if (p * q > 0) s += Math.min(Math.abs(p), Math.abs(q)); }
    if (s / (B * B) > 25) { events++; const k = `${X * B * 2},${Y * B * 2}`, v = cells.get(k) || { n: 0, frame: n - 1 }; v.n++; cells.set(k, v); }
  }
  a = b; b = c; n++;
};
const p = spawn('ffmpeg', ['-v', 'error', '-i', file, '-an', '-vf', `scale=${W}:${H}`, '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
p.stdout.on('data', d => { hold = Buffer.concat([hold, d]); while (hold.length >= W * H) { look(Buffer.from(hold.subarray(0, W * H))); hold = hold.subarray(W * H); } });
p.on('close', code => { if (code || !n) { console.error('could not read ' + file); process.exit(1); }
  console.log(`${n} frames, ${events} events in ${cells.size} spots`); for (const [k, v] of [...cells].sort((x, y) => y[1].n - x[1].n).slice(0, 12)) console.log(`x,y ${k} (of 1080x1920): ${v.n} times, first on frame ${v.frame}`); });
