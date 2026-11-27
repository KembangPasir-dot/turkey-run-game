# GOBBLE RUN — The Turkey Escapes Thanksgiving

![Rank](https://make.fun/badge/turkey-run-game-01/KembangPasir-dot/turkey-run-game/rank.svg)
![Reward](https://make.fun/badge/turkey-run-game-01/KembangPasir-dot/turkey-run-game/reward.svg)
![Competition](https://make.fun/badge/turkey-run-game-01.svg)

A 2D canvas side-scrolling runner. You are a turkey escaping becoming
Thanksgiving dinner. The farmer chases you with a pitchfork through the
farmyard, the barn and the kitchen — dodge fences, hay bales, hot ovens,
pots, rolling pins and falling carving knives, grab corn, hide in the
haystacks, and reach the FOREST GATE at 1000 m to escape.

## How to play

- Run right automatically. The farmer gains on you every time you stumble
  or get hit — watch the FARMER meter. If it empties, you are CAUGHT.
- Jump obstacles and falling knives. Slide under pitchforks and rolling
  pins. Hold Down next to a haystack or barrel to HIDE: the farmer stops,
  searches with a "?", and loses ground.
- Corn is +50, golden corn is +300, chili pepper is a speed boost.
- 3 lives. A hit costs a life and a burst of invulnerability.
- Stages get harder: FARMYARD (0–300 m) → BARN (300–650 m) →
  KITCHEN (650–1000 m) → FOREST GATE at 1000 m = ESCAPED.
- Best distance is saved in your browser.

## Controls

| Key | Action |
| --- | --- |
| Space / ↑ / W / mouse click | Jump |
| ↓ / S (hold) | Slide — or hide next to a haystack / barrel |
| ← / → | Run slower / faster |
| P | Pause |
| M | Mute |
| R | Restart (on end screens) |

## Sound

All sound is synthesized live with WebAudio — jump blips, pickup chirps,
hit thuds, gobbles, farmer footsteps, win/lose jingles. No audio files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Plain static files under `game/` — no build step, no network requests.
