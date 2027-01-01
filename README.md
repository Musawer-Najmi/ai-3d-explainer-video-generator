# AI 3D Explainer Video Generator: a free Claude Code skill

Turn a question into a **3D explainer video** with an AI agent: script, English voiceover, 3D animation, captions, music and final edit. This free, open-source AI video generator makes vertical reels and shorts, and works with **Claude Code, Google Antigravity, OpenCode** and other agents that read `SKILL.md`. Everything is drawn by code with three.js and rendered on your own computer. There are no 3D files to download.

[![Cel-shaded 3D explainer reel made by an AI agent: a stopwatch, a storm of number tiles, and a boy growing old at his desk](docs/demo.gif)](docs/demo.mp4)

*An 11-second demo made only with this skill. Click it for the version with music and sound effects.*

## What it makes

1080x1920, 60 fps (or 30 fps) reels for Instagram, TikTok and YouTube Shorts that answer questions such as "how long would it take to count to a billion?"

![Six frames: stopwatch close-up, number storm, boy at a desk, city growing behind him, old man in the snow, the answer](docs/sheet.jpg)

- **Cel-shaded look:** two-tone shading, ink outlines, hatched shadows and painted textures
- **One flying camera** with fast moves, long settles and landing shakes, using timing measured frame by frame from a viral reel
- **Word-by-word captions** with a boxed keyword, or fixed two-line captions that stay clear of the app buttons
- **Story videos too:** give it a script with scenes, characters and voice lines, and [STORY.md](STORY.md) shows how to split the work between agents
- **Ready-made kit:** 10 characters, 7 sets, 19 props and a library of effects
- **Sound:** built-in music beds, sound effects and tape-stops, mixed to -14 LUFS, plus an English voiceover with word timings
- **Five agent briefs:** analyst, builder, critic, checker and tester

## Install

You need [Node 20+](https://nodejs.org), [ffmpeg](https://ffmpeg.org/download.html) and Chrome or Edge. There is nothing to `npm install`.

**Claude Code**

```bash
git clone https://github.com/Musawer-Najmi/ai-3d-explainer-video-generator.git ~/.claude/skills/3d-explainer
```

**Antigravity or OpenCode** (run this in your project folder)

```bash
git clone https://github.com/Musawer-Najmi/ai-3d-explainer-video-generator.git .agents/skills/3d-explainer
```

Then ask your agent:

> Use the 3d-explainer skill to make a reel about how deep the ocean really is.

In Claude Code you can also type `/3d-explainer` and your topic.

## Try it without an agent

```bash
cd 3d-explainer/template
node audio/make_audio.mjs --cues audio/cues.example.json --dur 11.2 --bed phonk --out audio.wav
node render.mjs TEMPLATE --audio audio.wav --out demo.mp4
```

Live preview: `node render.mjs --serve`, then open `http://localhost:5190/?ep=TEMPLATE`.

For a voiceover, run `pip install edge-tts`, then `python audio/voice.py script.txt --out vo`. This sends your script to Microsoft's online voice service. To keep it private, record your own voice and pass `--audio my_voice.wav`.

## Questions

**Is it a text-to-video model?** No. Your AI agent writes the scene as code and your computer renders it. There are no video credits to buy, and you can change any frame.

**What can I use it for?** Explainer videos, educational and science shorts, faceless videos, "how big" and "how fast" comparisons, and motion graphics.

**Why is my video silent in VS Code or Antigravity?** The editor's built-in player cannot play AAC audio. Open the file in a normal video player.

## What's inside

| Path | What it is |
|---|---|
| [SKILL.md](SKILL.md) | The full guide: style, camera, animation, captions, script and sound |
| [STORY.md](STORY.md) | Videos with several scenes and characters: order of work, commands, common mistakes |
| [agents/](agents) | Briefs for the five helper agents |
| [ref/](ref) | Shot notes, sound analysis and per-frame camera data |
| [template/](template) | The renderer, the kit, the starter episode, the planning sheet and the critique sheet |

## Style reference

The style was studied from [a reel by simplified_3d](https://www.instagram.com/reel/DhcWS9OxK82/). This project is not connected to that creator. Their video, frames and script are not in this repository. Make your own topics, scripts and characters, and use music you have the right to use.

## Licence

[MIT](LICENSE). Includes [three.js](https://threejs.org) (MIT) and the Google Sans font (SIL Open Font License); their licences are next to the files.
