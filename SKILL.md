---
name: 3d-explainer
description: 3D Explainer. Makes vertical 60 fps explainer reels and shorts in English, in the style of simplified_3d - cel-shaded 3D with ink outlines, hatched shadows and painted texture, one flying camera, a fast English voiceover, word-by-word captions with a boxed keyword, music with tape-stops. All code (three.js), no asset downloads. Use when the user asks for a simplified_3d, cartoon 3D, cel-shaded or "how fast/how big is X" explainer reel, or a 3D story video from a brief with scenes, characters, voice lines and captions.
---

# 3D Explainer

Reference reel: https://www.instagram.com/reel/DhcWS9OxK82/
Local copy: `ref/reference.mp4` (79.8 s, 9:16, 60 fps, 4,788 frames). The reel belongs to its creator, so the public repository leaves out the video, its frames (`ref/stills/`, `ref/every-frame/`), its transcript and the three `ref_` episodes. Everything else works without them; the measurements are all in `ref/*.md`.

**Language: English.** Write the script, voiceover and captions in English, even though the reference is in Hindi. Use another language only if the user asks for it.

You are making a new video that could sit on the same channel. Copy the style exactly; write a new script and new scenes for the user's topic. Do not reuse the reference's footage, voice or music.

## Start here

1. Watch `ref/reference.mp4`, or look through `ref/stills/` (file name = frame number). If they are missing, open the link above, then read `ref/shots-1.md`.
2. Copy `template/` to a project folder and run `node render.mjs TEMPLATE --stills 0.3,2.6 --out test` there. Two JPGs means the setup works. It needs Node 20+, ffmpeg on PATH, and Chrome or Edge (set `CHROME=/path` if it is not found). There is nothing to install.
3. Follow "Making a video" below.

| Need | Read |
|---|---|
| Exact timing, camera numbers, colours and parts of a scene like yours | `ref/shots-1.md` (0-26.8 s: workbench, globe, ant and chip car, brain, exam hall), `ref/shots-2.md` (26.8-53.3 s: giant GPU, chip field, student army, pixel game, lever, paper tower to space), `ref/shots-3.md` (53.3-79.8 s: AI void, robot, gauge, boy ageing, factory, loop) |
| Every single frame (if present) | `ref/every-frame/` (31 sheets, frame numbers printed on them) |
| Camera speed on any frame | `ref/data/camera_per_frame.csv` |
| Music, effects, loudness | `ref/audio.md` |
| Episode planning sheet | `template/BRIEF.md` |
| Final quality gate | `template/CRITIQUE.md` |
| **A script with scenes and characters** instead of a question (story, ad, several agents) | `STORY.md`: read it before you plan |

## What the style is

**It is real 3D, painted to look 2D.** Nothing is a flat drawing except the screen-space captions, the pixel-game screen and the eye-blink wipe.

| Layer | Answer |
|---|---|
| Characters | 3D, built from spheres, capsules and rounded boxes. Two-tone cel shading. Faces are simple shapes lying on the head |
| Environment | 3D sets with painted canvas textures (wood grain, mat grid) and watercolour mottling |
| Lines | Thin dark navy ink, 2-4 px at 1080 wide, around every object and on hard creases |
| Shadow | One step darker, slightly cool, with thin diagonal hatching inside. Hard edge |
| Light | One key light from upper left. Coloured light pools and bloom only for lime, screens and lamps |
| Rig | Rigid parts on pivots (head, arms, hands, mouth, lids). No skinning, no cloth, no bending elbows except where noted |
| Accent colour | Lime `#C3EE14`. Each beat has exactly one lime event, and it marks the answer |
| Sky and depth | Deep focus. Only fast camera moves blur; flying objects stay sharp. The engine does this |

The engine already does the shading, hatching, ink, motion blur and captions. **Use only `toon()` and `flat()` materials.** One plain three.js material breaks the look.

## Camera

This is half of the style. One camera flies through the whole video.

1. **It never stops.** Holds still creep forward 0.1-0.3 % per frame, with a slow orbit of 0.05-0.15 degrees per frame. Set `creep: .0015` and `rollCreep: .05` in `track()` for shots under 2 s, and `creep: .0006` for longer ones, because creep compounds (.0015 over 5 s is a 36 % zoom). Use no creep on the shot that loops back to frame 0.
2. **Moves are fast, settles are long.** Speed peaks 3-12 frames in, then decays for 30-50 frames. The camera never overshoots; objects do. This is `ease: 'cam'`, the default.
3. **Zoom on a log scale.** `track()` does this for you.
4. **Scale jumps are the joke.** Start on one item, then pull back x3 to x5 to reveal hundreds or thousands.
5. **Mix two or more axes:** push with orbit, crane with pitch. Pure zooms are for flat screens only.
6. **A move starts on an event:** an impact, a pop, a light change or a word.
7. **Few cuts.** The reference has 4 plain hard cuts in 80 s (frames 810, 953, 1055, 2156) and one jump cut (1607). Sets change under a flash: 1-3 frames up, swap on the peak frame, 8-12 frames down. Move the camera through both sides of it.
8. **Shake on landings.** About 19 in 80 s. The frame jumps about 13 px and 0.7 degrees on the contact frame, swings with a 9-frame period and dies out in about 30 frames. Add `shakes: [{ t: <contact time> }]` to `track()` for every drop that lands; `amp: .005` is normal, `.017` is the biggest hit.

| Move | Length | Size |
|---|---|---|
| Opening rip back from macro | 30 f | distance x4.5 |
| Push to a face | 30 f | x2.7 |
| Push, medium | 65 f | x2.0 |
| Pull back to reveal | 30-65 f | x0.3 to x0.5 |
| Final crash push, `ease: 'push'` | 40-48 f | x7.8 |
| Orbit during a hold | always | 0.05-0.15 deg/f |

Field of view: 35-40 degrees on tables, 50-55 in big halls (estimates). Pitch: -5 to -15 degrees normally, -30 to -60 over crowds.

## Animation

Use the helpers in `lib/anim.js`. Everything is a function of time; `F(n)` turns frames into seconds.

| Event | Timing | Helper |
|---|---|---|
| Pop in | full size in 5-7 f, overshoot 8-20 %, settled by 12-18 f | `pop(t, t0, F(16))` |
| Drop | lands in 4-8 f, squash about 10 % for 2 f, one small rebound | `drop()` and `squash()` |
| Landing smoke | starts 1-2 f after contact, full at 6-9 f, gone by 20-25 f. Balls **shrink**, they never fade | `fx.js` |
| Crowd or wave | 1-2 f between items, nearest first, 7-25 f for the whole wave | `stagger = i * F(1.5)` |
| Sparkle | grows 5 f, turns about 45 degrees, shrinks 12 f. On the answer only | `fx.js` |
| Exit | scale to zero, ease-in, 6-10 f | `popOut()` |
| Idle | bob, blink every 2-4 s, eyes follow the action | character `pose()` |

Every noun in the voiceover becomes an object within 10 frames of its word.

## Captions

Done by `lib/captions.js`; you supply words and times. One line, centred, 17 % down the frame, always sharp.

- 1-4 words per line. Lower case, except names and numbers. Do not end a line on a tiny word such as "the", "it" or "to": it disappears before it can be read.
- The current word is bold white. Spoken words turn thin and lavender.
- At most one box per line, on the number or the noun being shown. Mark it with stars: `'in just *one second*'`. Handles open 6 frames after the word and the box is solid at 12.
- Captions stay on screen almost all the time: 0-6 frames between lines.
- If the user gives fixed captions, use a block caption: `{ in: 0, out: 4, lines: ['By morning,', 'they may be gone'] }`. One or two lines, whole text at once, clear of the app buttons.

## Script

Cold open, no greeting. The reference speaks about 245 words per minute in Hindi; English needs 230-290 to feel the same. Breaths cut out. Commas instead of full stops keep the voice from pausing. Write numbers as digits (`1 billion`, `31`), so script and caption have the same words. Simple spoken words, one idea per sentence.

| Part | Share | Reference |
|---|---|---|
| 1. Question with a number | 0-5 % | "How many calculations can one GPU do in one second? Guess." |
| 2. Human-scale comparison | 5-17 % | 8 billion people doing one sum per second still lose to one second of the GPU |
| 3. Turn: how is that possible? | 17-25 % | It is not smarter; it runs an army of small brains |
| 4. One analogy, held for a long time | 25-58 % | Exam hall: 16 genius professors against 21,000 students |
| 5. The real numbers | 58-78 % | 105 trillion, then 3,352 trillion |
| 6. Back to one person | 78-90 % | You alone would need 3.3 million years |
| 7. One-line answer, then loop | 90-100 % | Not a genius: the world's biggest maths factory |

Every number needs a picture that shows its size. Check every fact before you write it; the reference's figures are examples and were not verified.

## Sound

- **Music:** every video has a song running under the voice. Pass the user's own licensed track with `--music`. Built-in beds: `--bed phonk` is a hard edit beat, which is the "aura edit" sound the user asked for; `--bed pad` is a soft drumless loop, which is what this particular reference measures as. Ask the user if unsure; default to phonk.
- **Tape-stop** the music on a question or a change of topic, leave 0.6-1.7 s without it, and restart it on the answer: `{"t":26.6,"sfx":"tapestop","len":1}`. Use 3-5 per video.
- **Effects:** about one per second. Whoosh within 3 frames of a whip, pop on each object, impact every 3-5 s.
- Voice starts on frame 0. Music sits 15-18 dB under it while it speaks and about 12 dB under in pauses; `make_audio.mjs` does this. For a calm voice with very quiet music add `--under 18`. Master -14 LUFS.

## Making a video

1. In your project copy, fill in `BRIEF.md`: script, beats, one analogy, one lime event per beat. 20-26 beats for 80 s.
2. Make the voice: `python audio/voice.py script.txt --out vo` gives `vo.mp3` and `vo.words.json`. With the user's recording, add `--audio file.wav` and leave out the script. **Lock the voice before animating**, because every cue hangs on a word time.
3. Copy `episodes/TEMPLATE.js` to `episodes/<name>.js`. Build the captions with `fromWords()` (no voice yet: `phrase(text, times, out)`), then one shot per set.
4. Preview with `node render.mjs --serve` and open `http://localhost:5190/?ep=<name>`. Arrow keys step one frame.
5. Render stills at every beat, look at them, and fix them: `node render.mjs <name> --stills 0.5,2,4.1 --out stills`.
6. Write `cues.json`, then `node audio/make_audio.mjs --cues cues.json --dur <s> --vo vo.mp3 --music track.mp3 --out audio.wav`. Without a track, replace `--music track.mp3` with `--bed phonk` or `--bed pad` (`--bpm` sets the speed). Effects: `whoosh impact pop tick ding riser swarm poof tapestop`. Example: `audio/cues.example.json`.
7. Draft: `node render.mjs <name> --scale .5 --samples 4 --out draft.mp4`. Final: `node render.mjs <name> --audio audio.wav --out final.mp4`. Add `--fps 30` if the user wants 30 fps.
   Then run `node flicker.mjs final.mp4` and look at the worst spots: two surfaces in exactly the same plane flicker, and moving one by 5-10 mm cures it.
   The editor preview in VS Code and Antigravity plays no AAC sound. Tell the user to open the file in a normal video player, or make a preview copy: `ffmpeg -i final.mp4 -c:v copy -c:a libmp3lame preview.mp4`.
8. Run the critique in `template/CRITIQUE.md` with a fresh agent that has not seen your work (`agents/3d-explainer-critic.md`). Fix and repeat until it passes.

### Agents

Five briefs are in `agents/`. Give one to each helper agent: **analyst** (studies a reference), **builder** (makes one scene, prop or character), **critic** (scores a draft against the style), **checker** (compares the finished video with the user's brief), **tester** (checks this skill after you change it). Builders can work at the same time if each one has its own files.

### Episode shape

```js
import { stage, shadows } from '../lib/engine.js';
import { toon, flat, paint } from '../lib/toon.js';
import { track, orbit } from '../lib/camera.js';
export default {
  duration: 12,                       // a plain number: render.mjs reads it from the file
  captions: [...],                    // phrase(...) or fromWords(...)
  post: t => ({ flash: 0 }),          // flash 0..1, flashColor, bloom, vignette, sat
  shots: [{ start: 0, build() {       // one shot per set; the next one starts on the flash peak
    const scene = stage({ size: 8 });
    return { scene, update(lt, t) { /* pose everything from time alone */ }, cam: track([{ t: 0, pos: orbit([0, 1, 0], 10, 12, 12), look: [0, 1, 0], fov: 36 }, { t: 1, pos: orbit([0, 1, 0], -8, 15, 5), look: [0, 1, 0] }], { creep: .0015 }) };
  } }],
};
```

Rules that keep renders correct:
- Frames render out of order and in parallel. Never store state and never use `Math.random()`; use `hash(i, seed)` or `rnd(i, seed, a, b)`.
- Call `shadows(group)` on everything you add.
- More than about 30 copies of something: use `InstancedMesh`.
- Huge crowd or a very deep set: pass `fog: [near, far]` and `fogColor` to `stage()`, and raise `scene.userData.inkFar` (default 60) so far lines still draw.
- New prop: build it from primitives, then put text and detail on with `paint()`.

## Kit

Look at `episodes/_cast.js`, `_props.js`, `_sets.js` and `_motion.js` in the preview first: they show everything that exists. Each factory has a comment above it in its file. Every setter is a plain function of a number, so call it inside `update()`.

| File | Gives you |
|---|---|
| `lib/sets.js` | `workbench()` (`mood('day'/'evening'/'purple', k)`, `beam(k)`), `meadow()` (`season`, `night`, `sun`, `moon`, `city`, `snow`, `setPile(0..1)` for the paper mountain, hidden by default; call `season` before `night`), `examHall()` (`build(k,t)`, `platform`, `desk`, `spin`), `circuitPlain()` (`lit`, `rise`), `neonGrid()` (`grow`, `update`), `skyStack({mode})` (`climb`, `clouds`, `streaks`), `pixelScreen(draw)` (`update`, `mix`, `cam`) |
| `lib/characters.js` | `boy`, `student({variant})`, `professor({hero})`, `skeleton`, `brain`, `miniBrain`, `coreCube`, `robot`, `ant`, `vine`, `face(head, R, {...})` to put the standard face on your own mascot, and `bake(group)` for crowds |
| `lib/props.js` | `gpu`, `stopwatch`, `wallClock`, `earth`, `numberTile`, `card`, `checkmark`, `questionCube`, `chip`, `chipCar`, `coin`, `ruler`, `lever`, `gauge`, `candle`, `desk`, `bundle`, `factory`, `knot` |
| `lib/fx.js` | `poof`, `sparkle`, `confetti`, `swarm`, `stream`, `pile`, `speedLines`, `beam`, `glow`, `pulse`, `whiteCut` (the flash between sets) |
| `lib/camera.js` | `track(keys, {creep, rollCreep, drift, shakes})`, `frame(...)` puts a subject at an exact pixel, `orbit(...)` |
| `lib/captions.js` | `phrase(text, times, out)`, `fromWords(words, lines)` |

Character poses: `c.userData.pose(t, { act: 'idle|write|rest|cheer|run|fly|hero|grab', mood: 'neutral|happy|grin|surprised|dizzy|sad|angry', talk: 0..1, look: [x, y], blink, seed })`. `boy` also takes `age: 0..1`.

Episodes to learn from:

| Episode | Shows |
|---|---|
| `TEMPLATE` | A new topic in this style, 12 s: three sets, a swarm, two flashes, a loop. **Copy this one** |
| `ref_bench` | Reference 0.0-4.5 s rebuilt: macro, rip back, tile storm, question cube |
| `ref_hall` | Reference 20.0-26.5 s rebuilt: a set that assembles itself, crowd, push to a face, knot |
| `ref_meadow` | Reference 64.5-72.5 s rebuilt: time-lapse, seasons, ageing |

The `ref_` episodes are for study and for checking the engine. Do not publish them.

For a subject with no ready prop (a heart, a rocket, a bank), build it from 5-20 primitives in the episode file, with `paint()` for labels. Match the detail level of `gpu()`.

## Before you call it done

- [ ] A fresh critique agent passes it (`template/CRITIQUE.md`)
- [ ] No frame where the camera is completely still
- [ ] Every number in the script has a picture of its size
- [ ] The last frame leads into the first, so it loops
- [ ] `flicker.mjs` shows no spots on things that stand still
- [ ] 1080x1920, 60 fps (30 if the user asked for it), -14 LUFS, voice on frame 0
- [ ] The user has the right to use the music track
