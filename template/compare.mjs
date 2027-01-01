// Ours (left) against the reference (right) at the same moments.
// node compare.mjs <episode> --times 0.5,1.2,3 [--offset 56] [--ref ../ref/reference.mp4] [--out compare.jpg]
// reference time = episode time + offset
import { execFileSync as x } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), v = process.argv.slice(2), g = (k, d) => { const i = v.indexOf('--' + k); return i < 0 ? d : v[i + 1]; };
const ep = v[0], T = g('times', '0.5').split(',').map(Number), off = +g('offset', 0), ref = g('ref', path.join(here, '../ref/reference.mp4')), out = path.resolve(g('out', 'compare.jpg'));
const d = fs.mkdtempSync(path.join(os.tmpdir(), 'cmp-')); x('node', [path.join(here, 'render.mjs'), ep, '--stills', T.join(','), '--out', d, '--scale', '.6667'], { stdio: 'inherit' });
T.forEach((t, i) => x('ffmpeg', ['-v', 'error', '-y', '-i', path.join(d, `t${t.toFixed(3)}.jpg`), '-ss', String(t + off), '-i', ref, '-frames:v', '1', '-filter_complex', '[0]scale=450:800[a];[1]scale=450:800[b];[a][b]hstack,pad=iw+12:ih:0:0:white', path.join(d, `p${i}.jpg`)]));
x('ffmpeg', ['-v', 'error', '-y', ...T.flatMap((_, i) => ['-i', path.join(d, `p${i}.jpg`)]), ...(T.length > 1 ? ['-filter_complex', `hstack=${T.length}`] : []), out]); fs.rmSync(d, { recursive: true, force: true }); console.log(out);
