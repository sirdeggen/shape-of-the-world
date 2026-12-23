/** Every line the game says that is not in the puzzle data (design 2.3 to 2.10 and 3.6). Final wording. */

export const INTRO = [
  { who: 'narrator', line: 'At dawn, a stork landed on the post office roof.', crop: 'wide' },
  { who: 'narrator', line: 'Her satchel was soaked. The address book was lost at sea.', crop: 'medium' },
  { who: 'stella', line: 'Clack-clack! I carry the post. But my letters have no addresses.', crop: 'close' },
  { who: 'stella', line: 'Each letter has clues. Will you help me find the doors?', crop: 'two' },
];
export const FIRST_VERANDA = ['This is our post office. The letters wait on the desk.', 'Here is the first label for your trunk. It is mine.'];

export const CHAPTER_ENTRANCE = {
  1: 'Our first letters are for the seven big pieces.',
  2: 'These letters come from the mountains. They use compass words.',
  3: 'Now we cross a big country. Each state is a door.',
  4: 'The sun is strong here. Where we live changes our weather.',
  5: 'Today we say hello the way each child says it.',
  6: 'Now the longest flights. Remember, the world is round.',
};
export const CHAPTER_REST = {
  1: 'Seven pieces are home. The sea has names now.',
  2: "Pilar's villages are whole again. North is a way, not a place.",
  3: 'Every letter found its door. Even the one the wind carried.',
  4: 'Hot, cold and in between. The sun makes them all.',
  5: 'Seven hellos, seven doors. Listening helped us find them.',
};
export const FLIGHT_LINES = ['Hold on to your goggles!', 'Cloud ahead. Left wing down.', 'Storks fly best when the air rises.', 'I can see the door from here.', 'Keep your feet inside the basket.', 'Clack! Smooth air today.'];

export const POST_LINES = { 'p1.1': 'Posted! They are on their way.', 'p1.2': 'Four more are on their way.', 'p1.3': 'All seven are posted. The sea has names now.' };

/** The seven stamp lines, spoken when a continent piece is seated. */
export const STAMP_LINES = {
  AFRICA: 'Africa has the Sahara, the biggest hot desert in the world.',
  ASIA: 'Asia is the biggest continent, and the most people live there.',
  EUROPE: 'Europe is a small continent with many countries close together.',
  'N-AMERICA': 'North America reaches from icy Greenland down to warm Panama.',
  'S-AMERICA': 'South America has the Amazon rainforest and the long Andes mountains.',
  OCEANIA: 'Oceania is Australia and the many islands of the Pacific around it.',
  ANTARCTICA: 'Antarctica is the coldest continent, covered in thick ice and home to penguins.',
};
export const ANTARCTICA_MORE = 'Nobody lives there all year. Scientists visit.';

export const DOOR = {
  opens: (name) => `${name} opens the door.`,
  sayHello: (name) => `Say hello like ${name}.`,
  again: (hello) => `In our home we say ${hello}`,
  greet: (hello) => `${hello} Audrey!`,
  ask: 'What would you like to know?',
  bye: 'Goodbye, Audrey! Goodbye, Stella!',
  label: (place) => `A new label for the trunk: ${place}.`,
  another: 'Another door fits the clues. Shall we try it?',
  full: 'That door has a letter already.',
  onlyOne: 'That letter has only one door.',
};

export const NEWGAME = { line: 'Start a new trip? Your old trip goes in the drawer. The grown-ups note can bring it back.' };
export const PAUSE = { line: 'I think I need a nap. Shall we rest?' };

export const ENDING = [
  { line: 'Five children said thank you, in five languages.', who: 'narrator' },
  { line: 'Clack-clack! I know my doors now.', who: 'stella' },
  { line: 'Look at the trunk. Every label is a door you found.', who: 'stella' },
  { line: 'Look at the globe. Every line is a letter you carried.', who: 'narrator' },
];

/** First-time words, each explained in one short sentence on a paper tag. */
export const WORDS = {
  continent: 'A continent is one of the seven huge pieces of land.',
  ocean: 'An ocean is a huge body of salt water.',
  rose: 'A compass rose shows the four ways: north, east, south, west.',
  neighbour: 'A neighbour is a place that touches yours.',
  equator: 'The equator is the line around the middle of the Earth.',
  tropics: 'The tropics are the hot belt where the sun can stand right overhead.',
  arctic: 'Inside the Arctic Circle the sun can stay up all night, or all day dark.',
  landlocked: 'Landlocked means no sea coast.',
  panhandle: 'A panhandle is a long thin handle of land.',
  pangaea: 'Pangaea was the one big land, long ago.',
  greatCircle: 'A great circle is the shortest way round a ball.',
  thermal: 'A thermal is warm air that rises.',
};

/** Hint ladder lines (3.6). Step 1 is always "Look here."; step 3 is "Let me show you." */
export const HINT = {
  look: 'Look here.',
  show: 'Let me show you.',
  tryDoor: 'Try a door in the glow.',
  route: 'Warm air rises over land. Follow the land.',
  string: 'Pull the string towards the top of the world.',
  tour: 'Stops that are close can share a trip.',
};

/** Stella's kind notes when something does not fit. */
export const NOTES = {
  door: 'This door does not fit every card. Look at the open rings.',
  hole: 'That shape does not fit this hole.',
  sea: 'No warm air over the sea. Let\'s find land.',
  bag: 'My bag is empty before the end. Is there a shorter way?',
  moreThread: 'More thread!',
  longWay: 'This way round needs more thread.',
};

export const GROWNUPS = {
  teaches: 'Reading maps and a globe: the shapes of continents, seas, states and countries; compass words and why north is not always up; neighbours; the hot belt, the polar circles and why the seasons flip south of the equator; languages and a first word in {n} of them; why the shortest way round a ball is curved; and why storks go round the sea. It also practises listening and respect: copying how someone says hello, asking before assuming, and mending a mistake.',
  question: 'Stella flies round the sea instead of over it. What would you do if you could not fly over the water?',
  doThis: 'Find north with a compass, or with the sun at noon, and draw a map of one room with a compass rose on it. Then give it to someone and ask them to find the treasure using only compass words.',
  credits: 'Map shapes: Natural Earth and the U.S. Census Bureau (both public domain). Fonts: League Gothic and Andika (SIL Open Font Licence). Facts were checked against standard references; if you find a mistake, tell us.',
  oldAlbum: 'If this device played the first version, the places it learned are kept as shapes in the Poster Press and pins on the globe.',
  unsaved: 'Your trip is not being saved on this device.',
};

/** What the Poster Press prints. */
export const HEADLINES = ['VISIT {NAME}', 'FLY TO {NAME}', '{NAME}!', 'SEE {NAME} BY AIR', 'GREETINGS FROM {NAME}', '{NAME} AWAITS', 'THE SHAPE OF {NAME}', 'THIS WAY TO {NAME}'];
