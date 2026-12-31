# FULL COUNT
**Spoilers ahead.** This file gives away the whole plot. [Play it first](https://geoff-maddock.github.io/full-count/).

A real-time thriller in one hour of Game Seven. First person, 3D, browser. One HTML file.

**Pitch.** You are Casey Rourke, a ballpark security guard on a dull post at the last game of
the World Series. A call says that when the last out is made, people will die. The game is the
countdown: you cannot stop it, you cannot empty the park, and you cannot let it end until you know
what the threat is.

**Interpretations.** "24 style" = real-time clock, split screens, cliffhanger breaks, betrayal inside
the command post. People, companies, Last Out, players and story are original. **Setting (asked for by the user):** the
Pittsburgh Pirates at PNC Park. Real: fence distances and heights, the 21-foot Clemente Wall, statues by
gate, bridges, skyline. The visitors are Baltimore, for the 1971 and 1979 Series.
Liberties: the hand-operated board in left is a copy of the Forbes Field one (chapter 6 needs a door in
that wall), six Halcyon gates, 41,000 people. No current players and no club logos.

## The truth (what really happened)
- Six years ago a fire alarm at **Corliss Arena** sent a crowd at Halcyon magnetic doors. The doors locked
  instead of releasing. 41 died. The settlement was sealed. Halcyon's doors are in this ballpark. The park holds a
  moment of silence for them before chapter 1.
- **Casey Rourke** was a new guard at Corliss and sent people to the doors on a radio order. Casey never learned who gave it.
- **Adrian Pell** (Halcyon CEO) invented **Last Out**, a group that called hoax bomb threats in to Cleveland and Detroit
  this season, so that people would believe tonight's. At the final out his program puts a bomb message on every screen,
  cuts the lights, fires six noise and smoke charges under the stands (behind the crowd) and opens every gate. He expects
  a calm four-minute exit, on camera, at Gate D. No bomb. The program treats a stopped game as a finished one, runs early
  if it loses its signal, and is locked so nobody can cancel it. With no gates left to run it has nothing to do.
- **Theo Lind** (pyro tech, in debt) was paid to add the charges and told it was a publicity stunt.
- **Dean Marlow**, the voice on your walkie, gave the order at Corliss on Halcyon's word. For six years nobody would open
  the file. He reversed what he thinks is one gate, D, so Pell's own door fails on live TV. All six share the loop. He does
  not know about the bomb message. Walt's call was recorded, so he had to report it, and he turned it into a Last Out threat.
- **Walt Brandt** (door electrician) lost his daughter Annie at Corliss. He found the fault and made the call.
  He never said "bomb" or "Last Out". He said "doors".
- **Ruth Castellan** was the lawyer for Corliss Arena. She wrote the sealed settlement and ignored Marlow's letters.
- **Priya Nair** heard the real recording early and kept quiet because she was scared.

## Twists
1. The caller is a warning, not a threat. 2. There is no bomb: the crowd is the weapon.
3. The threat was staged by the man selling the cure. 4. Evacuating is the trap.
5. The insider is the voice that has been guiding you, and the voice that gave Casey the order at Corliss. 6. Even with him caught, the doors lock when
the game ends, so the at-bat has to last until six gates are cleared by hand.

## Chapters (clock runs 1:1 in play, jumps at the breaks)
1. ROUTINE 9:02 bottom 6: lost boy, spotting with binoculars, the call.
2. THE CALLER 9:19 top 7: service phone, tail the electrician, interrogate Walt.
3. SIX BANGS 9:36 bottom 7: search the pyro cage, chase Lind, interrogate him. Board: what is the weapon?
4. SUITE 12 9:52 top 8: search the suite, interrogate Pell, stop the evacuation (ordered by Ruth).
5. POST ONE 10:08 bottom 8: trace the signal, question Castellan and Priya, prove who the insider is, search the command post.
6. LEFT FIELD 10:21 top 9: play the outfield, enter the scoreboard, face Marlow, pull the relays.
7. FULL COUNT 10:34 bottom 9: bat until six gates are clear, then let it end.

## Systems
Walk/sprint, binoculars, tailing, foot chase, searching rooms, evidence, interrogation by statement
(press or show evidence), deduction board, timed calls, radio trace, outfield play, relay puzzle, batting.
Mistakes cost trust, time or gates. Endings depend on gates cleared, the hit, and Marlow.
Fairness rule: every deduction is provable from things the player has seen or heard.

## Voices (each person wants something)
- **Marlow**: calm, dry, tidy. Wants you useful and pointed away. - **Walt**: plain, short, tired. Wants the doors
  open. - **Lind**: talks in circles, bargains. Wants it to be a prank. - **Pell**: polished, sells. Wants Monday.
- **Priya Nair** (stadium systems): quick, precise, jokes only when scared. - **Lena Tavares** (police, gates): blunt, warm.
- **Dutch Halloran** (Pirates manager): gruff, sentimental about ball. - **Ruth Castellan** (league): formal, fair.
- **Ollie**, 8, notices things. **Duke**, small-time bookie, wounded dignity.

## Tech
three.js, bundled by esbuild into `dist/full-count.html`. The park, crowd, rooms, surfaces,
sound effects and score are generated in code. The people are baked from the MakeHuman CC0 library by `tools/humans` into
`assets/people` and animated in code by `src/people.js` (movement) and `src/humans.js` (skin, cloth, hair, faces). Speech is generated ahead of time with Kokoro (Apache-2.0) by `tools/voices.mjs`.

## Batting and difficulty (added 28 December 2026)
- `src/batting.js` decides everything about a swing. `contact()` turns timing error into direction (early pulls, late goes to right), height of the bat against the ball into launch angle, and both into exit speed. `flight()` flies the ball with drag, bounces and walls; `field()` sends the nearest fielder and works out the hit or the out. No result is scripted.
- Three swings: left click, Shift for power (smaller sweet spot), right click or Space to foul it off. Repeated fouling gets harder.
- When to swing (Dec 30): a ring closes into a band around the ball. It turns green inside the band on Rookie and Pro, orange when it is too late, and Rookie also shows the word SWING. Three evenly spaced beats sound, with the third on the ideal click. The band is as wide as the good-contact window. All-Star has no ring. Two early or late swings in a row bring a plain hint. `node tests/cue.mjs <level>` takes pictures of it.
- Five pitches. Harlan starts hitters hard and finishes them soft, mostly out of the zone.
- The pitcher you bat against (`deliver` and `mound` in `src/ballgame.js`, `deliver`, `sign` and `pump` poses in `src/people.js`): looks in, nods or shakes one off, winds up, lets go at 1.62 s from his real hand position, backs up to the rubber. The pitched ball has a dark rim, a glow, a trail and a ground shadow (`halo` and `trail` in `src/batting.js`). `node tests/pitch.mjs name level type` makes a film strip.
- `src/atbats.js` has the three places you bat: Dutch's cage in chapter 6 (pass it and you learn how Harlan tips his pitches), the last at-bat, and practice from the title screen (open, home run round, down three in the ninth).
- `LEVELS` in `src/core.js` holds every difficulty number: pitch speed, swing windows, aids on screen, patience, wrong answers allowed, tailing, chase, clocks, fly balls and markers.
- Chapter 6 saves again after the outfield, so a failed relay does not send you back to the cage.
- `node tests/batsim.mjs final 1 .035 .075` plays it with a hitter of a given timing and aim spread; `node tests/realbat.mjs` bats with a real mouse.

## Side chapters before the main plot (added 28 December 2026)
One small case, counterfeit tickets, told in four chapters. The title menu can skip it ("Start at").
- A. FEDERAL STREET 6:41, before first pitch: Stan and Josie were sold fakes. Find three faults on the ticket, check three sellers, chase Skip up the alley, choose whether to help the couple.
- B. DOUBLE JALAPEÑO 7:38, top 3: work the Pierogi Yard counter for Bernie, check IDs, catch the customer with the code phrase, search the kitchen below.
- C. THE PARROT 8:04, top 4: borrow Jo's suit, stay in character (high five, dance, do not talk or run), search the Dough Room while Kit is not looking. Hold Space to dance when Kit looks.
- D. DUMPLING RUN 8:35, middle 5: two racers are D.K.; green felt and the roster point to Jalapeño Hannah (Denny Kubiak). Chase on the warning track, then the Riverwalk, then question Denny. Ends with a hint at the main plot.
- Mistakes made here count for little: chapter 1 caps them at two and restores trust to at least 60.
- Areas: `src/areas.js` (Federal Street, kitchen, Dough Room, Riverwalk). Costumes: `src/mascots.js`. Story: `src/prologue.js` (chapters 8 to 11 in the code, played before 1).

## Beer
`src/beer.js`. Taps on the concourse, Federal Street and the Riverwalk. Each beer adds sway, drift, double vision and slurring; food and time take it off. After about four a pierogi starts talking to you. About the sixth ends the mission on the dugout roof, then the chapter restarts.

## The city (`src/city.js`)
Downtown is laid out from photos of the real view, about 0.8 of true height and 0.6 of true distance. All of it is drawn by code.
- One merged mesh and one shader draw every building. The first number of a facade id picks the kind (stone, glass, ribbon, rib, brick, steel, PPG glass, granite, flood-lit, paint, quay). Windows have a room behind them, and blur to an average when they get small so they do not shimmer.
- Triangles are sorted front to back and drawn after the ballpark. That is what keeps the cost near zero: do not remove it. Clamp anything fed to `pow`, or a wall seen head-on turns into a glare dot.
- The sky is baked once. The river looks up one picture of the far bank taken at start. `S.cityPic()` makes the flat skyline for Federal Street and the gates.
- Check with `node tests/views.mjs`, `node tests/citycost.mjs old.html new.html` and `node tests/fpsbat.mjs file.html`.

## Faces and crowd detail
- `src/humans.js` holds the skin (light spreads red furthest, pores, creases taken from the skin picture), eyes, brows, lashes, hair edges and moustaches. Brows and lashes are blended, not cut out. Bumps fade where skin turns away from the camera, or it looks wet.
- Conversations are lit from the side (`camTick` in `src/main.js`) and the room light drops by half.
- `buildCrowd` picks detail per person. Before, a whole block of about 200 seats went to full detail when one seat was near, which held the concourse at 40 frames per second.
- The video board refreshes every fourth frame on the concourse, every second frame elsewhere.
- Check with `node tests/lab.mjs tests/facelook.js faces.jpg`, `node tests/prof.mjs`, `node tests/talkfps.mjs file.html`, `node tests/fps2.mjs file.html`.

## The home run show (`src/hoopla.js`)
- Runs after any Pittsburgh home run: ship's cannons on the right-center terrace, shells over the river, scoreboard, flag, confetti, teammates at the plate. About 9 seconds, 10 when it is a big one (more than one run, 430 feet or more, or the finale). A click or Space skips it.
- In the finale the cannons and shells stay silent until all six gates are fixed, because bangs near locked doors are what the story is about.
- Sparks, smoke and paper move in their shaders from the moment they are fired. `hooplaStop()` clears everything when a game is left.
- The flag shows crossed bats and a ball, not a skull.
- Check with `node tests/hoopla.mjs [runners 0-3]`, `node tests/hoopla2.mjs`, `node tests/hoopla2.mjs open` and `node tests/hoopla2.mjs fps`.

## The scorebook (`src/scorebook.js`)
- `G.s.tally` is tonight's game and is saved with it, so restarting a chapter takes back what was done in it. The book (`fullcount.book` in browser storage) is kept for good and counts everything, practice included.
- `add(k)` counts, `best(k,v)` keeps a record, `feat(id)` gives an extra from the `EXTRAS` list and shows it on screen. `bookHit` and `bookFly` turn one hit or one fly ball into all of those.
- Shown in: a pop-up as it happens, the case file, the last page of the story, and the Scorebook button on the title, pause and last pages.
- Check with `node tests/book.mjs` and `node tests/book2.mjs`. `tests/chapters.mjs` prints the tally of each chapter.

## Finale and solution notes (2026-12-28)
- The last page now says what became of Tavares and the charges, Lind, Pell and Annie's ticket (`fates` in `src/script.js`), worded by what the player did. This is text only, no voices.
- The door change log says the remote reset was disabled, which is why Walt fixes the gates by hand.
- A walk with the bases loaded in the last at-bat now forces in a run.
- `node tests/solve.mjs hr|walk|k|best` plays the four ways the last at-bat can go. `BX='{"alt":1,"def":1}' node tests/chapters.mjs N` plays a chapter with second-choice evidence and answers, and `BX='{"lose":1}'` fails every interrogation.

## PPG Place and the Gulf Tower (2026-12-28)
- PPG Place has its own block in the city shader: folded silver panes that mirror the real sky picture, the park lights, fireworks (`uBurst`) and dark blocks across the way, with few lit rooms.
- The Gulf Tower pyramid has six lit floors with the real KDKA beacon code: 39 wind (pink to magenta), 40 humidity (green), 41 rain (purple), 42 to 44 temperature (amber, going light blue in the later chapters). It alternates with moving black and gold. A run sparkles gold for a minute, a home run spins, and a win stays on (`gulfShow`, `gulfTick` in `src/city.js`).
- `node tests/sky.mjs` takes the pictures and `node tests/gulf.mjs` checks the triggers.

## How people talk (2026-12-28)
The user asked for much more straightforward dialog, with an odd joke only where the moment suits it. Say who, what, where and why in whole sentences. No riddles, clipped fragments or clever comebacks in the main case. Jokes belong to the Parrot, the pierogi race, the beers, Lind's nerves, and a line here and there from Dutch, Duke or Bernie. Read a new line aloud: if a player has to work out what it means, rewrite it.

## Pronunciation (2026-12-28)
The voice engine guesses at names, so `tools/say.mjs` corrects its sounds (Rourke, Clemente, Tavares, Castellan, Kubiak, Krol, jalapeño, pierogies, yinz, and words like use, close, live, bow, read that change with the sentence). Before adding a new name or a two-way word, run `node tools/ipa.mjs "the line"` and read the sounds. `node tools/voices.mjs list` shows every corrected line. Changing a correction re-records only the lines it touches.

## Dec 29 pass: bugs and consistency

- Left field scoring follows the runners. A dropped second ball scores a run only if the first was dropped too; a dropped third always scores one. `node tests/leftfield.mjs` checks all eight mixes.
- Relay sketch and relays never overlap (`node tests/pass.mjs` takes pictures at three sizes).
- Clearing the save also clears the copy in memory. Closing the case file brings markers back on All-Star.
- Open and optional: finer hair, sweat on faces, real company names on the towers.

## Endings and epilogue (Dec 29)
- `src/endings.js` holds ten scenes: four last pages (win or loss, all gates or not) and six early losses (relay, evacuation, off the case, wrong name, Parrot, Denny). `failEnd(id,...)` plays an early loss before its "Try again" page; `playNight(res,flags,pts)` plays a last page and then the epilogue.
- The epilogue follows the story flags: Pell, Walt, Marlow, Stan and Josie (only with the side case), Lind, Ollie (parade after a win with all gates, new doors otherwise), then Casey by rating (95 and up, 60 to 94, below 60).
- Enter skips: once to the epilogue, again to the last page. Space moves to the next line. The Endings page on the title screen replays what has been seen (`fullcount.ends` in localStorage).
- Epilogue dialog must agree with `fates()` in `src/script.js` and the solution map.
- Never put a property called `off`, `pl` or `e` on a Person: the figure code uses them.
- New staging (Dec 30): `pile()` runs a team into a ring and leaves a gap on the camera side, `face()` softens the background, `mood()` tints a scene, `trophy()`, `ambulance()` and `ticketShot()` are the new props. A light with `em:1` stays on when the ballpark goes dark.
- `node tests/endcost.mjs <id>` times a frame all the way through an ending. On Dec 30 the heaviest frames were about 29 ms before and 29 to 35 ms after.
- Check with `node tests/endings.mjs <id> [bad|mid]` (contact sheets), `node tests/skip.mjs`, `node tests/fails.mjs offcase`.

## Markers must always work (Dec 30)
- A marker never points at something that is still waiting on an optional step. The people on the Parrot's walk are optional: `meet()` in `src/prologue.js` moves on when you pass them or reach the door. Skipping the high five costs a little cover.
- Check with `node tests/beeline.mjs 1 2 3 4 5 6 8 9 10 11` (a player who only follows the marker) and `node tests/parrotdoor.mjs`.

## Main plot rewrite (Dec 31)
- The user asked for a backstory the player can't miss, a believable reason to run (a planted fake group behind the bomb), a stronger motive for Marlow and a round of suspects. The truth section above is the result.
- Pulling the relays takes away hand control and Marlow's view of the gates, so Walt can start. The program itself stays live until all six gates are fixed. If the at-bat ends early, `alarm()` in `src/endings.js` shows it running.
- Last Out is made up. Never tie it to a real group, cause or people.
- `node tests/plot.mjs silence|clip|suite|suspects` takes pictures of the new scenes.

## Second pass on the new plot (Dec 31)
- The doors were changed from a computer, so everyone now says the signal was "reversed", never that wires were switched.
- Post One's door record covers the time before the game only. Marlow is still inside in it, and has left by the time Casey gets there.
- Two officers hold Pell after chapter 4. Marlow hears that in chapter 6 and wants the door to fail on television anyway.
- Ruth answers each wrong item in the evacuation with its own line. If Walt's interrogation fails, he still says he never mentioned a device.
- Papers match the lines: the load sheet adds up to 48 and 6, the press release has its headline, the laptop shows the three letters, the door screen says LOCKED during the game. `node tests/papers.mjs` takes close-ups.

## Three more passes (Dec 31)
- One voice at a time: `say` waits for the line being spoken. Pressing E while somebody is talking is remembered and acts when they finish (`UI.talking`, `UI.busy`). A `use` that has to work during chatter takes `any:1`.
- `call` clears the objective when it starts, so a finished one never stays on screen.
- A borrowed voice can carry its own name: `as('COOK',C1`...`)`.
- Orders at Pierogi Yard are read above the tray buttons. Game Seven is played on October 31, and the ID card and Walt's calendar both say so.
- `node tests/lines.mjs 4` takes one picture for every spoken line and menu of a chapter. `node tests/odd.mjs 4` pauses, mashes keys, restarts, quits and does things out of order.
