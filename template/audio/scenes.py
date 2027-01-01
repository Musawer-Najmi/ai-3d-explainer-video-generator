"""One voice line per scene -> trimmed, equally loud WAVs and the exact length of every scene. Needs: pip install numpy
First: python voice.py line1.txt --rate +0% --out line1   (and so on), then in that folder:
python scenes.py --min 4,5,5,6 [--hold 1] [--fps 30]   -> line1.wav ..., vo.wav (all lines in place), timings.json
--min = shortest length of each scene in seconds; a longer line makes its scene longer. --hold = seconds the last picture stays still at the end."""
import argparse, json, math, re, subprocess, wave
import numpy as np
p = argparse.ArgumentParser(); p.add_argument('--min', required=True); p.add_argument('--hold', type=float, default=0); p.add_argument('--fps', type=int, default=30); a = p.parse_args()
SR, PAD, VOICE_START, GAP, LUFS = 48000, .02, .1, .3, -18
MIN = [float(x) for x in a.min.split(',')]
def ff(args, x=None): return subprocess.run(['ffmpeg', '-hide_banner', *args], input=None if x is None else x.astype('<f4').tobytes(), capture_output=True, check=True)
def loudness(x): return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', ff(['-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'], x).stderr.decode())[-1])
def save(name, x):
    with wave.open(name, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
scenes, frame, track = [], 0, []
for n, least in enumerate(MIN, 1):
    x = np.frombuffer(ff(['-v', 'error', '-i', f'line{n}.mp3', '-ar', str(SR), '-ac', '1', '-f', 'f32le', '-']).stdout, '<f4')
    hop = SR // 200; rms = np.sqrt((x[:len(x) // hop * hop].reshape(-1, hop) ** 2).mean(1)); loud = np.flatnonzero(rms > 10 ** (-75 / 20))  # -75 dBFS keeps soft word endings
    cut, end = max(0, loud[0] * hop - int(PAD * SR)), min(len(x), (loud[-1] + 1) * hop + int(PAD * SR))
    y = x[cut:end]; y = y * 10 ** ((LUFS - loudness(y)) / 20); assert abs(y).max() < .89, f'line {n} peaks above -1 dBFS'
    save(f'line{n}.wav', y); v, shift, last = len(y) / SR, VOICE_START - cut / SR, n == len(MIN)
    frames = math.ceil(max(least, v + GAP, VOICE_START + v + a.hold if last else 0) * a.fps - 1e-6)
    s = dict(scene=n, wav=f'line{n}.wav', voiceLength=round(v, 4), voiceStart=VOICE_START, length=round(frames / a.fps, 4), start=round(frame / a.fps, 4), words=[[round(b + shift, 3), round(e + shift, 3), w] for b, e, w in json.load(open(f'line{n}.words.json', encoding='utf8'))])
    if last and a.hold: s['holdFrom'] = round(frames / a.fps - a.hold, 4)
    for w in s['words']:  # the service marks a word after a pause about 0.14 s too early: move it to where its sound starts
        k = k0 = round((w[0] - shift) * SR / hop)
        while k < len(rms) - 1 and rms[k] < .001: k += 1
        if k > k0: w[0] = round(k * hop / SR + shift, 3)
    track.append((round((frame / a.fps + VOICE_START) * SR), y)); scenes.append(s); frame += frames; print(f"scene {n}: voice {v:.2f} s, scene {s['length']} s, starts at {s['start']} s")
vo = np.zeros(round(frame / a.fps * SR), '<f4')
for at, y in track: vo[at:at + len(y)] += y[:len(vo) - at]
save('vo.wav', vo); json.dump(dict(total=round(frame / a.fps, 4), scenes=scenes), open('timings.json', 'w', encoding='utf8'), indent=1, ensure_ascii=False); print('total', round(frame / a.fps, 4), 's')
