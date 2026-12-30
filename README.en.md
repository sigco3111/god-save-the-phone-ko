# God Save the Phone

A state occasion about petty theft.

Ride a bicycle believed to be somebody else's through a slice of London, take phones, and lose a City Patrol that is still looking for a pen. A choir mourns every handset.

**Play it: https://zenycat.co.uk/god-save-the-phone/** Free, in the browser, on a computer or a phone. Nothing to install and no account.

![The rider takes a phone from somebody on the pavement](public/share.jpg)

| | |
| --- | --- |
| ![A hop and a full turn over Oxford Street](public/assets/howto/flip.jpg) | ![Versus: a stunt has knocked a rival off, for three phones](docs/pictures/versus.jpg) |
| ![Banking the phones in the cyan ring](public/assets/howto/bank.jpg) | ![A station of the invented Deep Line at night](docs/pictures/night.jpg) |

Built for the Starfield Labs Ultimate AI Game Hackathon by one person and Claude Code.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or later in the 22 line, or 24. No keys, accounts or downloads beyond `npm install`: the city, people and sound are in the repository.

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Command | What it does |
| --- | --- |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Serves that build at http://localhost:4175 |
| `npm test` | The tests |
| `npm run typecheck` | Types only |

Rebuilding the city, people or vehicles is only needed to change them. `npm run bake-map` makes the city from the map data in `data/`. The people and vehicles need Blender (`scripts/people/`, `scripts/vehicles/`).

## How to play

1. **Take a phone.** Ride close to somebody under a diamond and press E.
2. **Bank it.** Stop in a cyan ring and hold F. Banked phones are safe.
3. **Buy a better ride** with the money, where the ring is yellow.
4. **Lose the Patrol.** Get out of sight and stay there until the stars go.

| Mode | |
| --- | --- |
| Tutorial | Ten short parts, each shown before you try it |
| Free Roam | No clock. Take, bank, sell, spend. The more you carry, the sooner you are noticed |
| Versus | Three minutes and twenty seconds against one to three computer riders. Most phones in the bag wins |

| | Keyboard | Gamepad |
| --- | --- | --- |
| Go, brake | W, S | RT, LT |
| Steer | A, D | Left stick |
| Take a phone | E | RB |
| Use: bank, shops (hold) | F | LB |
| Boost (hold) | Shift | X |
| Hop (tap), one wheel (hold) | Space | B |
| Use an item | X | D-pad down |
| Handbrake | Q | A |
| Look back | C | Y |
| Pause | Esc | Start |

On a phone the bicycle goes by itself: slide a finger anywhere to steer, pull back to brake, and use the buttons for the rest. "How to play" in the menu shows it all in pictures.

## How AI was used

AI made most of this game. A person decided what it should be, rode it, and said what was wrong with it.

| Tool | What it did |
| --- | --- |
| **Claude Code** (Claude Fable 5.2, Opus 5.5 and Opus 5.6) | Wrote the code: the game, the tests, the program that turns map data into a city, and the Blender scripts that sculpt the cab, van and bus and prepare the people. All 969 commits up to 28 December 2026 were made with it: 92 with Fable 5.2, 124 with Opus 5.5 and 753 with Opus 5.6 |
| **ElevenLabs Music v2.5**, through Higgsfield | The royal choir: four pieces of music that follow how wanted you are, and three sung stings, to lyrics written for the game |
| **Seed Audio 1.0**, through Higgsfield | All the spoken lines, and most of the recorded effects: 113 sounds |
| **Mirelo**, through Higgsfield | 24 crash sounds |

There are no AI-made pictures in the game. The streets, shopfronts and signs are drawn by code. No AI service is called while you play: the rivals, the Patrol and the crowd follow ordinary rules, in `src/sim/`.

**How the work was run.** [CLAUDE.md](CLAUDE.md) is the file Claude Code read at the start of each session: what the game is, how it is put together, and what it must never do. [.claude/agents](.claude/agents) has four helpers with one job each: one files feedback as tasks, one researches, one checks each change against the game's rules, and one tests. A task went through building, checking and testing, and then waited for a person to ride it.

Every sound and its source is in [AUDIO_SOURCES.md](AUDIO_SOURCES.md).

## How it is built

TypeScript, [Vite](https://vite.dev), [Three.js](https://threejs.org), [Rapier](https://rapier.rs) for collisions, [Howler.js](https://howlerjs.com) for sound and [Vitest](https://vitest.dev) for tests. No game engine and no interface framework.

- **The city is real.** Streets, building outlines and heights for Soho, Seven Dials and Covent Garden come from OpenStreetMap. `scripts/bake-map.ts` turns them into a model, walls to bump into, and a network of roads and pavements, before the game is ever run.
- **The rules are kept apart from the picture.** `src/sim/` moves on 60 times a second and knows nothing about drawing. Chance comes from a seeded generator, so the same ride can be repeated in a test.
- **The street near you is built as you ride.** Shopfronts close to the camera are rebuilt in detail by background workers and fade in over the simpler city.
- **A rival has your controls and nothing else.** In Versus each computer rider presses the same keys as a player.
- **A phone gets the same picture, made smaller.** `src/core/device.ts` decides once, and gives way step by step if the phone struggles.

| Folder | What is there |
| --- | --- |
| `src/sim/` | The rules: bicycle, crowd, theft, Patrol, items, stunts, Versus |
| `src/render/`, `src/gfx/`, `src/slice/`, `src/people/` | The picture: camera, light, detailed streets, people |
| `src/ui/` | Menus, radar, the broadcast on screen, touch controls |
| `src/audio/` | Sound |
| `src/map/`, `scripts/` | The map, and everything made before the game is run |
| `src/config.ts` | The numbers that can be tuned |
| `tests/` | The tests |

Measured speeds are in [PERFORMANCE.md](PERFORMANCE.md).

## What was reused

Built from scratch for this hackathon.

This repository is a clean copy without the working history, because the history holds about 1.4 GB of test pictures and old builds of the city. The planning notes and test pictures are not here either, so some files mention a `docs/` or `playtest/` page that is missing.

Not made for this game, and used under their own licences:

- Map data: OpenStreetMap
- People and how they move: Microsoft Rocketbox
- Cars, box truck, Patrol motorbike and a garden sprayer: free models from Sketchfab, changed for the game
- Thirteen wall and ground photographs: Poly Haven
- The outlines of the letters on shop signs: open-licence typefaces
- The instruments in the short tunes: the MuseScore_General soundfont
- The libraries named above

## Credits and licences

Map data from OpenStreetMap, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), under the Open Database License. The map data in `data/` and `public/assets/map/` stays under that licence.

Everybody else is credited, with licences, in [ATTRIBUTION.md](ATTRIBUTION.md).

No open-source licence has been given to the game's own code, art and sound.

The City Patrol, Civic One, the Deep Line and every shop are invented. The phones were never recovered.
