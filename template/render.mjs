// node render.mjs <episode> --out out.mp4 [--from s --to s --scale .5 --samples 4 --fps 30 --audio a.wav --jobs 2]
// node render.mjs <episode> --stills 1.5,4,9.2 --out stills/   |   node render.mjs --serve   (preview at http://localhost:5190/?ep=TEMPLATE)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.dirname(fileURLToPath(import.meta.url)), av = process.argv.slice(2), A = {}; let ep = 'TEMPLATE';
for (let i = 0; i < av.length; i++) if (av[i].startsWith('--')) { const n = av[i + 1]; A[av[i].slice(2)] = n && !n.startsWith('--') ? (i++, n) : true; } else ep = av[i];
process.on('uncaughtException', e => { console.error(String(e.message)); process.exit(1); });
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const chrome = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(p => fs.existsSync(p));
const stat = (q, r) => { const f = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname.replace(/^\/$/, '/index.html')))); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); };
const body = q => new Promise(r => { const b = []; q.on('data', d => b.push(d)); q.on('end', () => r(Buffer.concat(b))); });
function run(times, sink) { // one headless browser renders `times` and hands each JPEG to sink in order
  return new Promise((ok, bad) => {
    const buf = new Map(); let next = 0, ch, prof = fs.mkdtempSync(path.join(os.tmpdir(), 'reel-')), chain = Promise.resolve(), over = false, last = Date.now();
    const end = e => { if (over) return; over = true; clearInterval(dog); ch?.kill(); srv.closeAllConnections?.(); srv.close(); setTimeout(() => fs.rm(prof, { recursive: true, force: true }, () => { }), 800); e ? bad(e) : ok(); };
    const dog = setInterval(() => Date.now() - last > 120000 && end(new Error('no frame for 120 s')), 5000);
    const srv = http.createServer(async (q, r) => {
      if (q.url === '/job') return r.end(JSON.stringify({ times }));
      if (q.url === '/log') { const m = (await body(q)).toString(); console.error(m); r.end(); if (m.startsWith('ERROR')) end(new Error('page error, see above')); return; }
      if (q.url.startsWith('/frame')) { const n = +q.url.split('n=')[1]; buf.set(n, await body(q)); last = Date.now(); while (buf.has(next)) { const b = buf.get(next), m = next; buf.delete(next++); chain = chain.then(() => sink(b, m)); } await chain; return r.end(); }
      if (q.url === '/done') { r.end(); await chain; return end(); } stat(q, r);
    }).listen(0, '127.0.0.1', () => { const u = `http://127.0.0.1:${srv.address().port}/?job=1&ep=${ep}&scale=${A.scale || 1}&samples=${A.samples || 0}&captions=${A['no-captions'] ? 0 : 1}`;
      ch = spawn(chrome, ['--headless=new', '--no-first-run', '--enable-gpu', '--ignore-gpu-blocklist', '--force_high_performance_gpu', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', `--user-data-dir=${prof}`, u], { stdio: 'ignore' }); ch.on('error', end); ch.on('exit', c => end(over ? null : new Error('browser exited ' + c))); });
  });
}
const ff = a => new Promise((ok, bad) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: ['pipe', 'inherit', 'inherit'] }); p.on('exit', c => c ? bad(new Error('ffmpeg ' + c)) : ok()); ff.last = p; });
if (A.serve) http.createServer(stat).listen(5190, '127.0.0.1', () => console.log('http://localhost:5190/?ep=' + ep));
else if (A.stills) { const T = A.stills.split(',').map(Number), d = A.out || 'stills'; fs.mkdirSync(d, { recursive: true }); await run(T, (b, n) => fs.writeFileSync(path.join(d, `t${T[n].toFixed(3)}.jpg`), b)); console.log('wrote', T.length, 'stills to', d); }
else {
  const src = fs.readFileSync(path.join(root, 'episodes', ep + '.js'), 'utf8'), dur = +(src.match(/duration:\s*([\d.]+)/)?.[1]); const from = +(A.from || 0), to = +(A.to || dur), FPS = +(A.fps || 60), N = Math.round((to - from) * FPS), J = Math.min(+(A.jobs || 2), Math.ceil(N / FPS)), out = A.out || ep + '.mp4', t0 = Date.now();
  if (![30, 60].includes(FPS)) throw new Error('--fps must be 30 or 60');
  const parts = [...Array(J).keys()].map(j => ({ a: Math.floor(N * j / J), b: Math.floor(N * (j + 1) / J), f: `${out}.part${j}.mp4` })); let done = 0;
  await Promise.all(parts.map(async p => {
    const e = ff(['-f', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', p.f]), pr = ff.last;
    await run([...Array(p.b - p.a).keys()].map(i => from + (p.a + i) / FPS), b => new Promise(r => { if (++done % 120 === 0) console.log(`${done}/${N} frames, ${((Date.now() - t0) / 1e3).toFixed(0)} s`); pr.stdin.write(b, r); })); pr.stdin.end(); await e; }));
  const list = out + '.txt'; fs.writeFileSync(list, parts.map(p => `file '${path.resolve(p.f).replace(/\\/g, '/').replace(/'/g, "'\\''")}'`).join('\n'));
  await ff(['-f', 'concat', '-safe', '0', '-i', list, ...(A.audio ? ['-ss', String(from), '-i', A.audio, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k', '-shortest'] : []), '-c:v', 'copy', '-movflags', '+faststart', out]);
  parts.forEach(p => fs.unlinkSync(p.f)); fs.unlinkSync(list); console.log(`${out}: ${N} frames in ${((Date.now() - t0) / 1e3).toFixed(0)} s`);
}
