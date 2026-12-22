/** Places, chapters, journeys, and look-alike families for Shape of the World. */

/** The old rule still opens a chapter: eight stamps from the one before. */
export const STAMPS_TO_OPEN = 8;
/** The new rule: finish two journeys of the chapter before. */
export const JOURNEYS_TO_OPEN = 2;

/**
 * Chapters open in this order. Continents and US States are open from the
 * start. `scene` and `time` pick the painting on the chapter postcard.
 * `lock` is printed on a locked card; `opens` is what the explorer says when it is tapped.
 * `starters` is how many places at the front come first in free explore.
 */
const CHAPTER_LIST = [
  {
    id: 'continents',
    name: 'Continents',
    line: 'The big pieces of the world',
    lock: '',
    scene: 'meadow',
    time: 'morning',
    starters: 3,
  },
  {
    id: 'states',
    name: 'US States',
    line: 'Big shapes close to home',
    lock: '',
    scene: 'states',
    time: 'afternoon',
    starters: 8,
  },
  {
    id: 'countries',
    name: 'Countries',
    line: 'Shapes from around the world',
    lock: 'Two state journeys or eight state stamps.',
    opens: 'It opens after two US States journeys, or eight state stamps.',
    scene: 'countries',
    time: 'golden',
    starters: 8,
  },
  {
    id: 'twins',
    name: 'Tricky Twins',
    line: 'Shapes that look alike',
    lock: 'Two country journeys or eight country stamps.',
    opens: 'It opens after two Countries journeys, or eight country stamps.',
    scene: 'twins',
    time: 'moon',
    starters: 4,
  },
  {
    id: 'tour',
    name: 'Grand Tour',
    line: 'A trip around it all',
    lock: 'Two twin journeys open the tour.',
    opens: 'It opens after two Tricky Twins journeys.',
    scene: 'islands',
    time: 'dusk',
    starters: 0,
  },
];

const K = (text) => text.split(' ').map((c) => ({ n: 'name', f: 'find', p: 'place' }[c]));

/**
 * Journeys are the levels: 6 to 8 places each. `kinds` gives the question
 * kind for each step in order; a place missed once comes back at the end.
 * `order: 'fixed'` keeps the listed order (the gentle first journeys).
 */
export const JOURNEYS = [
  {
    id: 'co-big', chapter: 'continents', name: 'The Big Pieces', scene: 'meadow', time: 'morning',
    placeIds: ['AFRICA', 'ASIA', 'EUROPE', 'N-AMERICA', 'S-AMERICA', 'OCEANIA', 'ANTARCTICA'],
    kinds: K('n n n f n f n'), choices: 3, order: 'fixed',
  },
  {
    id: 'co-hop', chapter: 'continents', name: 'Continent Hop', scene: 'islands', time: 'noon',
    placeIds: ['S-AMERICA', 'AFRICA', 'EUROPE', 'N-AMERICA', 'ASIA', 'OCEANIA', 'ANTARCTICA'],
    kinds: K('p p p p p p p'), choices: 3,
  },

  {
    id: 'st-famous', chapter: 'states', name: 'Famous Shapes', scene: 'states', time: 'afternoon',
    placeIds: ['TX', 'FL', 'CA', 'AK', 'MI', 'HI'], kinds: K('n n f n f n'), choices: 3, order: 'fixed',
  },
  {
    id: 'st-coasts', chapter: 'states', name: 'Coast to Coast', scene: 'harbour', time: 'golden',
    placeIds: ['LA', 'ME', 'NY', 'WA', 'OR', 'MA'], kinds: K('n f n f n p'),
  },
  {
    id: 'st-mountains', chapter: 'states', name: 'Mountain West', scene: 'peaks', time: 'morning',
    placeIds: ['ID', 'NV', 'MT', 'UT', 'CO', 'WY'], kinds: K('f n f n n p'),
  },
  {
    id: 'st-canyons', chapter: 'states', name: 'Canyons and Plains', scene: 'mesa', time: 'golden',
    placeIds: ['AZ', 'NM', 'OK', 'KS', 'NE', 'AR-US'], kinds: K('n f n f n p'),
  },
  {
    id: 'st-prairie', chapter: 'states', name: 'Big Prairie', scene: 'prairie', time: 'afternoon',
    placeIds: ['ND', 'SD', 'MN', 'IA', 'MO', 'WI'], kinds: K('f n f n n p'),
  },
  {
    id: 'st-rivers', chapter: 'states', name: 'Rivers and Hills', scene: 'mill', time: 'golden',
    placeIds: ['IL', 'IN-US', 'OH', 'KY', 'TN', 'WV'], kinds: K('n f n f n p'),
  },
  {
    id: 'st-south', chapter: 'states', name: 'Warm South', scene: 'marsh', time: 'dusk',
    placeIds: ['MS', 'AL', 'GA', 'SC', 'NC', 'VA'], kinds: K('f n f n n p'),
  },
  {
    id: 'st-sea', chapter: 'states', name: 'Little States by the Sea', scene: 'harbour', time: 'morning',
    placeIds: ['MD', 'DE', 'NJ', 'PA', 'CT', 'RI', 'VT', 'NH'], kinds: K('n f n f n f n p'),
  },

  {
    id: 'cn-famous', chapter: 'countries', name: 'Famous Shapes', scene: 'countries', time: 'golden',
    placeIds: ['AU', 'BR', 'IT', 'JP', 'GB', 'IN'], kinds: K('n n f n f n'), choices: 3, order: 'fixed',
  },
  {
    id: 'cn-big', chapter: 'countries', name: 'Big and Far', scene: 'peaks', time: 'afternoon',
    placeIds: ['CAN', 'MG', 'MX', 'EG', 'CN', 'FR'], kinds: K('n f n f n p'),
  },
  {
    id: 'cn-oceans', chapter: 'countries', name: 'Ocean Edges', scene: 'islands', time: 'golden',
    placeIds: ['ZA', 'NZ', 'NO', 'CL', 'IS', 'AR'], kinds: K('f n f n n p'),
  },
  {
    id: 'cn-europe', chapter: 'countries', name: 'Old Europe', scene: 'countries', time: 'morning',
    placeIds: ['ES', 'PT', 'DEU', 'GR', 'IE', 'PL'], kinds: K('n f n f n p'),
  },
  {
    id: 'cn-asia', chapter: 'countries', name: 'Across Asia', scene: 'steppe', time: 'dusk',
    placeIds: ['RU', 'MNG', 'KZ', 'TH', 'VN', 'PH'], kinds: K('f n f n n p'),
  },
  {
    id: 'cn-africa', chapter: 'countries', name: 'Africa', scene: 'savanna', time: 'golden',
    placeIds: ['DZ', 'NG', 'NA', 'ET', 'TZ', 'MZ'], kinds: K('n f n f n p'),
  },
  {
    id: 'cn-americas', chapter: 'countries', name: 'The Americas', scene: 'mesa', time: 'afternoon',
    placeIds: ['USA', 'PE', 'COL', 'CU', 'PAN', 'VE'], kinds: K('f n f n n p'),
  },
  {
    id: 'cn-islands', chapter: 'countries', name: 'Islands and Peninsulas', scene: 'fjord', time: 'golden',
    placeIds: ['GL', 'LK', 'IDN', 'PG', 'DK', 'SA'], kinds: K('n f n f n p'),
  },

  {
    id: 'tw-boots', chapter: 'twins', name: 'Boxes and Boots', scene: 'twins', time: 'moon',
    placeIds: ['IT', 'CL', 'CO', 'WY', 'ND', 'SD'], kinds: K('n f n f n p'), order: 'fixed',
  },
  {
    id: 'tw-prairie', chapter: 'twins', name: 'Prairie Twins', scene: 'prairie', time: 'moon',
    placeIds: ['KS', 'NE', 'AZ', 'NM', 'IA', 'MO'], kinds: K('f n f n n p'),
  },
  {
    id: 'tw-north', chapter: 'twins', name: 'North and Long', scene: 'fjord', time: 'moon',
    placeIds: ['NO', 'SE', 'VT', 'NH', 'EE', 'LV'], kinds: K('n f n f n p'),
  },
  {
    id: 'tw-rivers', chapter: 'twins', name: 'River Twins', scene: 'mill', time: 'moon',
    placeIds: ['TN', 'KY', 'AL', 'MS', 'IL', 'IN-US'], kinds: K('f n f n n p'),
  },
  {
    id: 'tw-small', chapter: 'twins', name: 'Small Neighbors', scene: 'countries', time: 'moon',
    placeIds: ['BE', 'NL', 'SK', 'CZ', 'UY', 'PY'], kinds: K('n f n f n p'),
  },
  {
    id: 'tw-far', chapter: 'twins', name: 'Far-Off Twins', scene: 'savanna', time: 'moon',
    placeIds: ['JP', 'NZ', 'BJ', 'TG', 'UG', 'RW'], kinds: K('f n f n n p'),
  },

  {
    id: 'tr-north', chapter: 'tour', name: 'Top of the World', scene: 'fjord', time: 'dusk',
    placeIds: ['AK', 'CAN', 'GL', 'IS', 'NO', 'SE', 'RU', 'ME'], kinds: K('f p f n p f n p'),
  },
  {
    id: 'tr-islands', chapter: 'tour', name: 'Island Hop', scene: 'islands', time: 'dusk',
    placeIds: ['HI', 'JP', 'MG', 'NZ', 'GB', 'LK', 'CU', 'PH'], kinds: K('p f n p f n p f'),
  },
  {
    id: 'tr-sunny', chapter: 'tour', name: 'Sunny Places', scene: 'savanna', time: 'dusk',
    placeIds: ['TX', 'FL', 'EG', 'AU', 'BR', 'IDN', 'SA', 'MX'], kinds: K('n p f p f n p f'),
  },
];

/** A chapter's places are its journeys' places, in journey order. */
export const CHAPTERS = CHAPTER_LIST.map((chapter) => {
  const ids = [];
  for (const journey of JOURNEYS) {
    if (journey.chapter !== chapter.id) continue;
    for (const id of journey.placeIds) if (!ids.includes(id)) ids.push(id);
  }
  return { ...chapter, placeIds: ids };
});

/** Each id maps to its look-alike. Used by the Tricky Twins chapter. */
export const TWIN_OF = {};
const PAIRS = [
  ['IT', 'CL'], ['CO', 'WY'], ['ND', 'SD'], ['KS', 'NE'], ['AZ', 'NM'], ['NO', 'SE'],
  ['TN', 'KY'], ['AL', 'MS'], ['VT', 'NH'], ['BE', 'NL'], ['SK', 'CZ'], ['UY', 'PY'],
  ['IA', 'MO'], ['EE', 'LV'], ['IL', 'IN-US'], ['JP', 'NZ'], ['BJ', 'TG'], ['UG', 'RW'],
];
for (const [a, b] of PAIRS) {
  TWIN_OF[a] = b;
  TWIN_OF[b] = a;
}

/**
 * Distractors are chosen from the same family when the chapter asks for twins.
 * New pairs get their own family so the older families stay as they were.
 */
export const FAMILIES = [
  ['CO', 'WY', 'ND', 'SD', 'KS', 'NE', 'AZ', 'NM'],
  ['IT', 'CL', 'NO', 'SE'],
  ['TN', 'KY', 'AL', 'MS'],
  ['VT', 'NH'],
  ['BE', 'NL', 'SK', 'CZ'],
  ['UY', 'PY'],
  ['IA', 'MO'],
  ['EE', 'LV'],
  ['IL', 'IN-US'],
  ['JP', 'NZ'],
  ['BJ', 'TG'],
  ['UG', 'RW'],
];

/**
 * [id, geo, map, name, fact, clue]. Ids are unique across every map: states
 * use postal codes, countries ISO alpha-2, or alpha-3 when a state already
 * owns the two letters. Never rename an id: saved stamps use them.
 */
const RAW = [
  ['AFRICA', 'africa', 'continents', 'Africa', 'Africa has the Sahara, the biggest hot desert in the world.', 'It is huge, and wider at the top than at the bottom.'],
  ['ASIA', 'asia', 'continents', 'Asia', 'Asia is the biggest continent, and the most people live there.', 'It is the biggest shape of all.'],
  ['EUROPE', 'europe', 'continents', 'Europe', 'Europe is a small continent with many countries close together.', 'It is small and wiggly, with lots of seas around it.'],
  ['N-AMERICA', 'namerica', 'continents', 'North America', 'North America reaches from icy Greenland down to warm Panama.', 'It is wide at the top and thin at the bottom.'],
  ['S-AMERICA', 'samerica', 'continents', 'South America', 'South America has the Amazon rainforest and the long Andes mountains.', 'It looks a bit like an ice cream cone.'],
  ['OCEANIA', 'oceania', 'continents', 'Oceania', 'Oceania is Australia and the many islands of the Pacific around it.', 'It is one big island with smaller ones around it.'],
  ['ANTARCTICA', 'antarctica', 'continents', 'Antarctica', 'Antarctica is the coldest continent, covered in thick ice and home to penguins.', 'It is round and icy, at the very bottom of the Earth.'],

  ['TX', '48', 'us', 'Texas', 'Texas is so big that driving across it takes a whole day.', 'It has a tall square handle on top.'],
  ['FL', '12', 'us', 'Florida', 'Florida reaches into the warm ocean, with beaches along both sides.', 'It looks like a long arm reaching into the sea.'],
  ['CA', '06', 'us', 'California', 'California is a long state beside the Pacific Ocean.', 'It is long, and it bends along the ocean.'],
  ['AK', '02', 'us', 'Alaska', 'Alaska is the biggest state. The map shows it small, in its own box.', 'It has a long tail of islands.'],
  ['MI', '26', 'us', 'Michigan', 'The bottom part of Michigan is shaped like a mitten.', 'Part of it looks like a mitten.'],
  ['HI', '15', 'us', 'Hawaii', 'Hawaii is a string of islands far out in the Pacific, shown here in a box.', 'It is a string of little islands.'],
  ['LA', '22', 'us', 'Louisiana', 'Louisiana sits where the Mississippi River meets the sea.', 'It looks like a boot.'],
  ['ME', '23', 'us', 'Maine', 'Maine is tucked in the far northeast, beside the cold ocean.', 'It sits in the very top corner, by the sea.'],
  ['NY', '36', 'us', 'New York', 'New York has a big city, mountains, and a long river.', 'It has a long island poking out at the bottom.'],
  ['WA', '53', 'us', 'Washington', 'Washington sits in the northwest corner, by the ocean and the mountains.', 'It is in the top left corner.'],
  ['ID', '16', 'us', 'Idaho', 'Idaho has a narrow panhandle that reaches up toward Canada.', 'It has a skinny handle that reaches up.'],
  ['OK', '40', 'us', 'Oklahoma', 'Oklahoma has a long panhandle that sticks out to the west.', 'It looks like a pan with a long handle.'],
  ['MD', '24', 'us', 'Maryland', 'Maryland wraps around a wide bay where rivers meet the ocean.', 'A wiggly bay cuts right through it.'],
  ['MN', '27', 'us', 'Minnesota', 'Minnesota is the land of many lakes, up beside Canada.', 'It has a tiny bump poking up at the top.'],
  ['NV', '32', 'us', 'Nevada', 'Nevada is a big, dry state of desert and mountains.', 'Its bottom is cut off on a slant.'],
  ['WV', '54', 'us', 'West Virginia', 'West Virginia is full of green mountains and winding rivers.', 'It has two handles, one on top and one on the side.'],
  ['MA', '25', 'us', 'Massachusetts', 'Massachusetts has a hooked cape that curls into the sea.', 'It has a hooked arm curling into the sea.'],
  ['OR', '41', 'us', 'Oregon', 'Oregon has rainy forests and a rocky Pacific coast.', 'Its top follows a big river.'],
  ['CO', '08', 'us', 'Colorado', 'Colorado is a box of tall mountains in the west.', 'It is a box that sits just below Wyoming.'],
  ['WY', '56', 'us', 'Wyoming', 'Wyoming is a wide box of prairie and mountains, just north of Colorado.', 'It is a box that sits just above Colorado.'],
  ['ND', '38', 'us', 'North Dakota', 'North Dakota is a quiet rectangle of prairie along Canada.', 'It is a rectangle at the top, touching Canada.'],
  ['SD', '46', 'us', 'South Dakota', 'South Dakota is prairie too, with the rocky Black Hills.', 'It is a rectangle just below North Dakota.'],
  ['KS', '20', 'us', 'Kansas', 'Kansas is a rectangle of prairie in the middle of the country.', 'Its top right corner has a little bite out of it.'],
  ['NE', '31', 'us', 'Nebraska', 'Nebraska is a prairie state just north of Kansas.', 'It has a panhandle on its left side.'],
  ['AZ', '04', 'us', 'Arizona', 'Arizona has desert, a great canyon, and one corner cut away.', 'Its left side is wiggly, along a river.'],
  ['NM', '35', 'us', 'New Mexico', 'New Mexico is a desert state of mesas, right beside Arizona.', 'It has a small step at the bottom.'],
  ['TN', '47', 'us', 'Tennessee', 'Tennessee is a long state stretching from the mountains to the river.', 'It is long and thin, with a straight top.'],
  ['KY', '21', 'us', 'Kentucky', 'Kentucky sits just north of Tennessee, with green hills and horses.', 'Its top is wiggly, along a river.'],
  ['AL', '01', 'us', 'Alabama', 'Alabama reaches south to the warm water of the Gulf.', 'It touches the sea only at its bottom left corner.'],
  ['MS', '28', 'us', 'Mississippi', 'Mississippi sits just west of Alabama, along the great river.', 'Its left side is a wiggly river.'],
  ['VT', '50', 'us', 'Vermont', 'Vermont is a small green state of mountains and maple trees.', 'It is wider at the top.'],
  ['NH', '33', 'us', 'New Hampshire', 'New Hampshire is a small mountain state just east of Vermont.', 'It is wider at the bottom, with a tiny coast.'],
  ['UT', '49', 'us', 'Utah', 'Utah has red rock arches and a big salty lake.', 'It has a corner cut out at the top right.'],
  ['MT', '30', 'us', 'Montana', 'Montana is called Big Sky Country, with wide plains and tall mountains.', 'It has a wiggly left side and a flat bottom.'],
  ['AR-US', '05', 'us', 'Arkansas', 'Arkansas has a park where people can dig for real diamonds.', 'Its right side is wiggly, along a big river.'],
  ['MO', '29', 'us', 'Missouri', 'Missouri has a tall silver arch in St. Louis, beside the Mississippi River.', 'It has a little heel at the bottom right.'],
  ['IA', '19', 'us', 'Iowa', 'Iowa sits between two great rivers, the Mississippi and the Missouri.', 'Both of its sides are wiggly rivers.'],
  ['WI', '55', 'us', 'Wisconsin', 'Wisconsin is famous for its cows, milk, and cheese.', 'It has a thumb poking into a lake.'],
  ['IL', '17', 'us', 'Illinois', 'Illinois has the big city of Chicago beside Lake Michigan.', 'It is tall, with a wiggly river on its left.'],
  ['IN-US', '18', 'us', 'Indiana', 'Indiana has sand dunes along the shore of Lake Michigan.', 'It is tall, and its left side is straight at the top.'],
  ['OH', '39', 'us', 'Ohio', 'Ohio is named after the Ohio River along its southern edge.', 'It is almost a square, with a wiggly bottom.'],
  ['GA', '13', 'us', 'Georgia', 'Georgia grows lots of peaches and peanuts.', 'It is tall, with a little coast at the bottom right.'],
  ['SC', '45', 'us', 'South Carolina', 'South Carolina has warm beaches and tall palmetto trees.', 'It looks like a slice of pie.'],
  ['NC', '37', 'us', 'North Carolina', 'The Wright brothers flew the first airplane on a North Carolina beach.', 'It is long, with sandy islands along its right side.'],
  ['VA', '51', 'us', 'Virginia', 'Virginia has the Blue Ridge Mountains and a long ocean shore.', 'It is a big triangle pointing left.'],
  ['DE', '10', 'us', 'Delaware', 'Delaware is a tiny state, and it was the very first state.', 'It is small and thin, beside a bay.'],
  ['NJ', '34', 'us', 'New Jersey', 'New Jersey has a long, sandy shore along the Atlantic Ocean.', 'It looks a bit like the letter S.'],
  ['PA', '42', 'us', 'Pennsylvania', 'Pennsylvania is where the Liberty Bell lives, in the city of Philadelphia.', 'It is a wide box with a wiggly right side.'],
  ['CT', '09', 'us', 'Connecticut', 'Connecticut is a small state with a long coast on Long Island Sound.', 'It is a small box with a coast at the bottom.'],
  ['RI', '44', 'us', 'Rhode Island', 'Rhode Island is the smallest state, with lots of bays and beaches.', 'It is the smallest one, full of bays.'],

  ['AU', '036', 'world', 'Australia', 'Australia is a big island country with deserts, reefs, and kangaroos.', 'It is a whole big island by itself.'],
  ['BR', '076', 'world', 'Brazil', 'Brazil is the biggest country in South America, and the Amazon is there.', 'It is big, and it bulges out into the ocean on the right.'],
  ['IT', '380', 'world', 'Italy', 'Italy is shaped like a tall boot kicking a little island.', 'It looks like a boot.'],
  ['JP', '392', 'world', 'Japan', 'Japan is a curve of islands in the Pacific Ocean.', 'It is a curve of islands.'],
  ['GB', '826', 'world', 'United Kingdom', 'The United Kingdom is an island country just off the coast of Europe.', 'It is a big island with a small piece of another island beside it.'],
  ['IN', '356', 'world', 'India', 'India is a wide triangle of land reaching into the ocean.', 'It is a big triangle pointing down into the sea.'],
  ['CAN', '124', 'world', 'Canada', 'Canada is huge and stretches all the way across the north.', 'It is huge, with lots of islands at the top.'],
  ['MG', '450', 'world', 'Madagascar', 'Madagascar is a long island off the east coast of Africa.', 'It is a long island shaped a bit like a footprint.'],
  ['MX', '484', 'world', 'Mexico', 'Mexico sits just south of the United States, between two oceans.', 'It has a long, thin arm on the left.'],
  ['EG', '818', 'world', 'Egypt', 'Egypt is home to the Nile River and the ancient pyramids.', 'It is almost a square, with a little triangle on the right.'],
  ['CN', '156', 'world', 'China', 'China is a very large country in East Asia.', 'Some people say it looks like a rooster.'],
  ['FR', '250', 'world', 'France', 'France has coasts on the Atlantic and the Mediterranean, and tall mountains called the Alps.', 'It has six sides, a bit like a hexagon.'],
  ['ZA', '710', 'world', 'South Africa', 'South Africa is at the bottom of Africa, where two oceans meet.', 'It sits at the very bottom of its continent.'],
  ['NZ', '554', 'world', 'New Zealand', 'New Zealand has two long main islands in the South Pacific Ocean.', 'It is two long islands.'],
  ['NO', '578', 'world', 'Norway', 'Norway is a long country of mountains and deep sea inlets.', 'It is long, with a big bulge at the top.'],
  ['CL', '152', 'world', 'Chile', 'Chile is a long, narrow country along the west side of South America.', 'It is very long and very thin.'],
  ['IS', '352', 'world', 'Iceland', 'Iceland is an island of volcanoes, glaciers, and hot springs.', 'It is a roundish island with bumpy edges.'],
  ['AR', '032', 'world', 'Argentina', 'Argentina is a long country of wide grassy plains in South America.', 'It is long, and it gets thinner at the bottom.'],
  ['SE', '752', 'world', 'Sweden', 'Sweden is a long country in northern Europe, right beside Norway.', 'It is long, and it sits beside Norway.'],
  ['BE', '056', 'world', 'Belgium', 'Belgium is a small country tucked beside the Netherlands.', 'It is small, with a short coast at the top left.'],
  ['NL', '528', 'world', 'Netherlands', 'The Netherlands is a low, flat country beside the North Sea.', 'It is small, with a wiggly coast and islands at the top.'],
  ['SK', '703', 'world', 'Slovakia', 'Slovakia is a small mountain country in the middle of Europe.', 'It is wide and short, with a pointy left end.'],
  ['CZ', '203', 'world', 'Czechia', 'Czechia is a small country of old towns, just west of Slovakia.', 'It is wide, with a round left side.'],
  ['UY', '858', 'world', 'Uruguay', 'Uruguay is a small country on the Atlantic coast of South America.', 'It is small and round, beside the sea.'],
  ['PY', '600', 'world', 'Paraguay', 'Paraguay sits in the middle of South America and has no sea coast.', 'It looks like two pieces joined together.'],
  ['ES', '724', 'world', 'Spain', 'Spain shares a big peninsula with Portugal, between the Atlantic and the Mediterranean.', 'It is a big, square-ish shape at a corner of Europe.'],
  ['PT', '620', 'world', 'Portugal', 'Portugal is on the far western edge of Europe, beside the Atlantic Ocean.', 'It is a thin rectangle on the edge of the sea.'],
  ['DEU', '276', 'world', 'Germany', 'Germany has old castles, deep forests, and the long Rhine River.', 'It is in the middle of Europe, a bit taller than wide.'],
  ['GR', '300', 'world', 'Greece', 'Greece has thousands of islands in blue seas.', 'It has fingers of land and lots of islands.'],
  ['IE', '372', 'world', 'Ireland', 'Ireland is so green that it is called the Emerald Isle.', 'It sits on a round island.'],
  ['PL', '616', 'world', 'Poland', 'Poland has sandy beaches in the north and mountains in the south.', 'It is almost a square.'],
  ['RU', '643', 'world', 'Russia', 'Russia is the biggest country in the world, stretching across Europe and Asia.', 'It is the biggest shape of all.'],
  ['MNG', '496', 'world', 'Mongolia', 'Mongolia has wide grasslands where many families live in round felt tents.', 'It is a wide oval with no coast.'],
  ['KZ', '398', 'world', 'Kazakhstan', 'Kazakhstan is the biggest country in the world with no ocean coast.', 'It is very wide, and far from the ocean.'],
  ['TH', '764', 'world', 'Thailand', 'Some people say Thailand looks like an elephant head with a long trunk.', 'It looks like an elephant head with a long trunk.'],
  ['VN', '704', 'world', 'Vietnam', 'Vietnam is long and thin, and it curves like an S beside the sea.', 'It is long and curvy, like the letter S.'],
  ['PH', '608', 'world', 'Philippines', 'The Philippines is made of more than seven thousand islands.', 'It is lots of islands close together.'],
  ['DZ', '012', 'world', 'Algeria', 'Algeria is the biggest country in Africa, and much of it is desert.', 'It is huge, and wider at the top.'],
  ['NG', '566', 'world', 'Nigeria', 'Nigeria has more people than any other country in Africa.', 'It is almost a square, with a coast at the bottom.'],
  ['NA', '516', 'world', 'Namibia', 'Namibia has some of the tallest sand dunes in the world.', 'It has a long, thin arm pointing to the right.'],
  ['ET', '231', 'world', 'Ethiopia', 'Ethiopia has high mountains, and coffee first grew there.', 'It is a big, round shape with no coast.'],
  ['TZ', '834', 'world', 'Tanzania', 'Tanzania has Kilimanjaro, the tallest mountain in Africa.', 'It has big lakes along its edges.'],
  ['MZ', '508', 'world', 'Mozambique', 'Mozambique has a long, sunny coast on the Indian Ocean.', 'It has a long coast on its right side.'],
  ['USA', '840', 'world', 'United States', 'The United States reaches from the Atlantic Ocean to the Pacific Ocean.', 'It is very wide, stretching from ocean to ocean.'],
  ['PE', '604', 'world', 'Peru', 'Peru has the high Andes mountains and the old city of Machu Picchu.', 'It sits on the left edge of its continent, by the ocean.'],
  ['COL', '170', 'world', 'Colombia', 'Colombia has coasts on both the Pacific Ocean and the Caribbean Sea.', 'It is at the very top of its continent.'],
  ['CU', '192', 'world', 'Cuba', 'Cuba is a long island in the warm Caribbean Sea.', 'It is a long, thin island, a bit like a lizard.'],
  ['PAN', '591', 'world', 'Panama', 'Panama has a canal where big ships cross from one ocean to another.', 'It is a skinny bridge of land shaped like an S.'],
  ['VE', '862', 'world', 'Venezuela', 'Venezuela has Angel Falls, the tallest waterfall in the world.', 'It is at the top of its continent, by the Caribbean Sea.'],
  ['GL', '304', 'world', 'Greenland', 'Greenland is the biggest island in the world. It is part of the Kingdom of Denmark.', 'It is a huge, icy island at the top.'],
  ['LK', '144', 'world', 'Sri Lanka', 'Sri Lanka is an island shaped like a teardrop, just south of India.', 'It is shaped like a teardrop.'],
  ['IDN', '360', 'world', 'Indonesia', 'Indonesia is made of thousands of islands along the equator.', 'It is a long line of islands.'],
  ['PG', '598', 'world', 'Papua New Guinea', 'Papua New Guinea has more languages than any other country.', 'It is half of a big island, with smaller ones beside it.'],
  ['DK', '208', 'world', 'Denmark', 'Denmark is a low, flat country made of a peninsula and many islands.', 'It is a thumb of land pointing up, with islands beside it.'],
  ['SA', '682', 'world', 'Saudi Arabia', 'Saudi Arabia covers most of a big, sandy peninsula.', 'It covers most of a big, square-ish peninsula.'],
  ['EE', '233', 'world', 'Estonia', 'Estonia is a small country by the sea, with more than two thousand islands.', 'It is small, with islands on its left.'],
  ['LV', '428', 'world', 'Latvia', 'Latvia is a small, green country on the Baltic Sea, just south of Estonia.', 'It is wider, with a round bay at the top.'],
  ['BJ', '204', 'world', 'Benin', 'Benin is a long, narrow country in West Africa, with a short, sandy coast.', 'It is long and thin, a little wider at the top.'],
  ['TG', '768', 'world', 'Togo', 'Togo is a thin strip of a country in West Africa, just west of Benin.', 'It is a very thin strip, like a ribbon.'],
  ['UG', '800', 'world', 'Uganda', 'Uganda shares Lake Victoria, the biggest lake in Africa, with its neighbors.', 'It is roundish, with a big lake at the bottom.'],
  ['RW', '646', 'world', 'Rwanda', 'Rwanda is called the land of a thousand hills.', 'It is small and roundish, like a fist.'],
];

export const PLACE = Object.fromEntries(
  RAW.map(([id, geo, map, name, fact, clue]) => [id, { id, geo, map, name, fact, clue }]),
);

export const PLACES = Object.values(PLACE);

/** How many rows the table has, so a test can catch a duplicate id. */
export const RAW_COUNT = RAW.length;

export function chapterById(id) {
  return CHAPTERS.find((chapter) => chapter.id === id) || null;
}

export function placesIn(chapterId) {
  const chapter = chapterById(chapterId);
  if (!chapter) return [];
  return chapter.placeIds.map((id) => PLACE[id]);
}

export function familyOf(id) {
  return FAMILIES.find((family) => family.includes(id)) || [];
}

/** The first chapter that holds a place (states and countries come before twins and tour). */
export function homeChapterOf(id) {
  return CHAPTERS.find((chapter) => chapter.placeIds.includes(id)) || null;
}
