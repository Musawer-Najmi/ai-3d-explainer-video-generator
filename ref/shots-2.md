# Shots 2: frames 1608-3197 (26.8-53.3 s)

> **Correction (checked against `data/camera_per_frame.csv`):** impact shake IS present on most landings in the whole reel, about 19 times, including frames 89, 106, 1304, 1484, 2885, 2932, 3239, 3355, 3492, 3537, 3578, 4346, 4376 and 4439. Median kick 13 px and 0.7 degrees of roll, 9-frame period, halving about every 10 frames; the largest kick is 45 px. Ignore any line below that says there is no shake.

Source: simplified_3d reel "RTX 5090 Speed Explained", 1080x1920, 60 fps. Frame numbers start at 0; seconds = frame / 60.

Tags: **[M]** = measured (optical flow, pixel sampling or counted frames). **[E]** = estimated by eye. **[G]** = guess about how it was built.
Event frames were read by eye from a sheet of every frame: treat them as +/-1. Optical flow is only trustworthy where stated.

## 0. What matters most in this range

- **One hard cut in 26.5 s** (2155 -> 2156). Everything else is one camera flying through, a change of set under the camera, or a flash of 3-8 frames.
- **Rhythm: fast move, long settle.** A fast, motion-blurred move of 8-25 frames, then an exponential settle that never fully stops. No camera overshoot was seen.
- **The camera decelerates exponentially [M].** Remaining distance is multiplied by about 0.45 every 6 frames on a snappy settle (tau = 7.5 frames), 0.55 on a normal one (tau = 10), 0.72 on a big crane (tau = 18). Use `pos += (target - pos) * (1 - exp(-1/tau))` at 60 fps.
- **Every beat has one lime (#C3E723 family) event** that tells the eye where to look: ring glow, chip tops, answer sheets, answer slips, wedge on the stopwatch.
- **Scale is the joke.** Each beat starts on one item (chip, student, sheet, block) and then pulls back to thousands.

## 1. Shot table

| # | Frames | Seconds | Set | Action | In | Out |
|---|---|---|---|---|---|---|
| 1 | 1608-1626 | 26.80-27.10 | Exam hall, professors at desks on dais, chalkboard | Camera pulls straight back. The whole room darkens: mean brightness 161 -> 88 [M], the shadow of something falling | Continues the previous shot | GPU drops in front of the back wall |
| 2 | 1626-1660 | 27.10-27.67 | Same floor; walls leave, open sky | Giant RTX 5090 falls in from the top, 3 frames (1626-1629), behind the dais. White dust ring. Chairs are thrown outwards. Roof trusses and lamps fly up out of frame by 1654. Light returns | No cut | Settles |
| 3 | 1660-1782 | 27.67-29.70 | GPU as a building, 16 professors on dais, sky | Hold at wide, then slow push and sideways orbit. Fans spin. Ring light changes lime -> green -> teal -> lime | No cut | Shroud lifts |
| 4 | 1783-1791 | 29.72-29.85 | GPU exploded view | Fans drop out downwards-left, shroud and heatsink fly up in layers, green PCB and GPU package are left | No cut | Dive |
| 5 | 1791-1814 | 29.85-30.23 | PCB -> substrate -> purple die | Accelerating dive until the die fills the frame, out of focus | No cut | Flash to pale lilac (#D9D5F2 [E]), peak at 1814 |
| 6 | 1814-1826 | 30.23-30.43 | Dark navy circuit floor | Lilac veil clears over 8-9 frames. One chip pops up at 1817, neighbours 1-4 frames later. Lime tops | Flash | Crane up |
| 7 | 1826-1888 | 30.43-31.47 | Field of 21,760 chips | Fast crane up and back: chip -> blocks -> full plane. From about 1855 the plane goes dark and lime bands ripple over it | No cut | Swoop down |
| 8 | 1888-1927 | 31.47-32.12 | Same field, lights off | Camera dives and rolls down to desk height between the chips, very blurred | No cut | Lands on one chip |
| 9 | 1927-1974 | 32.12-32.90 | Chip portrait, field behind | Holds on a smiling dark chip. 1948: top lights lime, chip hops. Neighbours light within 2-6 frames, haze turns green | No cut | Pull back |
| 10 | 1974-2010 | 32.90-33.50 | Field of lit chips | Pull back and up, then a slow swing. Chips ripple up and down | No cut | Floor changes |
| 11 | 2010-2030 | 33.50-33.83 | Circuit floor -> hall tiles | Floor swaps in 1-2 frames (diagonal edge visible at 2010). Nearest chips jump, tumble, shrink and vanish. Student desks pop up where they stood, spreading away from the camera | Swap under a moving camera | Crane up |
| 12 | 2030-2060 | 33.83-34.33 | Endless students | Crane up, rolls until the aisle runs diagonally | No cut | Swoop |
| 13 | 2060-2130 | 34.33-35.50 | Exam hall, one student in front | Swoop to a front-row student, settle, slow pull back. 2118-2119: students look up, mouths open, pencils raised | Whip | Crane up |
| 14 | 2130-2155 | 35.50-35.92 | Same hall | Blurred crane up to the full crowd | No cut | **Hard cut** |
| 15 | 2156-2183 | 35.93-36.38 | Same student, other angle | Light dims in about 15 frames (2160-2175). He looks worried | Hard cut | No cut |
| 16 | 2183-2247 | 36.38-37.45 | Same | Purple tangle falls, lands on his head at 2186. Dust. Camera orbits fast round him (2187-2207). Spiral eyes, wavy mouth, 5-6 stars circle him. Tangle swells 2243-2246 | No cut | Tangle pops |
| 17 | 2247-2268 | 37.45-37.80 | Same | Tangle bursts: lime sparks and white cloud. Light returns in about 8 frames. Hands on head, then a neutral face | No cut | Tilt up |
| 18 | 2268-2322 | 37.80-38.70 | Hall with roof | Camera pulls back and tilts up. Question sheets start falling about 2290 | No cut | Truck |
| 19 | 2322-2351 | 38.70-39.18 | Same | Sideways truck of one desk pitch. Hundreds of sheets, one "2 + 3 =" glides to our student | No cut | Push |
| 20 | 2351-2400 | 39.18-40.00 | One desk | Fast push in. Sheet is on the desk. Others fly past the lens, "6 + 1" fills the frame 2397-2403 | No cut | Pull back |
| 21 | 2400-2442 | 40.00-40.70 | Desk -> many rows | 2407: sheet turns lime, "2 + 3 = 5 ✓", starburst and sparks. Camera pulls back; other sheets turn lime. 2439-2441: lime wave runs over the crowd | No cut | Cards flip up |
| 22 | 2442-2457 | 40.70-40.95 | Crowd -> white wall | Students raise blank white cards, front to back, about 5 frames. Camera turns to face the card plane. Seams become a grid | No cut | Cards become pixels |
| 23 | 2457-2497 | 40.95-41.62 | Pixel wall: gamepad | Cells flip from white to picture 2457-2465 while the camera pulls back | Cell flip | Noise |
| 24 | 2497-2521 | 41.62-42.02 | Pixel wall: noise | Random colour cells spread from the gamepad's centre to the whole frame, 7 frames. Noise holds | Cell dissolve | Cell dissolve |
| 25 | 2521-2542 | 42.02-42.37 | Pixel wall: driving game | Picture resolves from top-left to bottom-right with a ragged edge, 21 frames | Cell dissolve | - |
| 26 | 2542-2707 | 42.37-45.12 | Same | 2547: sun glows, rays and road reflections grow. 2586: mountains and trees get shadow sides, long shadows, tail-light glow. Road scrolls | - | Flash white, 2706-2709 |
| 27 | 2709-2774 | 45.15-46.23 | Hall, paper mountain | Students with backpacks run at a mountain of sheets, arms up. 2738-2750 camera swings round and up. 2748: dust clouds. Mountain is torn apart | White veil clears over 8 frames | Flash white, 2773-2775 |
| 28 | 2775-2884 | 46.25-48.07 | Workbench | GPU spins on its yaw axis and lands. Lime tint pulse. Brain character runs in, jumps on the lever's knob | White veil clears over 6 frames | No cut |
| 29 | 2884-2925 | 48.07-48.75 | Same | Brain pulls the lever: lime burst at the pivot, mat and GPU light up. Brain jumps off | No cut | No cut |
| 30 | 2925-2965 | 48.75-49.42 | Same | Brass stopwatch falls in. Its hand sweeps and leaves a lime wedge. Three streams of sheets leave the GPU, fountain of lime slips, paper stack rises | No cut | Whip up |
| 31 | 2965-2978 | 49.42-49.63 | Wall behind the stack | Camera whips up with the stack, pegboard blurs past | No cut | Flash white, peak 2977 |
| 32 | 2978-3022 | 49.63-50.37 | Sky, then clouds | Camera follows the top of the growing stack. Gulls, clouds, fighter jet pass downwards | White veil clears over 8 frames | Sky darkens |
| 33 | 3022-3137 | 50.37-52.28 | Space | Same stack. Satellite (3031-3050), astronaut (3051-3074), Moon (3070-3112) pass downwards | Colour ramp | Flash pale grey, peak 3138 |
| 34 | 3138-3197 | 52.30-53.28 | Earth from space | Stack shoots out of the Earth and off the top in 5 frames. Camera pulls back. Glint 3157-3181 | Veil clears over 9 frames | Flash lilac (#A995E0 [E]), peak 3199 |

## 2. Camera

FOV and pitch are all [E]. Horizon height is % of frame height from the top, read off stills. Zoom values are products of the per-frame flow zoom.

| Shot | Framing | Move | Numbers and easing | Blur / focus |
|---|---|---|---|---|
| 1 | Chalkboard centred; desks 12% high | Straight pull back | Zoom 0.89 then 0.88 then 0.93 per 6 frames [M, inlier 0.7]. Steady, still moving at the handover | Sharp |
| 2 | GPU fan ring 30% of height at 1630 -> full card 27% at 1660 | Pull back and crane up, pitch about -5° to -20° | 0.71, 0.77, 0.84, 0.94, 0.955, 0.988 per 6 frames [M trend, low inlier]: exponential, tau about 12. 30 frames | Blurred 1628-1645, sharp by 1650 |
| 3 | Card top edge at 32-35%, bottom at 72%. Dais at the bottom, 25% high. FOV about 40° | Push 1680-1715, then lateral orbit. The dais slides right, then left, across the frame while the card stays put: real parallax | Zoom 1.09, 1.14, 1.12, 1.08, 1.06, 1.07 per 6 frames [M]. Then +/-4 px/frame sideways. Ease in and out | Sharp |
| 4-5 | Die centred at 55% height | Dolly into the die, slight yaw | Zoom 1.45, 2.5, 2.1, 1.63, 1.10 per 6 frames from 1788 [M, low inlier]. Ease in-out, 26 frames, fastest at 1794-1799 | Radial blur from 1791. Still soft at the end: reads as focus loss |
| 6 | One chip 35% wide. Pitch about -50°, roll about 15° | Small drift back | Zoom 0.92 per 6 frames [M] | Sharp 1820-1825 |
| 7 | Chip 40% wide -> whole field. Pitch -50° -> -35° [E] | Crane up and back, plus roll back to level | Zoom per 6 frames from 1830: 0.47, 0.44, 0.56, 0.66, 0.74, 0.80, 0.87, 0.91, 0.95 [M, inlier up to 0.95]. tau = 18. Kick-in takes 2 frames | Strong blur 1826-1840, sharp from 1862 |
| 8 | Ends on a chip 42% wide, 38% high, horizon 13% | Swoop: dive, yaw about 60° [E], roll about 10° | 1888-1925, peak 1889-1897. About 37 frames, ease in-out | Heaviest blur in the range: sharpness 220-290 against 3000+ at rest [M] |
| 9 | Chip 70% wide, centre at 60%. Pitch about -10° | Creep sideways | Settles by 1940. Flow under 4 px/frame after that [M] | Sharp front; far rows softer from 1975 |
| 10 | 2-3 chips in the front row | Pull back, truck, slow swing | Zoom 0.90, 0.80, 0.82, 0.89, 0.95 per 6 frames [M] | Blurred 1976-1984 |
| 11 | Floor at 0-100%, horizon at the top edge or above | Keeps drifting through the change of set | Roll changes about 5° per 6 frames [M, low inlier] | Sharp |
| 12 | Students 8% high -> 3%. Horizon above the frame | Crane up, pitch down to about -45° | dy 344, 229, 135, 76 px per 6 frames [M]: tau = 11 | Light |
| 13 | Student with desk: 55% of height. Horizon 25%. Pitch about -12°, FOV about 45° | Swoop down and truck, then slow back-off | 2060-2085 (25 frames). Then zoom 0.95, 0.965, 0.98, 0.985, 0.995 per 6 frames [M] | Blurred 2062-2080 |
| 14 | Student -> 3% high. Horizon 5% | Crane up with a small dip first (subject slides down and out of frame) | 2130-2155. dy 603, 367, 166 per 6 frames [M]: tau about 7.5 | Blurred 2130-2145 |
| 15 | Student with desk 50% high. Horizon 25%, windows left | Slow orbit, about -4 px/frame, zoom 1.007 per 6 frames [M] | Linear | Sharp |
| 16 | Same, +5% larger | Orbit round the student: windows go from left to right of frame | dx per 6 frames: -57, -345, -246, -112, -25, -1 [M]. Starts at 2187 (impact), tau about 7.5 | No visible blur on the student |
| 17 | Student 65% high. Horizon 32% | Slow orbit | +4 px/frame [M] | Sharp |
| 18 | Student drops to the lower third. Horizon from 30% to 47-56% | Tilt up and pull back | dy 134, 186, 111, 64, 34, 18, 11, 7, 4.5 per 6 frames [M]: tau = 10 | Light blur 2270-2282 |
| 19 | Horizon 48% | Truck right -> left in frame | dx -98, -167, -157, -127, -85 per 6 frames [M]: ease in-out, 30 frames | Sharp |
| 20 | Desk 75% wide; student with desk 62% high | Push and pitch down | Zoom 1.27, 1.24, 1.10, 1.05 per 6 frames [M]; dy -159, -224, -188, -108, -64, -34, -17, -9 (tau = 9.4) | Blurred 2352-2370. Near sheets blurred on their own |
| 21 | Student 60% -> 15% high | Pull back and crane up | Zoom 0.96, 0.81, 0.79, 0.83, 0.90, 0.94, 0.98 per 6 frames [M] | Background soft 2402-2415 |
| 22 | Cards fill the frame | Pitch until the lens is square to the card plane | 2447-2457 | Strong |
| 23 | Gamepad 120% -> 100% of width, centre at 65% height. Flat front view, FOV irrelevant | Pull back | Zoom 0.36, 0.60, 0.79, 0.90, 0.955, 0.980, 0.991, 0.997 per 6 frames [M, inlier 0.9-1.0]: **the cleanest fit in the range, tau = 7.5** | Radial blur to 2464 |
| 24-26 | Full-frame flat picture | Locked. Zoom under 1.002 per frame | The scene moves, not the camera | Soft sub-cell blur on moving items |
| 27 | Runners 30% high in front. Horizon 38%, later 28% | Handheld-like drift, then swing left and up, then slow truck | Flow unreliable (crowd) | Background blurred 2740-2750 |
| 28 | GPU 75% wide, 20% high, centre at 57%. Bench edge at 82%. Pitch about -15°, FOV about 35° | Slow orbit. The bench edge tilts from 9° up-right (2787) to level (2858) to 8° down-right (2896) and back to level (2934) [M on stills] | Continuous ease in-out, about 60-70 frames each way | Sharp |
| 29 | Same | Orbit continues; **no camera shake** on the lever hit: under 12 px for 3 frames [M] | - | Sharp |
| 30 | GPU at 60%, stopwatch left, brain centre | Nearly static, then begins to tilt up at 2952 | dy 79, 115 per 6 frames [M] | Sharp |
| 31 | Stack 30% of width | Whip up | 2965-2977. 71, 107, 120, 124, 125, 116, 112, 104, 91 px/frame [M] | Vertical blur about 70-100 px [E]; stack softer than GPU |
| 32-33 | Stack top at 65%, slip cloud at 50%, cloud 80% wide | Camera rides with the stack top; the world falls past | Props cross the frame in 20-45 frames. Small sway: stack x drifts about 5% | Sharp props, speed streaks instead of blur |
| 34 | Earth 75% of width -> 46%, centre at 78% height. Stack vertical on the centre line | Pull back, perfectly steady | Zoom 0.931 per 6 frames for 36 frames (constant), then 0.959, 0.982, 0.991 [M, inlier 0.97] | Sharp |

Camera rules to copy:
1. Blur is strongest in the first third of a move and gone once zoom speed drops below about 1% per frame.
2. Almost every move mixes at least two of: dolly, crane, yaw, pitch. Pure single-axis moves happen only on flat pictures (23) and the Earth (34).
3. Moves start on an action: impact, pop, light change, word.
4. Depth of field is light. It appears on far rows after a pull back and in the macro dive.
5. Captions are in screen space and never move or blur with the camera.

## 3. Animation timing

| Event | Frames | Detail |
|---|---|---|
| GPU drop | 1626-1629 | 3 frames from off-screen to rest, no visible bounce |
| Impact dust | 1631-1676 | Ring of sphere clusters. Full size by about 1640, breaks into small balls 1650-1660, each shrinks to zero by 1676. Life about 45 frames |
| Thrown chairs | 1636-1684 | Tumble on all axes, ballistic arcs, leave through the bottom. 48 frames |
| Fan spin | 1630-1782 | About one blade pitch per 2-3 frames [E]. Spokes stay readable |
| Ring light cycle | 1697-1780 | Lime #C3DE28 -> green #45EA7D (1745) -> teal (1760) -> lime (1780). About 83 frames |
| GPU explode | 1783-1791 | Layers leave at different speeds: fans first, shroud 2 frames later, heatsink last. Ease-in, no settle because the camera dives |
| First chips pop | 1817-1823 | Scale and rise, 3-5 frames each, 1-2 frames between neighbours |
| Lime ripple over the field | 1855-1897 | 2-3 bands, each about 10% of the field deep, sweep towards the camera at about 1% of frame height per frame |
| Chip lights up and hops | 1948-1954 | Top turns lime in 1 frame, body rises about 10% of its height by 1949-1950, falls by 1952 |
| Second hop | 1958-1965 | Same idea, legs leave the floor. Delay grows with distance, so the field moves as a wave |
| Green haze | 1950-1966 | Ambient shifts navy to green over about 16 frames. Body #1E2759 -> #5C7075 |
| Chips flee | 2011-2019 | Hop, tumble, shrink to zero over about 6-8 frames, nearest first |
| Desks and students pop in | 2015-2030 | First one at 2015-2016, then a wave away from camera. Each scales from 0 in about 4-5 frames; overshoot too small to measure |
| Look up | 2118-2119 | Face swap in 1 frame: eyes get bigger, mouth opens |
| Tangle falls | 2183-2186 | 3 frames to land |
| Tangle squash | 2186-2190 | Flattens, then recovers over about 4 frames. Hair squashes with it |
| Tangle dust | 2188-2205 | Two sphere clusters left and right, drift out, shrink to nothing. 17 frames |
| Dizzy stars | 2200-2246 | 5-6 stars on a tilted ring round the head. About one turn per 40-50 frames [E]. They scale out 2240-2246 |
| Tangle swell and pop | 2243-2249 | Scales to about 115% over 3 frames, gone by 2249. Lime core at 2246, lime dots 2247-2259, white cloud 2247-2260 |
| Sheets falling | 2290-2405 | Flat cards flutter on two axes, density grows over 40 frames. Landing glide of the hero sheet 2332-2355 |
| Answer pops | 2406-2420 | Sheet lime in 1 frame, 4-point star 2408-2417 (grows 3, shrinks 6), about 20 lime dots thrown upwards |
| Lime wave over crowd | 2439-2442 | 3-4 frames for the whole crowd |
| Cards raised | 2442-2447 | Front rows first, 5 frames to cover the crowd |
| Cells flip to picture | 2457-2465 | Each cell flips on its own random delay (0-5 frames), 2-3 frames per flip |
| Noise takeover | 2497-2504 | Starts at the centre of the gamepad, radius covers the frame in 7 frames, soft random edge 10-15 cells wide |
| Picture resolves | 2521-2542 | Diagonal front, random edge about 10 cells wide |
| Sun rays | 2547-2562 | 8-10 wedges grow from the sun to the frame edge in 15 frames, then turn very slowly |
| Shadows | 2586-2625 | Mountain shade sides in 8-10 frames. Tree and car shadows slide in, then scroll with the road |
| Running crowd | 2709-2774 | About 12-14 frames per run cycle [E], each child at its own phase. Arms up, hands wave |
| Dust clouds at mountain | 2748-2774 | Largest puffs in the range: up to 25% of frame width. Still growing at the flash |
| GPU spin and landing | 2775-2805 | 180° in the first 5 frames, next 360° in 20 frames: decelerating yaw. Hovers, drops about 8% of frame height 2795-2805. Small puff line 2806-2826 |
| Lime tint pulse on GPU | 2822-2829, 2855-2862, 2886-2901 | Whole object blends to lime by about 50% and back: 2-3 frames in, 5-8 out |
| Brain runs in | 2825-2860 | Small hops: one about every 9-12 frames, about 4% of frame height |
| Glint on GPU corner | 2854-2876 | 4-point star, grows in 4 frames, turns slowly, shrinks over 15 |
| Brain jumps on the knob | 2861-2874 | 13 frames, one full forward tumble, lands at the top |
| Lever pull | 2880-2886 | Knob goes from vertical to about 35° left in 6 frames, brain hangs on |
| Lever burst | 2885-2905 | About 60 lime dots from the pivot, fall out within 15-20 frames |
| Brain jumps off | 2905-2917 | 12 frames, tumbles, small squash on landing |
| Stopwatch falls | 2925-2932 | 7 frames. Squash at 2932-2933 about 10% [E], upright at 2935. Dust 2933-2947 |
| Stopwatch hand | 2938-2965 | About 160° in 26 frames, near linear (about 6° per frame). Lime wedge fills behind it |
| Sheet streams | 2944-2970 | 3 ribbons of overlapping sheets (white, blue, lime) arc out of the fans |
| Slip fountain | 2954 on | Hundreds of lime slips hover above the stack as a boiling cloud; each tumbles |
| Blocks added to the stack | 2979-3137 | The stack top drops and is refilled: one block every 2-3.5 frames [M on sheets]. This saw-tooth jitter gives the speed feeling |
| Stack leaves Earth | 3138-3143 | Full height in 5 frames |
| Glint on the stack | 3157-3181 | Long thin 4-point star with halo. Grows 5-6 frames, full about 3163-3172, turns, shrinks to 3181 |

Flashes (veil over the picture, old or new scene visible through it):

| Peak | Colour | In | Out |
|---|---|---|---|
| 1814 | Pale lilac | 1-2 | 8-9 |
| 2709 | White | 2-3 | 8 |
| 2775 | White | 2 | 6 |
| 2977 | White | 1-2 | 8 |
| 3138 | Grey-white | 2 | 9 |
| 3199 | Lilac | 3 | outside range |

The set changes on the peak frame. Out is always 3-5 times longer than in.

## 4. Captions

### Look [M unless tagged]
- One line, centred on x = 540, centre y = 325 px (17% of height). Never moves with the camera.
- Geometric rounded sans, close to Google Sans / Product Sans Bold [E]. x-height plus ascender about 52 px; box 88 px high (y 285-374).
- White fill. Dark navy outline about 5-6 px [E], so it reads on white.
- **Current word:** bold, pure white.
- **Past word:** switches to a lighter weight, and fades to about 55-65% opacity with the outline kept: it looks hollow. Takes about 3 frames, starting when the next word enters.
- **Key word:** navy box, about #273C63 over sky at about 85% opacity, thin blue border (#4A86E8 family). Round handles about 20 px wide, blue #3E79F0 with white ring, at **top-left and bottom-right only**. A boxed word keeps its box and stays bright when the next word comes.
- On near-black sets the box is invisible and only the border shows.

### Motion [M]
- Word in: opacity 0 -> 1 and blur about 10 px -> 0 over 4-5 frames. No slide, no scale.
- Key word: handles grow in 6-7 frames after the word, box fades in over 3 frames starting 9-10 frames after the word.
- New word added: the line re-centres at once (jump), 1-3 frames before the new word is visible.
- Line out: the whole line fades and blurs together in 3 frames. Gap to the next line 1-6 frames.

### Grouping

Rules: 1-4 words per line, at most one box per line, and only on the noun or number that is on screen. Numbers and names are one unit ("RTX 5090", "105 lakh crore").

## 5. Objects, characters, sets

Hex values are 7x7 px medians from full-res stills, rounded by video compression, and include the light of that frame. Values marked [E] were read by eye.

### Student (the crowd unit)
- **Proportions:** seated behind the desk, head about 45% of visible body height, wider than the shoulders.
- **Parts:** sphere head slightly flattened; sphere-nose; two small flattened ears; box torso with short puffed sleeves and a two-piece collar; flat lime tie; cylinder arms with sphere hands, no fingers; two rounded-box trouser legs; rounded shoes.
- **Face:** decal-like shapes lying on the head. Eyes are tall black ovals with a white dot at rest. In shock: white ovals with black pupils looking up. Mouth is a small dark-red ellipse, open oval in shock, zigzag when dizzy. Pink cheeks with 2-3 short hatch strokes. Short straight brows, often hidden by hair.
- **Dizzy:** eyes become white discs with a black spiral.
- **Colours:** skin lit #C38E62, skin shadow #996F4D, light skin #D7AC8D, hair #2B2121, shirt #F7F2F1, tie #74B300, trousers #1F2741, shoes #1C1D26, orange hat #F0903D.
- **Variation:** 2-3 skin tones x hair (curl cap made of many small spheres, smooth bob, bun, plaits) x orange beanie with pompom (about 1 in 3) x pencil colour x bottle colour (blue #74C5E7 or lime #82B124). Hero student always has curls and the lime bottle.
- **Implied joints:** root (hop, lean), neck (yaw, pitch), upper arm, forearm, face-state swap, hair scale for squash. Legs static when seated.
- **Runner version:** seen from behind, arms raised in a V, **hands with 4 fingers**, backpack (red, purple #AB66FA, yellow #E8AB23, blue #4876D5, pink, green) with a lime bottle on the side, two-bone legs.

### Exam desk
Top slab #D9A463, front panel #AF7943, four dark legs #555867 joined by low side rails. On it: ruled sheet, eraser cube, yellow or blue pencil case, bottle. Chair with curved orange-brown back.

### Crowds [G on method]
Instanced grid, identical desk spacing, aisle every few columns. All face the camera. Variation is per instance: skin, head type, hat, item colours, phase. In wide shots rows turn into orange and brown noise; outlines get thinner with distance instead of turning black. Use instanced meshes with 4-6 head types, per-instance colour and a lower-detail version beyond about row 8.

### Professors on the dais
16 (4 x 4) at heavy brown panelled desks #7A4A36 with stacks of yellow and green books. White hair and beard built from balls, round glasses, suits in blue, green, purple, brown. Dais: stacked pale slabs, green carpet edge with gold fringe #CDAD3B. Small writing motion only.

### GPU, RTX 5090
- **Body:** wide box, about 2.7 : 1. Cream-white shroud with angled armour cuts, red-orange stripe #E05C44 along the top, dark panels #3A414C between fans, hazard ticks, screws, labels "RTX 5090", "32 GB GDDR7", "512-BIT · 32 GB GDDR7 · PCIe 5.0 x16".
- **Fans:** 3, each a deep ring with a thin emissive ring #C3DE28 (colour changes), 13-15 curved blades #525B69 [E count], hub with red and white target circles #E85F51.
- **Inside (4):** heatsink plates #9B9BA5, copper heat pipes #955A45, PCB #1A493B with black memory chips, square substrate #829052 with gold pins, black frame, purple die #8B60AD with orange lines.
- **Back:** light grey plate #C0C4CC, X bracket with 4 screws and a lime centre, grid of vents, "RTX 5090" plate.

### CUDA-core chip character
- Rounded cube with very soft corners. Dark rim plate on top, then a raised square tile split in 4 by a cross.
- Legs: 4 flat gold pins at the front, 4 on the side, bent out at the foot. #D0AE5D, lit #FCF35D.
- Face on the front side: two tall white ovals with sphere feel, black oval pupils with a white dot, lime smile arc #D7F363. No brows, no nose.
- Body #1E2759 dark, #40466B lit from above, #5C7075 in green haze. Tile off #56679B, on #C9EA28.
- Joints: root translate, rotate and scale only.
- Floor: #17223B with raised-looking traces #5A72CC and round pads. Blocks of chips separated by thin and thick gaps; the gaps make the grid in the wide shot.

### Exam hall
Very long room. Left and right walls: tall arched windows between double pilasters, green radiators under each. Back wall cream #D2CAB3 with teal band #609E97. Roof: navy-blue trusses over a glass roof showing blue sky. Rows of green cone lamps on thin rods. Floor: large square tiles #BAD4E3 / #B1CDD9, slight value change per tile. Dim version (16): same set, everything multiplied by about 0.65 and cooler; wall becomes #888684.

### Problem props
- **Tangle:** one thick tube knotted 6-8 times, glossy, #9775D6, shadow #65489E. Tube along a closed curve; squash by scale.
- **Stars:** extruded 5-point, #F8D552.
- **Puffs:** 6-12 overlapping spheres #F5F4F2 [E], lilac shadow, outline only on the cluster and the sphere creases. Die by shrinking, never by fading.
- **Sheets:** thin white cards with one sum each ("2 + 3 =", "7 - 4 =", "6 + 1 ="), readable from both sides as mirrored text. Lime version #DDF45B with answer and tick.
- **Lime sparks:** flat-shaded small balls #DDF429, no outline.

### Pixel-game section (23-26)
The exception to the cel-shaded look, but still a surface in the 3D scene: the cards held by the crowd *are* the pixels.
- **Cell pitch 15 px at 1080 wide [M]** once settled: **72 x 128 cells**. A thin darker seam surrounds every cell, and seams are not perfectly regular, as separate cards would be.
- Each cell shows one flat colour. No cel shading, no hatching, no ink outline. Shape edges have in-between tones, so the source picture is scaled down smoothly and not hand-dotted.
- **Build:** draw the 2D game on a canvas at 72 x 128, use it as a texture with nearest filtering on a plane, and multiply by a seam grid in the shader. [G] Add a per-cell offset for the flip, a per-cell random value for the noise, and a mask (radial, then diagonal) plus random threshold for the two dissolves.
- Movement is smooth inside the small canvas; fast items smear over 2-3 cells.
- **Gamepad:** flat front view, off-white #F5F3F4, outline #202C4C 2 cells thick, buttons lime #C3E723, pink #EB5A95, orange #ED9E3A, blue #3571DA, sticks #75809D. Background diagonal stripes #5086E8 / #3F77DE.
- **Driving game:** six flat sky bands #533BA5, #6248B5, #7C4DBA, #AD5AB9, #D066A5, #EA8482. Sun disc #F5E18B with cut lines. Mountains #7554A7. Grass in two-tone stripes near #60B96E. Road #575976, red and white kerb, dashed centre line. Palms with leaf #157357 and trunk #744434. Lime car from behind #AFC822, black spoiler #20202E, tail lights #F03838, white plate.
- **Three passes match the words:** "rang" = flat colour only, "roshni" = sun rays, glow and road reflections, "parchhaai" = shade sides and long shadows.
- Noise: full-range random RGB per cell. Cells change slowly or not at all during the hold [E].

### Workbench (28-31)
- Wooden table edge #B9915C over #A06931 with grain lines, blue cutting mat #88ACCA with fine and coarse grid. Lit state turns mint #B8F0E8.
- Wall: mint plaster #C0D3C6 with cloudy mottling. Pegboard #D0BFA6 with round holes, hanging spanner, pliers, yellow tape roll, orange pencil box, small shelf with teal #5CA194, pink and yellow blocks.
- **Lever box:** black base, yellow top #EBE434, hazard stripes, two bent cables, chrome rod with dark spring sleeve, glossy red knob #D0402F (lit #FC6D2F). One rotating joint.
- **Brain character:** pink sphere #F49EAB with a centre groove and side folds, lime cap #9FE711 on the top third, two dot eyes, small smile, two black stub feet, no arms. Joints: root, squash, feet.
- **Stopwatch:** brass rim #C0A047, cream dial #F9F0DE, black ticks and numbers 5-60, red hand, sub-dial, crown with ring, two side buttons. Wedge #DCF361.

### Paper stack and sky journey (31-34)
- **Block:** ream of sheets #DEDFCF with fine horizontal lines and two lime lines, lime strap #C5E424 with a buckle, thin wood board #D0B497 below. Each block is turned and shifted by a few degrees.
- **Slip cloud:** about 150-250 lime cards #D2E66E, back side olive #758428, each with a solved sum.
- **Background ramp:** sky #4D9EE0 / #A7CFF4 -> deep blue -> space #020210 (top) / #161C4D (bottom). Runs about 3012-3036.
- **Clouds:** very large sphere clusters #F8F7FA, shadow #C4CAED, clean ink edge.
- **Passing objects, in order:** gulls (flat wing shapes, black tips), grey fighter jet with two orange exhausts, satellite (gold box #C5A04E, blue panels #3A5BAD), astronaut (white balls and cylinders #E6E8EC, shadow #878BC4, black visor #30333E, lime chest panel, waving), Moon (#CACEDA, craters #ACAFC0, shadow #6B73AF). The stack and slips cast hard shadows on the Moon.
- **Speed streaks:** thin vertical bars #A0AACE, 60-350 px long, through the whole climb.
- **Earth:** ocean #478AC8 with faint grid lines, shadow side #3C6AC1, land near #98CD8E with dark coast line, sand #BCBB77, atmosphere ring #415F9F. Small satellite left, Moon right, white dots as stars.

## 6. Not certain

- FOV, pitch, run-cycle and star-orbit speeds are estimates from stills.
- Flow is unreliable (inlier below 0.3) in shots 2, 4, 5, 8, 11, 27, 32, 33. Use the direction, not the numbers.
- Whether cards, crowd and noise are instanced meshes or shaders cannot be seen; the methods above are suggestions.
- Caption font is identified by eye only.
