# Reference audio: what was measured

Source: `reference.mp4`, 79.8 s, 48 kHz stereo. Everything here is from signal analysis; nobody listened to it. **[M]** = measured, **[I]** = inferred. No song was identified.

## Short version

- The bed is a **quiet, sustained tonal loop with no detectable drums, 808 pattern or steady tempo**. It does not measure as phonk. [M]
- What does match an "edit" feel: **tape-stops** (the music pitch falls to nothing in about 0.25 to 0.45 s) followed by a restart of the same clip, dense sound effects, irregular sub impacts, and a hard, flat, loud master. [M]
- The voice is nearly continuous and at least 14 dB louder than everything else. [M]
- To match the reference, use a soft drone/pad bed and put the energy into SFX and tape-stops. The phonk bed in `template/audio/make_audio.mjs` follows the user's description, **not** the reference.

## Method

The voice is centred, so the side channel (L-R) removes most of it. Mid is -17.4 dBFS RMS, side is -35.6, L/R correlation 0.97, and the mid and side envelopes barely correlate (0.12). Music and many effects are readable in the side channel. Anything mixed in perfect mono stays hidden under the voice there, so low frequencies were checked in mid as well.

## Tempo and beat grid

**Verdict: no confirmed tempo. Treat 129 BPM as a tracker artefact (confidence that there is a steady audible beat: very low).**

- A periodicity test on onsets, 60 to 200 BPM, in five bands of mid and side: the best score anywhere is 3.7 at 184.5 BPM, and every band picks a different tempo. With about 1,400 tempos tested, noise alone reaches about 3. 129 BPM is never the winner. [M]
- 14 s windows also disagree (side: 102, 183, 167, 109, 140.5, 136, 185, 148 BPM). [M]
- Positive control: the template's 130 BPM kick/808 bed was mixed under the reference audio. The low band found its kick pattern at a score of 8.6 (12 dB under), 6.3 (17 dB under) and 4.7 (22 dB under). The untouched reference scores 3.1. A normal phonk kick would have been seen. [M]
- There is therefore no beat grid to copy. For a new video that uses a rhythmic track, make your own grid: `frames per beat = 3600 / BPM` at 60 fps (27.7 at 130 BPM).

## Music structure

One clip is retriggered. Side-channel waveform matching (330 to 1100 Hz) gives correlations of 0.78 to 0.87 between the run starts, where unrelated parts give about 0.3. [M]

| Run | Music plays (s, +/-0.1) | How it ends |
|---|---|---|
| 1 | 0.5 to 2.8 | tape-stop 2.80 to 3.05, under the "guess" line |
| 2 | 4.7 to 26.6 | tape-stop 26.6 to 27.0, before "but a GPU" |
| 3 | 27.65 to 36.4 | tape-stop 36.4 to 36.65 |
| 4 | 38.15 to 62.35 | tape-stop 62.35 to 62.8, at the cut into "in simple words" |
| - | 64.0 to 66 | pitch glides up (reverse tape-stop) into a weak pad, then a near-silent gap at 66.3 |
| 5 | 67.0 to 75.8 | tape-stop 75.8 to 76.2, before the closing line |
| End | 77.2 to 79.5 | low sustained tone near 153 Hz (D#3) plus a noise riser |

- There is no intro/drop/verse form. Each run starts on the clip's strongest part, then settles after about 10 s. [M]
- **Pattern to copy: tape-stop on a question or topic change, 0.6 to 1.7 s without music (4 s once), then restart the clip from its top on the answer.** The link to the script is [I].

## Key and bands

- Strongest partials: 374 Hz (F#4) and 461 to 469 Hz (A#4), with weaker ones near 615 and 745 Hz. Best key fit for the side channel is **D# minor** (0.73), then A# minor (0.64) and F# major (0.55). Medium confidence. [M]
- Music energy sits at about 200 to 1,500 Hz, strongest at 350 to 500 Hz. Nothing periodic below 120 Hz. [M] It reads as a pad or soft synth loop. [I]
- Full-mix bands, mid channel dBFS: 25-60 Hz -30.7, 60-120 -28.1, 120-250 -28.3, 250-500 -22.7, 500-2k -23.7, 2-5k -27.9, 5-10k -30.1, 10-16k -40.1. [M] Most of this is voice.

## Voice

- Hindi with English technical words. About 327 recognised words in 79.2 s, so **roughly 245 words per minute**. Whisper "base" made many spelling mistakes, so treat the count as +/-10%. [M]
- Starts at 0.0 s with no lead-in and ends at about 79.0 to 79.2 s.
- 40 short dips of 0.08 to 0.24 s. The longest inside the script is 0.24 s at 66.3 s. Breaths appear to be cut out. [M, cause I]

## Music level and ducking

- Typical 0.4 s level is -17.6 dBFS. In voice gaps, *everything left* (music, effects, voice tail) falls to -32 to -36 dBFS. The music is therefore **at least 14 to 19 dB under the voice**. [M]
- **No ducking was detected.** In 16 voice gaps the side-channel music was usually 2 to 7 dB lower than just before, not higher. The gaps are about 0.1 s, too short to rule out a duck with a slow release. A constant low bed fits the data. [M]
- Target: bed 15 to 18 dB under the voice. The template does 12 dB plus about 5 to 6 dB of ducking while the voice speaks.

## Sound effects

The side channel holds **77 clear events in 79.8 s, about one per second** (42 click or pop, 20 whoosh, 13 tick, 2 riser). Classes come from length and spectrum only, so names are [I] and times are [M]. Perfectly centred effects are missed, and a few entries may be voice leakage. No ding could be confirmed.

**Sub impacts** (25 to 75 Hz, mid channel), strongest first: 27.38, 21.94, 74.15, 4.34, 27.75, 59.74, 72.54, 24.91, 30.37, 53.44, 49.75, 56.05, 59.06, 18.02, 19.89, 45.88, 75.70, 78.50 s. Spacing is irregular: these are hits, not a kick pattern.

**Falling pitched sweep** (effect, the music continues after it): 21.4 to 21.8 s. **Closing riser:** 79.4 to 79.8 s.

**Against camera whips (23 strongest):** some are tight: whip 2.97 / sound 2.92 s, 20.22 / 20.20, 49.63 / 49.64, 75.07 / 75.12, 52.28 / 52.41. As a group the median distance is 19 frames, no better than random placement (18 frames). Effects also follow objects, pops and words, not only the camera. [M]

Rule for new videos: put a whoosh peak within 3 frames of each big whip, a pop or tick on each object that appears, a sub impact on about one hit every 3 to 5 s, and aim for about one effect per second.

| Peak (s) | Type [I] | Length | Above side median |
|---|---|---|---|
| 0.3 | tick | 0.05s | +13dB+sub |
| 1.29 | tick | 0.05s | +15dB |
| 1.61 | whoosh | 0.28s | +12dB+sub |
| 1.92 | click or pop | 0.07s | +16dB+sub |
| 2.92 | tick | 0.05s | +19dB+sub |
| 4.21 | click or pop | 0.09s | +13dB+sub |
| 4.45 | tick | 0.04s | +13dB+sub |
| 5.03 | click or pop | 0.08s | +13dB |
| 6.32 | click or pop | 0.08s | +16dB |
| 7.47 | whoosh | 0.25s | +12dB |
| 7.73 | click or pop | 0.14s | +18dB |
| 8.4 | click or pop | 0.07s | +11dB |
| 9.07 | click or pop | 0.08s | +16dB+sub |
| 10.32 | click or pop | 0.13s | +18dB+sub |
| 10.79 | click or pop | 0.09s | +20dB |
| 11.36 | tick | 0.05s | +20dB |
| 12.07 | whoosh | 0.18s | +11dB |
| 12.29 | whoosh | 0.23s | +11dB |
| 12.89 | tick | 0.05s | +20dB |
| 14.99 | click or pop | 0.14s | +12dB |
| 15.29 | tick | 0.05s | +12dB |
| 16.46 | whoosh | 0.3s | +12dB |
| 17.22 | whoosh | 0.23s | +13dB |
| 18.29 | click or pop | 0.17s | +16dB+sub |
| 18.58 | whoosh | 0.32s | +14dB |
| 19.42 | tick | 0.05s | +15dB+sub |
| 19.86 | click or pop | 0.07s | +16dB+sub |
| 20.2 | tick | 0.05s | +13dB+sub |
| 20.43 | click or pop | 0.07s | +11dB+sub |
| 20.64 | click or pop | 0.08s | +15dB |
| 21.07 | click or pop | 0.06s | +12dB |
| 23.36 | click or pop | 0.1s | +12dB |
| 23.61 | click or pop | 0.08s | +14dB |
| 25.49 | whoosh | 0.24s | +12dB |
| 25.81 | whoosh | 0.36s | +19dB |
| 26.44 | whoosh | 0.19s | +13dB |
| 27.69 | click or pop | 0.18s | +13dB+sub |
| 30.24 | click or pop | 0.18s | +16dB+sub |
| 31.2 | whoosh | 0.22s | +14dB |
| 34.5 | click or pop | 0.08s | +16dB |
| 35.02 | click or pop | 0.09s | +18dB |
| 35.4 | whoosh | 0.26s | +11dB+sub |
| 38.53 | click or pop | 0.07s | +12dB |
| 38.91 | click or pop | 0.15s | +15dB |
| 39.33 | whoosh | 0.26s | +12dB |
| 39.92 | whoosh | 0.4s | +12dB |
| 40.73 | click or pop | 0.11s | +16dB |
| 42.03 | whoosh | 0.41s | +17dB |
| 43.37 | click or pop | 0.07s | +13dB |
| 44.57 | click or pop | 0.1s | +16dB |
| 45.47 | whoosh | 0.32s | +13dB |
| 46.38 | click or pop | 0.11s | +12dB |
| 47.97 | click or pop | 0.12s | +14dB+sub |
| 49.13 | tick | 0.05s | +20dB |
| 49.64 | whoosh | 0.23s | +16dB+sub |
| 51.66 | click or pop | 0.08s | +12dB |
| 52.41 | click or pop | 0.17s | +16dB |
| 53.63 | click or pop | 0.07s | +11dB+sub |
| 55.93 | tick | 0.05s | +12dB+sub |
| 58.49 | click or pop | 0.16s | +15dB |
| 58.9 | tick | 0.06s | +19dB+sub |
| 62.35 | riser | 0.64s | +13dB |
| 65.51 | click or pop | 0.06s | +15dB |
| 65.91 | click or pop | 0.06s | +13dB |
| 66.54 | click or pop | 0.07s | +11dB |
| 67.27 | tick | 0.05s | +15dB |
| 67.68 | click or pop | 0.07s | +11dB |
| 69.56 | click or pop | 0.1s | +11dB |
| 75.12 | click or pop | 0.09s | +14dB |
| 75.48 | whoosh | 0.43s | +12dB+sub |
| 75.86 | click or pop | 0.13s | +14dB |
| 76.74 | click or pop | 0.18s | +14dB+sub |
| 77.36 | whoosh | 0.38s | +12dB |
| 77.62 | click or pop | 0.09s | +11dB |
| 77.95 | whoosh | 0.21s | +20dB |
| 78.88 | click or pop | 0.08s | +12dB |
| 79.76 | riser | 0.25s | +15dB |

`+sub` means a low-frequency hit within about 0.1 s.

## Do cuts land on beats?

**No evidence of it.** Offsets in frames from 11 detected hard changes to the nearest beat of the (unreliable) tracker grid:

| Cut (s) | 13.50 | 15.88 | 17.58 | 26.78 | 35.93 | 41.73 | 42.10 | 45.12 | 52.28 | 53.28 | 62.73 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Offset (frames) | -13 | -11 | -3 | -5 | 2 | -9 | -4 | 14 | 6 | 5 | 0 |

Median 4.8 frames against 7.0 for random times (p = 0.14), so not significant. Time cuts to the words instead. [M for the offsets, I for the word rule]

## Loudness

| | Reference | Template target |
|---|---|---|
| Integrated | -14.2 LUFS | -14 LUFS |
| Loudness range | 1.5 LU | as flat as the voice allows |
| Peak | -0.3 dBFS | -1 dBTP or lower |

## Loop

The voice starts in the first frame and the music about 0.5 s later. At the end the music has already tape-stopped (76.2 s), the voice stops at about 79.1 s, the level falls to about -33 to -37 dBFS, and a riser runs to the last frame. The riser leads into the cold opening line, which hides the seam. [M; intent I] The music itself is not a continuous loop across the seam.

To copy it: stop the bed before the last line, end the voice 0.5 to 0.8 s early, add a `riser` cue at `t = duration`-0.02, and start the voice at 0.00 s.

## Using the template

```
node make_audio.mjs --cues cues.json --dur 79.8 [--bpm 130] [--music track.mp3] [--vo vo.wav] --out audio.wav
```

- Needs Node 20+ and ffmpeg on PATH. Same inputs give the same file.
- `t` is the visual hit. A `whoosh` **peaks** at `t`, a `riser` **ends** at `t`, everything else **starts** at `t`. `gain` is a multiplier (default 1). `swarm` lasts about 1 s.
- `--music` is looped or trimmed to `--dur`. Use a track you have the right to use. `--bpm` affects only the built-in bed.
- For a built-in bed that ends on a bar line, use `bpm = 240 x bars / duration` (43 bars in 79.8 s = 129.32).
- **Tape-stops are built in:** cue `{"t":26.6,"sfx":"tapestop","len":1}` stops the bed or the `--music` track and restarts it after `len` seconds. Use the run table above for spacing. `--bed pad` is the built-in bed closest to this reference.
