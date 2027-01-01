# 3D Explainer: AI agent skill for cel-shaded 3D explainer videos

Turn a question into a **vertical 3D explainer reel** with an AI coding agent. This free, open-source skill works with **Claude Code, Google Antigravity, OpenCode** and other agents that read `SKILL.md`. Everything is drawn by code with three.js and rendered on your own computer. There are no 3D files to download.

[![Cel-shaded 3D explainer reel made by an AI agent: a stopwatch, a storm of number tiles, and a boy growing old at his desk](docs/demo.gif)](docs/demo.mp4)

*An 11-second demo made only with this skill. Click it for the version with music and sound effects.*

## What it makes

1080x1920, 60 fps reels for Instagram, TikTok and YouTube Shorts that answer questions such as "how long would it take to count to a billion?"

![Six frames: stopwatch close-up, number storm, boy at a desk, city growing behind him, old man in the snow, the answer](docs/sheet.jpg)

- **Cel-shaded look:** two-tone shading, ink outlines, hatched shadows and painted textures
- **One flying camera** with fast moves, long settles and landing shakes, using timing measured frame by frame from a viral reel
- **Word-by-word captions** with a boxed keyword
- **Ready-made kit:** 10 characters, 7 sets, 19 props and a library of effects
- **Sound:** built-in music beds, sound effects and tape-stops, mixed to -14 LUFS, plus an English voiceover with word timings
- **Four agent briefs:** analyst, builder, critic and tester

## Install

You need [Node 20+](https://nodejs.org), [ffmpeg](https://ffmpeg.org/download.html) and Chrome or Edge. There is nothing to `npm install`.

**Claude Code**

```bash
git clone https://github.com/Musawer-Najmi/3d-explainer.git ~/.claude/skills/3d-explainer
```

**Antigravity or OpenCode** (run this in your project folder)

```bash
git clone https://github.com/Musawer-Najmi/3d-explainer.git .agents/skills/3d-explainer
```

Then ask your agent:

> Use the 3d-explainer skill to make a reel about how deep the ocean really is.

## Try it without an agent

```bash
cd 3d-explainer/template
node audio/make_audio.mjs --cues audio/cues.example.json --dur 11.2 --bed phonk --out audio.wav
node render.mjs TEMPLATE --audio audio.wav --out demo.mp4
```

Live preview: `node render.mjs --serve`, then open `http://localhost:5190/?ep=TEMPLATE`.

For a voiceover, run `pip install edge-tts`, then `python audio/voice.py script.txt --out vo`. This sends your script to Microsoft's online voice service. To keep it private, record your own voice and pass `--audio my_voice.wav`.

## What's inside

| Path | What it is |
|---|---|
| [SKILL.md](SKILL.md) | The full guide: style, camera, animation, captions, script and sound |
| [agents/](agents) | Briefs for the four helper agents |
| [ref/](ref) | Shot notes, sound analysis and per-frame camera data |
| [template/](template) | The renderer, the kit, the starter episode, the planning sheet and the critique sheet |

## Style reference

The style was studied from [a reel by simplified_3d](https://www.instagram.com/reel/DhcWS9OxK82/). This project is not connected to that creator. Their video, frames and script are not in this repository. Make your own topics, scripts and characters, and use music you have the right to use.

## Licence

[MIT](LICENSE). Includes [three.js](https://threejs.org) (MIT) and the Google Sans font (SIL Open Font License); their licences are next to the files.
