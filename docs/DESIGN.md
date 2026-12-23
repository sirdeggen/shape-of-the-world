# Shape of the World: design

Lead designer and art director's brief for the rebuild. One strong engineer should be able to build the whole game from this file and `docs/design-data/` without asking anything. Where this file says "the data file", it means `docs/design-data/puzzles.mjs` (canonical, verified by `node docs/design-data/verify.mjs`). Binding companions: `sparkle-studio/docs/BIBLE.md` and the `shape-of-the-world` section of `BRIEFS.md`. Where this file seems to disagree with them, they win.

## 0. The game in one paragraph

Audrey and Stella, a post stork, fly letters to children across the world. The post office's address book fell in the sea, so every letter carries only clues, and each clue is a way of reading a map: the shape of a place, a compass word, a neighbour, the tropics, the Arctic Circle, a language, a river, a sea. Audrey's friends from home write the letters; the children they are written to answer, and every answer holds a hello in their own language and one true thing about how they live. Audrey's work is to find each door by reading the world, to say hello the way that child says it, and to ask what she is curious about. What she makes is a trunk covered in luggage labels (one for every door she found) and a turning globe that draws every flight. Free play is a poster press where she prints her own travel posters from any shape she has met. The look is a golden-age travel poster: flat inks, bold light and shadow, big shapes, one strong headline. The virtue is curiosity and respect, shown in what she does (see 2.5).

### Decisions made once, so nobody has to ask

| Question | Decision |
|---|---|
| Is it a quiz? | No. There is no "which shape is this?" menu. Shapes are material: a piece fits its hole or it does not. Clues are cards with a stencil; the check is a tick on each card. |
| Order of play | Free. All six chapters and all their letters are open from the first minute (self-chosen work). Stella perches on the poster of the next unfinished chapter; nothing is locked, greyed or counted. |
| Who writes | Audrey's friends from `src/cast.js` (Hugh, Mia, Olivia, Bella, Luke, Tristan) write the letters; the children in the world answer. Audrey writes one letter herself, the last. |
| What a "door" is | A place on a map: a continent hole, a village cell, a state, a country, a perch, a city. |
| Voices | Everything is spoken by the game narrator (F3, speed 0.9, the existing `NARRATORS['shape-of-the-world']` entry; no other voice file is touched). Speakers are told apart by their picture and bubble, not by voice. |
| Fonts | League Gothic (display) and Andika (reading). Two families, Latin subset. |
| Two Explorers mode | Removed (see 1). The game is built to be played beside a grown-up, who can take the finger. |
| Maths and money | None. |
| Commit trailer | The session's attribution reminder names `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; the task text asked for "Claude Opus 5.6". The reminder outranks computed task text, so commits here use the reminder's line. The studio can rewrite it. |

## 1. Audit: what stays, what goes, and why

I played the current build (title, journey board, a name question, a "put it on the map" question and its miss, the passport) and read `game.js`, `scenery.js`, `places.js`, `journeys.js`, `questions.js`, `placing.js`, `settle.js`, `progress.js`, `speech.js` and the kit.

**What it is:** a flash-card quiz. A beige wooden silhouette floats over a landscape painting that has nothing to do with it; you choose one of three or four name buttons, or tap where it lives on a map. Five chapters (Continents, US States, Countries, Tricky Twins, Grand Tour) hold 27 "journeys" over 118 places. Misses are counted and fed back as "Old Friends". Later chapters are shown behind fog with a padlock until you have done enough.

**What works and is kept:**
- The atlas (`data/atlas.json` and `scripts/build-atlas.mjs`). Accurate, small (110 kB gzipped), already trimmed per quiz shape (`q`/`qb`), and the only map data we need. Extended, not replaced (see 9.2).
- Forgiving map taps and framing: `placing.js` (`judgeTap`, `regionFrame`, `placeFrame`, twin avoidance). Reused for dropping the flag on a state or country.
- The soft landing: a piece or flag travels home as a damped spring and rests on the exact spot (`settle.js`, `flight.js`). Re-implemented as a 25-line critically damped spring without matter.js (see 9.1).
- Pronunciation work in `speech.js` (`RESPELL`). The list stays and grows with every new name (Asunción, Tromsø, the greetings). The Whisper sweep method in its header comment is the test to repeat (9.4).
- Save hygiene in `progress.js`: sanitise everything, drop unknown ids, never throw. The pattern stays; the payload changes (8).
- `press.js` (pointerdown with ghost-click guard), `kit/motion.js` (`clampFrame`, loop helper), `kit/touch.js` (`FINGER`, `SLOP`, `pointFrom`, `hits`). Kept as they are.
- The facts. The 118 `RAW` rows keep their ids forever (old saves point at them). Their `clue` lines become hint lines, and 20 or so `fact` lines are reused in replies after being re-checked.

**What goes, and why (audit against the Montessori and calm rules):**

| Goes | Why |
|---|---|
| Name-the-silhouette multiple choice (`questions.js`, `buildQuestion`, `fadeOption`) | A buzzer in disguise: three buttons, one "right". The material should be the judge, not a menu. Replaced by inlay (fit) and clue cards (ticks). |
| Miss counting, `placeWeight`, "Old Friends" (`meetAgainJourney`), `misses` in the save | A ledger of failures. Nothing about a mistake is stored in the new save. Old data is dropped on migration (8.3). |
| Locked chapters: fog, padlock, "Two state journeys or eight stamps", `STAMPS_TO_OPEN`, `JOURNEYS_TO_OPEN`, `deriveUnlocked` | Locked-thing teasing and gating. Everything is open. Delete the code and its tests. |
| Counters: "0 of 7 stamps", dots under the title, passport "x of n" | Progress as score. Replaced by a trunk that simply has more labels on it. |
| Two Explorers (`players`, `turnFor`, `EXPLORERS`, "Audrey, then Daddy") | Turn-taking over a quiz does not survive the quiz. A parent beside her is already the second player; the grown-ups note says how. |
| The wooden-toy look: `kit/wood.js` peg people, `piece.js`, Fredoka, beige cards, wooden answer buttons, cloud/mountain painting engine `scenery.js` (2,192 lines, Thoma-style soft painting), the passport book `passport.js`, `postcards.js` blob cache for painted vignettes | The brief and the bible both retire the beige wooden look and peg people. `postcards.js`'s idea (paint an SVG once, show as `<img>`) is kept in a new `paint.js`; its code is rewritten. |
| `matter-js` and `kit/physics.js` | Only the landing spring used it. Delete the dependency and `test/kit-physics.test.js`. |
| "Next journey" as the one primary button after a win | Autoplay pressure. After a delivery Audrey chooses (another door / back to the letters) with equal weight, and a chapter ends in a resting scene (2.7). |
| Twin families, `TWIN_OF`, `FAMILIES`, the Tricky Twins and Grand Tour chapters as such | Look-alike shapes become an in-game material (state and country puzzles with near-miss notes) rather than a separate drill. The 118 ids stay known to the save. |
| Tests for removed code: `shape-of-the-world-journeys`, `-progress` (rewritten), `-scenery`, `-settle` (rewritten), `-content` (rewritten), `kit-wood`, `kit-physics` | See 9.4 for the replacement list. |

**Where old progress goes:** old stamps become "met places": they feed the shape library of the Poster Press and show as small pins on the globe room's map. They do not become trunk labels (labels are earned by finding a door in the new story) and nothing is lost. A returning player sees the title say Continue, with a sentence in the grown-ups note about it.

**New places needed** (ids must not collide with `places.js`, where `CO` is Colorado and `SD` is South Dakota): `KEN` (404), `SDN` (729), `LBY` (434), `BOL` (068), `SEN` (686). Their shapes are already in the atlas. Add five rows to `RAW` with fact and clue lines, and add a test that every `id` is unique.

## 2. Story bible

### 2.1 Cast

- **Audrey** (the player; silent, expressive). About five and a half. Golden blonde ponytail (`CAST.audrey.hair` `#E2BD5F`), flight goggles pushed up on her forehead, mustard flying jacket, teal trousers, brown boots, a cream mail satchel with a vermilion strap. Faces and clothes per 6.6.
- **Stella**, a white stork in a navy post cap with a gold horn badge. Warm, brisk, a little vain about her wings, fond of puns. Facts she may use are true: white storks do not sing, they clatter their bills; they fly with necks stretched out and legs trailing; they soar on warm air that rises over land, so they go round big seas; in Europe they nest on chimneys and church towers; Poland has more white storks than any other country. She is a pronoun-she.
- **Friends from home** who write the letters, shown as small round portrait stamps on the letter: Hugh, Mia, Olivia, Bella, Luke, Tristan (names, pronouns and hair from `src/cast.js`; drawn in this style).
- **The children** who answer (18): Pilar (Peru), Wyatt (Oklahoma), Ruby (Iowa), Wes (Washington), Wren (Oregon), Zawadi (Kenya), Neema (Tanzania), Leif (Norway), Jack (Australia), Aroha (New Zealand), Lucía (Chile), Tomás (Bolivia), Zainab (Egypt), Sofía (Mexico), Pablo (Spain), Ellie (England), Haru (Japan), Fatou (Senegal). Looks are in the data file and 6.6. None is a costume: everyone wears ordinary clothes for the weather.

### 2.2 Premise and tone

Plain, warm, a little witty; never baby talk. Lines are at most 12 words, one idea each, read aloud and shown at 24 px or more. Stella praises the effect, not the child ("The post can find Pilar now"), and never says wrong. A thing that does not fit is called "not this door".

### 2.3 The opening (four panels; tap or the Next ticket moves on; Skip ticket on every panel)

1. Dawn at a harbour post office, sea mist. *Narrator:* "At dawn, a stork landed on the post office roof."
2. Stella drips on the roof; Audrey looks up from the pier. *Narrator:* "Her satchel was soaked. The address book was lost at sea."
3. Close on Stella holding a wet bundle of letters. *Stella:* "Clack-clack! I carry the post. But my letters have no addresses."
4. Audrey and Stella side by side. *Stella:* "Each letter has clues. Will you help me find the doors?" The one big ticket says **Yes, let's go**; it leads to the veranda.

On first arrival at the veranda *Stella:* "This is our post office. The letters wait on the desk." and the desk glows once.

### 2.4 Chapters, places, words

Every chapter has its own place, time of day and weather (see 6.8 for the pictures). Each letter is read in this order: Stella opens the envelope ("A letter from Mia!"), the letter lines in the data file, then the clue cards, which are spoken one by one when she taps their speaker.

| # | Chapter | Place and light | New idea |
|---|---|---|---|
| 1 | The Big Pieces | A harbour post office at dawn, sea mist, coral and teal | Shapes fit holes; the water has names |
| 2 | North, South, East, West | A high Andean village, late morning, bright wind | Compass words; north is not always up |
| 3 | The Fifty Doors | Wheat prairie under a thunderhead, afternoon | Neighbours and sides; sealed letters |
| 4 | Hot, Cold and In Between | A noon coast, blazing sun, turquoise | Tropics, polar circles, opposite seasons |
| 5 | Say Hello | A lantern-lit town at dusk, warm still air | Languages, no-sea countries, rivers, elimination |
| 6 | The Round World | A night flight over the Atlantic, aurora | The shortest way is curved; storks go round the sea; a short round trip |

**Chapter entrance lines** (Stella, first visit only, spoken once):
1 "Our first letters are for the seven big pieces." 2 "These letters come from the mountains. They use compass words." 3 "Now we cross a big country. Each state is a door." 4 "The sun is strong here. Where we live changes our weather." 5 "Today we say hello the way each child says it." 6 "Now the longest flights. Remember, the world is round."

**Chapter resting lines** (Stella, in the resting scene):
1 "Seven pieces are home. The sea has names now." 2 "Pilar's villages are whole again. North is a way, not a place." 3 "Every letter found its door. Even the one the wind carried." 4 "Hot, cold and in between. The sun makes them all." 5 "Four hellos, four doors. Listening helped us find them." 6 is the ending (2.8).

**Flight lines** (one at random per flight, never twice running): "Hold on to your goggles!" "Cloud ahead. Left wing down." "Storks fly best when the air rises." "I can see the door from here." "Keep your feet inside the basket." "Clack! Smooth air today."

**Letters, clue cards, near-miss notes and replies** for all 18 puzzles are in section 4, generated from the data file (so the text cannot drift from what the solver checked). Every line there is final wording. Lines marked "spoken" in 7.2 use the respellings given.

### 2.5 How the virtue shows in play

Curiosity and respect are things Audrey does, never things she is told.

1. **Listening before acting.** Each letter begins with the child's hello. When she arrives, she must choose the same hello from three cards ("Say hello the way Pilar says it"). Copying how someone speaks is respect. A wrong card is never marked: the child smiles and says it again ("In our home we say Hola"), the cards shuffle, and the right one is already glowing.
2. **Asking.** At the door she chooses what to ask: **Your home?** or **Your day?** Each answer is one true, kind fact about how that child lives. She may ask both. This is curiosity as an act with a visible result (the answer postcard that goes into the trunk).
3. **The Gust (puzzle p3.3), the one moral choice.** A gust blows a letter out of the bag. Wes finds it in his garden. He did not open it. The envelope's outside gives two clues; a third is sealed inside. Audrey chooses **Keep it closed** or **Peek inside**. Both solve the puzzle. If she peeks, the wax seal cracks, Stella clacks softly ("Oh. The seal is broken."), and at Wren's door the flap is open. Audrey mends it: she drags a strip of tape across the flap and taps **Say sorry** (a speech bubble: "Sorry I peeked."). Wren: "Thank you for telling me. The tape is a good fix." If she kept it closed, Wren says: "It is still closed! Thank you for waiting." Same sticker either way; mending is the good act.
4. **Not this door.** A near-miss note is always kind and always teaches ("Sudan has pyramids too, more than Egypt!"). No place is ever called wrong.
5. **Another door** (puzzles with two or three valid places): after the first delivery Stella offers the others with equal-weight buttons. Finding them all is never needed.
6. **The Thank-You Tour** (p6.3): the finale is Audrey going back to say thank you in person.

### 2.6 Hello, ask, goodbye (the delivery, after every solved puzzle except chapter 1)

Skippable flight (3.5 seconds; tap to skip). Then the door scene:
- Narrator: "{Name} opens the door."
- Stella: "Say hello like {Name}." Three hello cards (the real one and two from other chapters, chosen deterministically from the puzzle id; never two in the same language). Wrong card: child: "In our home we say {hello}" (written form). Right card: child: "{hello} Audrey!" (voice says the respelling from the data file).
- Stella: "What would you like to know?" Buttons **Your home?** and **Your day?** Each reads that child's line (data file). Afterwards: **Ask more** (if one is left) and **Wave goodbye**, equal weight.
- Child: "Goodbye, Audrey! Goodbye, Stella!" A luggage label for the place prints onto the trunk (1.2 seconds), Narrator: "A new label for the trunk: {Place}."
- If other doors fit: Stella: "Another door fits the clues. Shall we try it?" **Another door** / **Not now**.
Chapter 1 has no children: each seated piece plays the stamp line (`notes` / old `fact`) and prints its label; the last piece of p1.3 prints "Five oceans" as a label for each ocean.

### 2.7 Resting scenes and pauses

When the third letter of a chapter is first finished, the game goes to the veranda at that chapter's time of day, quiet, Stella on the globe's stand. Stella says the chapter resting line. The new label is on the trunk, the route is drawn on the globe, and a small framed poster of the chapter hangs on the wall. Three tickets of equal size, equal weight, no highlight: **Stay and look**, **Next chapter**, **Free play**. Nothing starts by itself.

After the third chapter finished in one sitting (page load), once only: Stella yawns. *Stella:* "I think I need a nap. Shall we rest?" Tickets **Keep flying** and **Rest** (Rest goes to the title). It never appears again until the page is reloaded.

### 2.8 The ending (after p6.3)

Night veranda, five small windows light up one by one and each child says their hello (Hei! Konnichiwa! G'day! Hola! Jambo!). *Narrator:* "Five children said thank you, in five languages." *Stella (glad, bill clattering):* "Clack-clack! I know my doors now." Then she nudges the trunk and the globe. *Stella:* "Look at the trunk. Every label is a door you found." *Narrator:* "Look at the globe. Every line is a letter you carried." Then the resting scene with the same three tickets. The game does not end: letters can be visited again, free play stays, and nothing new is promised or teased.

### 2.9 Words the game teaches (each explained in one short sentence the first time it is met)

continent, ocean, compass rose, north/south/east/west, neighbour, equator, hemisphere, tropics ("the hot belt where the sun can stand right overhead"), Arctic Circle ("inside it the sun can stay up all night, or all day dark"), landlocked ("no sea coast"), panhandle ("a long thin handle"), Pangaea, great circle ("the shortest way round a ball"), thermal ("warm air that rises"). Each is a line in `story.js` and shows once on a paper tag when the idea first appears.

### 2.10 Interface words (icon plus word; all in League Gothic caps, 18 px or more)

Begin, Continue, New game, Grown-ups, Home, Help, Hear, Skip, Next, Letters, Trunk, Globe, Press, Take back, Yes, No, Keep flying, Rest, Stay and look, Next chapter, Free play, Another door, Not now, Wave goodbye, Ask more, Say sorry, Print, Save, More inks.

**New game dialog** (one picture, one voice line): Stella holding the trunk. *Stella:* "Start a new trip? Your old trip will be put away safely." Tickets **Yes, new trip** and **No, keep flying**, equal weight. "Put away" is literal: the old save is copied to `sparkle-games:shape-of-the-world:previous` once (8.4).

## 3. Core interaction

Six kinds of work share one skeleton: a **letter** gives the task, the **board** is the material, the **tray** holds what she moves, **Stella** helps, and the **material tells her whether it is right** (a shape fits, a tick appears, a thread goes slack). Nothing is ever red, buzzing, counted or timed.

### 3.1 Flow (screens)

```
title --Begin--> intro (4 panels) --> veranda
title --Continue--> (mid-puzzle? that puzzle : veranda)
veranda: Letters -> mailbag | Trunk -> trunk | Globe -> globe room | Press -> poster press | Grown-ups
mailbag (six chapter posters, Stella on the next one) -> chapter (table with 3 envelopes) -> letter -> puzzle
puzzle solved -> [Fly ticket] -> flight -> door (hello, ask, goodbye) -> [another door?] -> chapter
third letter of a chapter, first time -> resting scene (3 equal tickets)
p6.3 solved -> ending -> resting scene
```
Home (top left, always) calls `onHome`. Back is a small ticket that goes up one level (puzzle to chapter to mailbag to veranda) and never loses state.

### 3.2 The play screen

Landscape (1024 x 768; also 1366 x 1024 by scale). Portrait (768 x 1024; 744 x 1133 by scale; 390 x 844 stacked, characters 18 percent of height). Lay out with CSS grid driven by `--u` (px per design unit) set from the stage size in a ResizeObserver; never from `window` alone.

```
LANDSCAPE                                      PORTRAIT
+--------------------------------------------+ +---------------------------+
| (Home)   CHAPTER TITLE        Help Hear Snd| | (Home)  TITLE   Help Hear |
+----------------------------+---------------+ +---------------------------+
|                            |  LETTER card  | |                           |
|        BOARD (frame)       |  (friend stamp| |        BOARD (frame)      |
|        64% x 56%           |   lines, cards|                             |
|                            |   or rules)   | |  720 x 520                |
+----------------------------+               | +------------+--------------+
|  TRAY strip (pieces,       |  Audrey 230px | | LETTER card| Audrey 250px |
|  stickers, flag, rack)     |  Stella 260px | | + cards    | Stella 270px |
+----------------------------+---------------+ +------------+--------------+
                                               |  TRAY strip (full width)  |
                                               +---------------------------+
```
- The board's pixel aspect comes from the layout; the map frame adapts to it with `regionFrame(boxes, vb, { aspect })`, and the sea or paper extends past the map where the frame is wider than the map.
- Audrey is at least 230 px tall in landscape 768 and 250 px in portrait 1024 (about a quarter of the height). Stella is a little taller. They stand on a printed ledge that is part of the poster (a flat navy plinth with a cream edge), never floating, never over a face or the sun.
- Every control is a "ticket" at least 64 x 64, main actions 84 high, with a 15 px or larger word. Safe-area insets apply on all four sides (`env(safe-area-inset-*)`).
- No scrolling. The longest strings in the game (the longest letter line, the longest card, the longest near-miss, the longest reply) are measured at every viewport in the play script (9.5).

### 3.3 Hands: how things are touched (all kinds)

- Pointer events only (`pointerdown/move/up/cancel`, `setPointerCapture`). One finger moves one thing; a second finger on another control works (press.js ghost-click guard applies to every ticket).
- **Drag or tap-tap, always both.** Tap a movable thing: it lifts and bobs, gets a dashed gold ring ("in hand"). Tap a target: it flies there on a spring. Tap the held thing again to put it back.
- **Lift.** On pointerdown the thing rises: scale 1.05, flat shadow offset grows from (3, 4) to (8, 12) px in 80 ms, a soft "pluck". While dragged its centre rides 56 px above the fingertip so the finger never hides it. A pointercancel returns it with the same spring.
- **Snap.** Targets are generous: the hit area of any target is its shape grown by 28 px (and never less than 64 px wide); a drop within `max(36, 0.28 x piece size)` px of a target centre counts; thin shapes (Chile, Togo) count by their box. Pull is magnetic inside that radius (a spring, 180 ms).
- **Rest.** A piece dropped in empty paper or sea inside the board stays there, lifted (a tilt of 3 degrees and its 6 px shadow say it is not placed). Dropped outside the board and tray it glides back to the tray.
- **Take back.** A "Take back" ticket (always visible while building) lifts the last placed thing out. A tap on any placed thing also lifts it back into her hand. Nothing is permanent until the puzzle is solved and she presses **Fly**.
- **Never a dead end.** There is always something to touch: if everything is placed and unsolved, the unticked sentence or card pulses once.

### 3.4 The six kinds in detail

**inlay (p1.1 to p1.3): the Puzzle Map.** A poster map of the seven continents cut as an inlay. Pieces are flat plates in the continent's ink with a 6 px side face and a flat shadow, so they look like thick card.
- The tray scales every piece so its longest side is between 96 and 140 px. When a piece is carried onto the board it grows smoothly (120 ms) to true board scale, so shapes can be compared honestly.
- A piece seats only into its own hole. Seating: spring in, shadow collapses from 8 to 1 px in 90 ms, the keyline plate registers (it is drawn 2 px off, then settles to 0.5 px), a warm "seat" note. Names print as a ribbon on the seated piece (spoken). Hole outlines are solid ink in p1.1 and p1.2, faint dotted in p1.3 (with all pieces unseated the board reads as a pale outline map).
- Over a wrong hole the piece floats and the mismatch is drawn: where the piece pokes outside the hole it shows navy hatch, where the hole is left uncovered it shows a gold wash, for 700 ms; then the piece eases back to the tray with the "aside" note (a soft low tone, not a buzzer).
- p1.3 phase 2: five ribbons ("Pacific Ocean" ...) in the tray. Drop one on water (ellipses in section 4); it seats as a lettered strip across the sea, reads its line, and prints its label. When all five are named the epilogue is offered: **The old puzzle** (a ticket). Africa stays; Audrey can slide South America and it clicks into place beside Africa (transform in section 4, p1.3) with the line and fact.

**bearing (p2.1 to p2.3): the village map.** A small poster map made of cells. The compass rose (120 px) sits in the board corner and points at north; stickers are enamel badges.
- Drag or tap-tap a sticker into a cell. One per cell; dropping on an occupied cell swaps with it (or sends the occupant back to the tray).
- The letter card lists the **sentences**. Each has a ring on its left: faint while a sticker it names is still in the tray, open when both are placed and the sentence is not true yet, a gold tick when true. Tapping a sentence reads it aloud and lays its **stencil** on the board: the cells where the sticker could go, in a warm halftone, for as long as she holds her finger or until she taps elsewhere.
- Control of error: when both stickers of a sentence are placed and it is not true, a small dotted arrow appears between them (from the second sticker towards where the first one should go) after 2 seconds. It shows the compass way, with the letter N, E, S or W on the arrowhead.
- In p2.3 the rose points left: north is the left edge of the screen. All sentences are judged in map directions (see `bearing.mjs`, `along()`), so "north of" means to the left. The first time, Stella says: "Look at the rose. North points this way." and the rose pulses.
- Solved when every sentence is ticked and all stickers are down. The house sticker's roof gets a ribbon of smoke and the **Fly** ticket appears.

**clue (p3.1 to p5.3): clue cards, stencils, ticks.**
- The board shows the pool as coloured plates (nothing else is lit); names stay hidden until a place is tapped without the flag (it lifts a name tag and speaks the name; free, no meaning).
- **Cards** are paper tags, one per clue, 24 px Andika, each with a speaker icon. Tapping a card lays its **stencil** over the board (one at a time; tap again to lift it). The stencil shows what the card means and never gives the answer: a warm band across the world (tropics) or a cold cap (Arctic Circle) with its dashed line and a caption on first use; a half-tint for south or north; a wet-edge glow along the coasts that touch the named water; a gold wash on the countries in the named continent; a speech bubble with the hello word on countries where that language is spoken; a small "no sea" ring on landlocked countries; a pyramid or river icon where it applies; a neighbour arrow (the named state glows and an arrow points from it towards the side) for state cards; an outline stamp for shape cards. Stencil sets are drawn from the same facts as the check (`clues.mjs`).
- **Trying a door.** Tap a place or drag the brass flag onto it. The flag drops with a spring. Each card then stamps a gold tick if the place satisfies it, or keeps an open ring; if every card ticks, the door opens (chime, Stella glad). If not, Stella reads one kind note (the near-miss note if the place has one, otherwise "This door does not fit every card. Look at the open rings."), and the flag lifts after 3 seconds or when she taps elsewhere. There is no limit and nothing is counted.
- **The torn drawing** (p3.1, p3.2, p4.2): the letter card has a torn corner of the pen pal's crayon map of their home. While the flag is down, a ghost of that corner slides over the tried place. On the right place the crayon line lies exactly along the coast or border; on a wrong place it sits off by a visible step. It is a check, never a clue (it never appears before a flag is down).
- **Multiple doors** (p4.1, p4.3): any door that ticks all cards works. After the first delivery Stella offers the others (2.6). Doors already visited show a tiny gold flag.
- **p3.3 sealed letter:** two cards are visible, the third is inside the sealed envelope (drawn as a closed flap with a vermilion wax seal). **Keep it closed** and **Peek inside** are two equal tickets; the puzzle is solvable either way (the outside cards leave Oregon and Washington; Washington's near-miss note, spoken by Wes, points to Oregon). Peek cracks the seal, shows the third card, and sets `peeked: true` for the door scene.
- **p5.3 assignment:** four letter cards in a row; one is selected at a time (its cards show in the column). A flag dropped on a place colours itself with that letter's friend and stays if the place is free and every card of that letter ticks. A place holding a flag refuses a second one with a small shake and "That door has a letter already." The first time she places a letter that has only one door (L3 or L4), Stella says: "That letter has only one door." Solved when the four letters stand on four doors. Deliveries then run in short doors (hello and one question each).

**route (p6.2): Stella's road.** A map of Europe and Africa with perches (round stamps, 72 px hit area) and dotted links. Two letter cards (Fatou, Neema) are the goals; tap one to build its route from the chimney.
- Tap a perch next to the end of the chain, or drag Stella onto it. She hops (400 ms) and a gold trail stays. Tap the last perch again, or **Take back**, to remove it.
- Sea shortcuts are drawn as wavy dotted lines. If she taps across one, Stella droops one wing and says (first time): "No warm air over the sea. Let's find land." and later only droops. The narrow crossings (Gibraltar 14 km, the Bosphorus 1 km) are drawn short and work. The rule card says: "A stork may cross at most 30 km of open sea."
- A route is complete when its chain reaches its goal. Both routes complete: **Fly**.

**string (p6.1): the shortest string.** A globe (canvas, 6.4) with pins at London and Tokyo and a string between them that starts along the straight line of the flat map. She turns the globe by dragging it, and drags the brass bead (72 px) in the middle of the string over the sphere. The string is always two great-circle pieces (pin to bead to pin).
- The **thread spool** beside the globe shows spare thread as coils (0 to 6; each coil is 2.5 percent extra over the shortest way). Pulling the string tighter winds coils back in.
- Release within 6 percent of the shortest way: the bead slides to the nearest point on the true shortest path (tension). Solved at 1.2 percent. The bead glows gold, a tag says the way: "The shortest way goes over the top of the world." and an inset flat map opens showing the same string as a curve, with Stella: "On a flat map the shortest way looks curved."
- Pulling the other way round the world also makes a taut string; the spool piles up to six coils with the caption "More thread!" (no judgement).

**tour (p6.3): the thank-you tour.** The globe with Stella's chimney and five pins (the five children as portrait stamps). A luggage rail with five empty slots sits beside it. Tap a pin (or drag a flag from it) to put the next stop in the next slot; the route draws as great-circle arcs with a gold dash; tapping a filled slot removes that stop and the ones after it.
- **Stella's bag** (52,700 km of fish) is drawn as a bag with a fill bar. As legs are added it drains; each leg shows its length in km in 16 px Andika. If the order needs more than the bag holds, the bar runs out at the leg where it does, the rest of the route turns dashed grey, and Stella says: "My bag is empty before the end. Is there a shorter way?"
- When five stops are placed and the round trip fits the bag, **Fly** appears. The bag fits three different loops (see section 4); finding the shortest (49,277 km) is never required.

### 3.5 Feedback and control of error (the material shows it)

| Kind | If it is not right | If it is right |
|---|---|---|
| inlay | the piece floats over the hole, hatch and wash show where it does not fill, it eases home | it seats, shadow collapses, keyline registers, ribbon prints |
| bearing | the sentence keeps its open ring; a dotted arrow shows the compass way | ticks go gold; the house sticker's roof smokes |
| clue | open rings on the cards that fail; a near-miss note | every card stamps a tick; the door opens |
| route | Stella droops and says why | the gold trail reaches the goal |
| string | coils of spare thread | the string is taut; bead glows |
| tour | the bag runs dry; the rest of the route turns grey | the bag keeps a little fish at the end |

Sounds are the same family each time (7): a soft low "aside" for a thing that does not fit (never a buzzer), a warm "seat" or "tick" for one that does.

### 3.6 Help (the hint ladder)

One **Help** ticket (compass icon, always visible, 84 x 72). Each tap on the same puzzle goes up one step; after 20 quiet seconds of play the next tap starts again at step 1. Nothing is counted, penalised, or remembered. Stella speaks and points on every step.

| Step | What Stella says | What happens (by kind) |
|---|---|---|
| 1 Look here | "Look here." | inlay: the right hole and its piece pulse with a gold ring. bearing: the first false sentence glows and its two stickers glow with a dotted line. clue: the card that narrows the most glows. route: the next perch wiggles. string: the bead glows. tour: the two closest unplaced stops glow. |
| 2 A partial step | kind line below | inlay: the piece's shape line from `places.js` (for ASIA "It is the biggest shape of all."), and the hole outline thickens. bearing: that sentence's stencil lies on the board. clue: the glowing card's stencil lies on the board, with "Try a door in the glow." route: "Warm air rises over land. Follow the land." and the land links brighten. string: "Pull the string towards the top of the world." and a ghost arrow shows the way. tour: "Stops that are close can share a trip." and a link draws between the two closest. |
| 3 Show me | "Let me show you." | Stella does one step: inlay carries the piece home. bearing places one sticker in a cell consistent with the stored solution and the stickers already down. clue drops the flag on a valid door (ticks appear). route hops to the next correct perch. string pulls the bead taut. tour fills the next slot with the next stop of the stored best order. One step per tap of step 3. |

Step 1 and 2 for clue puzzles use the card with the smallest "alone" set (listed in the verified output in section 4).

**Idle wiggle.** After about 25 quiet seconds (no pointer input), Stella tilts her head and clacks her bill once, and the Help ticket gives one small bounce. She repeats at most once a minute and never speaks unasked.

### 3.7 Autosave and restore

Autosave after every meaningful action (seat, sticker, card pick, flag drop, hop, bead release, slot change, label print, finished puzzle, pref toggle): serialise `current` (8.1) and write after 120 ms of quiet, and also on `pagehide` and `visibilitychange`. Reload in the middle of a puzzle: Continue returns to that puzzle with the same pieces seated, stickers down, card in hand, flag position, route chain, bead and slots. Storage can throw: wrap every read and write, keep the game state in memory, and keep playing.

## 4. The puzzles (18, in six chapters)

All data is in `docs/design-data/puzzles.mjs`; the facts the clue cards are judged on are in `facts.mjs`; the compass rules, clue checks and sphere maths are `bearing.mjs`, `clues.mjs`, `geo.mjs`. Copy them (plain ES modules, no imports beyond each other) into `src/games/shape-of-the-world/content/` and `.../logic/` unchanged, and keep the verifier running as a unit test (9.4). Everything below this paragraph that looks like a list of puzzles is generated by `node docs/design-data/render.mjs` from that data, so the wording here is the wording in the data.

**What the verifier proves** (`node docs/design-data/verify.mjs`, output at the end of this section):
- every puzzle has the stored solution it claims, and it is valid;
- bearing: the solver counts every layout (so "any layout wins" is real) and every sentence matters (dropping one gives more layouts);
- clue: the set of doors that tick every card is exactly the set stated; each card alone leaves at least two places (it is not a giveaway); each card is needed (dropping it widens the answer); each card has a decoy place with a near-miss note (the one that fails only that card); assignment puzzle has exactly one whole solution; the sealed letter's outside cards leave two places and the sealed card decides;
- route: every goal is reachable by land in many ways, and the forbidden sea shortcut really is shorter (so skipping the strait is tempting);
- string: the flat-map string is longer than the tolerance, the stored bead gives a string inside tolerance;
- tour: the stored order is the best of all 120; the bag leaves at least 300 km of margin each side of the nearest loops;
- projection: `geo.mjs` reproduces d3's Natural Earth numbers (Nairobi at 577.7, 289.4 on the world map).
`node docs/design-data/topo-check.mjs` checks every state neighbour against the us-atlas topology (adjacent, and on the listed side). Country facts (borders, waters, languages, rivers) were checked by hand; the risky ones are decided here: Norway "touches the Atlantic" (the North Sea and Norwegian Sea are Atlantic waters), Sweden does not (its coast is the Baltic; the note says so); Paraguay's capital lies south of the Tropic of Capricorn; the Nile flows through Egypt, Sudan, Uganda and Ethiopia (the Blue Nile) and reaches the sea only in Egypt; Sudan has more pyramids than Egypt; Libya and Algeria are never described as having "no pyramids". Zone rules: tropics is latitude within 23.4365 degrees of the equator; inside the Arctic Circle is 66.5635 or more north; "temperate" is between.

**Clue card types.** Each card has `type`, `arg`, `text`. The check and the stencil both read the same table.

| type | true when | stencil (one at a time) |
|---|---|---|
| zone tropics / arctic / temperate | the child's home town latitude is in that zone | a band or cap across the map, dashed lines named Tropic of Cancer, Tropic of Capricorn, Equator, Arctic Circle (caption on first use) |
| hemi south | home town is south of the equator | south half tinted, equator line labelled |
| water X | the place touches that ocean, sea or lake | wet-edge glow on coasts of pool places that touch X, name ribbon on the water |
| cont X | the place is in that continent | gold wash on pool places in the continent |
| lang X | X is an official or main national language | speech bubble with the hello word on pool places that speak X |
| landlocked | no sea coast | "no sea" ring on those places |
| river Nile | the river flows through it | blue line along the Nile and a river icon on those places |
| border X | it shares a border with X | X outlined, neighbours glow |
| nei [side, X] (states) | X touches the state on that side (map with north up) | X glows, an arrow from X shows the side, states with X on that side glow |
| shape S (states) | the state's outline has that feature | an outline stamp of the feature (a handle, a step) |
| touch X (states) | the state touches X | X glows, neighbours glow |

**Doors are places, drawn from `places.js` ids** (states `OK`, `IA`, `OR`...; countries `KEN`, `BOL`...). The data file's `pool` lists which places are active; other land is drawn as quiet paper. The board frame is `regionFrame` of the pool.

| Puzzle | Title | Kind | Difficulty | The one new idea | Valid answers |
|---|---|---|---|---|---|
| p1.1 | Three Big Pieces | inlay | 1 | A shape fits only its own hole. | 1 (shape fits) |
| p1.2 | Four More Stamps | inlay | 2 | A note can tell you which piece it is. | 1 (shape fits) |
| p1.3 | Seven Pieces, Five Oceans | inlay | 3 | The water between the pieces has names too. | 1 (shape fits) |
| p2.1 | Pilar's Village | bearing | 3 | North is a way, not a place. | 21 layouts |
| p2.2 | Beside the Bridge | bearing | 4 | Beside means touching, even at a corner. | 40 layouts |
| p2.3 | North Is on the Left | bearing | 5 | On some maps north is not up. Read the compass rose. | 10 layouts |
| p3.1 | A Handle on the West | clue | 4 | A neighbour tells you which way a state faces. | 1 door: OK |
| p3.2 | Corn Country | clue | 5 | Two clues leave one state. Each clue is needed. | 1 door: IA |
| p3.3 | The Gust | clue | 6 | A sealed letter: read the outside, or peek inside? | 1 door: OR |
| p4.1 | The Hot Belt | clue | 5 | The tropics: a belt where the sun can stand overhead. | 2 doors: KEN, TZ |
| p4.2 | The Sun That Does Not Set | clue | 6 | Inside the Arctic Circle the sun can stay up all night. | 1 door: NO |
| p4.3 | Christmas at the Beach | clue | 7 | South of the equator the seasons are upside down. | 3 doors: AU, NZ, CL |
| p5.1 | Hola, No Sea | clue | 5 | A country with no sea coast is landlocked. | 1 door: BOL |
| p5.2 | Marhaba and the Nile | clue | 7 | Two countries can share a river. A sea can tell them apart. | 1 door: EG |
| p5.3 | Four Letters, Four Doors | clue | 8 | Start with the letter that has only one door. | 1 assignment |
| p6.1 | The Shortest String | string | 8 | On a round world the shortest way is not the straight line on a flat map. | one taut string (two ways round) |
| p6.2 | Stella's Own Road | route | 9 | Storks glide on warm air that rises over land, so they go round the sea. | 30 land routes to fatou, 30 land routes to neema |
| p6.3 | The Thank-You Tour | tour | 10 | Find a short round trip. More than one will do. | 3 different loops fit the bag |

### Chapter 1: The Big Pieces

#### p1.1 "Three Big Pieces" (difficulty 1, kind: inlay)

- New idea: A shape fits only its own hole.
- Letter from Hugh.
- Letter text, read aloud: "Hugh's class posted seven postcards." "Each stamp has the shape of its home."
- Board: atlas.continents, solid hole outlines, names printed on the pieces.
- Already seated: ASIA, EUROPE, N-AMERICA, ANTARCTICA. Tray (shown in this order, then shuffled by the seed of the puzzle id): AFRICA, S-AMERICA, OCEANIA.
- Stored solution: AFRICA->AFRICA, S-AMERICA->S-AMERICA, OCEANIA->OCEANIA.

#### p1.2 "Four More Stamps" (difficulty 2, kind: inlay)

- New idea: A note can tell you which piece it is.
- Letter from Hugh.
- Letter text, read aloud: "These four stamps have notes on the back."
- Board: atlas.continents, solid hole outlines, names shown only after a piece is seated.
- Already seated: AFRICA, S-AMERICA, OCEANIA. Tray (shown in this order, then shuffled by the seed of the puzzle id): ASIA, EUROPE, N-AMERICA, ANTARCTICA.
- Notes on the back of the tray pieces: ASIA: "The biggest piece of all."; EUROPE: "A small piece with many countries."; N-AMERICA: "It is wide at the top."; ANTARCTICA: "The coldest, iciest piece."
- Stored solution: ASIA->ASIA, EUROPE->EUROPE, N-AMERICA->N-AMERICA, ANTARCTICA->ANTARCTICA.

#### p1.3 "Seven Pieces, Five Oceans" (difficulty 3, kind: inlay)

- New idea: The water between the pieces has names too.
- Letter from Hugh.
- Letter text, read aloud: "The last postcards wait on the table." "Put each piece home. Then name the water."
- Board: atlas.continents, faint hole outlines, names shown only after a piece is seated.
- Already seated: none. Tray (shown in this order, then shuffled by the seed of the puzzle id): AFRICA, ASIA, EUROPE, N-AMERICA, S-AMERICA, OCEANIA, ANTARCTICA.
- Phase 2, five ribbons (drag or tap-tap onto water). Each ocean is an ellipse `[cx, cy, rx, ry]` in atlas.continents units (a list: the Pacific has two), accepted when the drop is inside the ellipse grown by 28 screen px and on water:
  - Pacific Ocean: `[[87,231,70,120],[930,262,30,110]]`; seated line: "The biggest and deepest ocean."
  - Atlantic Ocean: `[[390,190,38,95]]`; seated line: "It lies between the Americas, Europe and Africa."
  - Indian Ocean: `[[682,301,70,60]]`; seated line: "The warmest ocean."
  - Southern Ocean: `[[566,427,190,14]]`; seated line: "It circles icy Antarctica."
  - Arctic Ocean: `[[507,12,110,10]]`; seated line: "The smallest, coldest ocean."
- Epilogue "The Old Puzzle" (optional, after all seven are home): slide S-AMERICA and it clicks beside AFRICA at the SVG transform `translate(141 3) rotate(-38 323.64 290.99)` (found by search and checked by eye: the two coasts fit). Stella says: "Africa and South America fit like pieces of a puzzle." Then: "Long ago they were joined. They drift apart about as fast as a fingernail grows."
- Stored solution: AFRICA->AFRICA, ASIA->ASIA, EUROPE->EUROPE, N-AMERICA->N-AMERICA, S-AMERICA->S-AMERICA, OCEANIA->OCEANIA, ANTARCTICA->ANTARCTICA.

### Chapter 2: North, South, East, West

#### p2.1 "Pilar's Village" (difficulty 3, kind: bearing)

- New idea: North is a way, not a place.
- Letter from Mia, for Pilar.
- Letter text, read aloud: "Mia's friend Pilar drew no map." "She wrote where things are, in compass words."
- Grid 3 by 3; fixed: market at [1,1]; stickers in the tray: school, well, house. Cells are [column, row], row 0 on top.
- Sentences (shown in this order; each shows a tick when it is true):
  - The school is north of the market.
  - The well is east of the market.
  - The house is south of the market.
- Solutions: **21**; any layout where every sentence is ticked wins. Stored solution (the hint ladder's "show me" aims at it, adapting to what is placed): `{"school":[0,0],"well":[2,0],"house":[0,2]}`
```
SCH  .  WEL
 .  MKT  . 
HOU  .   . 
```
North is up.
- Stella lands on the house sticker. The house is the door.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "Our village is high up. The air is thin, so we walk slowly." Day: "I feed our llamas. Their wool makes our blankets."

#### p2.2 "Beside the Bridge" (difficulty 4, kind: bearing)

- New idea: Beside means touching, even at a corner.
- Letter from Mia, for Pilar.
- Letter text, read aloud: "Pilar's next village is bigger." "Again she wrote only compass words."
- Grid 4 by 3; fixed: bridge at [1,1]; stickers in the tray: mill, bakery, chapel, house. Cells are [column, row], row 0 on top.
- Sentences (shown in this order; each shows a tick when it is true):
  - The bakery is beside the chapel.
  - The mill is west of the bridge.
  - The chapel is north of the mill.
  - The mill is beside the bakery.
  - The house is east of the bridge.
- Solutions: **40**; any layout where every sentence is ticked wins. Stored solution (the hint ladder's "show me" aims at it, adapting to what is placed): `{"mill":[0,1],"bakery":[0,0],"chapel":[1,0],"house":[2,0]}`
```
BAK CHA HOU  . 
MIL BRG  .   . 
 .   .   .   . 
```
North is up.
- Stella lands on the house sticker. The house is the door.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "We grow potatoes on flat steps in the hill, called terraces." Day: "My cousin plays panpipes made of hollow reeds."

#### p2.3 "North Is on the Left" (difficulty 5, kind: bearing)

- New idea: On some maps north is not up. Read the compass rose.
- Letter from Mia, for Pilar.
- Letter text, read aloud: "Pilar's grandmother drew this map." "She faced the mountain. Look at the rose!"
- Grid 4 by 3; fixed: chapel at [2,1]; stickers in the tray: mill, school, pen, house. Cells are [column, row], row 0 on top.
- Sentences (shown in this order; each shows a tick when it is true):
  - The mill is west of the llama pen.
  - The mill is east of the school.
  - The llama pen is south of the chapel.
  - The school is south of the mill.
  - The house is beside the llama pen.
- Solutions: **10**; any layout where every sentence is ticked wins. Stored solution (the hint ladder's "show me" aims at it, adapting to what is placed): `{"mill":[0,1],"school":[1,2],"pen":[3,0],"house":[2,0]}`
```
 .   .  HOU PEN
MIL  .  CHA  . 
 .  SCH  .   . 
```
North is on the LEFT (east is up).
- Stella lands on the house sticker. The house is the door.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "My grandmother speaks Quechua. Many families here speak it too." Day: "She dyes wool red with tiny insects called cochineal."

### Chapter 3: The Fifty Doors

#### p3.1 "A Handle on the West" (difficulty 4, kind: clue)

- New idea: A neighbour tells you which way a state faces.
- Letter from Olivia, for Wyatt.
- Letter text, read aloud: "Olivia's friend Wyatt lives where the wind never stops."
- Board: atlas.us, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: OK, TX, NM, AR-US, LA, KS, CO, NE, MO. A torn corner of the pen pal's drawing shows part of the answer's outline: it is the check after the clues, never the clue.
- Cards (shown in this order):
  - **a** (nei ["S","TX"]): "His state has Texas to the south." leaves [OK,NM]
  - **b** (shape "panhandle-west"): "His state has a long thin handle on its west side." leaves [OK,NE]
- Doors that tick every card: **[OK]**. Stored solution: OK.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - NM: "New Mexico has Texas to the south too. But it has no handle."
  - NE: "Nebraska has a handle on the west. Its south is Kansas, not Texas."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Wyatt (English, "Howdy!", spoken "How-dee"): Home: "Oklahoma has wide prairie. We see storms coming from far away." Day: "We count the seconds from lightning to thunder. Five seconds is one mile."

#### p3.2 "Corn Country" (difficulty 5, kind: clue)

- New idea: Two clues leave one state. Each clue is needed.
- Letter from Bella, for Ruby.
- Letter text, read aloud: "Bella's friend Ruby lives on a corn farm."
- Board: atlas.us, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: IA, MN, WI, IL, MO, NE, SD, KS, ND. A torn corner of the pen pal's drawing shows part of the answer's outline: it is the check after the clues, never the clue.
- Cards (shown in this order):
  - **a** (nei ["S","MO"]): "Her state has Missouri to the south." leaves [IA,IL]
  - **b** (nei ["E","WI"]): "Her state has Wisconsin to the east." leaves [IA,MN]
- Doors that tick every card: **[IA]**. Stored solution: IA.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - IL: "Illinois has Missouri to the south. Wisconsin is to its north."
  - MN: "Minnesota has Wisconsin to the east. Its south is Iowa."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Ruby (English, "Hi!", spoken "Hi"): Home: "Iowa has rich black soil. Corn grows very tall in it." Day: "On summer nights we catch fireflies and let them go."

#### p3.3 "The Gust" (difficulty 6, kind: clue)

- New idea: A sealed letter: read the outside, or peek inside?
- Letter from Luke, for Wren, found by Wes.
- Letter text, read aloud: "A gust blew Luke's letter away." "Wes found it in his garden. It says Wren."
- Board: atlas.us, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: OR, WA, ID, CA, NV, AK, HI.
- Cards (shown in this order):
  - **a** (water "Pacific Ocean"): "Wren's state touches the Pacific Ocean." leaves [OR,WA,CA,AK,HI]
  - **b** (touch "ID"): "Wren's state touches Idaho." leaves [OR,WA,NV]
  - **c** (nei ["N","WA"]) *inside the sealed envelope*: "Wren's state has Washington to the north." leaves [OR]
- Doors that tick every card: **[OR]**. Stored solution: OR.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - WA: "This is my garden! Wren lives south of here."
  - NV: "Nevada touches Idaho. It has no Pacific coast."
  - CA: "California has a Pacific coast. It does not touch Idaho."
  - AK: "Alaska is in a box on this map. It is far away."
  - HI: "Hawaii is in a box on this map. It is far away."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Wren (English, "Hi!", spoken "Hi"): Home: "Oregon has Crater Lake, the deepest lake in the United States." Day: "It rains a lot, so the forests stay green."

### Chapter 4: Hot, Cold and In Between

#### p4.1 "The Hot Belt" (difficulty 5, kind: clue)

- New idea: The tropics: a belt where the sun can stand overhead.
- Letter from Tristan, for Zawadi and Neema.
- Letter text, read aloud: "Tristan has two pen pals. They are cousins." "They live in different countries by the same sea."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: KEN, TZ, UG, ET, NG, EG, ZA, DZ, NA, MZ.
- Cards (shown in this order):
  - **a** (zone "tropics"): "At noon the sun can stand right over their heads." leaves [KEN,TZ,UG,ET,NG,NA]
  - **b** (water "Indian Ocean"): "Their towns are on the Indian Ocean." leaves [KEN,TZ,ZA,MZ]
- Doors that tick every card: **[KEN,TZ]** (two or more: the first delivery ends the puzzle; the others are "another door" stickers). Stored solution: KEN.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - ZA: "Cape Town is on the Indian Ocean, but far south of the hot belt."
  - UG: "Uganda is in the hot belt. It has no sea at all."
  - NG: "Nigeria is hot. Its sea is the Atlantic."
  - MZ: "Maputo is on the Indian Ocean. It is south of the hot belt."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Zawadi (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Wooden sailing boats called dhows pass our beach." Day: "We eat mandazi, a sweet fried bread, for breakfast."
  - Neema (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Mount Kilimanjaro, the tallest mountain in Africa, is in my country." Day: "I play bao, a game of seeds on a wooden board."

#### p4.2 "The Sun That Does Not Set" (difficulty 6, kind: clue)

- New idea: Inside the Arctic Circle the sun can stay up all night.
- Letter from Mia, for Leif.
- Letter text, read aloud: "Mia's friend Leif says the sun stays up all night in June."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: NO, SE, RU, IS, GL, CAN. A torn corner of the pen pal's drawing shows part of the answer's outline: it is the check after the clues, never the clue.
- Cards (shown in this order):
  - **a** (zone "arctic"): "His town is inside the Arctic Circle." leaves [NO,SE,RU,GL,CAN]
  - **b** (cont "europe"): "His country is in Europe." leaves [NO,SE,RU,IS]
  - **c** (water "Atlantic Ocean"): "His country has a coast on the Atlantic Ocean." leaves [NO,IS,GL,CAN]
- Doors that tick every card: **[NO]**. Stored solution: NO.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - IS: "Reykjavik is just south of the Arctic Circle."
  - GL: "Greenland is cold and has the Atlantic. It is in North America."
  - CAN: "Inuvik is inside the Arctic Circle. Canada is in North America."
  - SE: "Sweden's coast is on the Baltic Sea."
  - RU: "Russia is cold and in Europe. Its northern sea is the Arctic Ocean."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Leif (Norwegian, "Hei!", spoken "Hay"): Home: "In June the sun never sets. In December it never rises." Day: "We ski in the dark. Sometimes the sky glows green."

#### p4.3 "Christmas at the Beach" (difficulty 7, kind: clue)

- New idea: South of the equator the seasons are upside down.
- Letter from Olivia, for Jack and Aroha and Lucía.
- Letter text, read aloud: "Olivia has three pen pals." "She mixed up the addresses!"
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: AU, NZ, CL, AR, ZA, PE, MG, PG, JP, USA.
- Cards (shown in this order):
  - **a** (hemi "south"): "It is summer at Christmas where they live." leaves [AU,NZ,CL,AR,ZA,PE,MG,PG]
  - **b** (zone "temperate"): "They have four seasons, not just hot." leaves [AU,NZ,CL,AR,ZA,JP,USA]
  - **c** (water "Pacific Ocean"): "Their country touches the Pacific Ocean." leaves [AU,NZ,CL,PE,PG,JP,USA]
- Doors that tick every card: **[AU,NZ,CL]** (two or more: the first delivery ends the puzzle; the others are "another door" stickers). Stored solution: AU.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - AR: "Argentina has summer at Christmas. Its sea is the Atlantic."
  - ZA: "South Africa has summer at Christmas. Its seas are the Atlantic and Indian."
  - PE: "Peru is south of the equator, but Lima lies in the hot belt."
  - JP: "Japan has four seasons and the Pacific. Its Christmas is in winter."
  - USA: "California has the Pacific. Its Christmas is in winter."
  - PG: "Papua New Guinea is south of the equator. It is hot all year."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Jack (English, "G'day!", spoken "Guh-day"): Home: "Christmas here is hot. We swim, and eat dinner outside." Day: "I watch ships by the Opera House. Its roof looks like sails."
  - Aroha (Maori, "Kia ora!", spoken "Kee-ah or-ah"): Home: "Our islands have kiwi birds. Kiwi cannot fly." Day: "Kiwi are shy and come out at night."
  - Lucía (Spanish, "Hola!", spoken "Oh-la"): Home: "Chile is long and thin. The north is desert, the south is icy." Day: "We eat sweet peaches in summer."

### Chapter 5: Say Hello

#### p5.1 "Hola, No Sea" (difficulty 5, kind: clue)

- New idea: A country with no sea coast is landlocked.
- Letter from Hugh, for Tomás.
- Letter text, read aloud: "Hugh's friend Tomás says hola." "He lives where the sea cannot reach."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: BOL, PY, PE, CL, AR, UY, COL, VE, BR.
- Cards (shown in this order):
  - **a** (landlocked true): "His country has no sea coast." leaves [BOL,PY]
  - **b** (zone "tropics"): "At noon the sun can stand right over his head." leaves [BOL,PE,COL,VE]
- Doors that tick every card: **[BOL]**. Stored solution: BOL.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - PY: "Paraguay has no sea too. But Asunción is south of the hot belt."
  - PE: "Peru is in the hot belt. It has a long sea coast."
  - COL: "Colombia is in the hot belt. It has two sea coasts."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Tomás (Spanish, "Hola!", spoken "Oh-la"): Home: "La Paz is very high up. Cable cars carry people over the city." Day: "I play football, but the air is thin, so we get puffed."

#### p5.2 "Marhaba and the Nile" (difficulty 7, kind: clue)

- New idea: Two countries can share a river. A sea can tell them apart.
- Letter from Bella, for Zainab.
- Letter text, read aloud: "Bella's friend Zainab says marhaba." "She writes about her pyramids."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: EG, SDN, LBY, SA, DZ, UG, ET.
- Cards (shown in this order):
  - **a** (river "Nile"): "The Nile River flows through her country." leaves [EG,SDN,UG,ET]
  - **b** (water "Mediterranean Sea"): "Her country has a coast on the Mediterranean Sea." leaves [EG,LBY,DZ]
- Doors that tick every card: **[EG]**. Stored solution: EG.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - SDN: "Sudan has the Nile and pyramids too, more than Egypt! But no Mediterranean coast."
  - UG: "The Nile starts in Uganda. Uganda has no sea."
  - ET: "The Blue Nile starts in Ethiopia. Ethiopia has no sea."
  - LBY: "Libya has the Mediterranean Sea. The Nile does not reach it."
  - DZ: "Algeria has the Mediterranean Sea. The Nile does not reach it."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Zainab (Arabic, "Marhaba!", spoken "Mar-ha-ba"): Home: "The pyramids near us are more than four thousand years old." Day: "For breakfast we eat warm bread and beans."

#### p5.3 "Four Letters, Four Doors" (difficulty 8, kind: clue)

- New idea: Start with the letter that has only one door.
- Letter from Luke and Mia and Olivia and Tristan, for Lucía and Pilar and Sofía and Pablo.
- Letter text, read aloud: "Four friends wrote to four friends." "All say hola. Each door gets one letter."
- Board: atlas.world, pool PE, CL, MX, ES. Four letter cards in a row; each door takes one letter, and a door that holds a letter shows its flag. Moving a letter lifts its flag.
  - **L1** Luke to Lucía: "Her sea is the Pacific Ocean." "She lives south of the equator." "She says hola." -> alone leaves [PE,CL]
  - **L2** Mia to Pilar: "Her sea is the Pacific Ocean." "The sun can stand right over her head." "She says hola." -> alone leaves [PE,MX]
  - **L3** Olivia to Sofía: "Her country touches the Atlantic Ocean." "The sun can stand right over her head." "She says hola." -> alone leaves [MX]
  - **L4** Tristan to Pablo: "His country has a coast on the Mediterranean Sea." "He says hola." -> alone leaves [ES]
- One whole solution: {"L1":"CL","L2":"PE","L3":"MX","L4":"ES"}. The order that works by thinking: L3 and L4 each have one door; then L2; then L1.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Lucía (Spanish, "Hola!", spoken "Oh-la"): Home: "From my city we can see the snowy Andes mountains." Day: "We greet friends with one kiss on the cheek."
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "Potatoes come from Peru. We have thousands of kinds." Day: "My llama hums when she is happy."
  - Sofía (Spanish, "Hola!", spoken "Oh-la"): Home: "People in Mexico made chocolate drinks long before chocolate bars." Day: "At parties we hit a piñata until the sweets fall out."
  - Pablo (Spanish, "Hola!", spoken "Oh-la"): Home: "In Spain storks nest on church towers. They are Stella's cousins!" Day: "We eat dinner very late, at nine o'clock."

### Chapter 6: The Round World

#### p6.1 "The Shortest String" (difficulty 8, kind: string)

- New idea: On a round world the shortest way is not the straight line on a flat map.
- Letter from Ellie, for Haru.
- Letter text, read aloud: "Ellie gave Audrey a letter for her friend Haru." "Pull the string tight on the globe."
- Globe with pins at London [lon, lat] [-0.13,51.51] and Tokyo [139.69,35.68]. A loose string starts along the straight line of the flat map (a rhumb-ish path through the flat-map midpoint). Audrey drags the string's middle (the handle) over the globe, which she can also turn.
- The string is two great-circle pieces, pin to handle to pin. Its length is shown by the thread spool: spare thread coils out of the spool while the string is slack and goes back as it tightens.
- Solved when the string is within 1.2% of the great-circle length undefined km (so the handle is near [89.7, 69.0], over northern Siberia). The long way round (30 471 km) is also a taut string: the spool shows how much more thread it needs.
- Flat-map string: undefined km, +NaN%. The great circle peaks at 70.9 N, inside the Arctic Circle.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Haru (Japanese, "Konnichiwa!", spoken "Koh-nee-chee-wa"): Home: "At home we take off our shoes at the door." Day: "I fold paper cranes. Origami means folding paper."

#### p6.2 "Stella's Own Road" (difficulty 9, kind: route)

- New idea: Storks glide on warm air that rises over land, so they go round the sea.
- Letter from Fatou and Neema, for Fatou and Neema.
- Letter text, read aloud: "Fatou and Neema wait in the south." "Which way does a stork fly to them?"
- Board: a map of Europe and Africa (atlas.continents, framed on x 380..700, y 50..400, aspect of the stage). Stella starts at Poland. Perches are the nodes below (rounded stamps, lat/lon shown by the projection). Rule: "A stork may cross at most 30 km of open sea."
- Nodes [name, lat, lon]: PL Poland (52.5, 19); CZ Czechia (49.8, 15.5); SK Slovakia (48.7, 19.5); DE Germany (51, 10.5); FR France (46.5, 2.5); ES Spain (40.2, -4); GI the Strait of Gibraltar (36.1, -5.6); MOR Morocco (35.4, -5.9); WSA Western Sahara (25, -13.5); MR Mauritania (20.5, -12.5); SN Senegal (14.7, -16.5); ML Mali (13, -6); HU Hungary (47.2, 19.5); RS Serbia (44.5, 20.5); RO Romania (45, 25); BG Bulgaria (42.7, 25.5); IST Istanbul, Europe side (41, 28.9); TUR Turkey (38.5, 33); LV the Levant (32, 35.5); EN Egypt, the Nile (27, 31.5); SD Sudan (15.5, 32.5); ET Ethiopia (9, 38.5); SS South Sudan (7, 30.5); KE Kenya (0.5, 37); TZ Tanzania (-3.4, 36.7); IT Italy (42.5, 12.5); TUN Tunisia (35.8, 10.2); ALG Algeria (36, 3); LB Libya (31.5, 20); GR Greece (39, 22).
- Land links: PL-CZ PL-DE CZ-DE DE-FR FR-ES ES-GI MOR-WSA WSA-MR MR-SN MR-ML ML-SN PL-SK CZ-SK SK-HU HU-RS HU-RO RS-BG RO-BG BG-IST TUR-LV LV-EN EN-SD SD-ET SD-SS ET-KE SS-KE KE-TZ FR-IT BG-GR GR-IST TUN-ALG ALG-MOR TUN-LB LB-EN.
- Narrow crossings that are allowed (glide): GI-MOR 14 km, IST-TUR 1 km.
- Sea shortcuts that are too wide (drawn with waves; Stella droops and says why): IT-TUN 145 km, FR-ALG 760 km, GR-LB 300 km, TUR-EN 480 km.
- Two goals, two letters: Fatou at SN; Neema at TZ. A route is done when Stella's chain of perches joins the start to the goal.
- Stored solutions (shortest): Fatou: PL>DE>FR>ES>GI>MOR>WSA>MR>SN; Neema: PL>SK>HU>RS>BG>IST>TUR>LV>EN>SD>ET>KE>TZ.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Fatou (Wolof, "Salaam aleekum!", spoken "Sa-lahm a-lay-koom"): Home: "Storks come to our fields every winter and eat grasshoppers." Day: "I dance to the sabar drum."
  - Neema (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Storks rest in our valley on their long trip south." Day: "I help on my family's farm, where we grow maize."

#### p6.3 "The Thank-You Tour" (difficulty 10, kind: tour)

- New idea: Find a short round trip. More than one will do.
- Letter from Audrey, for Leif and Haru and Jack and Pilar and Zawadi.
- Letter text, read aloud: "Audrey wants to say thank you in person." "Stella's bag holds fish for one long trip."
- Globe with Stella's chimney (Stella's chimney, [lon, lat] [19,52.5]) and five pins. Audrey drags the five name flags into the order rack; the route draws itself as great-circle arcs, and Stella's bag drains as legs are added. Bag: 52700 km of fish.
- Stops: TRO Tromsø [18.96,69.65] (Leif); TYO Tokyo [139.69,35.68] (Haru); SYD Sydney [151.21,-33.87] (Jack); LIM Lima [-77.04,-12.05] (Pilar); MBA Mombasa [39.67,-4.04] (Zawadi).
- Stored best order: TRO>TYO>SYD>LIM>MBA (round trip from the chimney).
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Leif (Norwegian, "Hei!", spoken "Hay"): Home: "Thank you for flying so far north!" Day: "Come back in June. The sun will wait for you."
  - Haru (Japanese, "Konnichiwa!", spoken "Koh-nee-chee-wa"): Home: "Thank you! The crane on my desk is for you." Day: "I will fold one for Stella too."
  - Jack (English, "G'day!", spoken "Guh-day"): Home: "Thanks for coming all this way!" Day: "There is always room on our beach."
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "Thank you! My llama says hello." Day: "Next time I will draw you a map."
  - Zawadi (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Asante, Audrey! That means thank you." Day: "Come and watch the dhows with me."



### 4.1 Verifier output (run on this commit)

```
ids: KEN SDN LBY BOL SEN are new; every other id is an old places.js id
p1.1 d1 inlay "Three Big Pieces": 3 pieces
p1.2 d2 inlay "Four More Stamps": 4 pieces
p1.3 d3 inlay "Seven Pieces, Five Oceans": 7 pieces, 5 oceans, old puzzle (S-AMERICA against AFRICA)
p2.1 d3 bearing "Pilar's Village": 21 solutions; 3 sentences; north is up; stored {"school":[0,0],"well":[2,0],"house":[0,2]}
p2.2 d4 bearing "Beside the Bridge": 40 solutions; 5 sentences; north is up; stored {"mill":[0,1],"bakery":[0,0],"chapel":[1,0],"house":[2,0]}
p2.3 d5 bearing "North Is on the Left": 10 solutions; 5 sentences; north is left; stored {"mill":[0,1],"school":[1,2],"pen":[3,0],"house":[2,0]}
p3.1 d4 clue "A Handle on the West": valid [OK]; a: alone 2, without it [OK,NE], decoys [NE] ; b: alone 2, without it [OK,NM], decoys [NM]
p3.2 d5 clue "Corn Country": valid [IA]; a: alone 2, without it [IA,MN], decoys [MN] ; b: alone 2, without it [IA,IL], decoys [IL]
p3.3 d6 clue "The Gust": valid [OR]; outside cards leave [OR,WA], the sealed card decides; a: alone 5, without it [OR,WA,NV], decoys [NV] ; b: alone 3, without it [OR,WA,CA,AK,HI], decoys [CA,AK,HI] ; c: alone 1, without it [OR,WA], decoys [WA]
p4.1 d5 clue "The Hot Belt": valid [KEN,TZ]; a: alone 6, without it [KEN,TZ,ZA,MZ], decoys [ZA,MZ] ; b: alone 4, without it [KEN,TZ,UG,ET,NG,NA], decoys [UG,ET,NG,NA]
p4.2 d6 clue "The Sun That Does Not Set": valid [NO]; a: alone 5, without it [NO,IS], decoys [IS] ; b: alone 4, without it [NO,GL,CAN], decoys [GL,CAN] ; c: alone 4, without it [NO,SE,RU], decoys [SE,RU]
p4.3 d7 clue "Christmas at the Beach": valid [AU,NZ,CL]; a: alone 8, without it [AU,NZ,CL,JP,USA], decoys [JP,USA] ; b: alone 7, without it [AU,NZ,CL,PE,PG], decoys [PE,PG] ; c: alone 7, without it [AU,NZ,CL,AR,ZA], decoys [AR,ZA]
p5.1 d5 clue "Hola, No Sea": valid [BOL]; a: alone 2, without it [BOL,PE,COL,VE], decoys [PE,COL,VE] ; b: alone 4, without it [BOL,PY], decoys [PY]
p5.2 d7 clue "Marhaba and the Nile": valid [EG]; a: alone 4, without it [EG,LBY,DZ], decoys [LBY,DZ] ; b: alone 3, without it [EG,SDN,UG,ET], decoys [SDN,UG,ET]
p5.3 d8 clue "Four Letters, Four Doors": each letter alone: L1=[PE,CL] L2=[PE,MX] L3=[MX] L4=[ES]; together exactly 1 way; start with the letter that has one door
p6.1 d8 string "The Shortest String": great circle 9559 km, peaks at 70.9 N; string via the flat-map midpoint 10968 km (+14.7%); the long way round is 30471 km; stored solution: handle at [lon, lat] 89.7,69; tolerance 1.2%
p6.2 d9 route "Stella's Own Road": fatou to Senegal: 30 land routes, shortest 8 hops (PL>DE>FR>ES>GI>MOR>WSA>MR>SN); a sea shortcut would be 7 hops (PL>DE>FR>ALG>MOR>WSA>MR>SN) | neema to Tanzania: 30 land routes, shortest 12 hops (PL>SK>HU>RS>BG>IST>TUR>LV>EN>SD>ET>KE>TZ); a sea shortcut would be 10 hops (PL>DE>FR>IT>TUN>LB>EN>SD>ET>KE>TZ)
p6.3 d10 tour "The Thank-You Tour": best 49277 km, worst 77307 km; the bag (52700 km) fits 6 of 120 orders = 3 different loops: MBA>LIM>SYD>TYO>TRO ; MBA>TYO>SYD>LIM>TRO ; TRO>MBA>LIM>SYD>TYO; margins 372 km under and 387 km over
projection ok (Nairobi 577.7,289.4)
18 children answer; 6 friends from cast.js write
VERIFY OK
```
