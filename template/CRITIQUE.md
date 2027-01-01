# Critique gate

Give this page to a fresh agent, together with the draft video and `../ref/`. It must look at frames, not at the code or at the maker's notes.

**How:** make a sheet of the draft (`ffmpeg -i draft.mp4 -vf "fps=2,scale=216:-1,tile=10x4" sheet_%02d.jpg`) and full-size stills of each beat. Put them next to `ref/stills/` of the closest scene. For a rebuilt reference scene use `node compare.mjs <episode> --times ... --offset <reference seconds>`.

Score each line 0-10 against the reference. Give the frame number and the exact fix for anything under 8.

| # | Check | 10 means |
|---|---|---|
| 1 | Ink lines | On every object, 2-4 px, dark navy, none missing and none doubled |
| 2 | Shading | Two tones, hatching visible inside shadows, painted mottling, no smooth plastic gradient |
| 3 | Colour | Set palette within about 10 % of the reference; lime appears once per beat, on the answer |
| 4 | Detail | Hero props carry labels, vents, screws, stains. The background is furnished |
| 5 | Characters | Proportions and faces like the reference; eyes look at the action; nobody is frozen |
| 6 | Camera path | Two or more axes, fast start, long settle, never still, no overshoot |
| 7 | Motion blur | On fast moves only, smooth, no visible copies |
| 8 | Object motion | Pops overshoot, landings squash and smoke, crowds ripple |
| 9 | Composition | Subject fills 35-60 % of the height, caption area stays readable, horizon slightly tilted |
| 10 | Captions | Position, weights, box and handles match; words land within 3 frames of the voice |
| 11 | Story | Each noun has its picture; each number shows its size; the joke reads with the sound off |
| 12 | Sound | Voice clear, music under it, tape-stops on the turns, an effect on each hit |

**Pass:** nothing under 7, and an average of 8 or more. Otherwise fix the three lowest and run it again. A score given without a frame number does not count.
