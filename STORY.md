# Story videos: several scenes, a small cast, several agents

Read this when the user gives a **script with scenes** (a picture, a voice line and a caption per scene) instead of a question to explain. It was written after a 41 s, 8-scene video that passed an independent check. The renderer, materials, camera and sound in [SKILL.md](SKILL.md) stay the same. Where the user's brief differs from the reference style (calm voice, 30 fps, block captions, no loop, hard cuts), **the brief wins**.

## Order of work

Stop at each **OK** and wait for the user.

1. **BRIEF.md.** Save the user's text word for word. Agents do not see the chat, so this file is the only source of truth. Add every later answer at the end.
2. **Plan**, one line per scene, plus a short list of what is unclear or contradicts itself. **OK.**
3. **Voice and shared cast, two agents at the same time.** One makes the voice lines and `timings.json`. The other builds characters, sets and props once, as shared files, with a picture of each and a guide (positions, cameras, setters, one tested example).
4. Show the character pictures. **OK.** Then lock the shared files: `sha256sum` them into `locked.sha`.
5. **Scene agents**, about two scenes each, at the same time. Each one writes only in its own `episodes/s<n>/` folder and reports wanted changes to shared files instead of making them.
6. Put one still per scene side by side, fix mismatches, show them. **OK.**
7. Render the scenes, join them, add the sound.
8. **Checker**: a fresh agent that gets only BRIEF.md and the finished video ([agents/3d-explainer-checker.md](agents/3d-explainer-checker.md)). Fix real problems, then have the changed parts checked again.

## Commands

Run from the project copy of `template/`.

```bash
# voice: one file per scene, normal speed, then exact scene lengths
python audio/voice.py line1.txt --rate +0% --out line1          # and so on
python audio/scenes.py --min 4,5,5,6 --hold 1                   # timings.json, line*.wav, vo.wav

# stills and scenes; one.sh lets only one heavy job run at a time, also when several agents share the computer
bash one.sh node render.mjs s1/scene --stills 0,1,2 --out stills/s1 --jobs 1 --scale .5
bash one.sh node render.mjs s1/scene --fps 30 --out out/s1.mp4 --jobs 1

# sound and join; list.txt has one line per scene: file 's1.mp4'
node audio/make_audio.mjs --cues cues.json --dur 41 --vo vo.wav --bed pad --under 18 --out audio.wav
ffmpeg -f concat -safe 0 -i out/list.txt -i audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -movflags +faststart final.mp4

# small flickering spots, one scene at a time
node flicker.mjs out/s1.mp4
```

- Scene length = the longer of the brief's length and the voice line plus 0.3 s. Lock the voice first: all action hangs on its word times.
- `--under 18` keeps music far below a calm voice. Use `pop`, `tick` and `ding` at gains of 0.1 to 0.4.
- Block captions: `captions: [{ in: 0, out: 99, lines: ['By morning,', 'they may be gone'] }]`, one or two lines, whole text at once.

## Safe areas for app buttons (1080x1920)

Nothing important in the top 15 % (y < 288), the bottom 25 % (y > 1440) or the right 15 % (x > 918). Captions use y 300-510, so keep faces, messages and the main action in y 540-1440. Measure on a full-size still. Shrink a still to 360 px wide to see whether on-screen text can be read on a phone.

## What to write in PLAN.md for the scene agents

- Folders, render command, safe areas, and "locked files: report, do not change".
- A **continuity table**: for each scene, where everything is on its first and its last frame (who holds what, which lights are on, what must not be seen yet).
- Cuts: where a thing changes place between two scenes (in the hand, then on its stand), plan it or hide it.

## Mistakes that cost time

| Problem | Do this |
|---|---|
| Black scribbles that flicker where two boxes meet | Two surfaces lie in exactly the same plane. Move one by 5-10 mm. Typical: shelf post and board, lid and box, awning and wall |
| Checking flicker with the average of the whole picture finds nothing | Use `flicker.mjs`, and look at 8 frames in a row at full size |
| A pen beside the hand, a hand through paper or a counter edge | Look at every grip close up. Bring hands in from above. Tip on the line, shaft between thumb and finger |
| Glow plane cuts through a board with a hard edge | Set `depthTest = false` on the glow material |
| Additive yellow glow turns pink on navy | Tint it warmer and use less of it |
| Feet slide when a character turns while walking | Move the body over the planted foot, not along a smooth path |
| Hand or finger covers the one thing to read | Hold paper by its edge or corner |
| Camera too wide, so characters are small | Use overlap (things in front of each other) to win width, then move closer |
| Stills look fine but the motion jumps | Look at a still every 0.25 s, and every 0.05 s around grips and landings |
| "Hold the last frame" still moves a little | Clamp time for poses **and** camera, then compare frames |

## Before you hand it over

Say the file path, length and size, what was checked and how, every small flaw that is left, and what nobody could check (an agent cannot hear whether a voice sounds friendly). Give a preview copy with MP3 sound for editors that cannot play AAC.
