# TETHERLINE: a space exploration game

[![make.fun bounty](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/tetherline/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/vivivexa/tetherline/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An astronaut steps out of the airlock of a derelict ring station — its truss snapped clean through past the reactor, a torn fragment tumbling in the gap — hanging over an Earth with an aurora curtain rippling along its limb and city lights burning on the night side, held to the wreck by one orange line. The tether is the game: it caps how far you can drift, it sags when you are close and shivers taut at its limit, and moving its anchor from module to module is how you walk the ring. Every route is priced both ways before you burn a thrust — `CRYO BAY · 13 O2 · 39m · PULANG 10 O2` — the objective panel quotes the selected leg as `REACTOR RING · 74m · BEARING 082° · O2 KE SANA 18 · PULANG 25`, and the suit keeps a live verdict on the way home: O2 CUKUP PULANG, or not. The route is free and the far end pays more: eight sites hold eleven salvage, you need six, and the chips say so — FAR SPAR ×2, DOCKED SHUTTLE ×2, CARGO DRIFT ×3. But the short lines bite: a debris belt drifts across the observatory–reactor hop and the reactor heat zone taxes your hull, so the southern swing around the belt is a real decision, priced in oxygen against hull. Scan to make modules answer — two sweeping sonar arcs, echo rings and a counted banner reply — while two service drones still fly their inspection loops and every module blinks its beacon; each module carries one quiet pill — the four nearest open routes quote their full two-way price, farther sites show name and haul value until you price them, and salvaged modules collapse to a small `NAME ✓` so the open decisions own the frame. Let each discovery change the next move: cryo coolant shields the reactor, the hydroponics scrubber stretches every breath, the observatory telescope logs the far bearings (the drifting cargo only answers a scan after that sweep), and the reactor power cell unlocks the thruster refit. The ring chart (C) keeps its far sector grey and UNCHARTED until a scan charts it. Refit at the airlock, spend your salvage on reach, and be back inside before the oxygen, the hull, or the mission clock runs out.

## How to play

- **WASD / arrows** — thrust. Momentum is real: you drift until you thrust against it, and jet puffs trail every burn. Hard thrust drinks oxygen faster.
- **SPACE** — scan. Two sonar arcs sweep out from the suit and make hidden modules pop onto the chart with their route prices; every module they touch answers with concentric echo arcs, and a slim banner under the HUD counts the replies.
- **E** — salvage a site you are holding beside, or re-anchor the tether to the nearest revealed module. Anchor hops are how the far end of the ring comes into reach.
- **Click a site** — set the route. The dashed line quotes it (bending south around the debris belt when the straight line crosses it), the chip prices the trip out and the drift home, and the objective panel gives bearing, metres, and both oxygen prices.
- **AIRLOCK** — park in the green zone to refill O2, weld the hull back, and refit: thruster (needs the reactor power cell), O2 tank, tether spool (keys 1–3, 2 banked salvage each).
- **C** — ring chart overlay: the whole arc at a glance, far sector grey and UNCHARTED until a scan charts it. The frame stays the planet and the ring until you ask for the map.
- **P** pause · **R** restart · **Enter** step out.

Watch the HUD: O2 with its drain, TETHER metres against the spool, SALVAGE out of 6, HULL against debris and heat, the MISSION clock counting down from 8:00, the return-safety pill, and the discovery log with the bearing each find opens. Run the oxygen dry, breach the hull, or let the window close away from home, and the EVA ends. Bank any six salvage — near ones slowly, far ones in rich hauls — and step back into the airlock to win.

## Modes

- `?seed=N` — deterministic ring (default seed 7).
- `?auto=1` — autopilot: a careful EVA pilot scans, prices the free route by oxygen per salvage, swings south under the debris belt, hops anchors, refits, and brings the ring home.
- `?fast=1` — accelerated simulation for playtesting.
- `?shot=cover|scan|discovery|refit&seed=7` — staged screenshot states.

## Run it

```
node serve.ts
```

Then open http://localhost:8080. No build step, no libraries, no network requests: every visual is drawn on canvas and every sound is synthesized with WebAudio at runtime.

## Structure

One task per file under `game/src/`: `config` (all tuning), `random` (seeded ring), `state` (the one game state), `world` (modules and sites), `astronaut` (thrust, drift, jet puffs, ghost trail), `tether` (reach, elastic pull, re-anchor), `input` (keyboard and click), `scan` (the answering pulse), `echo` (pulse rings, site echoes), `hazards` (debris belt, heat zone, hull), `salvage` (working a site, discoveries landing), `discovery-log` (finds, consequences, bearings), `route` (two-way pricing, bearings, the return verdict), `refit-panel` (airlock upgrades), `hud` (resource figures, return pill, log, ring chart), `chart-sector` (the uncharted far sector), `objective-panel` (free routes and the flyable route line), `render` (frame composition), `render-earth` (the planet below: limb, aurora, city lights), `render-station` (broken truss, damaged solar wing, crystals), `render-astronaut` (suit, tether curve), `render-motion` (lamp cone, jet wash, sparks, ghost trail, speed lines), `render-sites` (module silhouettes), `render-far-sites` (far spar and cargo drift), `render-labels` (one price pill per site), `ambient-life` (drift, blinking, service drone, the turning Earth), `audio` (generated cues), `screens` (title, pause, end, banners), `shots` (staged scenes), `autopilot` (the proving pilot) and `main` (boot, loop, judgement).

## License

MIT — see [LICENSE](LICENSE).
