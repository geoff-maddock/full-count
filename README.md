# Full Count

A first-person thriller set in the last hour of Game Seven. Run `npm install` and `node build.mjs`, then open `dist/full-count.html` in Chrome. It needs a
mouse and keyboard, and no internet connection.

## Controls
W A S D move, mouse or arrow keys look, Shift run, E use or talk, F or right mouse binoculars, Tab case file and map, Space next line, Esc pause.
Counter: 1 to 6 fill the tray, E serve, Q clear, R refuse. In the Parrot suit: click squawks, hold Space dances.
Questioning: Q press, F show evidence. At bat: left click swings away, right click or Space fouls the ball off.

## Work on it
- `npm install`, then `node build.mjs` writes `dist/full-count.html`.
- Story and lines are in `src/script.js`, `src/fieldplay.js`, `src/prologue.js` (the four side chapters) and `src/beer.js`; people and evidence in `src/data.js`.
- `node build.mjs --site` writes `dist/site.html` with share tags. Copy it to `games/full-count/index.html` in the basement-cable repo to update the public page. `node tests/cover.mjs` draws the cover.
- After changing a spoken line run `node tools/voices.mjs`. It records only new or changed lines. Then rebuild.
- People: `tools/humans` bakes bodies, clothes and faces into `assets/people` (only needed to add new ones). Surfaces are in `src/surface.js`, concourse stands in `src/dress.js`, rooms in `src/rooms.js`.
- The plot, twists and rules are in `DESIGN.md` (spoilers).

## Tests (they use Chrome)
- `node tests/chapters.mjs 3` plays a chapter; add `slow` to let the lines run, `shots` for pictures.
- `node tests/fails.mjs evac` runs a losing path: evac, relay, offcase, board, lazy, badtalk, chase, tail, save, guess, bird, pepper, room.
- Side chapters are numbers 8 to 11: `node tests/chapters.mjs 9`, `tests/side.mjs 9` for pictures, `tests/chase.mjs` for the pierogi chase, `tests/dough.mjs` for the Dough Room, `tests/beer.mjs` for the beer.
- `node tests/endings.mjs win` plays an ending and makes a contact sheet; `tests/skip.mjs` checks skipping and the Endings page.
- `node tests/batsim.mjs .09 .12` samples the last at-bat for a player with that much timing and aim error.
- `node tests/input.mjs`, `tests/fps.mjs`, `tests/fps2.mjs` and `tests/mix.mjs` check real input, frame rate and sound levels.
- `node tests/stills.mjs 4`, `tests/views.mjs home grass dug` and `tests/hands.mjs 7` take pictures of key moments, places and the first-person hands.
- `node tests/lab.mjs tests/lab/move.js out.jpg` photographs people in a plain studio, for poses and faces.

## Made with
three.js (MIT), Barlow Condensed and Special Elite (Open Font License), Kokoro text to speech (Apache 2.0) for the
voices, MakeHuman base mesh, clothes, hair and skins (CC0) for the people. Music and effects are synthesized in code. PNC Park and the two clubs are real; the people, companies and events are invented.
