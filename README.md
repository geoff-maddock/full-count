# Full Count

**[Play it in your browser](https://geoff-maddock.github.io/full-count/)**

[![Full Count: an undercover agent talks into a radio at home plate of a night ballpark, with the Pittsburgh skyline behind the outfield](site/cover.jpg)](https://geoff-maddock.github.io/full-count/)

A first-person thriller set during Game Seven of the World Series at PNC Park. You are Casey Rourke, a ballpark
security agent on a quiet post, when a call says something will happen at the last out. Follow the clues over your radio,
tail and question people, go undercover as a player, and find out who is behind it before the game ends.

It's free and there's nothing to install. You need a computer with a keyboard and mouse. It was made and tested in
Chrome, and the page is about 25 MB, so give it a moment to load.

- Seven main chapters, plus a side case with counterfeit tickets, a parrot suit and a pierogi race
- Pitch-by-pitch batting, with batting practice on the title screen
- Three difficulty levels and ten animated endings
- Voices for every character

![Four scenes: Federal Street before the game, working a concession counter, the pierogi racers seen from inside a parrot suit, and fireworks after a grand slam](site/screens.jpg)

## Controls
W A S D move, mouse or arrow keys look, Shift run, E use or talk, F or right mouse binoculars, Tab case file and map, Space next line, Esc pause.
Counter: 1 to 6 fill the tray, E serve, Q clear, R refuse. In the Parrot suit: click squawks, hold Space dances.
Questioning: Q press, F show evidence. At bat: the ring closes on the ball, and on Rookie and Pro it turns green when it is time to swing. Left click swings away, right click or Space fouls the ball off.

## Work on it
- `npm install`, then `node build.mjs` writes `dist/full-count.html`. Open it in Chrome. It works without an internet connection.
- Story and lines are in `src/script.js`, `src/fieldplay.js`, `src/prologue.js` (the four side chapters) and `src/beer.js`; people and evidence in `src/data.js`.
- Every push to `main` builds the game and updates the play page (`.github/workflows/pages.yml`). `node build.mjs --site` makes the same file at `dist/site.html`. `node tests/cover.mjs` draws the cover.
- After changing a spoken line run `node tools/voices.mjs`. It records only new or changed lines. Then rebuild.
- People: `tools/humans` bakes bodies, clothes and faces into `assets/people` (only needed to add new ones). Surfaces are in `src/surface.js`, concourse stands in `src/dress.js`, rooms in `src/rooms.js`.
- The plot, twists and rules are in `DESIGN.md` (spoilers).

## Tests (they use Chrome)
- `node tests/chapters.mjs 3` plays a chapter; add `slow` to let the lines run, `shots` for pictures.
- `node tests/fails.mjs evac` runs a losing path: evac, relay, offcase, board, lazy, badtalk, chase, tail, save, guess, bird, pepper, room.
- Side chapters are numbers 8 to 11: `node tests/chapters.mjs 9`, `tests/side.mjs 9` for pictures, `tests/chase.mjs` for the pierogi chase, `tests/dough.mjs` for the Dough Room, `tests/beer.mjs` for the beer.
- `node tests/beeline.mjs 10` plays a chapter by only following the marker, and reports any marker with nothing to do at it.
- `node tests/lines.mjs 4` makes contact sheets with every spoken line of a chapter; `node tests/odd.mjs 4` mashes keys, pauses, restarts and does things out of order.
- `node tests/endings.mjs win` plays an ending and makes a contact sheet; `tests/skip.mjs` checks skipping and the Endings page.
- `node tests/batsim.mjs .09 .12` samples the last at-bat for a player with that much timing and aim error.
- `node tests/input.mjs`, `tests/fps.mjs`, `tests/fps2.mjs` and `tests/mix.mjs` check real input, frame rate and sound levels.
- `node tests/stills.mjs 4`, `tests/views.mjs home grass dug` and `tests/hands.mjs 7` take pictures of key moments, places and the first-person hands.
- `node tests/lab.mjs tests/lab/move.js out.jpg` photographs people in a plain studio, for poses and faces.

## Made with
three.js (MIT), Barlow Condensed and Special Elite (Open Font License), Kokoro text to speech (Apache 2.0) for the
voices, MakeHuman base mesh, clothes, hair and skins (CC0) for the people. Music and effects are synthesized in code. PNC Park and the two clubs are real; the people, companies and events are invented.
