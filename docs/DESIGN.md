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
