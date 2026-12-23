# Shape of the World

A game for a bright five-year-old and a grown-up beside her. Audrey and Stella, a post stork, fly letters to children across the world. The post office's address book fell in the sea, so every letter carries only clues, and every clue is a way of reading a map: the shape of a place, a compass word, a neighbour, the hot belt, the Arctic Circle, a river, a sea, a hello in another language. Eighteen designed puzzles in six chapters, from fitting the seven continents into a puzzle map to finding the shortest string over a globe and planning a thank-you tour. What she finds becomes a trunk covered in luggage labels and a globe with every flight she flew; the Poster Press (free play) prints her own travel posters.

The look is a golden-age travel poster: flat inks laid plate by plate with a little misregistration, halftone skies, one light, one headline. Everything is drawn in code (canvas 2D and SVG); the only files are two bundled open fonts (League Gothic, Andika).

Design, data and acceptance rules: `docs/DESIGN.md` and `docs/design-data/`.

```
npm install
npm run dev          # vite on :5173
npm test             # saves, solvability of all 18 puzzles, logic, content wording, art rules
npm run build        # builds dist/ and stamps the service worker
npm run atlas        # rebuilds data/atlas.json and data/globe.json from the map packages
npm run icons        # rewrites the PNG icons
node ../sparkle-studio/qa/gate.mjs shape-of-the-world   # the full acceptance gate (needs a fresh build)
```

`scripts/play.mjs` is the gate's play script: it plays the opening, the first two letters (with a reload in the middle of one), a flight, a door and a new game through real pointer input, reading what to do from `window.__sparkleTest`.

Map shapes: Natural Earth and the U.S. Census Bureau (public domain). Fonts: SIL Open Font Licence.
