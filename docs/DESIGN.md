# Shape of the World: design

Lead designer and art director's brief for the rebuild. One strong engineer should be able to build the whole game from this file and `docs/design-data/` without asking anything. Where this file says "the data file", it means `docs/design-data/puzzles.mjs` (canonical, verified by `node docs/design-data/verify.mjs`). Binding companions: `sparkle-studio/docs/BIBLE.md` and the `shape-of-the-world` section of `BRIEFS.md`. Where this file seems to disagree with them, they win.

## 0. The game in one paragraph

Audrey and Stella, a post stork, fly letters to children across the world. The post office's address book fell in the sea, so every letter carries only clues, and each clue is a way of reading a map: the shape of a place, a compass word, a neighbour, the tropics, the Arctic Circle, a language, a river, a sea. Audrey's friends from home write the letters; the children they are written to answer, and every answer holds a hello in their own language and one true thing about how they live. Audrey's work is to find each door by reading the world, to say hello the way that child says it, and to ask what she is curious about. What she makes is a trunk covered in luggage labels (one for every door she found) and a turning globe that draws every flight. Free play is a poster press where she prints her own travel posters from any shape she has met. The look is a golden-age travel poster: flat inks, bold light and shadow, big shapes, one strong headline. The virtue is curiosity and respect, shown in what she does (see 2.5).

### Decisions made once, so nobody has to ask

| Question | Decision |
|---|---|
| Is it a quiz? | No. There is no "which shape is this?" menu. Shapes are material: a piece fits its hole or it does not. Clues are cards with a stencil; the check is a tick on each card. |
| Order of play | Free. All six chapters and all their letters are open from the first minute (self-chosen work). Stella perches on the poster of the next unfinished chapter; nothing is locked, greyed or counted. |
| Who writes | Audrey's friends from `src/cast.js` (Hugh, Mia, Olivia, Bella, Luke, Tristan) write the letters; the children in the world answer. Three exceptions, each in the story: Ellie (met in London) writes p6.1 and does not reply, Haru answers; Fatou and Neema write p6.2 to Stella themselves; Audrey writes p6.3, her thank-you cards. |
| What a "door" is | A place on a map: a continent hole, a village cell, a state, a country, a perch, a city. |
| Voices | Everything is spoken by the game narrator (F3, speed 0.9, the existing `NARRATORS['shape-of-the-world']` entry; no other voice file is touched). Speakers are told apart by their picture and bubble, not by voice. |
| Fonts | League Gothic (display) and Andika (reading). Two families, Latin subset. |
| Two Explorers mode | Removed (see 1). The game is built to be played beside a grown-up, who can take the finger. |
| Maths and money | None. |
| Commit trailer | The session's attribution reminder names `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`; the task text asked for "Claude Opus 5.6". The reminder outranks computed task text, so commits here use the reminder's line. The studio can rewrite it. |

## 1. Audit: what stays, what goes, and why

I played the current build in Chrome (title, journey board, a name question, a "put it on the map" question and its miss, the passport; four landscape screenshots, no portrait). I read in full `places.js`, `journeys.js`, `questions.js`, `placing.js`, `settle.js`, `flight.js`, `postcards.js`, `progress.js`, `speech.js`, `tones.js`, `cast.js`, `meta.js`, `build-atlas.mjs`, the voice speaker table and `touch.js`; I read the headers and export lists of `game.js` (1,594 lines), `scenery.js` (2,192), `piece.js`, `kit/wood.js`, `kit/motion.js`, `kit/physics.js` and `press.js`, and the 186 passing test names. The verdicts below on those large files rest on that, not on a line-by-line read; the engineer should skim `game.js` for anything the list misses before deleting it.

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

**Where old progress goes:** old stamps become "met places": they feed the shape library of the Poster Press and show as small pins on the globe room's map. They do not become trunk labels (labels are earned by finding a door in the new story) and nothing is lost. A returning player sees **Begin** (there is no new-game progress to continue) and a sentence in the grown-ups note about the kept places.

**New places needed: six, not five** (ids must not collide with `places.js`, where `CO` is Colorado and `SD` is South Dakota): `KEN` (404), `SDN` (729), `LBY` (434), `BOL` (068), `SEN` (686), `FIN` (246). Their shapes are already in the atlas. Add the six rows to `RAW` with fact and clue lines, and add a test that every `id` is unique.

## 2. Story bible

### 2.1 Cast

- **Audrey** (the player; silent, expressive). About five and a half. Golden blonde ponytail (`CAST.audrey.hair` `#E2BD5F`), flight goggles pushed up on her forehead, mustard flying jacket, teal trousers, brown boots, a cream mail satchel with a vermilion strap. Faces and clothes per 6.6.
- **Stella**, a white stork in a navy post cap with a gold horn badge. Warm, brisk, a little vain about her wings, fond of puns. Facts she may use are true: white storks do not sing, they clatter their bills; they fly with necks stretched out and legs trailing; they soar on warm air that rises over land, so they go round big seas; in Europe they nest on chimneys and church towers; Poland has more white storks than any other country. She is a pronoun-she.
- **Friends from home** who write the letters, shown as small round portrait stamps on the letter: Hugh, Mia, Olivia, Bella, Luke, Tristan (names, pronouns and hair from `src/cast.js`; drawn in this style).
- **The children** (19): Pilar (Peru), Wyatt (Oklahoma), Ruby (Iowa), Wes (Washington), Wren (Oregon), Zawadi (Kenya), Neema (Tanzania), Leif (Norway), Jack (Australia), Aroha (New Zealand), Lucía (Chile), Tomás (Bolivia), Zainab (Egypt), Sofía (Mexico), Camila (Colombia), Pablo (Spain), Ellie (England; writes, does not reply), Haru (Japan), Fatou (Senegal). Wes only finds a letter and answers near-misses; he has no reply. Looks are in the data file and 6.6. None is a costume: everyone wears ordinary clothes for the weather.

### 2.2 Premise and tone

Plain, warm, a little witty; never baby talk. Lines are at most 12 words, one idea each, read aloud and shown at 24 px or more. Stella praises the effect, not the child ("The post can find Pilar now"), and never says wrong. A thing that does not fit is called "not this door".

### 2.3 The opening (four panels; tap or the Next ticket moves on; Skip ticket on every panel)

1. Dawn at a harbour post office, sea mist. *Narrator:* "At dawn, a stork landed on the post office roof."
2. Stella drips on the roof; Audrey looks up from the pier. *Narrator:* "Her satchel was soaked. The address book was lost at sea."
3. Close on Stella holding a wet bundle of letters. *Stella:* "Clack-clack! I carry the post. But my letters have no addresses."
4. Audrey and Stella side by side. *Stella:* "Each letter has clues. Will you help me find the doors?" The one big ticket says **Yes, let's go**; it leads to the veranda.

On first arrival at the veranda *Stella:* "This is our post office. The letters wait on the desk." and the desk glows once. Then *Stella:* "Here is the first label for your trunk. It is mine." Her label (STELLA) prints onto the trunk, the first of the collection.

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
1 "Seven pieces are home. The sea has names now." 2 "Pilar's villages are whole again. North is a way, not a place." 3 "Every letter found its door. Even the one the wind carried." 4 "Hot, cold and in between. The sun makes them all." 5 "Seven hellos, seven doors. Listening helped us find them." 6 is the ending (2.8).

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
**Chapter 1 has no door scene.** When the last piece of a chapter-1 puzzle is seated, a **Post it** ticket (envelope icon) appears instead of Fly; tapping it prints the labels, and Stella says "Posted! They are on their way." (p1.1), "Four more are on their way." (p1.2), "All seven are posted. The sea has names now." (p1.3). Each continent piece, when seated, speaks its stamp line and prints its label; each ocean ribbon prints its label too. The seven stamp lines (final wording, from `places.js`): Africa "Africa has the Sahara, the biggest hot desert in the world." Asia "Asia is the biggest continent, and the most people live there." Europe "Europe is a small continent with many countries close together." North America "North America reaches from icy Greenland down to warm Panama." South America "South America has the Amazon rainforest and the long Andes mountains." Oceania "Oceania is Australia and the many islands of the Pacific around it." Antarctica "Antarctica is the coldest continent, covered in thick ice and home to penguins." (Antarctica adds: "Nobody lives there all year. Scientists visit." when its piece is seated.) The five oceans' lines are in section 4 (p1.3).

### 2.7 Resting scenes and pauses

When the third letter of a chapter is first finished, the game goes to the veranda at that chapter's time of day, quiet, Stella on the globe's stand. Stella says the chapter resting line. The new label is on the trunk, the route is drawn on the globe, and a small framed poster of the chapter hangs on the wall. Three tickets of equal size, equal weight, no highlight: **Stay and look**, **Next chapter**, **Free play**. Nothing starts by itself.

After the third chapter finished in one sitting (page load), once only: Stella yawns. *Stella:* "I think I need a nap. Shall we rest?" Tickets **Keep flying** and **Rest** (Rest goes to the title). It never appears again until the page is reloaded.

### 2.8 The ending (after p6.3)

Night veranda, five small windows light up one by one and each child says their hello (Hei! Konnichiwa! G'day! Hola! Jambo!). *Narrator:* "Five children said thank you, in five languages." *Stella (glad, bill clattering):* "Clack-clack! I know my doors now." Then she nudges the trunk and the globe. *Stella:* "Look at the trunk. Every label is a door you found." *Narrator:* "Look at the globe. Every line is a letter you carried." Then the resting scene with the same three tickets. The game does not end: letters can be visited again, free play stays, and nothing new is promised or teased.

### 2.9 Words the game teaches (each explained in one short sentence the first time it is met)

continent, ocean, compass rose, north/south/east/west, neighbour, equator, hemisphere, tropics ("the hot belt where the sun can stand right overhead"), Arctic Circle ("inside it the sun can stay up all night, or all day dark"), landlocked ("no sea coast"), panhandle ("a long thin handle"), Pangaea, great circle ("the shortest way round a ball"), thermal ("warm air that rises"). Each is a line in `story.js` and shows once on a paper tag when the idea first appears.

### 2.10 Interface words (icon plus word; ticket words League Gothic caps, 22 px or more, typically 34; captions under icons League Gothic caps, 22 px or more)

Begin, Continue, New game, Grown-ups, Home, Help, Hear, Skip, Next, Letters, Trunk, Globe, Press, Take back, Yes, No, Keep flying, Rest, Stay and look, Next chapter, Free play, Another door, Not now, Wave goodbye, Ask more, Say sorry, Print, Save, More inks.

**New game dialog** (one picture, one voice line): Stella holding the trunk. *Stella:* "Start a new trip? Your old trip goes in the drawer. The grown-ups note can bring it back." Tickets **Yes, new trip** and **No, keep flying**, equal weight. "Put away" is literal: the old save is copied to `sparkle-games:shape-of-the-world:previous` once (8.4).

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
- Audrey is about 240 px tall in landscape 768 and in portrait 1024 (a quarter of the height; the portrait figure band is 240 px, 270 for the clue rows). Stella is a little taller. They stand on a printed ledge that is part of the poster (a flat navy plinth with a cream edge), never floating, never over a face or the sun.
- Every control is a "ticket" at least 64 x 64, main actions 84 high, with a word of 16 px or more (tickets use League Gothic at 22 px or more). Safe-area insets apply on all four sides (`env(safe-area-inset-*)`).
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
- p1.3 phase 2: five ribbons ("Pacific Ocean" ...) in the tray. Drop one on its ocean (ellipses in section 4; Pacific, Atlantic and Indian also need the drop to be on water, the thin Arctic and Southern ribbons only need to land in their grown ellipse, since the Arctic strip is about 15 map units tall); it seats as a lettered strip across the sea, reads its line, and prints its label. When all five are named the epilogue is offered: **The old puzzle** (a ticket). Africa stays; Audrey can slide South America and it clicks into place beside Africa (transform in section 4, p1.3) with the line and fact.

**bearing (p2.1 to p2.3): the village map.** A small poster map made of cells. The compass rose (120 px) sits in the board corner and points at north; stickers are enamel badges.
- Drag or tap-tap a sticker into a cell. One per cell; dropping on an occupied cell swaps with it (or sends the occupant back to the tray).
- The letter card lists the **sentences**. Each has a ring on its left: faint while a sticker it names is still in the tray, open when both are placed and the sentence is not true yet, a gold tick when true. Tapping a sentence reads it aloud and lays its **stencil** on the board: the cells where the sticker could go, in a warm halftone, for as long as she holds her finger or until she taps elsewhere.
- Control of error: when both stickers of a sentence are placed and it is not true, a small dotted arrow appears between them (from the second sticker towards where the first one should go) after 2 seconds. It shows the compass way, with the letter N, E, S or W on the arrowhead.
- In p2.3 the rose points left: north is the left edge of the screen. All sentences are judged in map directions (see `bearing.mjs`, `along()`), so "north of" means to the left. The first time, Stella says: "Look at the rose. North points this way." and the rose pulses.
- Solved when every sentence is ticked and all stickers are down. The house sticker's roof gets a ribbon of smoke and the **Fly** ticket appears.

**clue (p3.1 to p5.3): clue cards, stencils, ticks.**
- The board shows the pool as coloured plates (nothing else is lit); names stay hidden until a place is tapped without the flag (it lifts a name tag and speaks the name; free, no meaning).
- **Cards** are paper tags, one per clue, 24 px Andika, each with a speaker button (64 x 64). Tapping a card lays its **stencil** over the board (one at a time; tap again to lift it). The stencil shows what the card means and never gives the answer: a warm band across the world (tropics) or a cold cap (Arctic Circle) with its dashed line and a caption on first use; a half-tint for south or north; a wet-edge glow along the coasts that touch the named water; a gold wash on the countries in the named continent; a speech bubble with the hello word on countries where that language is spoken; a small "no sea" ring on landlocked countries; a pyramid or river icon where it applies; a neighbour arrow (the named state glows and an arrow points from it towards the side) for state cards; an outline stamp for shape cards. Stencil sets are drawn from the same facts as the check (`clues.mjs`).
- **Trying a door.** Tap a place or drag the brass flag onto it. The flag drops with a spring. Each card then stamps a gold tick if the place satisfies it, or keeps an open ring; if every card ticks, the door opens (chime, Stella glad). If not, Stella reads one kind note (the near-miss note if the place has one, otherwise "This door does not fit every card. Look at the open rings."), and the flag lifts after 3 seconds or when she taps elsewhere. There is no limit and nothing is counted.
- **The torn drawing** (p3.1, p3.2, p4.2): the letter card has a torn corner of the pen pal's crayon map of their home. While the flag is down, a ghost of that corner slides over the tried place. On the right place the crayon line lies exactly along the coast or border; on a wrong place it sits off by a visible step. It is a check, never a clue (it never appears before a flag is down).
- **Multiple doors** (p4.1, p4.3): any door that ticks all cards works. After the first delivery Stella offers the others (2.6). Doors already visited show a tiny gold flag.
- **p3.3 sealed letter:** two cards are visible, the third is inside the sealed envelope (drawn as a closed flap with a vermilion wax seal). **Keep it closed** and **Peek inside** are two equal tickets; the puzzle is solvable either way (the outside cards leave Oregon and Washington; Washington's near-miss note, spoken by Wes, points to Oregon). Peek cracks the seal, shows the third card, and sets `peeked: true` for the door scene.
- **p5.3 assignment:** four letter cards in a row; one is selected at a time (its cards show in the column). A flag dropped on a place colours itself with that letter's friend and stays if the place is free and every card of that letter ticks. A place holding a flag refuses a second one with a small shake and "That door has a letter already." The first time she places the letter that has only one door (L5, the Mediterranean letter), Stella says: "That letter has only one door." Solved when the five letters stand on five doors. Deliveries then run in short doors (hello and one question each).

**route (p6.2): Stella's road.** A map of Europe and Africa with perches (round stamps, 72 px hit area) and dotted links. The map is a camera: it frames Stella and the perches she can try (a window at least 28 degrees wide) and glides with her; a goal out of view is pinned to the board's edge with its face, name and an arrow. Two letter cards (Fatou, Neema) are the goals; tap one to build its route from the chimney.
- Tap a perch next to the end of the chain, or drag Stella onto it. She hops (400 ms) and a gold trail stays. Tap the last perch again, or **Take back**, to remove it.
- Sea shortcuts are drawn as wavy dotted lines. If she taps across one, Stella droops one wing and says (first time): "No warm air over the sea. Let's find land." and later only droops. The narrow crossings (Gibraltar 14 km, the Bosphorus 1 km) are drawn short and work. The rule card says: "A stork may cross at most 30 km of open sea."
- A route is complete when its chain reaches its goal. Both routes complete: **Fly**.

**string (p6.1): the shortest string.** A globe (canvas, 6.4) with pins at London and Tokyo and a string between them that starts along the straight line of the flat map. She turns the globe by dragging it, and drags the brass bead (72 px) in the middle of the string over the sphere. The string is always two great-circle pieces (pin to bead to pin).
- The **thread spool** beside the globe shows spare thread as coils (0 to 6; each coil is 2.5 percent extra over the shortest way). Pulling the string tighter winds coils back in.
- Release within 6 percent of the shortest way: the bead slides to the nearest point on the true shortest path (tension). Solved at 1.2 percent. The bead glows gold, a tag says the way: "The shortest way goes over the top of the world." and an inset flat map opens showing the same string as a curve, with Stella: "On a flat map the shortest way looks curved."
- Pulling the other way round the world also makes a taut string; the spool piles up to six coils with the caption "More thread!" (no judgement).

**tour (p6.3): the thank-you tour.** The globe with Stella's chimney and five pins (the five children as portrait stamps). A luggage rail with five empty slots sits beside it. Tap a pin (or drag a flag from it) to put the next stop in the next slot; the route draws as great-circle arcs with a gold dash; tapping a filled slot removes that stop and the ones after it.
- **Stella's bag** (52,700 km of fish; Pilar's stop is Cusco) is drawn as a bag with a fill bar. As legs are added it drains; each leg shows its length in km in 16 px Andika. If the order needs more than the bag holds, the bar runs out at the leg where it does, the rest of the route turns dashed grey, and Stella says: "My bag is empty before the end. Is there a shorter way?"
- When five stops are placed and the round trip fits the bag, **Fly** appears. The bag fits four different loops (see section 4); finding the shortest (48,949 km) is never required.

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

### 3.7 Calm and Montessori check (design rules this section obeys)

- One difficulty at a time: inlay isolates shape; bearing isolates compass words on an invented map; clue isolates one kind of fact per card; route isolates land and sea; string isolates the round world; tour isolates adding up legs.
- Concrete before abstract: pieces, stickers, flags, thread and a bag are things she moves; the stencil shows a meaning before she has to hold it in her head; the ticks come after she tries.
- Control of error is in the material (a hole that is not filled, an open ring, a slack thread), never in a message about her.
- No buzzer, red, X, wrong, lives, timer, streak, score, star, count, or reward for speed; no lock; nothing starts by itself; praise (Stella's lines) names the effect ("The post can find Pilar now").
- A bright five-year-old reads the short lines and listens; the cards, near-miss notes and replies are all spoken; the later chapters ask for two- and three-step reasoning (intersect clues, eliminate, compare routes, optimise a loop) without any new reading.

### 3.8 Autosave and restore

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
`node docs/design-data/topo-check.mjs` checks every state neighbour against the us-atlas topology (adjacent, and on the listed side). **What is and is not verified.** State neighbours: checked by `topo-check.mjs` against the us-atlas topology (adjacency and side). Looked up in this session: Sudan has more pyramids than Egypt by most counts (about 220 to 255 against about 118; Nubian pyramids are smaller and later), Tromsø's polar night runs from late November to mid-January and its midnight sun from about 18 to 26 May until about 22 to 26 July, and Poland holds about a quarter of the world's white storks and the most of any country. Everything else (country borders, coasts, languages, rivers, towns' latitudes, and every reply line) was written from standard references and **has not been independently re-checked**; each is listed in `facts.mjs` or the data file so a person can audit it, and the engineer must have a grown-up check the 36 reply lines before release. Facts I am least certain of: the one-kiss greeting in Chile, "mandazi for breakfast", "dinner at nine in Spain", "Bogotá closes big streets on Sundays", "Mexican chocolate before bars", "storks pass over Dar es Salaam", "sabar drum". Reword or cut any that fail the check.

**One standard for water cards.** A country "has a coast on" a water if a school atlas prints that name against its coast. Oceans count only for open-ocean coasts (Atlantic, Pacific, Indian); marginal seas count by their own names (Mediterranean, Caribbean, Gulf of Mexico, Baltic, North Sea). So Mexico has Pacific, Gulf of Mexico and Caribbean coasts, not "Atlantic"; Sweden's is the Baltic; Norway's seas are North, Norwegian and Barents. No card in the game relies on a marginal sea being part of an ocean.

**Pins: every zone or hemisphere card is judged at a visible town.** Each place in a pool shows a small town pin (a round enamel dot with a flag), named in `facts.mjs` (`home`). Zone and hemisphere cards say "town" ("The sun can stand right over their towns", "His town is inside the Arctic Circle") and are judged at that pin, never at the country as a whole (Mozambique, Paraguay, Chile, Australia and Mexico straddle lines, so a whole-country test would disagree with the band). The stencil for such a card draws the band behind the shapes and makes **the pins inside it glow**; shapes are only lightly tinted. Country cards (water, continent, language, landlocked, fjords, river) say "country". Every clue is chosen so it is also true for the child's actual town (Pilar near Cusco, Neema in Dar es Salaam, and so on). The verifier asserts that every pin sits at least 1.5 degrees from the line its card uses (Windhoek, 0.9 degrees inside the tropic, was removed; Sao Paulo is replaced by Brasilia for Brazil).

Zone rules: tropics is latitude within 23.4365 degrees of the equator; inside the Arctic Circle is 66.5635 or more north; "temperate" is between.

**Clue card types.** Each card has `type`, `arg`, `text`. The check and the stencil both read the same table.

| type | true when | stencil (one at a time) |
|---|---|---|
| zone tropics / arctic / temperate | the place's town pin (home town) latitude is in that zone | a band or cap across the map, dashed lines named Tropic of Cancer, Tropic of Capricorn, Equator, Arctic Circle (caption on first use) |
| hemi south | the town pin is south of the equator | south half tinted, equator line labelled |
| water X | the place touches that ocean, sea or lake | wet-edge glow on coasts of pool places that touch X, name ribbon on the water |
| cont X | the place is in that continent | gold wash on pool places in the continent |
| lang X | X is an official or main national language | speech bubble with the hello word on pool places that speak X |
| landlocked | no sea coast | a "no sea" ring on those places |
| fjords | deep sea inlets cut the coast (Norway, Iceland, Greenland, Canada, Chile, New Zealand) | a fjord-shaped stamp on those coasts |
| river Nile | the river flows through it | blue line along the Nile and a river icon on those places |
| border X | it shares a border with X | X outlined, neighbours glow |
| nei [side, X] (states) | X touches the state on that side (map with north up) | X glows, an arrow from X shows the side, states with X on that side glow |
| shape S (states) | the state's outline has that feature | an outline stamp of the feature (a handle, a step) |
| touch X (states) | the state touches X | X glows, neighbours glow |

**Doors are places, drawn from `places.js` ids** (states `OK`, `IA`, `OR`...; countries `KEN`, `BOL`...). The data file's `pool` lists which places are active; other land is drawn as quiet paper. The board frame is `regionFrame` of the pool.

**All 18 at a glance** (difficulty 1 to 10; chapters 1 and 2 a four-year-old can do with a grown-up near, the last three make an adult pause):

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
| p5.3 | Five Letters, Five Doors | clue | 8 | Start with the letter that has only one door. Then the next has only one. | 1 assignment |
| p6.1 | The Shortest String | string | 8 | On a round world the shortest way is not the straight line on a flat map. | one taut string (two ways round) |
| p6.2 | Stella's Own Road | route | 9 | Storks glide on warm air that rises over land, so they go round the sea. | 30 land routes to fatou, 30 land routes to neema |
| p6.3 | The Thank-You Tour | tour | 10 | Find a short round trip. More than one will do. | 4 different loops fit the bag |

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
- Board: atlas.us, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: IA, MN, WI, IL, MO, NE, SD, KS, ND, OK, CO, AR-US, TX, WY, MT, NM (round 2: a wide pool, so trying every place costs more than reading). A torn corner of the pen pal's drawing shows part of the answer's outline: it is the check after the clues, never the clue.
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
- Board: atlas.us, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: OR, WA, ID, CA, NV, AK, HI, UT, AZ, MT, WY.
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
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: KEN, TZ, UG, ET, NG, EG, ZA, DZ, MZ, SDN, LBY, SEN, RW, BJ, TG (all African, so the board stays framed on Africa and East Africa keeps room).
- Cards (shown in this order):
  - **a** (zone "tropics"): "The sun can stand right over their towns." leaves [KEN,TZ,UG,ET,NG]
  - **b** (water "Indian Ocean"): "Their country has a coast on the Indian Ocean." leaves [KEN,TZ,ZA,MZ]
- Doors that tick every card: **[KEN,TZ]** (two or more: the first delivery ends the puzzle; the others are "another door" stickers). Stored solution: KEN.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - ZA: "South Africa has the Indian Ocean. Cape Town is south of the hot belt."
  - UG: "Uganda is in the hot belt. It has no sea at all."
  - NG: "Nigeria is hot. Its sea is the Atlantic."
  - MZ: "Mozambique has an Indian Ocean coast. Maputo is south of the hot belt."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Zawadi (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Wooden sailing boats called dhows pass our beach." Day: "We eat mandazi, a sweet fried bread, for breakfast."
  - Neema (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Mount Kilimanjaro, the tallest mountain in Africa, is in my country." Day: "I play bao, a game of seeds on a wooden board."

#### p4.2 "The Sun That Does Not Set" (difficulty 6, kind: clue)

- New idea: Inside the Arctic Circle the sun can stay up all night.
- Letter from Mia, for Leif.
- Letter text, read aloud: "Mia's friend Leif says the sun stays up all night in June."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: NO, FIN, IS, GL, CAN, RU, ES, USA. A torn corner of the pen pal's drawing shows part of the answer's outline: it is the check after the clues, never the clue.
- Cards (shown in this order):
  - **a** (zone "arctic"): "His town is inside the Arctic Circle." leaves [NO,FIN,GL,CAN]
  - **b** (cont "europe"): "His country is in Europe." leaves [NO,FIN,IS]
  - **c** (fjords true): "Deep sea inlets called fjords cut into his coast." leaves [NO,IS,GL,CAN]
- Doors that tick every card: **[NO]**. Stored solution: NO.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - IS: "Reykjavik is just south of the Arctic Circle."
  - GL: "Greenland has fjords and is in the Arctic. It is in North America."
  - CAN: "Inuvik is inside the Arctic Circle. Canada is in North America."
  - FIN: "Finland is in Europe and the Arctic. Its coast has no fjords."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Leif (Norwegian, "Hei!", spoken "Hay"): Home: "In June the sun never sets. In December it never rises." Day: "We ski in the dark. Sometimes the sky glows green."

#### p4.3 "Christmas at the Beach" (difficulty 7, kind: clue)

- New idea: South of the equator the seasons are upside down.
- Letter from Olivia, for Jack and Aroha and Lucía.
- Letter text, read aloud: "Olivia has three pen pals." "She mixed up the addresses!"
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: AU, NZ, CL, AR, ZA, PE, MG, PG, JP, USA, UY, MZ, BR, BOL, ES, CAN.
- Cards (shown in this order):
  - **a** (hemi "south"): "It is summer at Christmas in their towns." leaves [AU,NZ,CL,AR,ZA,PE,MG,PG]
  - **b** (zone "temperate"): "Their towns have four seasons, not just hot." leaves [AU,NZ,CL,AR,ZA,JP,USA]
  - **c** (water "Pacific Ocean"): "Their country has a Pacific coast." leaves [AU,NZ,CL,PE,PG,JP,USA]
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
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: BOL, PY, PE, CL, AR, UY, COL, VE, BR, MX, PAN.
- Cards (shown in this order):
  - **a** (landlocked true): "His country has no sea coast." leaves [BOL,PY]
  - **b** (zone "tropics"): "The sun can stand right over his town." leaves [BOL,PE,COL,VE,BR]
- Doors that tick every card: **[BOL]**. Stored solution: BOL.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - PY: "Paraguay has no sea too. But Asunción is south of the hot belt."
  - PE: "Lima is in the hot belt. Peru has a long sea coast."
  - COL: "Bogotá is in the hot belt. Colombia has two sea coasts."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Tomás (Spanish, "Hola!", spoken "Oh-la"): Home: "La Paz is very high up. Cable cars carry people over the city." Day: "I play football, but the air is thin, so we get puffed."

#### p5.2 "Marhaba and the Nile" (difficulty 7, kind: clue)

- New idea: Two countries can share a river. A sea can tell them apart.
- Letter from Bella, for Zainab.
- Letter text, read aloud: "Bella's friend Zainab says marhaba." "She writes about her pyramids."
- Board: atlas.world, framed to the pool (regionFrame of the pool's boxes, pad 0.16). Pool: EG, SDN, LBY, SA, DZ, UG, ET, ES, NG, KEN, TZ, ZA, SEN, RW.
- Cards (shown in this order):
  - **a** (river "Nile"): "The Nile River flows through her country." leaves [EG,SDN,UG,ET]
  - **b** (water "Mediterranean Sea"): "Her country has a coast on the Mediterranean Sea." leaves [EG,LBY,DZ]
- Doors that tick every card: **[EG]**. Stored solution: EG.
- Near-miss notes (Stella reads one when that place is tried; never a "wrong"):
  - SDN: "Sudan has the Nile and, by most counts, more pyramids. But no Mediterranean coast."
  - UG: "The Nile starts in Uganda. Uganda has no sea."
  - ET: "The Blue Nile starts in Ethiopia. Ethiopia has no sea."
  - LBY: "Libya has the Mediterranean Sea. The Nile does not reach it."
  - DZ: "Algeria has the Mediterranean Sea. The Nile does not reach it."
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Zainab (Arabic, "Marhaba!", spoken "Mar-ha-ba"): Home: "The pyramids near us are more than four thousand years old." Day: "For breakfast we eat warm bread and beans."

#### p5.3 "Five Letters, Five Doors" (difficulty 8, kind: clue)

- New idea: Start with the letter that has only one door. Then the next has only one.
- Letter from Olivia and Bella and Mia and Luke and Tristan, for Sofía and Camila and Pilar and Lucía and Pablo.
- Letter text, read aloud: "Five friends wrote to five friends." "All say hola. Each door gets one letter."
- Board: atlas.world, pool PE, CL, MX, ES, COL. Five letter cards in a row; each door takes one letter, and a door that holds a letter shows its flag. Moving a letter lifts its flag.
  - **L1** Olivia to Sofía: "Her country has a coast on the Caribbean Sea." -> alone leaves [MX,COL]
  - **L2** Bella to Camila: "The sun can stand right over her town." "She lives in South America." -> alone leaves [PE,COL]
  - **L3** Mia to Pilar: "Her town is south of the equator." -> alone leaves [PE,CL]
  - **L4** Luke to Lucía: "Her town has four seasons, not just hot." -> alone leaves [CL,ES]
  - **L5** Tristan to Pablo: "His country has a coast on the Mediterranean Sea." -> alone leaves [ES]
- One whole solution: {"L1":"MX","L2":"COL","L3":"PE","L4":"CL","L5":"ES"}. The order that works by thinking is a chain: L5 has one door (ES); that leaves L4 one door (CL); then L3 (PE); then L2 (COL); then L1 (MX).
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Sofía (Spanish, "Hola!", spoken "Oh-la"): Home: "People in Mexico made chocolate drinks long before chocolate bars." Day: "At parties we hit a piñata until the sweets fall out."
  - Camila (Spanish, "Hola!", spoken "Oh-la"): Home: "Bogotá is so high that we wear jackets, even near the equator." Day: "On Sundays the big streets close, so everyone can ride bikes."
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "Potatoes come from Peru. We have thousands of kinds." Day: "My llama hums when she is happy."
  - Lucía (Spanish, "Hola!", spoken "Oh-la"): Home: "From my city we can see the snowy Andes mountains." Day: "We greet friends with one kiss on the cheek."
  - Pablo (Spanish, "Hola!", spoken "Oh-la"): Home: "In Spain storks nest on church towers. They are Stella's cousins!" Day: "We eat dinner very late, at nine o'clock."

### Chapter 6: The Round World

#### p6.1 "The Shortest String" (difficulty 8, kind: string)

- New idea: On a round world the shortest way is not the straight line on a flat map.
- Letter from Ellie, for Haru.
- Letter text, read aloud: "Ellie gave Audrey a letter for her friend Haru." "Pull the string tight on the globe."
- Globe with pins at London [lon, lat] [-0.13,51.51] and Tokyo [139.69,35.68]. A loose string starts along the straight line of the flat map (a rhumb-ish path through the flat-map midpoint). Audrey drags the string's middle (the handle) over the globe, which she can also turn.
- The string is two great-circle pieces, pin to handle to pin. Its length is shown by the thread spool: spare thread coils out of the spool while the string is slack and goes back as it tightens.
- Solved when the string is within 1.2% of the great-circle length, 9,559 km (so the handle is near [89.7, 69.0], over northern Siberia). The long way round (30,471 km) is also a taut string: the spool shows how much more thread it needs.
- Flat-map string: 10,968 km, 14.7 percent longer than the great circle. The great circle peaks at 70.9 N, inside the Arctic Circle.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Haru (Japanese, "Konnichiwa!", spoken "Koh-nee-chee-wa"): Home: "At home we take off our shoes at the door." Day: "I fold paper cranes. Origami means folding paper."

#### p6.2 "Stella's Own Road" (difficulty 9, kind: route)

- New idea: Storks glide on warm air that rises over land, so they go round the sea.
- Letter from Fatou and Neema, for Fatou and Neema.
- Letter text, read aloud: "Fatou and Neema wait in the south." "Which way does a stork fly to them?"
- Board: a map of Europe and Africa (atlas.continents, framed on x 380..700, y 50..400, aspect of the stage). Stella starts at Poland. Perches are the nodes below (rounded stamps, lat/lon shown by the projection). Rule: "A stork may cross at most 30 km of open sea."
- Nodes [name, lat, lon]: poland Poland (52.5, 19); czechia Czechia (49.8, 15.5); slovakia Slovakia (48.7, 19.5); germany Germany (51, 10.5); france France (46.5, 2.5); spain Spain (40.2, -4); gibraltar the Strait of Gibraltar (36.1, -5.6); morocco Morocco (35.4, -5.9); wsahara Western Sahara (25, -13.5); mauritania Mauritania (20.5, -12.5); senegal Senegal (14.7, -16.5); mali Mali (13, -6); hungary Hungary (47.2, 19.5); serbia Serbia (44.5, 20.5); romania Romania (45, 25); bulgaria Bulgaria (42.7, 25.5); istanbul Istanbul, Europe side (41, 28.9); turkey Turkey (38.5, 33); levant the Levant (32, 35.5); nile Egypt, the Nile (27, 31.5); sudan Sudan (15.5, 32.5); ethiopia Ethiopia (9, 38.5); ssudan South Sudan (7, 30.5); kenya Kenya (0.5, 37); tanzania Tanzania, by the sea (-6.8, 39.3); italy Italy (42.5, 12.5); tunisia Tunisia (35.8, 10.2); algeria Algeria (36, 3); libya Libya (31.5, 20); greece Greece (39, 22).
- Land links: poland-czechia poland-germany czechia-germany germany-france france-spain spain-gibraltar morocco-wsahara wsahara-mauritania mauritania-senegal mauritania-mali mali-senegal poland-slovakia czechia-slovakia slovakia-hungary hungary-serbia hungary-romania serbia-bulgaria romania-bulgaria bulgaria-istanbul turkey-levant levant-nile nile-sudan sudan-ethiopia sudan-ssudan ethiopia-kenya ssudan-kenya kenya-tanzania france-italy bulgaria-greece greece-istanbul tunisia-algeria algeria-morocco tunisia-libya libya-nile.
- Narrow crossings that are allowed (glide): gibraltar-morocco 14 km, istanbul-turkey 1 km.
- Sea shortcuts that are too wide (drawn with waves; Stella droops and says why): italy-tunisia 145 km, france-algeria 760 km, greece-libya 300 km, turkey-nile 480 km.
- Two goals, two letters: Fatou at senegal; Neema at tanzania. A route is done when Stella's chain of perches joins the start to the goal.
- Stored solutions (shortest): Fatou: poland>germany>france>spain>gibraltar>morocco>wsahara>mauritania>senegal; Neema: poland>slovakia>hungary>serbia>bulgaria>istanbul>turkey>levant>nile>sudan>ethiopia>kenya>tanzania.
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Fatou (Wolof, "Salaam aleekum!", spoken "Sa-lahm a-lay-koom"): Home: "Storks come to our fields every winter and eat grasshoppers." Day: "I dance to the sabar drum."
  - Neema (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Storks pass over our town on their long trip south." Day: "I help on my family's farm, where we grow maize."

#### p6.3 "The Thank-You Tour" (difficulty 10, kind: tour)

- New idea: Find a short round trip. More than one will do.
- Letter from Audrey, for Leif and Haru and Jack and Pilar and Zawadi.
- Letter text, read aloud: "Audrey wants to say thank you in person." "Stella's bag holds fish for one long trip."
- Globe with Stella's chimney (Stella's chimney, [lon, lat] [19,52.5]) and five pins. Audrey drags the five name flags into the order rack; the route draws itself as great-circle arcs, and Stella's bag drains as legs are added. Bag: 52700 km of fish.
- Stops: TRO Tromsø [18.96,69.65] (Leif); TYO Tokyo [139.69,35.68] (Haru); SYD Sydney [151.21,-33.87] (Jack); CUZ Cusco [-71.97,-13.52] (Pilar); MBA Mombasa [39.67,-4.04] (Zawadi).
- Stored best order: TRO>TYO>SYD>CUZ>MBA (round trip from the chimney).
- Replies (hello is the greeting in the letter; "Home" and "Day" are the two things Audrey can ask):
  - Leif (Norwegian, "Hei!", spoken "Hay"): Home: "Thank you for flying so far north!" Day: "Come back in June. The sun will wait for you."
  - Haru (Japanese, "Konnichiwa!", spoken "Koh-nee-chee-wa"): Home: "Thank you! The crane on my desk is for you." Day: "I will fold one for Stella too."
  - Jack (English, "G'day!", spoken "Guh-day"): Home: "Thanks for coming all this way!" Day: "There is always room on our beach."
  - Pilar (Spanish, "Hola!", spoken "Oh-la"): Home: "Thank you! My llama says hello." Day: "Next time I will draw you a map."
  - Zawadi (Swahili, "Jambo!", spoken "Jahm-bo"): Home: "Asante, Audrey! That means thank you." Day: "Come and watch the dhows with me."



### 4.1 Verifier output (run on this commit)

```
ids: KEN SDN LBY BOL SEN FIN are new; every other id is an old places.js id
p1.1 d1 inlay "Three Big Pieces": 3 pieces
p1.2 d2 inlay "Four More Stamps": 4 pieces
p1.3 d3 inlay "Seven Pieces, Five Oceans": 7 pieces, 5 oceans, old puzzle (S-AMERICA against AFRICA)
p2.1 d3 bearing "Pilar's Village": 21 solutions; 3 sentences; north is up; stored {"school":[0,0],"well":[2,0],"house":[0,2]}
p2.2 d4 bearing "Beside the Bridge": 40 solutions; 5 sentences; north is up; stored {"mill":[0,1],"bakery":[0,0],"chapel":[1,0],"house":[2,0]}
p2.3 d5 bearing "North Is on the Left": 10 solutions; 5 sentences; north is left; stored {"mill":[0,1],"school":[1,2],"pen":[3,0],"house":[2,0]}
p3.1 d4 clue "A Handle on the West": valid [OK]; a: alone 2, without it [OK,NE], decoys [NE] ; b: alone 2, without it [OK,NM], decoys [NM]
p3.2 d5 clue "Corn Country": valid [IA]; a: alone 2, without it [IA,MN], decoys [MN] ; b: alone 2, without it [IA,IL], decoys [IL]
p3.3 d6 clue "The Gust": valid [OR]; outside cards leave [OR,WA], the sealed card decides; a: alone 5, without it [OR,WA,NV,UT,MT,WY], decoys [NV,UT,MT,WY] ; b: alone 6, without it [OR,WA,CA,AK,HI], decoys [CA,AK,HI] ; c: alone 1, without it [OR,WA], decoys [WA]
p4.1 d5 clue "The Hot Belt": valid [KEN,TZ]; a: alone 10, without it [KEN,TZ,ZA,MZ], decoys [ZA,MZ] ; b: alone 4, without it [KEN,TZ,UG,ET,NG,SDN,SEN,RW,BJ,TG], decoys [UG,ET,NG,SDN,SEN,RW,BJ,TG]
p4.2 d6 clue "The Sun That Does Not Set": valid [NO]; a: alone 5, without it [NO,IS], decoys [IS] ; b: alone 5, without it [NO,GL,CAN], decoys [GL,CAN] ; c: alone 4, without it [NO,FIN,RU], decoys [FIN,RU]
p4.3 d7 clue "Christmas at the Beach": valid [AU,NZ,CL]; a: alone 12, without it [AU,NZ,CL,JP,USA], decoys [JP,USA] ; b: alone 10, without it [AU,NZ,CL,PE,PG], decoys [PE,PG] ; c: alone 8, without it [AU,NZ,CL,AR,ZA,UY,MZ], decoys [AR,ZA,UY,MZ]
p5.1 d5 clue "Hola, No Sea": valid [BOL]; a: alone 2, without it [BOL,PE,COL,VE,BR,MX,PAN], decoys [PE,COL,VE,BR,MX,PAN] ; b: alone 7, without it [BOL,PY], decoys [PY]
p5.2 d7 clue "Marhaba and the Nile": valid [EG]; a: alone 4, without it [EG,LBY,DZ,ES], decoys [LBY,DZ,ES] ; b: alone 4, without it [EG,SDN,UG,ET], decoys [SDN,UG,ET]
p5.3 d8 clue "Five Letters, Five Doors": each letter alone: L1=[MX,COL] L2=[PE,COL] L3=[PE,CL] L4=[CL,ES] L5=[ES]; together exactly 1 way; start with the letter that has one door
p6.1 d8 string "The Shortest String": great circle 9559 km, peaks at 70.9 N; string via the flat-map midpoint 10968 km (+14.7%); the long way round is 30471 km; stored solution: handle at [lon, lat] 89.7,69; tolerance 1.2%
p6.2 d9 route "Stella's Own Road": fatou to Senegal: 30 land routes, shortest 8 hops (poland>germany>france>spain>gibraltar>morocco>wsahara>mauritania>senegal); a sea shortcut would be 7 hops (poland>germany>france>algeria>morocco>wsahara>mauritania>senegal) | neema to Tanzania, by the sea: 30 land routes, shortest 12 hops (poland>slovakia>hungary>serbia>bulgaria>istanbul>turkey>levant>nile>sudan>ethiopia>kenya>tanzania); a sea shortcut would be 10 hops (poland>germany>france>italy>tunisia>libya>nile>sudan>ethiopia>kenya>tanzania)
p6.3 d10 tour "The Thank-You Tour": best 48949 km, worst 77608 km; the bag (52700 km) fits 8 of 120 orders = 4 different loops: MBA>CUZ>SYD>TYO>TRO ; MBA>TYO>SYD>CUZ>TRO ; TRO>MBA>CUZ>SYD>TYO ; CUZ>MBA>SYD>TYO>TRO; margins 397 km under and 852 km over
projection ok (Nairobi 577.7,289.4)
19 children appear; 6 friends from cast.js write
VERIFY OK
```

## 5. What she builds, and free play

### 5.1 The veranda (home of everything she keeps)

The post office veranda is where she returns. It is one illustration in the hub inks (6.8, scene S3) with four things she can touch, all at least 120 px, each with a word under it:
- the **desk** with a stack of letters and Stella's perch: **Letters** (opens the mailbag, 5.6);
- the **trunk**, open at the end of the bench: **Trunk** (5.2);
- the **globe** on its brass stand: **Globe** (5.3);
- the small cast-iron **press** in the corner: **Press** (5.5).
The wall shows her six latest posters in frames. The window shows the harbour at the time of day of the chapter she last played (dawn, late morning, afternoon, noon, dusk, night; before chapter 1, golden hour). Nothing here moves or counts; it only grows: a label on the trunk, a line on the globe, a poster on the wall.

### 5.2 The trunk (the suitcase of poster stickers)

A travelling trunk covered in **luggage labels**, one for every door she has found, in the order found. This is also her new address book, which is how the story ends.
- Capacity 40: 20 on the front panel (5 x 4), 15 inside the lid (5 x 3), 5 on the ends. The labels in the data (7 continents, 5 oceans, about 22 places, Stella's own) fit with room to spare. A label is added by an animation of 1.2 s in which it is printed on the press and flies to its spot.
- **Label design:** six shapes chosen by a hash of the place id (round, shield, diamond, rectangle, oval, hexagon), 84 to 104 px, two inks from the chapter's set plus paper, an emblem (6.7), the name in League Gothic caps along the bottom, and the word that says what it is in 16 px Andika ("country", "state", "ocean", "continent"). Each is slightly rotated (-9 to +9 degrees by hash), and printed with the same misregistration as the posters. Positions come from a seeded jittered grid so they never overlap by more than a third.
- **Tap a label:** it lifts into a large card showing the label, its postcard (the two reply lines she has heard; the second is shown dimmed with "Ask?" if she never asked it) and two tickets: **Visit again** (goes to that letter in its chapter) and **Back**.
- Free play shapes and the globe's pins use the same list: the trunk is the single source of "doors found".

### 5.3 The globe (her routes)

A turning globe on its stand (the same canvas globe as chapter 6, 6.4). Every delivery adds a great-circle arc: the first from the post office (an unnamed harbour at [lon -28, lat 38.5], mid-Atlantic) to the first door, then door to door in the order she found them; arcs are lifted in the middle like flight paths and drawn as gold dashes with a navy shadow dash. Pins are the children's portrait stamps; old "met" places (from an old save) are tiny paper pins. She spins it with a finger; it also turns by itself, slowly, and stops while touched. Tap a pin: a card shows the label and her postcard; tap an arc: a card shows the two names it joins. No distance is shown on the globe room, and nothing is ever scored. If she has found no doors, the globe still turns, with Stella's chimney as the only pin.

### 5.4 Visiting again

Every finished letter can be opened again from its chapter table (a stamped envelope). Replays run the puzzle fresh and award nothing new, except "another door" labels for doors not yet found. Nothing can be lost or made worse by a replay.

### 5.5 Free play: the Poster Press (open from the first minute)

She prints her own travel posters. This is the open-ended maker mode.
- **Start:** a poster (3:4 paper, a stock of three papers: cream, pale sky, pale rose) already printed with a sky, a sea band, a sun and one shape, so the paper is never empty. The shape is her most recently met place, or a continent.
- **Tools** (a tool rail, each at least 72 px with a word): **Shape** (a grid of every shape she has met: the seven continents, 12 starter places (Australia, Brazil, Italy, Japan, United Kingdom, India, Canada, Madagascar, Mexico, Egypt, Texas, Florida) and every place in `met` and on the trunk; 12 per page, arrows to page), **Inks** (six sets, the six chapter inks), **Stamps** (sun, moon, star, cloud, wave, ship, stork, plane, mountain, palm, pine, lighthouse), **Words** (eight headlines: VISIT {NAME}, FLY TO {NAME}, {NAME}!, SEE {NAME} BY AIR, GREETINGS FROM {NAME}, {NAME} AWAITS, THE SHAPE OF {NAME}, THIS WAY TO {NAME}), **Take back**, **Print** (84 px).
- **Moving things:** drag any item; pinch or two-finger twist to resize and rotate; or tap an item to show two 64 px rings (grow/turn) and a bin ticket. A tapped item is "in hand" (dashed gold ring). Items have a z-order: tapping an item that is behind brings it to the front.
- **Print:** the press roller crosses the paper in 900 ms laying the plates one after another (the misregistration settles), the poster slides out into the **My posters** drawer. Printing never costs or ends anything; she may print again from the same poster.
- **Keeping:** up to 24 posters (4 x 3 per page, 2 pages). At 24 the next print asks with a picture which poster to put away (Stella holds two posters side by side; tap the one to replace). The six newest hang on the veranda wall.
- **Poster data** (about 400 bytes each): `{ id, at, paper: 0|1|2, ink: 'dawn'|'andes'|'prairie'|'noon'|'dusk'|'night', place: 'OK', head: 0..7, items: [{ k: 'sun'|'shape'|..., x: 0..1, y: 0..1, s: 0.3..3, r: -180..180 }] }`; `shape` is always item 0 and cannot be deleted (she can swap it).

### 5.6 The mailbag (choosing a chapter)

Six small travel posters on a rail, in the chapter inks, each with the chapter name in League Gothic, one emblem, and three envelopes underneath (stamped when done, plain when not). No lock, no fog, no number. Stella perches on the poster of the first chapter with an unfinished letter (never hidden, never pulsing). Tapping a poster opens the chapter table: the chapter scene (6.8) with its three envelopes laid on a table; finished ones are stamped and open again to replay. The chapter title in League Gothic sits on a ribbon inside the scene.

## 6. Art spec

### 6.1 The look in six rules

1. **Golden-age travel poster screen print.** Flat colour plates laid one over another with a little misregistration, bold light and shadow, big simple shapes, a few inks, and a strong headline. Paper shows through only in highlights (clouds, a stork's white, a lit wall), never as a big field.
2. **Limited inks.** Each scene uses four or five inks plus paper. Overlaps are real overprints (multiply): gold over teal is leaf green, coral over ultramarine is plum, gold over vermilion is orange. Gradients are not smooth: they are halftone dots, as on a poster.
3. **One light, flat shadows.** Every scene has one sun or moon with a direction. Objects have a lit plane and a shadow plane in flat colour, and a cast shadow as a flat skewed copy. No blur, no soft drop-shadow anywhere (the single exception is the globe's glow at night, built from halftone rings).
4. **No outlines on big shapes.** The key (navy) plate carries details, creases, windows, eyes and shadow shapes; big areas have no keyline.
5. **The screen is a poster.** Every full screen is composed with a foreground, middle ground, background, a light source and atmosphere, and a headline or a cartouche that belongs to the art. No card floats on a plain background; every button, frame, letter and tag is made of the same inks and paper.
6. **Everything code-drawn:** SVG strings and canvas 2D, no images, no external requests.

### 6.2 Palette (hex)

Global tokens (UI and shared):

| Name | Hex | Use |
|---|---|---|
| navy (key ink) | `#14264A` | type, details, shadow planes, plinths |
| ultramarine | `#274BA0` | sea, title sky, buttons |
| cerulean | `#5BB4DC` | light water, goggle lenses, sky tint |
| teal | `#1D8F94` | tags, hills, buttons |
| turquoise | `#14A3A8` | noon sea |
| vermilion | `#E5472B` | seals, bill and legs, primary ticket |
| coral | `#F2705C` | dawn, cheeks, warm tints |
| magenta | `#D13F7A` | dusk |
| gold | `#F4B731` | suns, brass, ticks, rings |
| sun yellow | `#FFD23F` | noon sun, stars |
| olive | `#9AAE35` | terraces, grass |
| leaf | `#2F8F6B` | leaves |
| plum | `#3E1F4E` | dusk shadows, mixes |
| violet | `#7A4FD0` | night, aurora edge |
| paper lit | `#F6EACB` | paper |
| paper shade | `#E7D3A6` | paper shadow plane |
| paper white | `#FFF8E6` | highlights, stork white, snow |
| Audrey skin (`CAST` SKIN) | `#F2D0B1` | Audrey, her family and friends |
| Audrey hair (`CAST`) | `#E2BD5F` / shade `#C79A3A` | golden blonde |
| skin ramp 1..6 | `#F6D9BC` `#EFC7A0` `#D9A678` `#BA8052` `#8E5A38` `#5E3B26` | the children, with shade planes at 85 percent multiply of navy |

Chapter ink sets (plates; every scene, poster, label and button in the chapter uses these):

| Set | Chapter | Plates (in print order) | Paper |
|---|---|---|---|
| `hub` | title, veranda, press | gold `#F4B731`, teal `#1D8F94`, vermilion `#E5472B`, ultramarine `#274BA0`, navy `#14264A` | lit |
| `dawn` | 1 harbour | gold `#F4B731`, coral `#F2705C`, teal `#1D8F94`, ultramarine `#274BA0`, navy `#14264A` | lit |
| `andes` | 2 | gold `#F2B632`, olive `#9AAE35`, vermilion `#D9472B`, ultramarine `#2F55B5`, navy `#1B2A5C` | lit |
| `prairie` | 3 | wheat `#EDB233`, green-teal `#2F8F78`, rust `#BF4B2A`, storm blue `#5E7FB8`, plum-slate `#3A2F63` | lit |
| `noon` | 4 | sun `#FFD23F`, orange `#F57C1F`, coral-magenta `#E64E67`, turquoise `#14A3A8`, navy `#0F2A4D` | lit |
| `dusk` | 5 | amber `#F7A823`, magenta `#D13F7A`, teal `#1E7F86`, plum `#3E1F4E` | peach `#F7C9A0` |
| `night` | 6 | star gold `#F6D35C`, aurora mint `#5FE3B3`, violet `#7A4FD0`, ultramarine `#2A3FA0`, midnight `#0B1736` | lit (moon and globe highlights only) |

The six sets are also the Poster Press inks. Contrast: all text on a plate is paper-white or navy; check every pair at 4.5:1 or better (a unit test computes the ratios of the token pairs used for text).

### 6.3 Fonts

- **League Gothic**, `@fontsource/league-gothic@5.3.1`, file `files/league-gothic-latin-400-normal.woff2` (about 10 KB). Display only: titles, tickets, banners, label words. Always uppercase with `letter-spacing: 0.05em`, never smaller than 22 px (captions under icons are Andika 700 at 16 px or more).
- **Andika**, `@fontsource/andika@5.3.1`, files `files/andika-latin-400-normal.woff2` and `files/andika-latin-700-normal.woff2` (about 19 KB each). All reading text.
- Copy the woff2 files into `public/fonts/` (get them with `npm pack @fontsource/league-gothic@5.3.1 @fontsource/andika@5.3.1` in a temp folder), keep the licences as `public/fonts/OFL-league-gothic.txt` and `OFL-andika.txt` (each package's LICENSE file), delete `public/fonts/fredoka-700.woff2` and the old `OFL.txt`, and replace the Fredoka line in `public/sw.js` REQUIRED with `/fonts/league-gothic-latin-400-normal.woff2`, `/fonts/andika-latin-400-normal.woff2`, `/fonts/andika-latin-700-normal.woff2`. Every REQUIRED path must exist in `dist` (the gate fails an offline install otherwise).
- Latin subset only: write "Maori" (no macron), but keep `ø í ó á é ñ` (all Latin-1: Tromsø, Lucía, Tomás, Sofía, Asunción, Paraná, piñata). Use `@font-face { font-display: block }` for League Gothic (a flash of fallback caps would break tickets) and `swap` for Andika; preload both display files in `index.html`.
- Scale (px, at 1024 x 768, scaled with `--u`): title 150; chapter title 72; ticket word 34 (min 22); letter line Andika 700 26; card text Andika 700 24; story line 28; near-miss and reply 24; small labels Andika 700 16; grown-ups note 21. Nothing under 15.

### 6.4 Rendering technique (recipes)

**Plates.** A scene is drawn once, by a pure function `paintScene(spec, w, h, dpr)` in `art/paint.js`, as canvas layers and flattened:
1. `paper`: fill the stock colour, then speckle it (tile below) at 4 percent multiply.
2. For each ink plate in print order: draw the plate's shapes in the ink colour on an offscreen canvas, drop out its wear (tile below), offset it by that plate's misregistration, and composite with `globalCompositeOperation = 'multiply'`. Offsets (px at 1x, in print order): `(0, 0)`, `(1.2, -0.8)`, `(-1.0, 1.1)`, `(0.7, 0.9)`, `(-0.8, -0.9)`. The key (navy) plate prints last at `(0.5, 0.3)`.
3. Flatten each depth layer (sky, far, middle, near) to its own canvas, then to a `Blob` URL for an `<img>` (as `postcards.js` already does); characters and moving sprites are separate images. DPR capped at 2. Rasterise lazily when a scene is first shown and keep the most recent three in memory; free the rest.

**Wear (ink drop-out).** One 256 x 256 tile built once from a seeded random (mulberry32): 1.4 percent single-pixel holes, 0.25 percent 2 to 3 px flecks, and 12 faint fibre strokes (length 20 to 60, alpha 0.5). Applied with `destination-out` to each plate at a wear of 0.05 for large solids and 0.12 for sprites and type. The final paper speckle is the same tile at 4 percent multiply over the whole flattened layer.

**Halftone ramp.** `halftone(ctx, rect, { cell: 6, angle, from, to, dir, color })` draws dots on a rotated grid; the dot radius is `cell * 0.5 * sqrt(t)` with `t` the ramp value at the dot's centre. Screen angles per ink to avoid moire: gold 0, coral 75, teal 15, ultramarine 45, navy 45 with cell 5. Use for every sky gradient, shadow fade, fog and glow. One path per ramp (batch the arcs).

**Recipe proof (throwaway, not in the repo: `sparkle-studio/qa/tmp/shape-of-the-world/recipe.mjs`).** I drew a harbour dawn with exactly these plates, wear tile, halftone, scallop waves, misregistration offsets and multiply compositing, and looked at it: the poster look works, with coloured fringes where plates miss each other by a pixel, a visible dot screen in the sky, and ink dropout in the sea. Four things the first look taught, now rules:
1. Blue dots over coral dots multiply to **brown**. Keep the ultramarine top-of-sky ramp and the coral horizon ramp from overlapping by more than a 15 percent band (there they make a plum, which is wanted). Plan every sky as two or three ramps that hand over, not stack.
2. A sun halo must be a **radial** halftone (`halftone(..., { shape: 'radial', cx, cy, r0, r1 })`), not a rectangle; the test image showed square edges.
3. Dot cell 6 is coarse at 1024 px; use **cell 5** for navy, 6 for coral and gold, and keep coverage under 85 percent so the paper still shows between dots.
4. Titles are drawn last in paper white with `source-over` (not multiply) over the navy banner, with the vermilion offset plate beneath; the sea's wave knock-outs must stop above the banner. Use League Gothic, not a fallback.

**Flat light and shadow.** A scene's `sun` is `{ az, el, color, long }`. A cast shadow is the object's silhouette with the transform `matrix(1, 0, -k, h, ox, oy)` anchored at its base, `k = long` (dawn 1.5, noon 0.2, dusk 1.4, night 0.9 for the moon), `h = 0.32`, filled navy at 30 percent multiply. Mountains split into a lit and a shade polygon along the ridge line facing the sun; the shade polygon is the plate's ink multiplied once more with navy at 35 percent.

**Standard parts** (each is a pure function returning canvas calls or an SVG string, parameterised by ink set and seed):
- *Sunburst*: 18 wedges alternating transparent and ink at 16 percent, centred on the sun; disc in solid ink, a halftone halo ring 1.0 to 2.2 radii (t 0.7 to 0).
- *Sea*: ultramarine (or set colour) solid; waves are scallop arcs knocked out to paper (`destination-out`) in rows, radius 12 at the horizon to 40 at the foreground, row spacing growing 1.4x; a sun reflection column of gold dashes (width shrinking with distance).
- *Cloud*: Art Deco capsule bands: three stacked rounded bars (heights 18, 24, 18; lengths 1, 0.7, 0.45 of the cloud width, left aligned with the lit end), knocked out to paper, with the shadow plane a copy offset (6, 8) in the set's shadow ink at 60 percent.
- *Mountain*: faceted: 3 to 5 peaks as triangles with a kink in each flank, lit/shade split, snowcap as a zigzag polygon in paper white; far ranges are halftone (navy 35 percent) not solids.
- *Terrace* (Andes): stacked curved bands alternating olive and gold, each with a 4 px navy shadow strip under its lower edge; contour lines follow a shared sine.
- *Hill, field and wheat*: broad bands with stripe rows (stubble strokes 2 px, spacing 9 px) knocked out of the plate.
- *Lantern*: an amber disc with a magenta halftone halo (radius 2.4x, t 0.8 to 0) and a navy 2 px cap.
- *Aurora*: three ribbons of vertical 3 px stripes along a sine path, mint at the bottom edge to violet at the top via halftone density; animated by shifting stripe phase.
- *Stars*: 4-point stars (two crossed thin diamonds) in star gold, sizes 6 to 20.
- *Ship* (liner): a long hull polygon in navy with a vermilion waterline, three decks in paper white with window dots, two funnels in gold with navy bands, a flat shadow on the water.
- *Plane/biplane* (stamps and posters): top view silhouette in navy with a gold wing stripe.

**Globe (canvas 2D, orthographic, one function `drawGlobe(ctx, view, opts)`).** Data: `data/globe.json` (new, built by `scripts/build-atlas.mjs`: land rings of Natural Earth 110m land as `[[lon, lat], ...]`, simplified to 0.4 degree tolerance, about 40 KB). Steps each frame: (1) sea disc in the set's water colour; (2) graticule every 30 degrees, cream at 30 percent, 1 px; (3) land: project every ring point with the standard orthographic formula; points on the back side are pushed to the limb (`p / |p| * R`); fill gold; (4) shadow: with the light vector `L = (lx, ly, lz)` in view space (default `(-0.55, -0.45, 0.70)` normalised, light from the upper left), rotate the context by `atan2(ly, lx)`, with `c = lz`, the dark region is the left half of the disc `x' < -c * sqrt(R^2 - y'^2)`: build its path as the left half-circle plus the half-ellipse `x' = -c * sqrt(R^2 - y'^2)`; clip to it and redraw sea and land in navy multiply at 38 percent, then a halftone edge band along the terminator; (5) the limb: a 3 px navy ring and a gold halftone rim on the lit side; (6) routes: sample great-circle arcs every 2 degrees, lift the middle by `1 + 0.07 * sin(pi * t)` of R, draw only front-facing segments as 6/5 dashes in gold (2.5 px) over a navy dash offset by (2, 3); (7) pins as stamps (images) positioned by the same projection, hidden on the back side. Rotation by drag with inertia (damping 0.92 per frame, none when reduced motion), idle spin 4 degrees per second, paused while hidden. The same function draws the title globe (no routes except one demo arc), the globe room, p6.1 and p6.3, and the icon (at 512 px in the icon script, with a Node port or the same code through a headless canvas).
- Hit tests on the globe use the inverse projection (`x, y` on the disc to lon, lat), not DOM.

**Performance.** Static art is bitmaps; only transforms and opacity animate (CSS on `will-change: transform` layers); the globe canvas redraws only while moving or turning; pause every loop when `document.hidden`; a layer pool keeps at most about 40 images alive on a scene.

### 6.5 Buttons, frames, letters, tags

- **Ticket** (every button). A rectangle with two semicircular notches (radius 10 px) at mid-height on the left and right edges (built with `mask` radial gradients), height 72 (main 84), padding 24 px, a perforation line (4 px dashes, 6 px gap, paper at 60 percent) 56 px in from the left edge separating the icon stub from the word, icon (32 px) in the stub, word in League Gothic. Fill: vermilion for the one main action of a screen, navy for the rest, teal for chapter-specific toggles; text and icon paper white. A flat shadow (navy at 100 percent, offset (4, 6)) lies under it; pressed state moves the ticket (3, 4) and the shadow collapses to (1, 2) in 70 ms (the "press" feel); focus ring: dashed gold 3 px. Equal-weight choices use two or three tickets of the same ink and size.
- **Home**: a round enamel badge, 72 px, navy with a paper-white house, gold rim 4 px, fixed top left (safe area). Back: a square ticket with a left arrow, top left beside Home.
- **Frames.** Boards and big pictures sit in a **poster frame**: a 14 px paper border, a 3 px navy keyline 6 px inside it, diamond corner marks in gold, the shadow plane (6, 8) in navy at 30 percent. Cards have a 3 px paper edge with a navy keyline.
- **Letter.** An airmail envelope: a cream sheet with a border of diagonal stripes (45 degrees, 10 px bars, vermilion and ultramarine alternating with paper), a friend's portrait stamp (a perforated-edge circle, 72 px) top left, a wax-seal (vermilion disc with a gold star) used on the sealed letter, and Andika text 26 px. Letter width 300 px in landscape; 100 percent minus the character column in portrait.
- **Clue card.** A paper tag with a punched hole and string loop at the left, a 3 px navy keyline, a tick ring (28 px) at the left that becomes a gold stamped tick, a speaker button at the right (a 64 x 64 px target; the tag itself 76 px high or more), text Andika 700 24 px, two lines at most. The active card (stencil on) has a gold tint and sits 8 px forward.
- **Tray.** A flat navy rail with a paper top edge, pieces sitting on it with shadows.
- **Ribbons.** Names on boards print on navy ribbons with notched ends and paper-white League Gothic 28 px.
- **Stencils** are halftone overlays in the set's warm ink (cell 6, 50 percent coverage), with captions on a paper tag.

### 6.6 Characters (all drawn as plates: base colour, shade plane, navy details; heads are never covered)

Figure rules: a child is 4.3 heads tall; head circle diameter `0.24 H`, short neck, torso `0.30 H`, legs `0.30 H`, boots `0.09 H`; arms `0.26 H` with mitten hands of four small rounded fingers and a thumb. **Faces** are natural children's faces: round eyes (navy discs `0.045 H` with a paper highlight `0.014 H`), short soft brows, a small nose dot, a small smile arc, round coral cheeks at 40 percent multiply; no lash wings, no lips, no make-up. Heights: Audrey and the kids are drawn at 230 to 270 px in play, 340 px on the title; never below 190 px anywhere.

**Audrey.** Always the same girl: skin `#F2D0B1`, hair golden blonde `#E2BD5F` with shade `#C79A3A`, a clear high **ponytail** that swings (rotates 4 degrees about its root on movement), side-swept fringe, **flight goggles** pushed up on the forehead (brass `#C98F2D`, cerulean lenses with a paper highlight, navy strap) above the hairline so her face and ponytail show. Clothes: a mustard `#F4B731` flying jacket with a navy collar and cuffs, teal `#1D8F94` trousers, brown lace-up boots `#5B3A29`, cream mail satchel across her body with a vermilion strap and a stamped circle on the flap. States (each is a full pose, not a head swap): **idle** (weight on one leg, thumb in satchel strap, breathes 2 px, blinks every 4 to 6 s), **glad** (both arms up, a small hop of 8 px), **thinking** (right hand at chin, eyes up and right, head tilt 6 degrees), **reading** (a letter in both hands, head down 10 degrees), **pointing** (right arm out, finger extended), **waving**, and **basket** (sitting in the flying basket, one hand on the rim, goggles down over her eyes in flight only).

**Stella.** A white stork drawn as a tall S-curved poster bird: body ellipse in paper white with a pale-blue shade plane (navy at 18 percent multiply), neck as a thick tapered S, small head with a gold-ringed eye, a long straight bill in vermilion (28 percent of her height), long legs in vermilion with the knee bend visible, wing primaries and secondaries in navy with a paper-white covert row, a navy post cap with a gold horn badge, and a cream satchel on a vermilion strap. States: **idle** (stands on one leg, tucks the other, shifts weight every 7 s), **glad** (wings half up, bill clatter lines, a hop), **thinking** (head tilted 15 degrees, bill down, one wing tip to the chest), **pointing** (neck stretched out, bill aimed at a given angle), **flying** (wings spread in a four-frame cycle of 1.1 s, neck forward, legs trailing, the basket hanging below on two striped ribbons), **landing** (wings flared, legs forward), **sleepy** (head tucked into the wing, small rise and fall), **droop** (one wing hangs), and **clatter** (her signature: the bill opens and shuts six times in 400 ms). She is at least 260 px tall in play.

**The children.** One parametric figure builder `kid(look, state)` for all 18, plus the six friends as head-and-shoulder stamps. Parameters in the data file: `skin` 1 to 6, `hair` colour, `style` (braids, short, pigtails, bun, puffs, long, ponytail-low, plait), `outfit` family, `prop`. Outfit families (all fully covering: sleeves, long trousers or knee-length-or-longer skirts with leggings, proper shoes; fabric suits the weather):

| Family | Clothes |
|---|---|
| `andes` | knitted sweater with zigzag bands (vermilion and gold on ultramarine), trousers, boots, a woollen earflap hat (chullo) |
| `prairie` | checked shirt, denim overalls, boots; Wyatt a straw hat |
| `rain` | a bright raincoat with a hood, trousers, boots |
| `coast` | a light long-sleeved cotton shirt, long trousers, sandals or canvas shoes, a sun hat |
| `arctic` | a padded jacket in teal, knitted hat, snow trousers, mittens, boots |
| `beach` | a light long-sleeved shirt and long light trousers, canvas shoes, a sun hat |
| `warm` | a tunic with sleeves over a long skirt or leggings, shoes |
| `city` | a jacket, trousers, trainers; a scarf in cold places |
States for every child: **idle**, **glad** (arms up), **thinking** (hand at chin) and **waving**. Props are ordinary objects (a corn cob, a football, an umbrella, a paper crane, a drum, a backpack, skis, a loaf of bread), never costume pieces. No hair covering is used on the children; the friends are as in `cast.js`.
**Friends** (Hugh, Mia, Olivia, Bella, Luke, Tristan): bust in a 72 px circle with the same face rules, hair colour from `CAST`, a coloured collar in the chapter ink; used on letters, never full size.

### 6.7 Emblems (the pictures on labels and posters)

Each label's emblem is a small flat scene in two inks plus navy, at most 14 shapes. The list (31 shipped, more added with places): AFRICA acacia tree under a sun; ASIA a mountain range with a rising sun; EUROPE a clock tower; N-AMERICA a maple leaf and a compass star; S-AMERICA two Andes peaks with a condor; OCEANIA a palm and a sun; ANTARCTICA a penguin on ice; PACIFIC a big wave under a sunrise; ATLANTIC a liner; INDIAN a dhow with a triangle sail; SOUTHERN an iceberg; ARCTIC a polar sun with rays on ice; OK (Oklahoma) wheat sheaf and wind lines; IA a corn cob; OR a fir with a round lake; WA a snow-capped volcano and a raindrop; PE a llama; KEN a dhow and sun; TZ a snow-capped mountain over the plain; NO a fjord with aurora; AU sail-roofed opera house; NZ a kiwi bird; CL a long thin land between mountain and sea; BOL a cable car over rooftops; EG a pyramid; MX a cacao pod; ES a stork on a tower; GB a clock tower with a red bus; JP a paper crane; SEN a baobab tree; STELLA a stork in a circle.

### 6.8 Scenes: composition for every screen, landscape and portrait

All scenes are full bleed. Layer order is back to front; sizes are percentages of the stage; the sun or moon is the focal point and nothing may cover it.

**S1 Title** (set `hub`, golden hour). *Landscape:* sky 0 to 62 percent (ultramarine at the top via halftone to coral then gold at the horizon), a sunburst centred at (88, 20), top right and clear of the globe, with a vermilion sun disc (diameter 14 percent of the height), the turning globe (diameter 56 percent of the height, centre (58, 48)), Stella flying at (28, 22) with a wingspan of 34 percent, carrying a ribbon of letters. Below: sea (ultramarine, waves) 62 to 100, a liner on the left horizon, the post office pier in the foreground with Audrey standing at (13, 74) at 30 percent of the height, looking up. The title is lettered into the art: a navy banner ribbon across the lower third (y 80 to 94) with **SHAPE OF THE WORLD** in League Gothic 120 px paper white with a vermilion offset (3, 4), two gold stars either end; the banner overlaps the pier planks, never Audrey's face. Tickets: **Continue** (primary, vermilion, below it a 16 px line "Chapter 3: The Fifty Doors") or **Begin**, and **New game** (navy), right of the banner on the sea; **Grown-ups** small ticket bottom left; Home top left; sound toggle top right. *Portrait:* sky 0 to 56, globe centred (diameter 62 of the width, centre (50, 30)), Stella across the upper left, sunburst behind the globe, sea below, banner at 63 to 74 on two lines ("SHAPE OF" / "THE WORLD", 124 px), Audrey bottom left (height 27), tickets stacked bottom centre, 84 px high.

**S2 Intro panels (4)** (set `dawn`): each is a full-bleed 16:10 poster crop reused from the harbour (the harbour scene S5.1) with a different framing: (1) wide with the roof and the stork landing; (2) medium on Stella dripping, Audrey below left; (3) close on Stella with the bundle of letters; (4) two-shot, Audrey and Stella, big. A paper tag at the lower third holds the line (28 px). Portrait crops tall on the figures.

**S3 Veranda** (hub inks; the window and a wash over the whole picture take the hour of the chapter last played). *Landscape:* the veranda floor (wooden boards drawn as flat bands in ultramarine and navy, 70 to 100), railing posts and arches in teal and paper, a window onto the harbour (the chapter's sky and sea; 8 to 70, centre) showing the liner and gulls; left: the trunk on a bench at (12, 70) 22 wide; centre: the globe on its brass stand at (50, 55) 28 tall (circle diameter 30 of the height); right: the press at (86, 72); the desk with letters and Stella's perch at (70, 70); six poster frames on the wall above (14 to 40) in a row. Audrey stands at (34, 74), 30 percent of the height, near the globe, Stella on the desk perch. *Portrait:* window across the top 8 to 40, posters under it 40 to 50, globe centre (50, 62), trunk bottom left, press bottom right, desk centre bottom, Audrey at (30, 84).

**S4 Mailbag** (set `hub`): six chapter posters on a rail, each a 3:4 poster (landscape: 6 across at 15 percent width each, y 20 to 72; portrait: 3 x 2, each 28 percent wide), under the rail the three envelope slots of each chapter; Stella perched on the next chapter's poster; Audrey at the bottom left, 26 percent tall, looking at the rail. Title tag "Where shall we fly?".

**S5 Chapter scenes** (each is the backdrop of its chapter table, the letter-reading and the puzzle screens; seed per chapter):
1. **Harbour at dawn** (`dawn`): sky: coral halftone rising from the horizon at 58 percent to the top at 0 (cell 6, 75 degrees); a gold sun half-risen at (68, 58) r 7 with a sunburst of 14 wedges; two Deco cloud bands (at (20, 16) and (60, 10)) drifting; the sea (ultramarine) 58 to 100 with scallop waves and a gold reflection column under the sun; a liner at (82, 56) small and far; far left a lighthouse (navy and paper stripes) on a rocky point; the post office on stilts at the right, foreground (a gabled hut in teal and coral with a gold horn sign), its pier along the bottom; mist: two halftone bands (paper at 45 percent) crossing the sea at 52 and 63 percent; gulls (V shapes) 3. Light: low, shadows skew long (k 1.5) left to right. The table with envelopes on the pier.
2. **Andean village, late morning** (`andes`): sky ultramarine halftone at the top, paper near the horizon, three small clouds; a big gold sun (not low) at (24, 16) with 18 rays; far snow ranges (halftone navy, snowcaps paper) 30 to 48; mid ranges lit/shade in ultramarine and plum 40 to 60; terraces filling 55 to 90 in olive and gold bands with navy shadow strips, a little stone village (cube houses, flat shadows) at (60, 66); three llamas at (16, 82) in cream with navy shadow planes; a woven-pattern border (diamonds and zigzags in vermilion, gold, ultramarine) along the bottom 6 percent. Wind: tall grass flicks, a few flying kites. Shadows short (k 0.4).
3. **Prairie under a thunderhead** (`prairie`): a huge cumulonimbus (anvil top) in plum-slate and storm-blue stacked plates 6 to 56, lit side paper white where the low gold sun hits it; hail-like halftone streaks of rain under it at the left (diagonal halftone band); a wheat field filling 58 to 100 in wheat gold stripes with a green-teal wind-bent patch; a windmill (water pump) at (78, 62) and a red barn at (34, 66) with long flat shadows (k 1.1); fence posts in the foreground; a lightning bolt only far away, a single gold zigzag, silent, in the rare frame. Light: gold sun low at the right under the cloud edge.
4. **Coast at noon** (`noon`): turquoise sea 52 to 100 with white scallop waves and a dhow (triangular sails) at (70, 58); a hard sun disc at (48, 14) in sun yellow with orange rays (no halo, noon is flat); a palm-lined shore at the left with a white-walled market under orange roofs; a flat blue-white sky (halftone ultramarine 15 percent); shadows almost straight down (k 0.2), tiny; heat shimmer lines (three wavy horizontal strokes, animated). The table is a sailcloth awning with striped canopy.
5. **Lantern town at dusk** (`dusk`): sky from plum at the top to magenta and amber at the horizon (halftone), a low sun half behind a hill in amber, first star; the town on a hillside in plum shapes with teal roofs; fifteen to twenty paper lanterns on strings across the street in amber, with magenta halftone halos (they sway); a cobbled square foreground; the table under the lanterns. Shadows long (k 1.4) toward the viewer's left.
6. **Night flight** (`night`): midnight sky with halftone gradient to ultramarine near the horizon; a big paper-white moon (r 9) at (78, 20) with a gold halo; stars (60) of three sizes; three aurora ribbons in mint and violet across the top; below, a sea of cloud tops (paper-white capsule bands shaded ultramarine) and a thin sea line with the moon road. The chapter table of chapter 6 stands on the post office roof terrace under this sky: a round table with three envelopes and a lantern.

**Portrait versions of the scenes above** (768 x 1024; scale for 744 x 1133, stack for 390 x 844). The sky and light source keep the top third; the board and the play layout (3.2) take the middle; the foreground and characters take the bottom third.
- S5.1 harbour: sun at (62, 24), horizon at 40; lighthouse left at (14, 34); liner small at (80, 38); the pier and post office fill the bottom, post office at the right (70, 78).
- S5.2 Andes: sun top left (22, 12); snow ranges 18 to 34; village terraces 40 to 78 stepping down to the bottom; llamas bottom left (18, 90); woven border bottom 5 percent.
- S5.3 prairie: the thunderhead fills 4 to 36 with the gold sun low at the right edge (88, 36); windmill (80, 44), barn (24, 46); wheat 48 to 100.
- S5.4 coast: sun disc (50, 10); sea 38 to 100 with the dhow at (66, 46); palms and market left (16, 40); the awning table at the bottom.
- S5.5 dusk town: plum sky to amber horizon at 46; sun half behind the hill (70, 46); lanterns strung in three arcs across 10 to 44; square and table at the bottom.
- S5.6 night: moon (76, 12), aurora across 4 to 28, cloud sea 55 to 70, the roof terrace and table at the bottom.
- S8 door: the child and the gate on the right at 40 percent of the height (x 62, y 52), Audrey bottom left (x 20, y 74, height 27 percent), Stella perched on the gate top; the three hello tickets or two question tickets stacked bottom centre; the postcard fills the middle when it appears (80 percent width).
- S10 trunk: the open trunk 92 percent wide at (50, 62), lid labels visible above it (y 20 to 48); Audrey bottom left (height 26), Stella on the rim at the right; tickets bottom.
- S11 globe room: the globe 80 percent of the width centred at (50, 44); the route list as a row of ribbons under it (two rows); Audrey bottom left, Stella bottom right, both 24 percent tall.
- S12 press: the poster 72 percent of the width at the top (y 6 to 66), the tool rail as a horizontal strip at 68 to 84 (tickets 72 px, scrolls by pages not by scroll), **Print** (84) centre bottom, Take back beside it, Audrey bottom left (height 22) beside the press roller.
- S13 grown-ups: the poster-framed cream sheet 88 percent wide, 80 percent high, with the hub scene behind; type 21 px; a close ticket bottom centre.

**S6 Letter and puzzle screens:** the scene S5 for the chapter behind a navy 30 percent halftone veil (so the board is the brightest thing), the play layout of 3.2, and the poster-framed board. The letter opens with a 500 ms unfold (a flap and a card sliding up).

**S7 Flight** (3.5 s, skippable): the chapter's sky as backdrop moving; Stella side view flying right to left at (52, 38), the basket with Audrey (goggles down, scarf streaming) under her; the target region of the map appears as a small framed inset in the lower right, the dotted route drawing itself with a stork-shaped marker; the flight line in a paper tag at the bottom. Portrait: same with the inset bottom centre.

**S8 Door** (the hello and ask scene): a doorway or garden gate of the place on the right (an Andean adobe door, a prairie farm gate, a coastal arched door, a Japanese sliding door and a stone step, a Senegalese compound gate, and so on, one drawn per place with 8 to 10 shapes), the child standing in or beside it at 34 percent of the height (glad when she says hello right), Audrey left at 30 percent, Stella perched on the gate or at the left top. The hello cards (three tickets) sit along the bottom; later the two question tickets. The postcard (a large 4:3 card with the child's two lines and the label) appears centre as the answer.

**S9 Rest** (veranda S3 at the chapter's hour, evening light for 5 and night for 6): Stella on the stand, the new label shining once, the chapter poster hanging; three equal tickets across the bottom.

**S10 Trunk** (close-up): the open trunk 80 percent wide, bottom centre, the lid back showing its labels; behind it the veranda blurred only by halftone veil; Audrey beside it, small hand on the lid (26 percent tall); Stella on the rim.

**S11 Globe room**: globe centre, 78 percent of the height; night palette; the route list (names on small ribbons) along the bottom; Stella and Audrey at each lower corner looking at it.

**S12 Poster Press**: a printing-shop interior in `hub`: poster on the bench (3:4), tool rail beside it (landscape: right column; portrait: a bottom row), the press roller above the bench; Audrey at the left bottom with ink on her hands (a small navy smudge on a glove, no clothing change).

**S13 Grown-ups** (a quiet card): a cream sheet in a poster frame over the hub scene; type Andika 21 px; one question, one thing to do, credits.

### 6.9 Motion

Everything slow and physical. Transforms and opacity only. At 60 fps on an iPad Air class device; each loop pauses on `document.hidden`; `prefers-reduced-motion` turns drifts, flaps and shimmer off (poses still change; transitions become 200 ms cross-fades).
- Ambient: clouds drift 8 to 20 px per second (three speeds); waves scroll a 24 px pattern in 9 s; gulls glide; lanterns sway 2 degrees on a 3.5 s sine; aurora stripes shift phase over 12 s; kites and tall grass flick; the globe turns 4 degrees per second; heat shimmer 0.5 Hz.
- Characters: Audrey breathes (2 px, 3.2 s) and blinks; her ponytail follows with a 120 ms lag. Stella shifts weight every 7 s, preens at random (once a minute), clatters when glad. Kids breathe.
- Pieces: lift, drag, seat and return use springs: stiffness 170, damping 22, mass 1, snap pull 180 ms.
- Ink: seating flashes the keyline plate 2 px off for 90 ms; printing a label runs the plates one at a time over 700 ms.
- **Transitions between scenes** (the "registration slide", 700 ms): the next scene's plates slide in one after another (paper, then each ink in print order) from 14 px offset with a 90 ms stagger while the old scene's key plate fades, ending registered. Reduced motion: 200 ms cross-fade. Letter open: 500 ms. Chapter change: the veranda window sky cross-fades to the new hour over 1.2 s.

### 6.10 Icon, favicon, manifest

- **Hub tile** (`meta.js` icon, 160 x 150, no text): a paper frame with a navy keyline, inside a small poster: ultramarine sky halftone to coral, a vermilion sun, a navy globe (diameter 70) with gold Africa and Europe and a cream dashed arc, a white stork crossing the sun; flat shadow offset (4, 5).
- **`public/favicon.svg`** and `scripts/make-icons.mjs` (currently draws the old wooden style; rewrite): 512 x 512 ultramarine `#274BA0` background with gold sunburst rays at 10 percent, a navy globe (62 percent of the width) with gold land and a cream orbit arc, a white stork silhouette with a vermilion bill across the upper left, a flat navy shadow; the maskable version keeps the globe and stork inside the 66 percent safe circle. Apple touch icon 180 from the same drawing.
- **`manifest.webmanifest`**: name "Shape of the World", short_name "World", description "Fly letters with a stork, and read the world like a map.", `background_color` `#14264A`, `theme_color` `#274BA0`. `index.html`: same theme-color, `<style>html, body { background: #14264A }`, the new description. README: one paragraph on the new game, the data scripts and the gate.

## 7. Sound spec

### 7.1 Principles

Everything goes through `withMix(audio, (ctx, dest, time) => ...)` from `src/sound.js` (never touch `src/audio.js`); every call is wrapped in try/catch and rate-limited by a per-name gap, as `tones.js` does today. Quiet: no single note above gain 0.05, the whole mix under 0.12, at most six voices at once. The game is fully playable with sound off, voice off, or both. Prefs: `voice`, `sound` (effects and music), `ambient` (the bed); each has an icon-plus-word ticket (the ambient bed follows `sound` and has its own switch in the grown-ups note). A sound never means failure: there is no buzzer, low-pass "wah" or descending run anywhere.

### 7.2 Voice

All lines are spoken by the narrator through `createSpeech(audio)` in `speech.js` (kept; `RESPELL` extended). Spoken: every story and instruction line, every letter line, every card (on its speaker), every near-miss note, hint lines, hellos (respelled), replies. A tap on any text or its speaker repeats it. A new line cancels the old one; lines are asked for from inside the `pointerdown` that wanted them (the iPad rule the old code already follows). `prepare()` the next likely lines (the hello respellings, the card lines, the two replies) when a door opens.

**Respelling.** The voice is English-only, so foreign words are given as respellings (only the voice sees them). Start from this list and run the Whisper sweep (9.4) on every line until each is heard right: Tromsø "Trom-suh"; Asunción "Ah-soon-see-on"; Paraguay "Para-gwai"; Bolivia "Bo-liv-ee-a"; Kenya "Ken-ya"; Tanzania "Tan-za-nee-a"; Senegal "Sen-eh-gall"; Mauritania "More-ih-tay-nee-a"; Kilimanjaro "Kil-ih-man-jar-oh"; Pilar "Pee-lar"; Wren "Wren"; Zawadi "Za-wah-dee"; Neema "Nee-ma"; Leif "Layf"; Aroha "Ah-ro-ha"; Lucía "Loo-see-a"; Tomás "To-mahs"; Sofía "So-fee-a"; Zainab "Zy-nab"; Haru "Ha-roo"; Fatou "Fa-too"; Quechua "Keh-chwa"; Guaraní "Gwa-ra-nee"; Gibraltar "Jih-brawl-ter"; Bosphorus "Bos-for-us"; Levant "Leh-vant"; cochineal "Kotch-ih-neel"; piñata "Pin-yah-ta"; sabar "Sah-bar"; mandazi "Man-dah-zee"; Pangaea "Pan-jee-a"; Maori "Mow-ree" (to rhyme with "how"); the nine greetings use the second field in `KIDS.hello` (Hola "Oh-la", Konnichiwa "Koh-nee-chee-wa", Jambo "Jahm-bo", Hei "Hay", Marhaba "Mar-ha-ba", Kia ora "Kee-ah or-ah", G'day "Guh-day", Salaam aleekum "Sa-lahm a-lay-koom", Howdy "How-dee"). The existing entries (Chile, Czechia, Illinois, Uruguay, ...) stay.

### 7.3 Effects (all synthesised; durations in ms; gains are peaks)

| Name | When | Recipe |
|---|---|---|
| `pluck` | pick up a piece, sticker, flag | triangle 523 to 587 Hz, 90 ms, 0.03 |
| `seat` | a piece or sticker settles | sine 196 to 131 Hz 60 ms 0.05 + a 20 ms noise tick (band-pass 1.2 kHz) + sine 294 Hz 140 ms 0.025 |
| `tick` | a card stamps a tick | two sines 880 and 1320 Hz, 220 ms decay, 0.03 |
| `aside` | something does not fit | sine 311 to 247 Hz, 130 ms, 0.02 (the existing `aside`) |
| `paper` | letters, envelopes, cards | band-pass noise 2 to 5 kHz, 160 ms, 0.02 |
| `print` | a label or poster is printed | 70 ms low-passed (700 Hz) noise thump + sine 110 to 70 Hz + paper rustle |
| `clatter` | Stella glad | six 18 ms clicks of noise at 2.5 kHz, 60 ms apart, 0.025 |
| `flap` | flight | band-pass noise 400 to 900 Hz swelling for 1.2 s with a 3 Hz tremolo, 0.03 |
| `knock` | a door | two sine thumps at 160 Hz, 60 ms each, 140 ms apart, 0.04 |
| `bell` | the door opens, the puzzle is done | sine 1318 Hz + 1975 Hz, 900 ms decay, 0.025 (a postal bell) |
| `warm` | a resting scene | the existing three-note chord (262, 330, 392 Hz) |
| `press` | tickets | the existing `press` thud, softer |

### 7.4 Chapter motifs and the ambient beds

A five-note motif (about 3 s) plays once when a chapter table is first entered in a sitting, each in its own timbre; the same notes slow and soften under the resting scene. Beds loop at gain 0.018 with 1.5 s fades, one at a time, stopped by the sound toggle and by `document.hidden`.

| Chapter | Motif (notes) and timbre | Bed |
|---|---|---|
| 1 | E4 G4 A4 G4 E4, kalimba (sine + triangle at 2x, fast decay) | surf: low-passed noise (600 Hz) with a 0.12 Hz swell, a buoy bell (sine 880 + 1760 Hz, 2 s decay, 0.01) every 9 to 14 s |
| 2 | D4 F4 G4 A4 G4, panpipe (sine + band-passed breath noise, 40 ms attack) | thin wind: band-pass 700 Hz Q 0.7 with a 0.07 Hz LFO; a panpipe note now and then |
| 3 | G3 D4 G4 F4 D4, plucked string (noise burst into a feedback delay, Karplus-Strong) | low wind; far thunder: 90 Hz low-passed noise rumble 2 s, 0.012, once every 25 to 50 s |
| 4 | A3 C4 D4 E4 D4, steel pan (sine + 2.76x partial) | surf and a soft cicada (sine 5.5 kHz amplitude-modulated at 90 Hz, 0.006) |
| 5 | E4 G#4 B4 C#5 B4, music box (sine with a bright 3x partial, tiny decay) | a warm hum and slow chimes among the lanterns |
| 6 | C4 E4 G4 B4 + a shimmer, celesta | a drone (sine 110 and 164.8 Hz, slow LFO) with sparse star chimes (sine 1760 Hz 1.5 s) |

Entrance and ending moments use `warm` and the chapter motif at half speed; the print of a trunk label uses `print` then `bell`.

## 8. Save schema and migration

Storage key stays `sparkle-games:shape-of-the-world`. The payload is versioned (`v: 2`). Everything read from storage goes through `sanitize(raw)`: unknown ids dropped, numbers clamped, types checked, no throw, no prototype keys (use `Map`/`Object.create(null)` for lookups).

### 8.1 The v2 payload

```js
{
  v: 2,
  chapter: 1,                    // 1..6, the chapter last visited; default 1
  puzzle: 'p1.1' | null,         // the puzzle last opened
  seenIntro: false,
  prefs: { voice: true, sound: true, ambient: true },
  done: {                        // finished puzzles, by id (p1.1 ... p6.3)
    'p4.1': { at: 1767225600, doors: ['KEN'], asked: { zawadi: ['home', 'day'] }, peeked: false }
  },
  stickers: ['AFRICA', 'OCEANIA', 'PACIFIC', 'PE', 'STELLA'],   // trunk labels in the order found (place, ocean, or STELLA)
  met: ['TX', 'FL'],             // places named in the old game, plus every door found (feeds the Press shapes and the globe pins)
  posters: [ { id, at, paper, ink, place, head, items: [] } ],   // max 24
  current: null | {              // the puzzle she is in the middle of
    id: 'p1.2',
    phase: 'work' | 'solved' | 'flight' | 'door',
    state: { /* by kind, below */ },
    door: null | { place: 'KEN', step: 'hello' | 'ask' | 'bye', helloOk: false, asked: [], short: false }
  },
  legacy: { stamps: [], journeys: [] }   // the old album, kept, never shown as a score
}
```
`current.state` by kind: inlay `{ seated: ['AFRICA'], oceans: ['PACIFIC'], pangaea: false }` (held pieces return to the tray on reload); bearing `{ at: { school: [0, 0] } }`; clue `{ card: 'a' | null, flags: { letter or 'main': 'OK' }, peeked: false, visited: ['KEN'] }`; route `{ chains: { fatou: ['PL', 'DE'] }, sel: 'fatou' }`; string `{ handle: [lon, lat], rot: [lon, lat] }`; tour `{ order: ['TRO'] }`. A sanitised `current` is dropped (set to null) if its puzzle id, kind or any id inside is unknown or malformed.

### 8.2 Sanitise rules (the gate sends two bad payloads; both are test fixtures)

- Not JSON, or not an object: fresh save. `{"v":99,"x":[1,` is not JSON: fresh.
- `v` missing or 1: migrate (8.3). `v` 2: sanitise field by field. `v` greater than 2 (a newer save): read the known fields the same way and ignore the rest; never write back a lower version than found (write v 2 only to a fresh or v1 payload; if `v > 2` keep playing in memory and do not overwrite storage).
- `{"v":2,"chapter":"zz","done":7,"progress":null}`: chapter not a number 1..6 becomes 1; `done` not an object becomes `{}`; `progress` is not a field and is ignored; the result is a valid fresh-looking save.
- `done[id]`: id must be a known puzzle id; `doors` must be a subset of that puzzle's `expect` list (or its assign values); `asked` a map of known kid ids to arrays from `['home','day']`.
- `stickers`: known label ids only, unique, at most 40. `met`: known place ids, unique. `posters`: at most 24, each validated (known place and ink, 0 <= x,y <= 1, scale and rotation clamped, at most 40 items).
- Time values are numbers in a sane range or dropped.

### 8.3 Migration from the current save (no `v`)

The current payload is `{ stamps, misses, seen, unlocked, journeys, got, players }`. Migration: `legacy = { stamps, journeys }` (known ids only, so nothing is lost); `met = unique(stamps, seen)` filtered to known place ids; everything else (`misses`, `unlocked`, `got`, `players`) is dropped; `seenIntro = false`; `stickers = []` (labels are earned in the new story); `done = {}`. With `done` empty and no `current`, a returning player sees **Begin** (not Continue), and the grown-ups note says that the old album's places were kept as shapes in the press and pins on the globe. After the first write the payload is v2. The old key is the same, so no second key exists to clean up.

### 8.4 New game

**New game** asks once (picture and voice: 2.10). On yes: write the current payload to `sparkle-games:shape-of-the-world:previous` (overwriting an older backup), then replace the main key with a fresh v2 (`prefs` kept, `posters` kept: her posters are hers). The play script proves the reset by `__sparkleTest.state().done` being empty and `Continue` gone.

### 8.5 Storage failures

`localStorage` can throw on read, write, or access. Wrap all of it in one `store` module (`get`, `set` return success flags, never throw); on failure keep an in-memory copy and keep playing; a small paper tag "Your trip is not being saved on this device" appears once in the grown-ups note only, never in play.

## 9. Module plan, tests, gate

### 9.1 Modules (vanilla JS + Vite, no new runtime dependency; remove `matter-js` and `kit/physics.js`)

```
src/main.js                      whenStyled(() => mount(root, { audio, onHome }))  (9.3)
src/ready.js, test/ready.test.js copied from sparkle-studio/shared/
src/games/shape-of-the-world/
  game.js              mount(): screen router, prefs, autosave, sparkleTest hook, resize observer, lifecycle (<= 400 lines)
  store.js             storage wrapper, sanitize, migrate, new game, backup           (replaces progress.js)
  content/
    puzzles.js         from docs/design-data/puzzles.mjs (unchanged)
    facts.js           from facts.mjs
    story.js           every line of 2.3 to 2.10 and the hint lines, keyed, with who speaks
    places.js          kept (118 rows + 5 new); chapters/journeys removed
    kids.js            KIDS, FRIENDS and look params (from puzzles.mjs)
    emblems.js         label emblem drawings (6.7)
  logic/
    geo.js             from geo.mjs        bearing.js from bearing.mjs        clues.js from clues.mjs
    route.js           graph and sea rule, chain building, goal checks
    tour.js            great-circle legs, bag, order checks
    placing.js         kept (judgeTap, regionFrame, placeFrame) trimmed
    hints.js           the ladder (3.6), pure: (puzzle, state, level) -> an action
    spring.js          critically damped spring (replaces settle.js and flight.js maths)
  art/
    paint.js           plates, wear tile, halftone, paper; the SVG/canvas to bitmap cache
    parts.js           sunburst, sea, cloud, mountain, terrace, lantern, aurora, ship, stars
    scenes.js          the six chapter scenes + title, veranda, press, door sets, in both layouts
    globe.js           drawGlobe (6.4), projection, great-circle arcs, hit tests
    characters.js      audrey(state), stella(state), kid(look, state), friend(id)
    ui.js              ticket, frame, letter, card, ribbon, label, stencil builders (6.5)
  view/
    title.js intro.js veranda.js mailbag.js chapter.js letter.js flight.js door.js rest.js
    trunk.js globe-room.js press.js grownups.js pause.js newgame.js
    play/ inlay.js bearing.js clue.js route.js string.js tour.js   one view per kind, one shared play shell (play.js)
  sound.js (tones)     effects and beds (7)       speech.js   kept, extended
  meta.js              the 160x150 tile (6.10)
  game.css             tokens from 6.2, --u layout, tickets, frames; remove the old 1,754 lines
  data/atlas.json      unchanged        data/globe.json   new (9.2)
scripts/build-atlas.mjs   adds globe.json and the five new places' shapes check   scripts/make-icons.mjs  rewritten   scripts/play.mjs  new (9.5)
docs/DESIGN.md, docs/design-data/   keep; the verifier runs in `npm test`
```
Keep each file under about 500 lines. Delete: `passport.js`, `piece.js`, `scenery.js`, `postcards.js`, `journeys.js`, `questions.js`, `settle.js`, `flight.js`, `map-view.js` and `atlas-view.js` (their useful parts move into `art/` and `logic/`), `tones.js` (becomes `sound.js` of the game), `src/kit/wood.js` and `physics.js`.

### 9.2 Data scripts

- `scripts/build-atlas.mjs`: keep everything; add (a) `data/globe.json` = `{ land: [[[lon, lat], ...], ...] }` from `world-atlas/land-110m.json` simplified with Douglas-Peucker at 0.4 degree, 5 decimals trimmed to 1; (b) a check that the six new ids (KEN 404, SDN 729, LBY 434, BOL 068, SEN 686, FIN 246) exist in `atlas.world.shapes`; (c) add the two projection fits to the output (`atlas.world.fit = { k: 174.65227693064648, tx: 480, ty: 285.4195488858523 }`, `atlas.continents.fit = { k: 172.78748238889148, tx: 480, ty: 246.22872536816072 }`) so `geo.js` can read them instead of hard-coding. Run `npm run atlas`, commit the data.
- `places.js`: add rows for the five new places, with fact and clue lines in the old style. `CHAPTERS`, `JOURNEYS`, `TWIN_OF` and `FAMILIES` go.

### 9.3 Start guard (binding)

```js
// src/main.js
import './style.css';
import { whenStyled } from './ready.js';
import { mount } from './games/shape-of-the-world/game.js';
import { installGuards } from './guards.js';
import { registerServiceWorker } from './pwa.js';
import { createAudio } from './sound.js';
import { installVoiceInput } from './voice/system.js';
const root = document.querySelector('#app');
const audio = createAudio();
installVoiceInput(); installGuards(); registerServiceWorker();
const onHome = () => { window.location.href = 'https://sparkle-games.vercel.app'; };
whenStyled(() => mount(root, { audio, onHome }));
```
`game.js` observes the stage with a `ResizeObserver` and re-lays out from that, never only from `window` resize. Layout sizes come from CSS (`--u: min(calc(100vw / 1024), calc(100dvh / 768))` in landscape, the portrait pair in `@media (orientation: portrait)`), so a late stylesheet cannot leave a scene mis-measured.

### 9.4 Test plan (`npm test`, node:test)

Keep and adapt: `press`, `kit-motion`, `kit-touch`, `audio-session`, all `voice-*`, `ready`. Rewrite or add:
1. `design-data.test.js`: spawn `node docs/design-data/verify.mjs` and `node docs/design-data/topo-check.mjs` and assert exit code 0 (solvability of every puzzle, counts, card fairness, route shortcuts, tour margins). This is the solvability test the bible asks for. If `places.js` moves, update the one import path at the top of `verify.mjs`.
2. `bearing.test.js`, `clues.test.js`, `geo.test.js` (projection against known d3 numbers, `invert`, great-circle distances London-Tokyo 9,559 km, zones), `route.test.js` (sea rule, narrow crossings, chain building), `tour.test.js` (bag arithmetic, ordering), `spring.test.js` (settles, no overshoot beyond 8 percent), `hints.test.js` (every kind, every level returns a legal action that never breaks a rule; step 3 repeated solves the puzzle).
3. `store.test.js`: sanitise fixtures: `{}`, a real v1 payload with stamps and misses, the gate's two payloads (`'{"v":99,"x":[1,'` is invalid JSON; `'{"v":2,"chapter":"zz","done":7,"progress":null}'`), v2 with unknown puzzle ids, doors not in `expect`, 10,000-element arrays, `__proto__` keys, storage that throws on get and on set, `v: 7`; migration keeps `met` and `legacy`; new game archives to `:previous` and keeps posters and prefs.
4. `content.test.js`: every place id unique and its geo exists in the atlas; every string in `story.js`, the data file and the hint table is 12 words or fewer unless marked long (replies and near-misses up to 14), has no ellipsis, no emoji; every KIDS hello respelling exists; every puzzle id referenced exists; no line contains "wrong" or "oops".
5. `speech.test.js` keeps the Whisper sweep method as a documented manual script (`scripts/voice/`): render every spoken line with the narrator and transcribe; fix `RESPELL` until each is heard correctly (the old comment records the method and results).
6. `a11y.test.js` (jsdom-free string checks on the builders): every ticket has an aria-label and a visible word; every image has `alt=""` or a label; `aria-live="polite"` on the story line.
7. `art.test.js`: `paintScene` is deterministic (same spec gives the same bytes), every ink hex is in the palette table, no `filter` or `blur` appears in any string (flat shadows only), contrast ratios of the text token pairs are at least 4.5.
Delete the tests for removed code (see 1).

### 9.5 `window.__sparkleTest` and `scripts/play.mjs`

`window.__sparkleTest` is installed by `mount()` in every build (not only dev). It reads state and measures the DOM; it never writes or changes play.

```js
window.__sparkleTest = {
  state() { return { screen, chapter, puzzleId, kind, phase, done: [...], stickers: [...], hasSave, seated: [...], placed: {...}, canFly, canPost, door: {...} | null, vw, vh }; },
  rects() { return { begin, continue_: , newGame, newYes, newNo, skip, next, help, fly, wave, post, ask: {home, day}, hello: [..3 rects], letters: { 'p1.1': rect }, chapters: { 1: rect }, back, home }; }, // CSS px, centres included
  solution() { /* steps for the CURRENT puzzle, in CSS px: */ },
  longest() { return { letter, card, nearMiss, reply, ticketWord } },   // strings and their measured widths vs their holders
};
```
`solution()` returns an array of steps the play script performs with real pointer input: inlay `{ drag: [[x1, y1], [x2, y2]] }` for each piece (tray centre to hole centre); bearing `{ drag }` from the tray sticker to the cell centre, in the order that never breaks a sentence; clue `{ tap: [x, y] }` on the first valid door (and for assign puzzles one per letter with `{ tap: letterCard }` before it); route `{ tap }` per perch along the stored route, plus `{ tap: goalCard }` to switch; string `{ drag }` from the bead to the stored handle; tour `{ tap }` per pin in the stored order. In chapter 1, when `canPost` is true the script taps `rects().post`. Elsewhere, when `canFly` is true it taps `rects().fly`, then (skip flight) `skip`, then `hello[door.trueIndex]`, `ask.home`, `wave`.

```js
// scripts/play.mjs  (the gate calls play({ page, shot, reload, assert, tap, drag, viewport, browser }))
export async function play({ page, shot, reload, assert, tap, drag }) {
  const T = (fn, ...a) => page.evaluate((f, ...x) => window.__sparkleTest[f](...x), fn, ...a);
  const at = async (name) => { const r = (await T('rects')); const rect = name.split('.').reduce((o, k) => o?.[k], r); assert(rect, `no ${name}`); return [rect.cx, rect.cy]; };
  const press = async (name) => { await tap(...(await at(name))); await page.waitForTimeout(450); };
  const finishDoor = async () => { await press('skip'); await press(`hello.${(await T('state')).door.trueIndex}`); await press('ask.home'); await press('wave'); };
  const solve = async () => { for (const s of await T('solution')) { if (s.drag) await drag(...s.drag[0], ...s.drag[1]); else await tap(...s.tap); await page.waitForTimeout(250); } };
  let solved = 0;
  await shot('title'); await press('begin');
  for (let i = 0; i < 4; i += 1) await press('next');               // intro (or: press('skip'))
  await press('letters'); await press('chapters.1'); await press('letters.p1.1');
  await solve(); assert((await T('state')).canPost, 'p1.1 not solved'); await shot('p1.1-solved');
  await press('post'); solved += 1; /* chapter 1 has no door: Post it prints the labels */
  await press('letters.p1.2');
  const first = (await T('solution'))[0]; await drag(...first.drag[0], ...first.drag[1]);   // one piece, then reload
  await page.waitForTimeout(300); await reload();
  await press('continue'); assert((await T('state')).puzzleId === 'p1.2' && (await T('state')).seated.length === 4, 'puzzle not restored');
  const continued = true;
  await solve(); await press('post'); solved += 1; await shot('p1.2-done');
  await press('back'); await press('back'); await press('chapters.2'); await press('letters.p2.1');
  await solve(); await press('fly'); await finishDoor(); solved += 1; await shot('p2.1-door');
  await reload(); await press('newGame'); await press('newYes');
  assert((await T('state')).done.length === 0, 'new game did not reset');
  return { solved, continued, reset: true };
}
```
(The engineer adapts names to the real rects; the contract with the gate is only the return value and that the script never taps Home, because Home leaves the page for the hub.)

### 9.6 Gate notes (I read `sparkle-studio/qa/gate.mjs`; I did not edit it)

- **Layout check** counts a page that scrolls as a failure and `button,[role=button],a[href]` under 60 x 60 as warnings. Keep every ticket 64 or more; no scrolling anywhere; modal layers use `position: fixed; inset: 0` inside the stage.
- **Late-stylesheet check** compares the sizes of the first 80 `button, [role=button], canvas, svg` elements with CSS delayed 500 ms. So: the title DOM must be deterministic (no random count of decorative svgs), the globe canvas size comes from CSS (`--u`), not from a JS measurement at load; use `whenStyled`.
- **Broken-storage check** reads every `'sparkle-...'` string literal under `src/games/shape-of-the-world` as a storage key and writes the two bad payloads into each. So keep the literals `sparkle-games:shape-of-the-world` and `...:previous` as plain string literals and nothing else starting with `sparkle-`. Both payloads must leave the app mounted (innerHTML over 100 chars).
- **External requests** fail the gate: no `https://` in anything fetched. The hub URL only appears in `onHome`, which the script must not tap.
- **Offline** needs every `REQUIRED` path in the service worker to exist in `dist` (the three fonts, plus `/assets/*` stamped by `stamp-sw.mjs`, including `globe` and `atlas` JSON).
- The voice model requests (`.onnx`, `.wasm`) are aborted by the gate and must not throw (they already degrade to the system voice).
- One observation: the gate's "Continue was not proven" depends on the play script, not on the page; `scripts/play.mjs` is therefore part of the deliverable and part of the commit plan.

### 9.7 Commit plan (the owner's rule: commit very regularly; each commit builds)

About 80 commits, in this order (each is a real finished step; do not pad):
1. Foundations: copy `ready.js` and its test; start through `whenStyled`; fonts and licences in; sw.js REQUIRED; tokens and `--u` layout; `store.js` with fixtures; `geo.js`, `bearing.js`, `clues.js` and the data files with the verifier as a test; delete matter-js; delete the old views (a "gutted" game that shows only the title) so every later commit builds.
2. Art kit: wear tile; paper; plates and multiply composite; halftone; flat shadow; sunburst; sea; cloud; mountain; terrace; lantern; aurora; stars; ship; each with a screenshot check (one commit each).
3. UI kit: ticket; frame; letter; card; ribbon; label; stencil; Home and Help.
4. Characters: Audrey (idle, then one commit per other state), Stella (idle, then each state), the kid builder and the eight outfits, the friends' stamps.
5. Scenes and layouts: title (both orientations), intro, veranda, mailbag, six chapter scenes (one commit each), door scenes, flight.
6. Play shell, then one commit per kind: inlay (with ocean ribbons), bearing, clue (cards and stencils, flag and ticks, fragment, sealed letter, assignment), route, globe, string, tour.
7. Flow: letter, door (hello, ask, goodbye), another door, resting scenes, pause, ending, new game dialog, grown-ups note.
8. Keeping: trunk and labels (one commit per shape family), globe room with routes, Poster Press (shapes, inks, stamps, words, print, drawer, wall).
9. Sound: effects, motifs, beds, respellings and the Whisper sweep results.
10. Polish passes (at least four look-and-improve rounds, each a few commits): screenshots at 1024x768, 768x1024, 1366x1024, 744x1133 and 390x844; fix every overlap, clipped label, small target; the longest line of the game in every holder; reduced-motion pass.
11. Gate: `scripts/play.mjs`, `__sparkleTest`, icons and manifest, README, the full gate until `GATE PASS`.

### 9.8 Definition of done (checklist for the builder)

- [ ] `npm test` and `npm run build` pass; JS under 900 kB (the old build was 277 kB; the art code will add some); no new runtime dependency.
- [ ] All 18 puzzles playable and restorable mid-puzzle; hints reach "show me" on all six kinds; every near-miss note reachable.
- [ ] Title: Begin / Continue / New game / Grown-ups; the title name is lettered into the art; Audrey 30 percent of the height.
- [ ] Every chapter has its own scene and light; four look-and-improve rounds in the commit log.
- [ ] Every control has an icon and a word, 64 px or more, with room around its label at all five viewports; the longest line fits every holder (the play script asserts it).
- [ ] No red, no buzzer, no count, no timer under pressure, no lock, no streak, no auto-advance; the pause appears once.
- [ ] Reload mid-puzzle restores; storage that throws does not stop play; both gate payloads survive.
- [ ] `public/favicon.svg`, icons, manifest, theme-color, index.html background and description, `meta.js` tile, README updated; no use of Fredoka left; every `REQUIRED` path exists in `dist`.
- [ ] `docs/DESIGN.md` left in place; the verifier and `topo-check` run in tests.

### 9.9 Grown-ups note (final copy; long-press the title or the small Grown-ups ticket)

**What this teaches.** Reading maps and a globe: the shapes of continents, seas, states and countries; compass words and why north is not always up; neighbours; the hot belt, the polar circles and why the seasons flip south of the equator; languages and a first word in nine of them; why the shortest way round a ball is curved; and why storks go round the sea. It also practises listening and respect: copying how someone says hello, asking before assuming, and mending a mistake.
**A question to talk about.** "Stella flies round the sea instead of over it. What would you do if you could not fly over the water?"
**One thing to do away from the screen.** Find north with a compass, or with the sun at noon, and draw a map of one room with a compass rose on it. Then give it to someone and ask them to find the treasure using only compass words.
**Credits.** Map shapes: Natural Earth and the U.S. Census Bureau (both public domain). Fonts: League Gothic and Andika (SIL Open Font Licence). The voices are made by a computer (Supertonic 3) (use `VOICE_CREDIT`). Facts were checked against standard references; if you find one that is wrong, tell us.
**Your old album.** If this device played the first version, the places it learned are kept as shapes in the Poster Press and pins on the globe.


## 10. Build notes: where the build departs from this spec, and why

Written by the engineer after building and playing every chapter. Where this section disagrees with the text above, this section is what the game does.

**Spec flaws found and fixed in the text above.** The p6.1 lines printed "undefined km" and "+NaN%" (the true numbers are now in place: 9,559 km, 10,968 km, 30,471 km, 14.7 percent). The overview table said 3 loops fit the tour's bag; the verifier says 4. Six new places are needed, not five. In the clue-type table the "no sea" ring sat on the fjords row. The verifier's "new id collides" check was inverted once the six rows exist (it now checks that they exist with the right shape).

**Commit trailer.** The task text asked for "Claude Opus 5.6"; the session's attribution reminder names "Claude Sonnet 5.5". The reminder outranks computed task text, so every commit carries the reminder's line (as decision 11 above already said). The studio can rewrite it.

**Layout decisions (all five viewports).**
- Clue cards live in the tray strip beside the map in landscape (cards plus the brass flag), and in the letter row in portrait. A right column with the letter and three 24 px cards could not hold the cards and also leave Audrey 230 px and Stella 260 px of height. Cards use 19 to 22 px text; every card has its speaker (48 px in the strip).
- The letter unfolds, is read aloud, and folds down to its stamp and name as soon as she touches the board or tray, or whenever its full height would meet the figures. Tapping the stamp opens it again; the speaker always reads it. The letter lines are never lost, only folded.
- Take back is a square 88 px tool with a caption beside the tray (a full ticket did not fit next to seven tray pieces in portrait). Tray pieces are sized to fit the strip (66 to 140 px on the longest side) rather than always 96 or more, so p1.3's seven pieces fit in portrait. A piece grows to board scale the moment it is carried.
- The door's postcard and the mend scene sit in the top zone so no face is covered; Stella's lines in play appear as a paper tag at the bottom of the board.
- Plain play screens use a "play composition" of each chapter scene (the sun moved to the top band beside the title ribbon) so the sun is never under a panel.

**Interaction decisions.**
- Drops are judged at the centre of the carried thing, which rides above the fingertip (lift = 0.6 x its height + 20 px, at most 56 px). `scripts/play.mjs` and `window.__sparkleTest.solution()` aim with that lift, like a child watching the piece.
- A tap on a place on a clue map tries that door (the flag drops, ticks appear); a name tag lifts and speaks the name each time.
- The sealed letter's two tickets sit on a small envelope card over the board before anything else can be done; Keep it closed and Peek inside are equal and both lead to the door. After a peek the door scene opens with the mend scene (tape the flap by dragging or tap-tap, then Say sorry); after keeping it closed Wren thanks her for waiting.
- The Poster Press resizes and turns items with Bigger, Smaller, Turn and Remove tickets (tap-based, always available) instead of pinch or two-finger twist.
- Pointer ghost-click guard: a screen ignores new fingers for 250 ms after it opens (`hushPointers`), so the script waits after each screen change.

**Art decisions.**
- Ticket inks are deeper than the poster inks so paper-white text reaches 4.5:1: vermilion tickets are `#C93A1E`, teal tickets `#15737A`. All other palette values are as in 6.2.
- `art/paint.js` does the screen printing (multiply plates, wear tile, misregistration, halftone). Every object in front of a sky or sea is knocked out of the plates behind it, so inks overprint only where the design wants a mix (an unwanted overprint turns olive or brown at once).
- Characters are SVG strings (one builder for Audrey and all children; Stella has her own), so poses are real poses and heads are never covered.
- Chapter scenes have two compositions each (full, and play with the sun in the top band) in both orientations.

**Module plan as built.** `view/` holds one file per group of screens (`title`, `play` and `play/<kind>`, `flight`, `door`, `flow` with intro, veranda, mailbag, chapter table and rest, `keep` with trunk and globe room, `press`, `dialogs`); `logic/doors.js`, `logic/stencils.js`, `logic/route.js` and `logic/places-ll.js` were added; `art/` gained `characters.js`, `doors.js`, `emblems.js`, `globe.js`, `icons.js`, `icons-map.js`, `poster.js`, `scenes/` and `ui.js`. Tests: `store`, `logic`, `content`, `art`, `design-data` plus the kept press, touch, motion, audio and voice tests.

**Facts: what has and has not been checked.** The verifier proves the puzzles, `topo-check` proves the state neighbours, and three facts were looked up while designing (Sudan's pyramids, Tromso's polar night and midnight sun, Poland's storks). **The 36 reply lines and the remaining facts have not been independently re-checked.** The seven the designer was least sure of (one kiss in Chile, mandazi for breakfast, dinner at nine in Spain, Bogota closing big streets on Sundays, Mexican chocolate before bars, storks passing over Dar es Salaam, the sabar drum) are written in plain, widely reported terms; a grown-up should check them before release.

**Later build notes.**
- The gate also plays once with prefers-reduced-motion set; all 18 puzzles were replayed in reduced motion (transitions become short cross-fades, loops stop, the flight lasts 0.6 s).
- On a phone (390 x 844) Audrey and Stella are round busts at the two ends of the caption strip while a puzzle is played (the tray takes the full width and the pieces and stickers need it); the full figures are back in every door, chapter table, rest and title scene. Rules and cards use 16 to 17 px there. From 744 px wide up, every screen passes the layout audit (no overlapping controls, no clipped text, every control at least 60 px, no type under 15 px).
- The Fly or Post ticket has a slot of its own: once a puzzle is solved the letter folds up to its head (after the ticks have been seen, 0.9 s) and the ticket fades in right under it, in the letter's column. It is never over the tray, the cards or the stops (`play.mjs` checks the overlap).
- Two screens use a 15 to 17 px reading size where the bible asks for 24: the clue cards in the tray strip (20 px) and the grown-ups note (16 to 17 px, by design a grown-ups page). Everything a child must read, the letter lines and the near-miss and reply lines, is 24 px or more where the holder allows.

## Round 1 review: what changed and why (kept true to the build)

- **Stella's line has its own strip.** `computeLayout` returns `caption`: beside the title in the header (landscape) or a band above the board (portrait, phone). `ctx.say` centres the line in it; door lines sit over the speaker's head with a tail. A layout test and `scripts/play.mjs` check the bubble never meets the board.
- **Clue cards.** Landscape clue puzzles use layout mode `rows`: a shorter board and a tray of three full-width card rows. Portrait lets bearing letters have a shorter tray (205 px). `play.mjs` checks no card, letter line, rule card, plaque or caption is clipped.
- **Saves and timers.** A save taken in flight or at the door resumes at the door (`door.step` `bye` finishes the leaving; `chapterBefore` is saved so a reload between doors keeps the chapter's ending). Screen timers go through `ctx.later` and die with the screen. Post cannot fire twice; Back during the wait goes on at once. Drags are cancelled if the element is rebuilt or the pointer is lost.
- **Stella** is one grouped silhouette: wing hinged on the shoulder (white coverts over black flight feathers), a beating wing in flight (CSS), breathing and a swaying neck at rest.
- **What she made.** The veranda wall hangs finished chapters' posters and printed posters, a world map, string lights (one lit bulb per posted letter), her labels on the trunk and her routes on the globe. The rest scene hangs the chapter's poster with its line on a plaque; Stay and look clears the tickets.
- **Trunk, globe room, mailbag, chapter table, door, dialogs, press** were recomposed (see the commit log). The globe puzzles show a turn cue and Help turns the globe; the route puzzle enlarges only the perches she can try next.
- **Skipped on purpose.** Tapping open sea next to a door still counts as a try (the slop is deliberate for small states). The phone play screen still hides the figures to leave room. Halftone is still on every sky.

## Round 2 review: what changed and why (kept true to the build)

**Art**
- **Stella is redrawn** (`art/stork.js`). A wing is built from separate feathers in its own frame: six black fingers fanned at the tip, black secondaries along the trailing edge, white coverts laid over the root, a pale shade plane. Perched she folds it (fan 0.16); in flight it opens in three frames (up, level, down: three groups, CSS steps through them, reduced motion shows the level one) with a paler far wing behind. Long S-curved neck, trailing legs, tail feathers, a belly plate and a harness. One head (`head()`) is used in every pose, so its size never changes. The sleeping pose tucks the head over the folded wing. In `flight.js` the basket hangs from two straps drawn inside the stork's own picture (`straps` option), so they join her body.
- **The thundercloud** is a stack of round heaps (back to front), each with a mid-blue body, a navy crescent and a small lit cream lens, under one flat rounded base; no rectangle, no mud.
- **New scene `arctic`** (a fjord under the midnight sun, a red hut) for Norway, Finland, Sweden, Russia, Iceland, Greenland and Canada. `view/scene-for.js` `DOOR_SCENE` picks the picture for a door by place (harbour for AU, NZ, JP; hills for CL, PE, BOL, AR; palms for the African coast and Egypt); anywhere else keeps the chapter's own.
- **Play screens.** The board is a printed panel: heavy navy keyline, cream mat, a bold flat ground ink by chapter (`--ground`), a halftone screen; the tray is wood-grain with plank lines. Maps draw their sea in cerulean.
- **Chapter openings** each rest their three letters on a different thing (`view/chapter-props.js`): harbour rail, pinned adobe wall, prairie fence, beach towel, lantern strings (the letters sway), a night basket. A finished letter wears a postmark and a gold tick. The title starts right of the Back ticket and shrinks to fit.
- **Intro** has four different pictures (the scene is zoomed by `transform` per panel: wide dawn, close on the wet satchel with drips, the two of them, the pier); Audrey is one size and both stand on the planks; the tickets sit under the caption.
- **Title.** The globe sits clear of the Continue ticket; Audrey waves up at the stork. **Press posters** print on a solid ink ground with a halftone screen.
- **Characters.** Audrey's reading pose has open eyes cast down (round pupils, lids half down). Fatou, Neema and Zawadi are different silhouettes (pink tunic and plait with a drum; ochre jacket and bun with maize; pale blue with puffs and a football).

**Layout**
- **Caption band.** Landscape play: Stella's line sits in a band under the button row, over the board's width; the title banner stays in the button row. Tall layouts: the strip under the buttons, and the banner steps aside while a line shows. Doors: every line sits in the top band with the speaker's name (never over a face, a roof or a tail). The ending's line sits above the five windows.
- **Action slot.** See the later build note above.
- **Route puzzle (p6.2)** has a camera: the map frames Stella and the perches she can try (never narrower than 28 degrees, 20 on a phone), and moves with her; strokes are non-scaling; a goal out of view is a face and name pinned to the board's edge with an arrow.
- **Globe boards** keep 24 px round the globe and a footer for the turn cue; portrait pins that would overlap are pushed apart on leader lines (also in the globe room).
- **Ocean ribbons (p1.3)** are two-line ribbons at fixed anchors (`lab` in the data), clamped inside the frame; the five unplaced ribbons wait in a 3+2 grid. The compass rose (p2.x) has its own gutter and an upright N.
- **Figures.** Portrait bands are 240 px, so Audrey is about 240 px in 768 x 1024.
- **Press.** Four square item tools in one row, the pager on its own row, the panel stops above the action row.

**Play and logic**
- **Pools are wide** from p3.2 on (8 to 18 places), so trying every place costs more than reading the cards. The verifier still proves that each card is needed. Utah, Wyoming, Montana and Arizona have neighbour and border rows; `topo-check` still passes.
- **Stella's first label** is added the moment the veranda opens, not by a timer. **New game** replays the opening and puts the old trip in a drawer; the grown-ups note shows **Old trip back** when one is there (it swaps the two, so neither is lost).
- **One Sound switch** (voice, sounds and bed together) is the same word and icon on every screen; the grown-ups note has Music on/off.
- **Hello at the door** is heard first; the bubble says "Listen!" while the voice is on (the written hello comes with the card or when the voice is off). The mend step has a roll of tape, a pointing cue, a spoken instruction and Stella's offer to do it with her after 12 s.
- **Press drag** redraws only the poster once per frame and the shape stays above the headline.
- **Skipped as not true:** none. Not done: the veranda window still shows the same dawn sea in every chapter (the rest scene hangs the chapter's poster there instead), and a dropped piece on empty sea still returns to the tray at once.

**Bearing boards (p2.x) are printed village maps.** Under the squares: furrowed fields in two inks (olive and wheat, checkered), a river through the bridge's square (across the map when there is no bridge), a dashed road crossing it, a thin printed grid. The compass rose has its own gutter to the right of the grid, at least 120 px (84 on a phone), with an upright N whatever way the rose is turned. The house's chimney smoke rises from wherever the house stands.

**Still not done (honest list).** The veranda wall has no cork board or clock; the portrait title has no foreground crate or ropes; in the portrait resting scene Audrey still stands partly behind the globe's base; p4.2 and p4.3 are framed on the whole world, so Norway and Sweden have small tap shapes and rely on their town pins (the other clue pools stay in one region, so the frame stays tight); p4.2's pool is eight places because a wider one would make Norway, Sweden and Finland a cluster of pins.
