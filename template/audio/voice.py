"""Voiceover with word timings. Needs: pip install edge-tts   (sends the script text to Microsoft's online voice service)
python voice.py script.txt --voice en-US-AndrewNeural --rate +10% --out vo     -> vo.mp3, vo.words.json
Own recording instead: python voice.py --audio my_voice.wav --lang en --out vo    (needs: pip install faster-whisper librosa) -> vo.words.json
Other languages: pick a voice from `edge-tts --list-voices`, e.g. --voice hi-IN-MadhurNeural --rate +75%
"""
import argparse, asyncio, json, sys
p = argparse.ArgumentParser(); p.add_argument('script', nargs='?'); p.add_argument('--audio'); p.add_argument('--lang', default='en'); p.add_argument('--voice', default='en-US-AndrewNeural'); p.add_argument('--rate', default='+10%'); p.add_argument('--out', default='vo'); a = p.parse_args()
words = []
if a.audio:
    import librosa
    from faster_whisper import WhisperModel
    seg, _ = WhisperModel('small', device='cpu', compute_type='int8').transcribe(librosa.load(a.audio, sr=16000)[0], language=a.lang, word_timestamps=True)
    words = [[round(w.start, 3), round(w.end, 3), w.word.strip()] for s in seg for w in s.words]
else:
    import edge_tts
    async def go():  # lines are joined: a line break makes the voice pause for half a second
        with open(a.out + '.mp3', 'wb') as f:
            async for c in edge_tts.Communicate(' '.join(open(a.script, encoding='utf8').read().split()), a.voice, rate=a.rate, boundary='WordBoundary').stream():
                if c['type'] == 'audio': f.write(c['data'])
                elif c['type'] == 'WordBoundary': words.append([round(c['offset'] / 1e7, 3), round((c['offset'] + c['duration']) / 1e7, 3), c['text']])
    for left in (2, 1, 0):  # the free service sometimes drops a connection
        words.clear()
        try: asyncio.run(go()); break
        except Exception as e:
            if not left: sys.exit(f'The online voice service failed three times ({type(e).__name__}). Try again in a minute, or record your own voice and use --audio.')
json.dump(words, open(a.out + '.words.json', 'w', encoding='utf8'), ensure_ascii=False)
d = words[-1][1]; print(f'{len(words)} words, {d:.1f} s, {len(words) / d * 60:.0f} words per minute (aim for 230-290 in English)')
