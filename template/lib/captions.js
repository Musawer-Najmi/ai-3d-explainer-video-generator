// Captions: [{in, out, words:[{w:'one', t:0.0, key:true}]}]. Words join one at a time and the line stays centred.
// Spoken words go thin and dim. Keywords sit in a dark "selected text box" with two round handles and keep it.
import { clamp, ease } from './anim.js';
export const CAP = { y: 326, size: 72, gap: 17, padX: 15, boxH: 88, box: 'rgba(28,34,62,.82)', line: '#3f7ff0', ink: '#14162c', past: 'rgba(204,207,222,.84)', inDur: 5 / 60, outDur: 4 / 60 };
/** Block caption: the whole text at once, one or two lines, exactly as written: {in, out, lines: ['By morning,', 'they may be gone']}. Inside the area that app buttons leave free (y 300-510; keep a line under about 16 characters). */
const BLOCK = { top: 300, size: 84, lead: 100 };
function block(c, g, t) {
  c.font = `700 ${BLOCK.size}px Cap, "Google Sans", Figtree, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.globalAlpha = Math.min(g.in === 0 ? 1 : clamp((t - g.in) / .12), clamp((g.out - t) / .08)); c.strokeStyle = CAP.ink; c.lineWidth = 18; c.fillStyle = '#fff';
  g.lines.forEach((s, i) => { const y = BLOCK.top + 80 + i * BLOCK.lead; c.strokeText(s, 540, y); c.fillText(s, 540, y); }); c.textAlign = 'start'; c.globalAlpha = 1;
}
const font = w => `${w} ${CAP.size}px Cap, "Google Sans", Figtree, sans-serif`;
export function drawCaptions(c, groups, t) {
  const g = groups.find(g => t >= g.in && t < g.out); if (!g) return; if (g.lines) return block(c, g, t);
  const vis = g.words.filter(w => t >= w.t); if (!vis.length) return;
  const last = vis[vis.length - 1], L = []; let run = null;
  for (const w of vis) { // neighbouring keywords with the same key id share one box
    const wt = w.key || w === last ? 700 : 400; c.font = font(wt); const m = { w, wt, W: c.measureText(w.w).width };
    if (w.key && run && run.k === w.key) run.items.push(m); else L.push(run = { k: w.key, items: [m] }); }
  const sp = CAP.gap; let X = 0; for (const r of L) { r.x = X + (r.k ? CAP.padX : 0); let x = r.x; r.items.forEach((m, i) => { m.x = x; x += m.W + (i < r.items.length - 1 ? sp : 0); }); r.end = x; X = x + (r.k ? CAP.padX : 0) + sp * (r.k ? .55 : 1); }
  const x0 = 540 - (X - sp) / 2, out = clamp((t - (g.out - CAP.outDur)) / CAP.outDur);
  c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.globalAlpha = 1 - out;
  const by = CAP.y + CAP.size * .35;
  for (const r of L) {
    if (r.k) { const age = (t - r.items[0].w.t) * 60, a = clamp((age - 7) / 5), ha = clamp((age - 5) / 2); if (ha > 0) { // handles at +6 frames, box solid at +12 (measured)
      const l = x0 + r.x - CAP.padX, R = x0 + r.end + CAP.padX, w = R - l, y = CAP.y - CAP.boxH / 2 + 4;
      c.filter = 'none'; c.globalAlpha = (1 - out) * a; c.fillStyle = CAP.box; c.fillRect(l, y, w, CAP.boxH); c.strokeStyle = CAP.line; c.lineWidth = 3; c.strokeRect(l, y, w, CAP.boxH);
      c.globalAlpha = (1 - out) * ha; for (const [px, py] of [[l, y], [l + w, y + CAP.boxH]]) { c.beginPath(); c.arc(px, py, 8, 0, 7); c.fillStyle = CAP.line; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#fff'; c.stroke(); } } }
    for (const m of r.items) { const a = ease.out2(clamp((t - m.w.t) / CAP.inDur)), bl = Math.max((1 - a) * 9, out * 9); c.filter = bl > .3 ? `blur(${bl.toFixed(1)}px)` : 'none'; c.globalAlpha = Math.max(.0, (.25 + .75 * a) * (1 - out)); c.font = font(m.wt);
      c.strokeStyle = CAP.ink; c.lineWidth = m.wt > 500 ? 12 : 9; c.strokeText(m.w.w, x0 + m.x, by); c.fillStyle = m.wt > 500 ? '#fff' : CAP.past; c.fillText(m.w.w, x0 + m.x, by); } }
  c.filter = 'none'; c.globalAlpha = 1;
}
/** phrase('if the whole *planet*', [4.18,4.4,4.64,4.82], 5.06): *word* marks a keyword, *one second* one shared box. */
export function phrase(text, times, out) { let k = 0, on = false; const words = text.split(/\s+/).map((s, i) => { if (s.startsWith('*')) { on = true; k++; } const w = { w: s.replace(/\*/g, ''), t: times[i], key: on ? k : 0 }; if (s.endsWith('*')) on = false; return w; }); return { in: times[0], out, words }; }
/** Build captions from word timings. words: [[start,end,text],...] (audio/voice.py). lines: ['one single modern *GPU*', ...] in spoken order, 1-4 words each.
 *  Caption text comes from `lines`, times come from `words`; both must have the same number of words. */
export function fromWords(words, lines, tail = .12) {
  const n = lines.reduce((s, l) => s + l.trim().split(/\s+/).length, 0); if (n !== words.length) throw new Error(`captions: lines have ${n} words, timings have ${words.length}`);
  let i = 0; const g = lines.map(l => { const k = l.trim().split(/\s+/).length, w = words.slice(i, i += k); return phrase(l.trim(), w.map(x => x[0]), w[k - 1][1] + tail); });
  g.forEach((x, j) => { if (g[j + 1]) x.out = Math.min(x.out + .25, g[j + 1].in); }); return g;
}
