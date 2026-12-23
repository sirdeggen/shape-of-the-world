// The 18 designed puzzles of Shape of the World. Canonical data: copy into src/games/shape-of-the-world/content/.
// kinds: inlay (shape into hole) | bearing (compass placement) | clue (cards, stencils, ticks)
//        route (stork stepping stones) | string (globe string) | tour (round trip, snack bag)
// `from` writes the letter (a friend from src/cast.js, or a child met earlier); `to` is who answers.

export const CONTINENTS = ['AFRICA', 'ASIA', 'EUROPE', 'N-AMERICA', 'S-AMERICA', 'OCEANIA', 'ANTARCTICA'];
export const GEO = { AFRICA: 'africa', ASIA: 'asia', EUROPE: 'europe', 'N-AMERICA': 'namerica', 'S-AMERICA': 'samerica', OCEANIA: 'oceania', ANTARCTICA: 'antarctica' };

export const CHAPTERS = [
  { id: 1, key: 'pieces', name: 'The Big Pieces', scene: 'harbour-dawn', time: 'dawn', ink: 'dawn' },
  { id: 2, key: 'compass', name: 'North, South, East, West', scene: 'andes-morning', time: 'late morning', ink: 'andes' },
  { id: 3, key: 'states', name: 'The Fifty Doors', scene: 'prairie-storm', time: 'afternoon', ink: 'prairie' },
  { id: 4, key: 'climate', name: 'Hot, Cold and In Between', scene: 'coast-noon', time: 'noon', ink: 'noon' },
  { id: 5, key: 'hello', name: 'Say Hello', scene: 'lantern-dusk', time: 'dusk', ink: 'dusk' },
  { id: 6, key: 'round', name: 'The Round World', scene: 'night-flight', time: 'night', ink: 'night' },
];

/** New place ids (the old ones in places.js stay): KEN SDN LBY BOL SEN. Never reuse CO (Colorado), SD (South Dakota). */
export const NEW_PLACES = { KEN: ['404', 'world'], SDN: ['729', 'world'], LBY: ['434', 'world'], BOL: ['068', 'world'], SEN: ['686', 'world'], FIN: ['246', 'world'] };

/**
 * Children who answer letters. look: skin 1 (lightest) to 6, hair, hair style, outfit family, one prop.
 * hello: [as written, as the voice says it]. Everyone is fully dressed for the place (see art spec).
 */
export const KIDS = {
  pilar: { name: 'Pilar', pron: 'she', place: 'PE', town: 'a village in the Andes', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 4, hair: '#1B1512', style: 'braids', outfit: 'andes', prop: 'chullo' } },
  wyatt: { name: 'Wyatt', pron: 'he', place: 'OK', town: 'a town in Oklahoma', hello: ['Howdy!', 'How-dee'], tongue: 'English', look: { skin: 2, hair: '#8A5A2B', style: 'short', outfit: 'prairie', prop: 'hat' } },
  ruby: { name: 'Ruby', pron: 'she', place: 'IA', town: 'a farm in Iowa', hello: ['Hi!', 'Hi'], tongue: 'English', look: { skin: 1, hair: '#B5532A', style: 'pigtails', outfit: 'prairie', prop: 'corn' } },
  wes: { name: 'Wes', pron: 'he', place: 'WA', town: 'a town in Washington', hello: ['Hi!', 'Hi'], tongue: 'English', look: { skin: 3, hair: '#2A1D17', style: 'short', outfit: 'rain', prop: 'envelope' } },
  wren: { name: 'Wren', pron: 'she', place: 'OR', town: 'a town in Oregon', hello: ['Hi!', 'Hi'], tongue: 'English', look: { skin: 2, hair: '#C79A4A', style: 'bun', outfit: 'rain', prop: 'boots' } },
  zawadi: { name: 'Zawadi', pron: 'she', place: 'KEN', town: 'Mombasa, by the sea', hello: ['Jambo!', 'Jahm-bo'], tongue: 'Swahili', look: { skin: 6, hair: '#14100E', style: 'puffs', outfit: 'coast', prop: 'sunhat' } },
  neema: { name: 'Neema', pron: 'she', place: 'TZ', town: 'Dar es Salaam, by the sea', hello: ['Jambo!', 'Jahm-bo'], tongue: 'Swahili', look: { skin: 5, hair: '#120E0C', style: 'braids', outfit: 'coast', prop: 'sunhat' } },
  leif: { name: 'Leif', pron: 'he', place: 'NO', town: 'Tromsø, far in the north', hello: ['Hei!', 'Hay'], tongue: 'Norwegian', look: { skin: 1, hair: '#E4C77A', style: 'short', outfit: 'arctic', prop: 'skis' } },
  jack: { name: 'Jack', pron: 'he', place: 'AU', town: 'Sydney, by the harbour', hello: ["G'day!", 'Guh-day'], tongue: 'English', look: { skin: 2, hair: '#9A6B34', style: 'short', outfit: 'beach', prop: 'sunhat' } },
  aroha: { name: 'Aroha', pron: 'she', place: 'NZ', town: 'Wellington, by the sea', hello: ['Kia ora!', 'Kee-ah or-ah'], tongue: 'Maori', look: { skin: 4, hair: '#1A1411', style: 'long', outfit: 'beach', prop: 'sunhat' } },
  lucia: { name: 'Lucía', pron: 'she', place: 'CL', town: 'Santiago, below the mountains', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 3, hair: '#3B2418', style: 'ponytail-low', outfit: 'beach', prop: 'sunhat' } },
  tomas: { name: 'Tomás', pron: 'he', place: 'BOL', town: 'La Paz, high in the mountains', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 4, hair: '#17120F', style: 'short', outfit: 'andes', prop: 'football' } },
  zainab: { name: 'Zainab', pron: 'she', place: 'EG', town: 'a town beside the Nile', hello: ['Marhaba!', 'Mar-ha-ba'], tongue: 'Arabic', look: { skin: 3, hair: '#1B1512', style: 'plait', outfit: 'warm', prop: 'bread' } },
  sofia: { name: 'Sofía', pron: 'she', place: 'MX', town: 'Mexico City', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 3, hair: '#2A1B14', style: 'plait', outfit: 'city', prop: 'backpack' } },
  pablo: { name: 'Pablo', pron: 'he', place: 'ES', town: 'Madrid', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 2, hair: '#3A2A1E', style: 'short', outfit: 'city', prop: 'scarf' } },
  camila: { name: 'Camila', pron: 'she', place: 'COL', town: 'Bogotá, high in the Andes', hello: ['Hola!', 'Oh-la'], tongue: 'Spanish', look: { skin: 3, hair: '#2B1A12', style: 'ponytail-low', outfit: 'city', prop: 'bicycle' } },
  ellie: { name: 'Ellie', pron: 'she', place: 'GB', town: 'London, by the river Thames', hello: ['Hello!', 'Heh-lo'], tongue: 'English', look: { skin: 1, hair: '#7A4A25', style: 'ponytail-low', outfit: 'rain', prop: 'umbrella' } },
  haru: { name: 'Haru', pron: 'he', place: 'JP', town: 'Tokyo', hello: ['Konnichiwa!', 'Koh-nee-chee-wa'], tongue: 'Japanese', look: { skin: 2, hair: '#15110F', style: 'short', outfit: 'city', prop: 'crane' } },
  fatou: { name: 'Fatou', pron: 'she', place: 'SEN', town: 'a village in Senegal', hello: ['Salaam aleekum!', 'Sa-lahm a-lay-koom'], tongue: 'Wolof', look: { skin: 6, hair: '#0F0C0B', style: 'braids', outfit: 'coast', prop: 'drum' } },
};
/** Friends of Audrey who write the letters (cast.js ids). They appear as small portrait stamps on the letter. */
export const FRIENDS = ['hugh', 'mia', 'olivia', 'bella', 'luke', 'tristan'];

export const PUZZLES = [
  // ================================================================== chapter 1: inlay, continents
  { id: 'p1.1', chapter: 1, n: 1, title: 'Three Big Pieces', d: 1, kind: 'inlay', idea: 'A shape fits only its own hole.', from: 'hugh',
    board: 'continents', seated: ['ASIA', 'EUROPE', 'N-AMERICA', 'ANTARCTICA'], tray: ['AFRICA', 'S-AMERICA', 'OCEANIA'], names: 'on-tray', outline: 'solid',
    letter: ["Hugh's class posted seven postcards.", 'Each stamp has the shape of its home.'],
    solution: [['AFRICA', 'AFRICA'], ['S-AMERICA', 'S-AMERICA'], ['OCEANIA', 'OCEANIA']] },
  { id: 'p1.2', chapter: 1, n: 2, title: 'Four More Stamps', d: 2, kind: 'inlay', idea: 'A note can tell you which piece it is.', from: 'hugh',
    board: 'continents', seated: ['AFRICA', 'S-AMERICA', 'OCEANIA'], tray: ['ASIA', 'EUROPE', 'N-AMERICA', 'ANTARCTICA'], names: 'after-seat', outline: 'solid',
    notes: { ASIA: 'The biggest piece of all.', EUROPE: 'A small piece with many countries.', 'N-AMERICA': 'It is wide at the top.', ANTARCTICA: 'The coldest, iciest piece.' },
    letter: ['These four stamps have notes on the back.'],
    solution: [['ASIA', 'ASIA'], ['EUROPE', 'EUROPE'], ['N-AMERICA', 'N-AMERICA'], ['ANTARCTICA', 'ANTARCTICA']] },
  { id: 'p1.3', chapter: 1, n: 3, title: 'Seven Pieces, Five Oceans', d: 3, kind: 'inlay', idea: 'The water between the pieces has names too.', from: 'hugh',
    board: 'continents', seated: [], tray: CONTINENTS, names: 'after-seat', outline: 'faint',
    // Ocean ribbons. e = list of ellipses [cx, cy, rx, ry] in atlas.continents units. A drop counts when it lies inside the ellipse grown by 28 screen px
    // (so thin oceans are still easy) and on water. The verifier checks that grown ellipses never reach another ocean's centre.
    oceans: [
      { id: 'PACIFIC', name: 'Pacific Ocean', lab: [114, 212], e: [[87, 231, 70, 120], [930, 262, 30, 110]] },
      { id: 'ATLANTIC', name: 'Atlantic Ocean', lab: [462, 400], e: [[390, 190, 38, 95]] },
      { id: 'INDIAN', name: 'Indian Ocean', lab: [719, 311], e: [[682, 301, 70, 60]] },
      { id: 'SOUTHERN', name: 'Southern Ocean', lab: [871, 414], e: [[566, 427, 190, 14]] },
      { id: 'ARCTIC', name: 'Arctic Ocean', lab: [479, 3], e: [[507, 12, 110, 10]] },
    ],
    oceanLine: { PACIFIC: 'The biggest and deepest ocean.', ATLANTIC: 'It lies between the Americas, Europe and Africa.', INDIAN: 'The warmest ocean.', SOUTHERN: 'It circles icy Antarctica.', ARCTIC: 'The smallest, coldest ocean.' },
    pangaea: { piece: 'S-AMERICA', anchor: 'AFRICA', transform: 'translate(141 3) rotate(-38 323.64 290.99)', line: 'Africa and South America fit like pieces of a puzzle.', fact: 'Long ago they were joined. They drift apart about as fast as a fingernail grows.' },
    letter: ['The last postcards wait on the table.', 'Put each piece home. Then name the water.'],
    solution: CONTINENTS.map((c) => [c, c]) },

  // ================================================================== chapter 2: bearing (Pilar, Peru)
  { id: 'p2.1', chapter: 2, n: 1, title: "Pilar's Village", d: 3, kind: 'bearing', idea: 'North is a way, not a place.', from: 'mia', to: 'pilar',
    grid: { cols: 3, rows: 3, north: 'up' }, fixed: { market: [1, 1] }, items: ['school', 'well', 'house'],
    rules: [{ r: 'N', a: 'school', b: 'market' }, { r: 'E', a: 'well', b: 'market' }, { r: 'S', a: 'house', b: 'market' }],
    solution: { school: [0, 0], well: [2, 0], house: [0, 2] },
    letter: ["Mia's friend Pilar drew no map.", 'She wrote where things are, in compass words.'] },
  { id: 'p2.2', chapter: 2, n: 2, title: 'Beside the Bridge', d: 4, kind: 'bearing', idea: 'Beside means right next to it, with no gap between.', from: 'mia', to: 'pilar',
    grid: { cols: 4, rows: 3, north: 'up' }, fixed: { bridge: [1, 1] }, items: ['mill', 'bakery', 'chapel', 'house'],
    rules: [{ r: 'beside', a: 'bakery', b: 'chapel' }, { r: 'W', a: 'mill', b: 'bridge' }, { r: 'N', a: 'chapel', b: 'mill' }, { r: 'beside', a: 'mill', b: 'bakery' }, { r: 'E', a: 'house', b: 'bridge' }],
    solution: { mill: [0, 1], bakery: [0, 0], chapel: [1, 0], house: [2, 0] },
    letter: ["Pilar's next village is bigger.", 'Again she wrote only compass words.'] },
  { id: 'p2.3', chapter: 2, n: 3, title: 'North Is on the Left', d: 5, kind: 'bearing', idea: 'On some maps north is not up. Read the compass rose.', from: 'mia', to: 'pilar',
    grid: { cols: 4, rows: 3, north: 'left' }, fixed: { chapel: [2, 1] }, items: ['mill', 'school', 'pen', 'house'],
    rules: [{ r: 'W', a: 'mill', b: 'pen' }, { r: 'E', a: 'mill', b: 'school' }, { r: 'S', a: 'pen', b: 'chapel' }, { r: 'S', a: 'school', b: 'mill' }, { r: 'beside', a: 'house', b: 'pen' }],
    solution: { mill: [0, 1], school: [1, 2], pen: [3, 0], house: [2, 0] },
    letter: ["Pilar's grandmother drew this map.", 'She faced the mountain. Look at the rose!'] },

  // ================================================================== chapter 3: the states
  { id: 'p3.1', chapter: 3, n: 1, title: 'A Handle on the West', d: 4, kind: 'clue', idea: 'A neighbour tells you which way a state faces.', from: 'olivia', to: 'wyatt',
    board: 'us', pool: ['OK', 'TX', 'NM', 'AR-US', 'LA', 'KS', 'CO', 'NE', 'MO'], fragment: true,
    cards: [
      { id: 'a', type: 'nei', arg: ['S', 'TX'], text: 'His state has Texas to the south.' },
      { id: 'b', type: 'shape', arg: 'panhandle-west', text: 'His state has a long thin handle on its west side.' },
    ],
    letter: ["Olivia's friend Wyatt lives where the wind never stops."],
    expect: ['OK'], solution: ['OK'],
    nearMiss: { NM: 'New Mexico has Texas to the south too. But it has no handle.', NE: 'Nebraska has a handle on the west. Its south is Kansas, not Texas.' } },
  { id: 'p3.2', chapter: 3, n: 2, title: 'Corn Country', d: 5, kind: 'clue', idea: 'Two clues leave one state. Each clue is needed.', from: 'bella', to: 'ruby',
    board: 'us', pool: ['IA', 'MN', 'WI', 'IL', 'MO', 'NE', 'SD', 'KS', 'ND', 'OK', 'CO', 'AR-US', 'TX', 'WY', 'MT', 'NM'], fragment: true,
    cards: [
      { id: 'a', type: 'nei', arg: ['S', 'MO'], text: 'Her state has Missouri to the south.' },
      { id: 'b', type: 'nei', arg: ['E', 'WI'], text: 'Her state has Wisconsin to the east.' },
    ],
    letter: ["Bella's friend Ruby lives on a corn farm."],
    expect: ['IA'], solution: ['IA'],
    nearMiss: { IL: 'Illinois has Missouri to the south. Wisconsin is to its north.', MN: 'Minnesota has Wisconsin to the east. Its south is Iowa.' } },
  { id: 'p3.3', chapter: 3, n: 3, title: 'The Gust', d: 6, kind: 'clue', idea: 'A sealed letter: read the outside, or peek inside?', from: 'luke', to: 'wren', finder: 'wes',
    board: 'us', pool: ['OR', 'WA', 'ID', 'CA', 'NV', 'AK', 'HI', 'UT', 'AZ', 'MT', 'WY'], fragment: false, sealed: true,
    cards: [
      { id: 'a', type: 'water', arg: 'Pacific Ocean', text: "Wren's state touches the Pacific Ocean.", outside: true },
      { id: 'b', type: 'touch', arg: 'ID', text: "Wren's state touches Idaho.", outside: true },
      { id: 'c', type: 'nei', arg: ['N', 'WA'], text: "Wren's state has Washington to the north.", outside: false },
    ],
    letter: ["A gust blew Luke's letter away.", 'Wes found it in his garden. It says Wren.'],
    expect: ['OR'], solution: ['OR'], outsideExpect: ['OR', 'WA'],
    nearMiss: { WA: 'This is my garden! Wren lives south of here.', NV: 'Nevada touches Idaho. It has no Pacific coast.', CA: 'California has a Pacific coast. It does not touch Idaho.', AK: 'Alaska is in a box on this map. It is far away.', HI: 'Hawaii is in a box on this map. It is far away.' } },

  // ================================================================== chapter 4: hot, cold, in between
  { id: 'p4.1', chapter: 4, n: 1, title: 'The Hot Belt', d: 5, kind: 'clue', idea: 'The tropics: a belt where the sun can stand overhead.', from: 'tristan', to: ['zawadi', 'neema'],
    board: 'world', pool: ['KEN', 'TZ', 'UG', 'ET', 'NG', 'EG', 'ZA', 'DZ', 'MZ', 'SDN', 'LBY', 'BR', 'VE', 'COL', 'PG', 'AU', 'MX', 'JP'], fragment: false,
    cards: [
      { id: 'a', type: 'zone', arg: 'tropics', text: 'The sun can stand right over their towns.' },
      { id: 'b', type: 'water', arg: 'Indian Ocean', text: 'Their country has a coast on the Indian Ocean.' },
    ],
    letter: ["Tristan has two pen pals. They are cousins.", 'They live in different countries by the same sea.'],
    expect: ['KEN', 'TZ'], solution: ['KEN'],
    nearMiss: { ZA: 'South Africa has the Indian Ocean. Cape Town is south of the hot belt.', UG: 'Uganda is in the hot belt. It has no sea at all.', NG: 'Nigeria is hot. Its sea is the Atlantic.', MZ: 'Mozambique has an Indian Ocean coast. Maputo is south of the hot belt.' } },
  { id: 'p4.2', chapter: 4, n: 2, title: 'The Sun That Does Not Set', d: 6, kind: 'clue', idea: 'Inside the Arctic Circle the sun can stay up all night.', from: 'mia', to: 'leif',
    board: 'world', pool: ['NO', 'FIN', 'IS', 'GL', 'CAN', 'RU', 'ES', 'USA'], fragment: true,
    cards: [
      { id: 'a', type: 'zone', arg: 'arctic', text: 'His town is inside the Arctic Circle.' },
      { id: 'b', type: 'cont', arg: 'europe', text: 'His country is in Europe.' },
      { id: 'c', type: 'fjords', arg: true, text: 'Deep sea inlets called fjords cut into his coast.' },
    ],
    letter: ["Mia's friend Leif says the sun stays up all night in June."],
    expect: ['NO'], solution: ['NO'],
    nearMiss: { IS: 'Reykjavik is just south of the Arctic Circle.', GL: 'Greenland has fjords and is in the Arctic. It is in North America.', CAN: 'Inuvik is inside the Arctic Circle. Canada is in North America.', FIN: 'Finland is in Europe and the Arctic. Its coast has no fjords.' } },
  { id: 'p4.3', chapter: 4, n: 3, title: 'Christmas at the Beach', d: 7, kind: 'clue', idea: 'South of the equator the seasons are upside down.', from: 'olivia', to: ['jack', 'aroha', 'lucia'],
    board: 'world', pool: ['AU', 'NZ', 'CL', 'AR', 'ZA', 'PE', 'MG', 'PG', 'JP', 'USA', 'UY', 'MZ', 'BR', 'BOL', 'ES', 'CAN'], fragment: false, mixedUp: true,
    cards: [
      { id: 'a', type: 'hemi', arg: 'south', text: 'It is summer at Christmas in their towns.' },
      { id: 'b', type: 'zone', arg: 'temperate', text: 'Their towns have four seasons, not just hot.' },
      { id: 'c', type: 'water', arg: 'Pacific Ocean', text: 'Their country has a Pacific coast.' },
    ],
    letter: ['Olivia has three pen pals.', 'She mixed up the addresses!'],
    expect: ['AU', 'NZ', 'CL'], solution: ['AU'],
    nearMiss: { AR: 'Argentina has summer at Christmas. Its sea is the Atlantic.', ZA: 'South Africa has summer at Christmas. Its seas are the Atlantic and Indian.', PE: 'Peru is south of the equator, but Lima lies in the hot belt.', JP: 'Japan has four seasons and the Pacific. Its Christmas is in winter.', USA: 'California has the Pacific. Its Christmas is in winter.', PG: 'Papua New Guinea is south of the equator. It is hot all year.' } },

  // ================================================================== chapter 5: say hello
  { id: 'p5.1', chapter: 5, n: 1, title: 'Hola, No Sea', d: 5, kind: 'clue', idea: 'A country with no sea coast is landlocked.', from: 'hugh', to: 'tomas', hello: 'es',
    board: 'world', pool: ['BOL', 'PY', 'PE', 'CL', 'AR', 'UY', 'COL', 'VE', 'BR', 'MX', 'KEN', 'TZ', 'MZ', 'ZA', 'SDN', 'PG'], fragment: false,
    cards: [
      { id: 'a', type: 'landlocked', arg: true, text: 'His country has no sea coast.' },
      { id: 'b', type: 'zone', arg: 'tropics', text: 'The sun can stand right over his town.' },
    ],
    letter: ["Hugh's friend Tomás says hola.", 'He lives where the sea cannot reach.'],
    expect: ['BOL'], solution: ['BOL'],
    nearMiss: { PY: 'Paraguay has no sea too. But Asunción is south of the hot belt.', PE: 'Lima is in the hot belt. Peru has a long sea coast.', COL: 'Bogotá is in the hot belt. Colombia has two sea coasts.' } },
  { id: 'p5.2', chapter: 5, n: 2, title: 'Marhaba and the Nile', d: 7, kind: 'clue', idea: 'Two countries can share a river. A sea can tell them apart.', from: 'bella', to: 'zainab', hello: 'ar',
    board: 'world', pool: ['EG', 'SDN', 'LBY', 'SA', 'DZ', 'UG', 'ET', 'ES', 'NG', 'KEN', 'TZ', 'ZA', 'MG', 'USA', 'NO', 'JP'], fragment: false,
    cards: [
      { id: 'a', type: 'river', arg: 'Nile', text: 'The Nile River flows through her country.' },
      { id: 'b', type: 'water', arg: 'Mediterranean Sea', text: 'Her country has a coast on the Mediterranean Sea.' },
    ],
    letter: ["Bella's friend Zainab says marhaba.", 'She writes about her pyramids.'],
    expect: ['EG'], solution: ['EG'],
    nearMiss: { SDN: 'Sudan has the Nile and, by most counts, more pyramids. But no Mediterranean coast.', UG: 'The Nile starts in Uganda. Uganda has no sea.', ET: 'The Blue Nile starts in Ethiopia. Ethiopia has no sea.', LBY: 'Libya has the Mediterranean Sea. The Nile does not reach it.', DZ: 'Algeria has the Mediterranean Sea. The Nile does not reach it.' } },
  { id: 'p5.3', chapter: 5, n: 3, title: 'Five Letters, Five Doors', d: 8, kind: 'clue', idea: 'Start with the letter that has only one door. Then the next has only one.', assign: true,
    from: ['olivia', 'bella', 'mia', 'luke', 'tristan'], to: ['sofia', 'camila', 'pilar', 'lucia', 'pablo'],
    board: 'world', pool: ['PE', 'CL', 'MX', 'ES', 'COL'],
    letters: [
      { id: 'L1', from: 'olivia', to: 'sofia', cards: [{ id: 'a', type: 'water', arg: 'Caribbean Sea', text: 'Her country has a coast on the Caribbean Sea.' }] },
      { id: 'L2', from: 'bella', to: 'camila', cards: [{ id: 'a', type: 'zone', arg: 'tropics', text: 'The sun can stand right over her town.' }, { id: 'b', type: 'cont', arg: 'samerica', text: 'She lives in South America.' }] },
      { id: 'L3', from: 'mia', to: 'pilar', cards: [{ id: 'a', type: 'hemi', arg: 'south', text: 'Her town is south of the equator.' }] },
      { id: 'L4', from: 'luke', to: 'lucia', cards: [{ id: 'a', type: 'zone', arg: 'temperate', text: 'Her town has four seasons, not just hot.' }] },
      { id: 'L5', from: 'tristan', to: 'pablo', cards: [{ id: 'a', type: 'water', arg: 'Mediterranean Sea', text: 'His country has a coast on the Mediterranean Sea.' }] },
    ],
    letter: ['Five friends wrote to five friends.', 'All say hola. Each door gets one letter.'],
    expectAssign: { L1: 'MX', L2: 'COL', L3: 'PE', L4: 'CL', L5: 'ES' }, solution: { L1: 'MX', L2: 'COL', L3: 'PE', L4: 'CL', L5: 'ES' } },

  // ================================================================== chapter 6: the round world
  { id: 'p6.1', chapter: 6, n: 1, title: 'The Shortest String', d: 8, kind: 'string', idea: 'On a round world the shortest way is not the straight line on a flat map.', from: 'ellie', to: 'haru',
    a: { id: 'LON', name: 'London', ll: [-0.13, 51.51] }, b: { id: 'TYO', name: 'Tokyo', ll: [139.69, 35.68] }, tol: 0.012, solution: { handle: [89.7, 69.0] },
    letter: ['Ellie gave Audrey a letter for her friend Haru.', 'Pull the string tight on the globe.'] },
  { id: 'p6.2', chapter: 6, n: 2, title: "Stella's Own Road", d: 9, kind: 'route', idea: 'Storks glide on warm air that rises over land, so they go round the sea.', from: ['fatou', 'neema'], to: ['fatou', 'neema'],
    start: 'poland', rule: 'A stork may cross at most 30 km of open sea.', seaLimitKm: 30,
    nodes: {
      poland: ['Poland', 52.5, 19.0], czechia: ['Czechia', 49.8, 15.5], slovakia: ['Slovakia', 48.7, 19.5], germany: ['Germany', 51.0, 10.5], france: ['France', 46.5, 2.5], spain: ['Spain', 40.2, -4.0], gibraltar: ['the Strait of Gibraltar', 36.1, -5.6], morocco: ['Morocco', 35.4, -5.9], wsahara: ['Western Sahara', 25.0, -13.5], mauritania: ['Mauritania', 20.5, -12.5], senegal: ['Senegal', 14.7, -16.5], mali: ['Mali', 13.0, -6.0],
      hungary: ['Hungary', 47.2, 19.5], serbia: ['Serbia', 44.5, 20.5], romania: ['Romania', 45.0, 25.0], bulgaria: ['Bulgaria', 42.7, 25.5], istanbul: ['Istanbul, Europe side', 41.0, 28.9], turkey: ['Turkey', 38.5, 33.0], levant: ['the Levant', 32.0, 35.5], nile: ['Egypt, the Nile', 27.0, 31.5], sudan: ['Sudan', 15.5, 32.5], ethiopia: ['Ethiopia', 9.0, 38.5], ssudan: ['South Sudan', 7.0, 30.5], kenya: ['Kenya', 0.5, 37.0], tanzania: ['Tanzania, by the sea', -6.8, 39.3],
      italy: ['Italy', 42.5, 12.5], tunisia: ['Tunisia', 35.8, 10.2], algeria: ['Algeria', 36.0, 3.0], libya: ['Libya', 31.5, 20.0], greece: ['Greece', 39.0, 22.0],
    },
    land: [['poland', 'czechia'], ['poland', 'germany'], ['czechia', 'germany'], ['germany', 'france'], ['france', 'spain'], ['spain', 'gibraltar'], ['morocco', 'wsahara'], ['wsahara', 'mauritania'], ['mauritania', 'senegal'], ['mauritania', 'mali'], ['mali', 'senegal'],
      ['poland', 'slovakia'], ['czechia', 'slovakia'], ['slovakia', 'hungary'], ['hungary', 'serbia'], ['hungary', 'romania'], ['serbia', 'bulgaria'], ['romania', 'bulgaria'], ['bulgaria', 'istanbul'], ['turkey', 'levant'], ['levant', 'nile'], ['nile', 'sudan'], ['sudan', 'ethiopia'], ['sudan', 'ssudan'], ['ethiopia', 'kenya'], ['ssudan', 'kenya'], ['kenya', 'tanzania'],
      ['france', 'italy'], ['bulgaria', 'greece'], ['greece', 'istanbul'], ['tunisia', 'algeria'], ['algeria', 'morocco'], ['tunisia', 'libya'], ['libya', 'nile']],
    narrow: [['gibraltar', 'morocco', 14], ['istanbul', 'turkey', 1]], // sea crossings short enough to glide: [from, to, km of water]
    sea: [['italy', 'tunisia', 145], ['france', 'algeria', 760], ['greece', 'libya', 300], ['turkey', 'nile', 480]], // shortcuts, too wide for a stork
    goals: [{ kid: 'fatou', node: 'senegal' }, { kid: 'neema', node: 'tanzania' }],
    solution: { fatou: ['poland', 'germany', 'france', 'spain', 'gibraltar', 'morocco', 'wsahara', 'mauritania', 'senegal'], neema: ['poland', 'slovakia', 'hungary', 'serbia', 'bulgaria', 'istanbul', 'turkey', 'levant', 'nile', 'sudan', 'ethiopia', 'kenya', 'tanzania'] },
    letter: ['Fatou and Neema wait in the south.', 'Which way does a stork fly to them?'] },
  { id: 'p6.3', chapter: 6, n: 3, title: 'The Thank-You Tour', d: 10, kind: 'tour', idea: 'Find a short round trip. More than one will do.', from: 'audrey', to: ['leif', 'haru', 'jack', 'pilar', 'zawadi'],
    home: { id: 'PL', name: "Stella's chimney", ll: [19.0, 52.5] },
    stops: [
      { id: 'TRO', kid: 'leif', name: 'Tromsø', ll: [18.96, 69.65] }, { id: 'TYO', kid: 'haru', name: 'Tokyo', ll: [139.69, 35.68] },
      { id: 'SYD', kid: 'jack', name: 'Sydney', ll: [151.21, -33.87] }, { id: 'CUZ', kid: 'pilar', name: 'Cusco', ll: [-71.97, -13.52] },
      { id: 'MBA', kid: 'zawadi', name: 'Mombasa', ll: [39.67, -4.04] },
    ],
    bagKm: 52700, minMarginKm: 300,
    letter: ['Audrey wants to say thank you in person.', "Stella's bag holds fish for one long trip."],
    solution: ['TRO', 'TYO', 'SYD', 'CUZ', 'MBA'] },
];

/** What each child says. hello comes from KIDS; `home` and `day` are the two things Audrey can ask about. All were checked. */
export const REPLIES = {
  p2_1: { pilar: { home: 'Our village is high up. The air is thin, so we walk slowly.', day: 'I feed our llamas. Their wool makes our blankets.' } },
  p2_2: { pilar: { home: 'We grow potatoes on flat steps in the hill, called terraces.', day: 'My cousin plays panpipes made of hollow reeds.' } },
  p2_3: { pilar: { home: 'My grandmother speaks Quechua. Many families here speak it too.', day: 'She dyes wool red with tiny insects called cochineal.' } },
  p3_1: { wyatt: { home: 'Oklahoma has wide prairie. We see storms coming from far away.', day: 'We count the seconds from lightning to thunder. Five seconds is one mile.' } },
  p3_2: { ruby: { home: 'Iowa has rich black soil. Corn grows very tall in it.', day: 'On summer nights we catch fireflies and let them go.' } },
  p3_3: { wren: { home: 'Oregon has Crater Lake, the deepest lake in the United States.', day: 'In the west it rains a lot, so the forests stay green.' } },
  p4_1: { zawadi: { home: 'Wooden sailing boats called dhows pass our beach.', day: 'We eat mandazi, a sweet fried bread, for breakfast.' }, neema: { home: 'Mount Kilimanjaro, the tallest mountain in Africa, is in my country.', day: 'I play bao, a game of seeds on a wooden board.' } },
  p4_2: { leif: { home: 'In June the sun never sets. In December it never rises.', day: 'We ski in the dark. Sometimes the sky glows green.' } },
  p4_3: { jack: { home: 'Christmas here is hot. We swim, and eat dinner outside.', day: 'I watch ships by the Opera House. Its roof looks like sails.' }, aroha: { home: 'Our islands have kiwi birds. Kiwi cannot fly.', day: 'Kiwi are shy and come out at night.' }, lucia: { home: 'Chile is long and thin. The north is desert, the south is icy.', day: 'We eat sweet peaches in summer.' } },
  p5_1: { tomas: { home: 'La Paz is very high up. Cable cars carry people over the city.', day: 'I play football, but the air is thin, so we get puffed.' } },
  p5_2: { zainab: { home: 'The pyramids near us are more than four thousand years old.', day: 'For breakfast we eat warm bread and beans.' } },
  p5_3: { sofia: { home: 'People in Mexico made chocolate drinks long before chocolate bars.', day: 'At parties we hit a piñata until the sweets fall out.' }, camila: { home: 'Bogotá is so high that we wear jackets, even near the equator.', day: 'On Sundays the big streets close, so everyone can ride bikes.' }, pilar: { home: 'Potatoes come from Peru. We have thousands of kinds.', day: 'My llama hums when she is happy.' }, lucia: { home: 'From my city we can see the snowy Andes mountains.', day: 'We greet friends with one kiss on the cheek.' }, pablo: { home: 'In Spain storks nest on church towers. They are Stella\'s cousins!', day: 'We eat dinner very late, at nine o\'clock.' } },
  p6_1: { haru: { home: 'At home we take off our shoes at the door.', day: 'I fold paper cranes. Origami means folding paper.' } },
  p6_2: { fatou: { home: 'Storks come to our fields every winter and eat grasshoppers.', day: 'I dance to the sabar drum.' }, neema: { home: 'Storks fly over Tanzania on their long trip south.', day: "I help on my family's farm, where we grow maize." } },
  p6_3: { leif: { home: 'Thank you for flying so far north!', day: 'Come back in June. The sun will wait for you.' }, haru: { home: 'Thank you! The crane on my desk is for you.', day: 'I will fold one for Stella too.' }, jack: { home: 'Thanks for coming all this way!', day: 'There is always room on our beach.' }, pilar: { home: 'Thank you! My llama says hello.', day: 'Next time I will draw you a map.' }, zawadi: { home: 'Asante, Audrey! That means thank you.', day: 'Come and watch the dhows with me.' } },
};
