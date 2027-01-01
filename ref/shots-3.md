# Shots 3: frames 3198-4787 (53.3-79.8 s), 60 fps, 1080x1920

> **Correction (checked against `data/camera_per_frame.csv`):** impact shake IS present on most landings in the whole reel, about 19 times, including frames 89, 106, 1304, 1484, 2885, 2932, 3239, 3355, 3492, 3537, 3578, 4346, 4376 and 4439. Median kick 13 px and 0.7 degrees of roll, 9-frame period, halving about every 10 frames; the largest kick is 45 px. Ignore any line below that says there is no shake.

Labels: **[M]** measured (from `camera_per_frame.csv`, pixel sampling or the file itself). **[S]** read by eye on the every-frame sheets, good to about +/-2 frames. **[E]** estimate or guess. Pixels are at 1080x1920. "Zoom xN" is the product of the per-frame zoom ratios, so it is image scale change, whether it came from a dolly or FOV. Positive dy means the picture moves down (camera tilts or cranes up). Where tracked inliers are low (swarm shots, under 0.3) the camera figures are weak, and that is stated.

## 1. Shot table

Every set change here is a **flash dissolve**. There is not one plain hard cut. Pattern [S]: old shot washes out in 1-2 frames, 1 frame of near-solid flash colour, new shot is already moving underneath and the wash decays over 10-14 frames (ease-out, most of it gone by frame 8). Captions are drawn above the flash and are not washed out.

| # | Frames | Seconds | Set | Action | Enters | Leaves |
|---|---|---|---|---|---|---|
| 1 | 3199-3233 | 53.32-53.88 | AI void | Empty violet grid floor and rail. Neural net builds: nodes pop in from the left edge, links draw after them | Lilac flash, solid at 3199 (`#B59AE8` [E]), clear by 3210 | continuous |
| 2 | 3234-3278 | 53.90-54.63 | AI void | Robot pops up from nothing, lands on puffs, star sparkle, blink | pop | continuous |
| 3 | 3279-3326 | 54.65-55.43 | AI void | Cart with blocks "3 . 1 4 ..." rolls in from the right along the rail and brakes in front of the robot | camera pan and cart | continuous |
| 4 | 3327-3373 | 55.45-56.22 | AI void | Cleaver drops in, hangs, chops between the "1" and "4". The "3.1" piece tilts and tumbles, puffs and star. Blade lifts out at the top | prop drop | blocks swept off left 3374-3384 |
| 5 | 3374-3432 | 56.23-57.20 | AI void | Swarm of number and operator tiles streams sideways past the robot with cyan speed lines | sideways whip | lilac flash 3432-3434, solid 3433 |
| 6 | 3434-3476 | 57.23-57.93 | Workbench | GPU lies flat, then explodes into layers: fans, shroud, heatsink, board. Lights shift to violet and a spotlight cone fades in | flash, clear by 3446 | continuous |
| 7 | 3477-3516 | 57.95-58.60 | Workbench, violet light | Tensor cube (4x4x4 mini cubes on a chip base) pops out at the camera, two more slide in at the sides, cubes separate | pop | props shrink |
| 8 | 3517-3576 | 58.62-59.60 | Workbench | GPU sinks, cubes collapse and spin away, gauge and lever box slide in. Needle sweeps to maximum | in-shot prop swap of about 20 f while the camera moves, no cut | glass breaks |
| 9 | 3577-3598 | 59.62-59.97 | Workbench | Gauge glass shatters, large star flash, shards fly out | impact | lilac flash 3598-3600, solid 3599 |
| 10 | 3600-3715 | 60.00-61.92 | Cloud top, violet sky | One tower of banded paper bundles. Towers then multiply outward in waves to fill the frame. Green slips flutter over them, rain streaks start at 3674 | flash, clear by 3611 | continuous |
| 11 | 3716-3764 | 61.93-62.73 | same | Camera dives down the towers: clouds pass and leave at the bottom, sky goes dark, hanging tower bottoms are seen from below | tilt and crane | white flash 3763-3765 |
| 12 | 3765-3832 | 62.75-63.87 | Meadow | Boy at desk beside a mountain of question slips. Near-still hold | white flash, solid 3765, clear by 3777 | continuous |
| 13 | 3833-3985 | 63.88-66.42 | Meadow | Push in to the boy. He solves one slip at 3908-3926 and another at 3962-3979 | push | continuous |
| 14 | 3986-4069 | 66.43-67.82 | Meadow | Fast pull back, days start to race: sun, dusk, night, moon | pull with blur | continuous |
| 15 | 4070-4203 | 67.83-70.05 | Meadow | Ageing: grey beard, autumn, city rises and sinks, snow, mammoth walks by | slow push | continuous |
| 16 | 4204-4289 | 70.07-71.48 | Meadow | Man becomes a skeleton in a puff, tree regrows, push in, vines and cobweb grow over him | puff | white flash 4289-4291, solid 4290 |
| 17 | 4291-4325 | 71.52-72.08 | Workbench, day | Genius flies left to right behind the GPU and out of frame | flash, clear by 4302 | continuous |
| 18 | 4326-4373 | 72.10-72.88 | Workbench, dimmed | Lights dim, spotlight on. Genius falls in from above, lands on the GPU, hand raised, star. Drops into a hands-on-head pose at 4371 | light change, 10 f | lights snap back |
| 19 | 4374-4396 | 72.90-73.27 | Workbench, day | Genius takes off and spirals out at top right, puffs and white rising streaks | burst | white flash 4396-4398, solid 4397 |
| 20 | 4398-4436 | 73.30-73.93 | Workbench | Factory building rises under the GPU and lifts it, gears pop on the door, puffs. Chimneys start growing | flash, clear by 4406 | continuous |
| 21 | 4437-4502 | 73.95-75.03 | Workbench, wide | Chimneys finish, GPU pulses green, tick mark draws, conveyors extend, white slips in and green slips out, worker line, smoke | punch and recoil | white flash 4502-4504 |
| 22 | 4504-4562 | 75.07-76.03 | Workbench | GPU upright facing camera, hundreds of white slips falling into piles | flash, clear by 4514 | eye blink |
| 23 | 4562-4584 | 76.03-76.40 | Eye macro | Lids close over the shot, hold, open on the same bench with all slips now green | lid wipe, 6 f | lid wipe, 6 f |
| 24 | 4585-4627 | 76.42-77.12 | Workbench | Green piles, fans spinning, a light glint runs across the GPU | lids | continuous |
| 25 | 4628-4702 | 77.13-78.37 | Workbench | Piles burst up in puffs. Mixed green and white slips orbit the GPU | burst | flash 4703 |
| 26 | 4703-4739 | 78.38-78.98 | Workbench | Half-strength white flash turns every slip green. Slips fly at the lens and out of frame, bench is empty by 4739 | soft flash, about 40% at peak, gone by 4710 | continuous |
| 27 | 4740-4787 | 79.00-79.80 | GPU centre fan | Crash push into the centre fan hub | push | **loops into frame 0** |

### The loop [M]
The last decoded frame is 4787 (4788 frames in the file). It does not equal frame 0. Frame 0 is the **next step of the same motion**:
- Hub centre: frame 4787 at (521, 1024), frame 0 at (522, 1022). Same scale to about 1%.
- The hub print "RTX 5090" sits at about -12.5 degrees from vertical in 4787 and about -4.5 degrees in frame 0, so +8 degrees clockwise. The tracked fan spin is 7.5-7.7 degrees per frame at both ends (4782, 4785 and frame 1). One normal spin step joins them.
- Camera zoom has decayed to about 1.00 per frame, so there is no speed jump. Frame 1 is already 0.996 (the opening starts to pull back).
- No fade, no flash and no caption on the seam (caption gone at 4778).
Rebuild: drive the fan by `angle = 7.6deg * frame`, and end on the exact camera pose of frame 0. The hub print repeats every 120 degrees; choose the offset so that frame N equals frame 0.

## 2. Camera per shot

FOV and pitch are all [E]. General reading: vertical FOV about 35-45 degrees on benches and meadow, wider (50-60) on tower dive. The camera never rests: every "hold" still carries a slow push of 1.001-1.003 per frame and 0.1-0.25 degrees of roll per frame.

| Shot | Framing | Move | Numbers |
|---|---|---|---|
| 1 | Horizon 48% from top, floor fills below. Pitch about -8 | slow drift right | x1.06 in 34 f, dx +1 to +3 px/f [M] |
| 2 | Robot 38% of frame height, left of centre. Horizon 43% | push and truck that starts on the pop | x1.34 in 45 f. Peak 1.021 at 3237 (3 f after start), then long decay to 1.000 by 3270. dx peaks 18 px/f [M] |
| 3 | Blocks 13% of height, at 56-70% down | pan right with pull back | dx -26 px/f peak at 3285, decays to 0 by 3318. Total -445 px, x0.86 [M] |
| 4 | same | small truck, then impact shake | x1.07. Shake 3356-3372: dx and dy +/-6 to 8 px, roll +/-1.2 deg [M] |
| 5 | Robot 25% of height, centred | whip sideways, then pull back with slow roll | dx peak 44 px/f at 3381 (low inlier, tiles pollute), falls to 12 by 3399. Then x0.85 in 31 f and roll about +6 deg in total [M weak] |
| 6 | GPU 20% of height exploded to 37%. High 3/4 view, pitch about -30. Roll tilt visible on the desk line | slow push and orbit | 1.002-1.003 per frame, x1.11, roll -0.15 to -0.30 deg/f, total -9 deg [M] |
| 7 | Centre cube 29% of height | pull back while the cubes come at the lens | x0.89, dy +289 px (tilt up), roll up to -1.1 deg/f. Peaks at 3484-3495 [M] |
| 8 | Gauge 36% of height, upper right. Pegboard line at 27% | pull and lateral truck to 3540, **locked 3541-3564**, then push | Locked part x0.99 with jitter of 1-4 px. Push 3565-3576: 1.006-1.009 per frame, dx -13 [M] |
| 9 | Gauge 46% of height, centred | impact shake on top of the push | see shake table [M] |
| 10 | Tower 38% high at first, then towers fill 35-95% down. Horizon 40% | hold to 3662, then pull back and rise | 3663-3715: x0.82, dy +5 to +8 px/f. Tail eases [M] |
| 11 | Towers fill the frame, low angle at the end, pitch about +25 | vertical dive, tilt | Ramps in over 7 f to 31-33 px/f (3723-3735), then slow linear fade to 15 px/f at 3762. Total 1182 px. It is still moving when the flash hits [M] |
| 12 | Boy 18% of height at 47-78% down. Horizon about 52% behind hills | slow push | constant 1.0016/f, roll +0.11 deg/f, total x1.115 and +7 deg [M] |
| 13 | Boy grows 18% to 43% to 57% of height | two eased pushes | **A** 3833-3897: x2.0, peak 1.0263 at 3844, exponential-like tail. **B** 3898-3985: x1.24, peak 1.010 at 3908, then tail [M] |
| 14 | Boy drops back to 17% | fast pull with tilt up | x0.316 in 65 f. Peak 0.9587 at 3996 (10 f after start), dy +32 px/f, decays by 4040. Roll +11.8 in total [M] |
| 15 | Man 22% of height | slow push, near lock | 4051-4136: x1.34, peak 1.011. 4137-4195: x1.01 only, truck dx 1-2 px/f [M] |
| 16 | Skeleton 30% to 59% | eased push, then drift | 4196-4246: x1.82, peak 1.0254 at 4206. 4247-4288: x1.25, 1.003-1.010 per frame, roll -9 [M] |
| 17 | GPU 20% of height at 50-70% down. Pegboard edge 33% | near-still, dutch roll | 1.0007/f, roll **-0.24 deg/f** constant, total -8.6 deg [M] |
| 18 | Genius 34% of height, GPU 20% below him | push ahead of the landing, then shake | 4328-4345: x1.13, peak 1.010 at 4335. Landing at 4346 kicks dy +48 in 1 frame [M] |
| 19 | same | pull back, tilt up after the flyer | x0.92, dy +141 in total [M] |
| 20 | Factory 40% of height | follow the rise, then hold | dy -109 px/f at 4403, falls smoothly to -12 at 4410 (mostly the building moving) [M, mixed] |
| 21 | Factory and chimneys 75-80% of height, then 65% | punch, recoil, pull back | Punch 4437-4439: 1.080, 1.094, 1.046. Recoil 0.98 at 4443. Pull 4464-4502: x0.75, min 0.9875 at 4470, ease-out, roll +10 [M] |
| 22 | GPU 18% of height at 37-55% down, 70% of the width | near-lock | x0.995, roll +0.13 deg/f. Push of 1.008/f at 4554-4563 leads into the blink [M] |
| 23 | Eye fills the frame | locked | 1.0000 [M] |
| 24 | as 22 | tiny push, then slow pull | 4599-4624 x0.92 [M] |
| 25-26 | GPU 15-16% of height, 64% of the width | pull back, slow dutch roll | 4658-4702: roll about +0.4 deg/f, +18 total, then returns -5.5 [M weak, inlier 0.18] |
| 27 | Hub at (521, 1024), hub disc 30% of height, lime ring just past the frame edges | crash push | see below [M] |

**Final push [M]:** total zoom x7.76 in 48 frames. Per frame: 1.013 (4740), 1.033 (4744), 1.033 (4748), 1.067 (4749), 1.101 (4750), 1.119, **1.132-1.133 (4752-4754)**, 1.121 (4756), 1.101 (4758), 1.082 (4760), 1.053 (4764), 1.036 (4767), 1.024 (4770), 1.008 (4776), 1.000 (4784). So ease-in of 12 f, peak in the first third, ease-out of 30 f, no overshoot. Roll of up to 0.9 deg/f is added at the peak. In log-zoom space this is close to a cubic-bezier (0.3, 0, 0.1, 1) [E].

**House easing [M]:** every push or pull peaks 3-12 frames after it starts and then decays over 30-50 frames without overshoot. Animate log(distance), not distance. Overshoot is used on objects and on impact shake, not on camera travel.

**Impact shake [M]:** damped oscillation, period 8-10 frames, x and y out of phase, roll +/-0.5 to 1.0 deg, dead after about 20 frames.

| Impact | First kick | Following peaks |
|---|---|---|
| Glass break 3577 | dy +21 (3578) | dx -30 (3581), dx +9 (3585), dx -14 (3588), dx +5 (3592), dx -6 (3596) |
| Genius lands 4346 | dy +48, dx +12 | dx -10 (4349), dx +8 (4353), dx -5 (4356), dx +4 (4360) |
| Factory set 4406-4422 | small | dx +/-6, falling to 3 |
| Tick slam 4439 | dx +28, dy -27 | dx -18 (4441), dx +12 (4445), dx -8 (4448) |

**Blur [M from sharpness, type E]:** sharpness falls from about 2800 to 250-450 on 3987-3999 (pull), from 3000 to 360-900 on 4424-4434 and from 2200 to 550-750 on 4749-4763 (final push). It falls to about 1000 on 3840-3850. On the stills the far layers soften more than the focused subject, and near layers smear radially: short depth of field plus motion blur, only during fast moves. Everything is deep focus otherwise.

## 3. Animation

| Event | Frames | Detail [S] unless noted |
|---|---|---|
| Net nodes | 3206-3233 | Spheres scale in from the left edge, then across. 1-3 new nodes per frame, links draw 2-4 f after. From 3236 nodes turn cyan in a wave, and cyan pulses travel along links |
| Robot pop | 3234-3250 | Scale 0.1 to 1.0 in 7 f. It rises as it grows, stretches up to about +10% by 3245, settles at about 3262. Puffs burst at 3240, spread for 14 f, shrink to zero by 3262 |
| Robot blink | 3264-3270 | Eyes turn into flat dashes for about 6 f. Again 3313-3320, 3326-3328, 3354 |
| Star sparkle | 3242-3261 | Four-point star. Grows to full in 6 f, spins about 45 deg, shrinks over 12 f. Reused at 3357, 3487-3505, 3577-3597, 4357-4374, 4475-4495 |
| Cart | 3293-3316 | Rolls in at about 100 px/f and eases to a stop in 20 f. Wheels turn, no visible bounce |
| Cleaver | 3328-3352 | Falls in over 4 f, overshoots about 3% of height, settles by 3334. Hangs 15 f with a slight sway. Chop: wind-up none, 3348-3356 accelerates down in 8 f. Withdraws 3366-3372 in 7 f |
| Cut blocks | 3355-3366 | "3 . 1" kicks up about 12 deg and grows toward the lens, holds tilted at 5 deg |
| Tile swarm | 3372-3432 | 3-4 depth rows at different speeds, 60-80 tiles visible. Each is a rounded slab that faces the camera and only wobbles. Cyan streak lines 2-6 px thick |
| GPU explode | 3446-3458 | Board stays, upper layers lift. Shroud first, heatsink, then fans. About 12 f, overshoot 3-5%, stagger 2-3 f. Hover after that with slow float |
| Light cone | 3454-3470 | Opacity ramp of about 15 f. Scene tint moves to violet with it |
| Tensor cube | 3477-3486 | Scales from 0 at the GPU core and flies to the front in 9 f. Lands with 6-8 puffs at 3482. Side cubes slide out from behind at 3484-3496. Mini cubes spread apart 3506-3513 (gap 0 to about 40% of a cube), pulse back 3514-3517 |
| Cubes collapse | 3522-3546 | Mini cubes fuse, block shrinks while spinning about 180 deg, gone at 3546 |
| Gauge and lever | 3517-3525 | Gauge rolls in from the right, lever box from the left, 8 f each |
| Lever | 3535-3540 | Red ball arm swings from left to right through about 70 deg in 5 f |
| Needle | 3540-3576 | From 10 o'clock to 4 o'clock, slow start, fastest 3556-3572, trembles at the end |
| Glass break | 3577-3597 | 40-60 flat triangles. 1 f to spawn on the dial face, hover/expand until 3584, then fly out and fall. Burst of white dots at 3583-3590. Needle falls to 5 o'clock |
| Tower growth | 3611-3665 | Each tower is 5-7 bundles stacked from the base up. One tower takes 8-10 f, bundles land 1-2 f apart, slight rotation jitter per bundle. New towers every 2-5 f, accelerating to several per frame after 3640 |
| Slip flutter | 3600-3760 | Green slips on random curves over the tops. Count rises with the towers, about 10 to 200 |
| Solve slip | 3908-3926 and 3962-3979 | Green slip rises from the page in 4 f, tilts about 15 deg, yellow-green crumbs spray for 10 f, then it drops onto the pile at the left in 8 f. Boy's pen hand jitters |
| Day cycle | 3996-4288 | Sun rises at the right, arcs left and sets behind the tree, then the moon does the same. Full day about 35 f, then 28, then steady at **25 f**. Sun visible for 9-11 f, moon for 7-8 f. Sky darkens fully on the first 2 nights, half on the third, and stays day-blue from 4082 |
| Ageing | 4070-4100 | Hair goes black to dark grey at 4070-4076, beard scales out at 4071-4076, white by 4086-4095, beard lengthens to the chest |
| Season | 4070-4082, 4142-4152, 4197-4207 | Leaves green to olive to orange in 12 f. Grass follows. Ground to snow in 10 f. Reverse in 10 f |
| City | 4085-4100, 4131-4140 | 6-8 towers rise from behind the fence over 12-15 f, stagger 1-2 f. They sink in 9 f |
| Leaves off | 4125-4139 | Each leaf ball shrinks to zero on its own, stagger 1-2 f. They grow back 4203-4222 with the same method |
| Mammoth | 4153-4185 | Walks right to left behind the desk in 32 f, head bob, slow leg swing |
| Skeleton swap | 4204 | Mesh swap in 1 f behind 12-20 puffs. Puffs grow for 8 f and drift left, gone by 4229 |
| Vines | 4247-4272 | Balls appear along a curve, from the ground up the legs, over the desk, arm and skull. About 1 ball per frame per vine. Cobweb fades in 4272-4276 |
| Genius fly-by | 4294-4318 | Flat superhero pose, constant speed about 45 px/f, cape flaps |
| Genius drop | 4340-4352 | Falls in over 6 f, squashes about 12% at 4346, recovers by 4350. Arm is already raised. 8-10 puffs at the feet |
| Genius exit | 4374-4388 | Jumps, turns about 180 deg while tilting, flies toward the lens and up right in 13 f. White vertical streaks and puffs rise 4375-4396 |
| Factory rise | 4401-4410 | Comes out of the mat in 9 f carrying the GPU, overshoot about 3%. Gears scale in at 4405-4409, puffs 4406-4430. Gears keep turning |
| Chimneys | 4425-4440 | Left, middle, right. 8-10 f each, stagger 4-6 f, overshoot about 8%, settle by 4446 |
| Green GPU pulse | 4424-4431 and 4439-4446 | GPU tinted lime with fresnel look, 7 f each |
| Tick | 4441-4445 | Lime tube tick draws in 4 f, slams forward at about 120%, settles in 4 f |
| Conveyors | 4447-4458 | Two belts extend from the doors toward the lens, 10 f. Slips start at 4464 and fill the belt by 4470 |
| Workers | 4455-4475 | Small workers pop up along both sides, 1-2 f apart |
| Smoke | 4450-4502 | Each chimney emits a stack of puff clusters, one every 4-5 f, rising and growing |
| Blink | 4562-4584 | Close 6 f (4562-4567), closed 10 f (4568-4577), open 6-7 f (4578-4584). Brow drops about 8% of height with the lid |
| Pile burst | 4628-4655 | White puffs at the mat, piles lift off in about 20 f and turn into an orbiting swarm |
| Swarm clear | 4716-4739 | Slips fly at the lens, the last are as large as 30% of the width. All gone by 4739 |
| Fan spin | 4504-4787 | Clockwise, 7.6 deg per frame at the end [M] |

Puff: always a cluster of 6-10 small overlapping white balls with ink outline. Scale up fast, drift out, then **shrink** to zero. Never fade by opacity.

## 4. Captions

One line, centred at x 540, y about 325 (17% down). Bold rounded geometric sans, white, with a dark navy outline of about 4 px and a soft shadow. Cap height about 34 px.

Behaviour [S]:
- A word enters with blur and opacity in 4-5 frames, blur radius about 12 px to 0. No scale and no slide of its own.
- The line stays centred, so earlier words slide left as new words arrive.
- Earlier words change to **thin weight, grey-lilac, about 60% opacity, with a dark outline** in 3-4 frames. They do not disappear.
- Key words get a navy box (`#1B2A4E` at about 90% [E]) with a 2 px blue line and two round handles, white ring and blue centre (`#3F7BEA` [E]): **top-left and bottom-right only**. Handles show 1-2 f before the fill. The box starts about 10 frames after the word appears and fades in over 4-5 frames. A boxed word never dims, even as a past word.
- The whole line leaves together with blur and fade over 3-4 frames. Gap to the next line is 0-4 frames.

Two- and three-word phrases (a number with its unit, for example) enter and are boxed as one unit. Boxed words are numbers, superlatives and the key noun of the sentence.

## 5. Objects, characters, sets

Colours were sampled from decoded frames [M] unless marked. Sampled pixels include texture, so treat them as +/-6 per channel.

### AI void (3199-3432)
- Sky `#120C30` to `#17103D`, floor `#392C6F`-`#3D3073` with grid lines `#6B5EBA`, brighter main lines every few cells, and diagonal light streaks.
- Net: 30-40 spheres (violet about `#6A4BD0`, cyan about `#62C8E8` [E]) inside 1-2 thin orbit rings. Links are thin violet cylinders. Pulses are small cyan balls.
- Rail: two long boxes `#94A4D3` and dark violet sleepers.
- **Robot**: rounded-box head (wide, about 46% of total height) white `#FFFEFF`, shade `#9D8DEE`; inset screen `#3C4258`; oval eyes and smile arc `#81F4FE`, flat on the screen; cylinder ears; antenna rod with ball `#B37AEF`; egg body narrowing at the bottom, no legs, floats; chest button `#C571FB` in a ring; short thin arms with ball hands. Joints: body bob, neck yaw, shoulder swing. Eyes swap between oval and dash.
- Number blocks: cubes with slight bevel, lime `#EBFB42` with digits `#37396D`, violet `#A97CFD` with white digits. Cart is a flat box `#494864`, dark wheels with violet hubs.
- Cleaver: thin box with curved bottom edge, pale violet-blue with white cutting edge, row of small holes, one hang hole, brown handle with brass collar.
- Tiles: rounded slabs, white `#F6F5F9`, lime `#E2F537`, blue about `#4A86F0` [E]. Glyphs 0-9, + - x ÷ = ?

### Workbench (3434-3598, 4290-4787)
- Cutting mat with grid, blue `#88B1CF`, front edge of wooden bench `#C49459`/`#905F30`. Wall pale green `#BBCFC2`. Pegboard `#D6C3A7` with brown holes. On it: spanner, red pliers, yellow tape roll, white ring, blue screwdriver, shelf with teal, pink and yellow boxes, orange box with pencils.
- Violet state: mat `#A0B6FA`, light cone `#E6D7FA`-`#ECD8F9`, wall `#98A5AB`. The change is a light tint, not new materials. Spotlight state: wall `#829197` outside the cone, mat `#637FA7`.
- **GPU**: shroud box dark grey `#3B434A` with cut corners and white and red trims, 3 fans with lime rings, "RTX 5090" plate, side vents. Heatsink is a box of thin white fins. PCB green with small boxes as parts and a gold and teal core. Metal bracket at the left.
- **Fan hub macro**: blades `#5A616E`, dark `#424751`, heatsink behind `#C0C5D4`, lime ring `#C6E222`, hub ring `#E86451` on white `#EFEFF3`, dark knurled rim. Blades are wide curved sickles, with 1-2 light strokes each.
- **Tensor cube**: 64 bevelled mini cubes with an inset square on each face, colours `#763EDD`, `#8D56E5`, `#C999ED`. Dark square chip base with gold teeth on all sides.
- Gauge: short cylinder on a foot, dial `#503F86`, rim `#FBE9FD` with bolts, tick ring lime to orange `#F1C68F` to violet, needle red. Lever box yellow with hazard stripes, arm, red ball `#F9516C`.

### Paper towers (3600-3764)
- Sky gradient `#4B3EB1` at the top to `#705CBE`, and near black `#433876` to `#1C1543` late. Clouds are big flattened white blobs with thin outlines.
- Bundle: slightly irregular box, paper `#DBD7CD` with fine horizontal lines, shade `#9788B5`-`#9A88AC`, one lime band `#ACC426`. 6-12 bundles per tower. Instance them.

### Meadow (3765-4289)
- Sky `#77B8EA`, hills `#79AC81`, grass `#67A74A`. Night: sky `#151C49`, grass `#345831`. Dusk: sky `#715787` to `#906682`. Autumn: sky `#6092C2`, grass `#A49242`, leaves `#C8722A`. Snow: ground `#D9DEE8`, sky `#6092C3`.
- Apple tree: brown bent trunk and 6-9 large overlapping balls, with red apple balls. White picket fence with two rails. Grass tufts of 5-7 blades, red mushrooms, grey rock, small flowers, flat birds.
- Paper mountain: cone `#E1E1DB` with several hundred flat slips stuck on and sticking out, printed "4 x 2 =", "7 - 4 =", "6 + 1 =", "2 + 3 =".
- Sun: flat cream disc with soft glow. Moon: grey sphere with craters and a lilac shadow.
- City: 6-8 plain boxes in `#837FBB`, `#AF8AAC`, `#7C8BAE` and tan, small yellow windows.
- Mammoth: ball and box body `#775846`, darker hair cap and back `#633824`, large ear disc `#CB9D9B`, two curved white tusks, trunk of a few segments, 4 column legs.

**Boy**: seated height is 57% of the frame at the closest view. Head is a sphere, 34% of seated height and wider than the shoulders. Skin `#CD946E`. Hair is a cap `#271F1E` of 8-12 merged lumps with a straight fringe. Face: two oval black eyes with one white dot, short thick brows, ball nose, small dark red mouth, pink cheek patches. No neck. Hoodie `#4C7DE2` with hood roll and two cords. Trousers `#243B66`, white block shoes. Desk top `#D29F60`, front `#B17B43`, legs `#575C6B`. Props: red mug `#C5342A`, teal `#30A57A` and orange `#F1B224` books, brass stopwatch with a lime sweep, red pencil.
Rig seen in motion: head pitch and yaw (few degrees), eyes blink, mouth shape changes (flat, small o), right wrist writes. Legs do not move. Ageing uses the same rig: hair colour lerp, beard mesh scale, then white moustache.

**Skeleton**: same rig positions. Skull ball `#DED8CC`, oval black sockets, small nose hole, teeth plate with dark slots, rib hoops, thin cylinder arms and legs, block feet. Vines `#346E2D` are chains of balls. Cobweb is white radial lines with arcs, between skull and arm.

### Caped genius (4294-4390)
Egg head, skin `#FFFADC` under the spotlight, bald, white hair made of 4-5 ball clumps at each side, white moustache, round yellow-rimmed glasses with large eyes, orange ball nose. Navy coat `#40507D` as a flared cone, white shirt and red bow tie, lime badge with a pi sign `#B8D260`, red cape `#CE7262` in the light (`#C8322E` [E] when flying), red boots `#B04846`. Height is about 2.9 heads. Joints: shoulders with full raise, elbow bend for hands on head, whole-body tilt and spin, cape as 2-3 bend segments.

### Factory (4401-4502)
Box building: brick `#BF6753` with cream mortar and trim `#EDE4CF`, 5 yellow windows `#FCE083` with a cross bar, two dark doors `#1B1F25` with yellow lintels. Three gears over the doors: large yellow, red `#D2563F`, blue-grey `#909AB1`, with round holes; neighbours turn opposite ways. GPU lies on the roof. Three brick cylinder chimneys with lime band `#BCDF15` and cream cap. Two conveyors with steel sides: white slips "4 x 2 =" on the left, lime slips "6 + 1 = 7 ✓" on the right. Workers are small pink balls `#D894AA` with a lime cap `#8DC51E` and dot eyes, no limbs clearly visible. Desk lamp and monitor at the left edge, pipe at the right.

### Eye blink overlay (4562-4584)
Flat skin field `#B5835F`, slight vignette. Upper lid and lower lid are two curved edges. Lash line is a thick dark arc `#261A15` with about 18-20 tapered lashes. One thick tapered brow, one crease line above and one below. It looks like a flat 2D layer in front of the scene; no iris is ever seen. This is the one exception to the 3D look in this range. Its lid opening acts as a mask over the 3D shot.

## Engine notes
1. One continuous timeline per set, with the flash overlay covering set swaps.
2. `InstancedMesh` is needed for slips (up to about 500-1000 [E]), bundles and mini cubes. Keep per-instance seed for tumble.
3. Meadow needs four lerped palettes (day, dusk, night, season) driven by one clock.
4. Camera = eased log-zoom track + constant micro push + slow roll + damped shake events.

## Limits
Frame numbers in sections 1, 3 and 4 were read from small sheets, +/-2 frames. FOV, pitch, blur type and instance counts are estimates. Tracking in shots 5, 25 and 26 is unreliable because moving tiles fill the frame.
