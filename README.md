# Twin Lanterns — a spot-the-difference game

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/abyc2255/spot-difference-1215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/abyc2255/spot-difference-1215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An entry for the [make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).

**Twin Lanterns** is a complete spot-the-difference game that runs offline in
a desktop browser from static files — no network request, no build step. Two
painted pictures sit side by side under twin lanterns, nearly identical and
never quite: a harbor at dawn, a market at noon, a garden at dusk. Click
wherever the twins disagree — found differences are ringed with a tick on
**both** panels, the counter at the top says how many remain, and the dots
under it fill as you close in. Wrong guesses cost points and seconds, streaks
pay extra, three hints lean the lantern toward a hidden difference, and each
scene runs against its own clock.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` from any static file server.

## Controls

- **Mouse click** on either picture — mark a difference
- **Arrow keys / WASD + Enter or Space** — steer the lantern cursor, mark with it
- **H** — hint (three per sitting, −40 points)
- **R** — restart · **M** — mute

## The scenes

| Scene | Differences | Clock |
| --- | --- | --- |
| Harbor Dawn | 10 | 2:30 |
| Market Noon | 9 | 2:30 |
| Garden Dusk | 9 | 2:50 |

Every scene is painted twice from the same code (`game/src/scenes.js`); each
listed difference flips exactly one painted detail between the left and right
variant — a sail changes colour, a cat changes coat, the moon fills in — so
what you click is what the code changed. Sound is synthesised in
`game/src/audio.js`; there are no image or audio files.

## Screenshots

Real renders of the game's own code, taken headless at 1280×720 via the
`?shot=` scenes in `shots.json`: the harbor mid-hunt with three differences
ringed, the market with a hint leaning toward the clock, the garden at dusk,
and the all-scenes-clear card.

## License

MIT — see `LICENSE`.
