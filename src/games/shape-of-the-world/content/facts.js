// Facts the clue puzzles are judged on. Every row was checked by hand against standard references.
// home = [city, lat, lon] of the child's town. langs = official or main national languages.
// water = seas, oceans and big lakes the country touches. border = neighbours that matter for a puzzle.
export const FACTS = {
  // Africa
  KEN: { name: 'Kenya', home: ['Mombasa', -4.04, 39.67], cont: 'africa', water: ['Indian Ocean', 'Lake Victoria'], langs: ['sw', 'en'] },
  TZ: { name: 'Tanzania', home: ['Dar es Salaam', -6.79, 39.28], cont: 'africa', water: ['Indian Ocean', 'Lake Victoria'], langs: ['sw', 'en'] },
  UG: { name: 'Uganda', home: ['Kampala', 0.35, 32.58], cont: 'africa', water: ['Lake Victoria'], langs: ['en', 'sw'], landlocked: true, rivers: ['Nile'] },
  ET: { name: 'Ethiopia', home: ['Addis Ababa', 9.03, 38.74], cont: 'africa', water: [], langs: ['am'], landlocked: true, rivers: ['Nile'] },
  NG: { name: 'Nigeria', home: ['Lagos', 6.52, 3.38], cont: 'africa', water: ['Atlantic Ocean'], langs: ['en'] },
  EG: { name: 'Egypt', home: ['Cairo', 30.04, 31.24], cont: 'africa', water: ['Mediterranean Sea', 'Red Sea'], langs: ['ar'], landmarks: ['pyramids'], rivers: ['Nile'] },
  SDN: { name: 'Sudan', home: ['Khartoum', 15.5, 32.56], cont: 'africa', water: ['Red Sea'], langs: ['ar', 'en'], landmarks: ['pyramids'], rivers: ['Nile'] },
  LBY: { name: 'Libya', home: ['Tripoli', 32.89, 13.19], cont: 'africa', water: ['Mediterranean Sea'], langs: ['ar'] },
  DZ: { name: 'Algeria', home: ['Algiers', 36.75, 3.06], cont: 'africa', water: ['Mediterranean Sea'], langs: ['ar'] },
  ZA: { name: 'South Africa', home: ['Cape Town', -33.92, 18.42], cont: 'africa', water: ['Atlantic Ocean', 'Indian Ocean'], langs: ['en', 'zu'] },
  MG: { name: 'Madagascar', home: ['Antananarivo', -18.88, 47.51], cont: 'africa', water: ['Indian Ocean'], langs: ['mg', 'fr'], island: true },
  NA: { name: 'Namibia', home: ['Windhoek', -22.56, 17.08], cont: 'africa', water: ['Atlantic Ocean'], langs: ['en'] },
  SEN: { name: 'Senegal', home: ['Dakar', 14.69, -17.45], cont: 'africa', water: ['Atlantic Ocean'], langs: ['fr', 'wo'] },
  RW: { name: 'Rwanda', home: ['Kigali', -1.95, 30.06], cont: 'africa', water: [], langs: ['rw', 'en', 'fr'], landlocked: true },
  BJ: { name: 'Benin', home: ['Cotonou', 6.37, 2.39], cont: 'africa', water: ['Atlantic Ocean'], langs: ['fr'] },
  TG: { name: 'Togo', home: ['Lome', 6.13, 1.22], cont: 'africa', water: ['Atlantic Ocean'], langs: ['fr'] },
  MZ: { name: 'Mozambique', home: ['Maputo', -25.97, 32.57], cont: 'africa', water: ['Indian Ocean'], langs: ['pt'] },
  // Europe and the north
  NO: { name: 'Norway', home: ['Tromso', 69.65, 18.96], cont: 'europe', water: ['North Sea', 'Norwegian Sea', 'Barents Sea'], langs: ['no'], fjords: true, border: ['SE', 'RU', 'FIN'] },
  FIN: { name: 'Finland', home: ['Ivalo', 68.66, 27.54], cont: 'europe', water: ['Baltic Sea'], langs: ['fi'], border: ['NO', 'SE', 'RU'] },
  SE: { name: 'Sweden', home: ['Abisko', 68.35, 18.83], cont: 'europe', water: ['Baltic Sea'], langs: ['sv'], border: ['NO', 'FIN'] },
  RU: { name: 'Russia', home: ['Murmansk', 68.97, 33.08], cont: 'europe', water: ['Arctic Ocean'], langs: ['ru'], border: ['NO'] },
  IS: { name: 'Iceland', home: ['Reykjavik', 64.15, -21.94], cont: 'europe', water: ['Atlantic Ocean'], langs: ['is'], island: true, fjords: true, border: [] },
  GL: { name: 'Greenland', home: ['Ilulissat', 69.22, -51.1], cont: 'namerica', water: ['Atlantic Ocean', 'Arctic Ocean'], langs: ['kl'], island: true, fjords: true, border: [] },
  CAN: { name: 'Canada', home: ['Inuvik', 68.36, -133.72], cont: 'namerica', water: ['Pacific Ocean', 'Atlantic Ocean', 'Arctic Ocean'], langs: ['en', 'fr'], fjords: true, border: [] },
  JP: { name: 'Japan', home: ['Tokyo', 35.68, 139.69], cont: 'asia', water: ['Pacific Ocean'], langs: ['ja'], island: true },
  USA: { name: 'United States', home: ['Los Angeles', 34.05, -118.24], cont: 'namerica', water: ['Pacific Ocean', 'Atlantic Ocean'], langs: ['en'] },
  ES: { name: 'Spain', home: ['Madrid', 40.42, -3.7], cont: 'europe', water: ['Atlantic Ocean', 'Mediterranean Sea'], langs: ['es'] },
  // South Pacific and south
  AU: { name: 'Australia', home: ['Sydney', -33.87, 151.21], cont: 'oceania', water: ['Pacific Ocean', 'Indian Ocean'], langs: ['en'] },
  NZ: { name: 'New Zealand', home: ['Wellington', -41.29, 174.78], cont: 'oceania', water: ['Pacific Ocean'], langs: ['en', 'mi'], island: true, fjords: true },
  PG: { name: 'Papua New Guinea', home: ['Port Moresby', -9.44, 147.18], cont: 'oceania', water: ['Pacific Ocean'], langs: ['en'] },
  // South America and Mexico
  CL: { name: 'Chile', home: ['Santiago', -33.45, -70.67], cont: 'samerica', water: ['Pacific Ocean'], langs: ['es'], fjords: true },
  AR: { name: 'Argentina', home: ['Buenos Aires', -34.6, -58.38], cont: 'samerica', water: ['Atlantic Ocean'], langs: ['es'] },
  BR: { name: 'Brazil', home: ['Brasilia', -15.79, -47.88], cont: 'samerica', water: ['Atlantic Ocean'], langs: ['pt'] },
  PE: { name: 'Peru', home: ['Lima', -12.05, -77.04], cont: 'samerica', water: ['Pacific Ocean'], langs: ['es', 'qu'] },
  PY: { name: 'Paraguay', home: ['Asuncion', -25.26, -57.58], cont: 'samerica', water: [], langs: ['es', 'gn'], landlocked: true },
  BOL: { name: 'Bolivia', home: ['La Paz', -16.5, -68.15], cont: 'samerica', water: [], langs: ['es', 'qu', 'ay'], landlocked: true },
  UY: { name: 'Uruguay', home: ['Montevideo', -34.9, -56.16], cont: 'samerica', water: ['Atlantic Ocean'], langs: ['es'] },
  COL: { name: 'Colombia', home: ['Bogota', 4.71, -74.07], cont: 'samerica', water: ['Pacific Ocean', 'Caribbean Sea'], langs: ['es'] },
  VE: { name: 'Venezuela', home: ['Caracas', 10.5, -66.9], cont: 'samerica', water: ['Atlantic Ocean'], langs: ['es'] },
  PAN: { name: 'Panama', home: ['Panama City', 8.98, -79.52], cont: 'namerica', water: ['Pacific Ocean', 'Caribbean Sea'], langs: ['es'] },
  MX: { name: 'Mexico', home: ['Mexico City', 19.43, -99.13], cont: 'namerica', water: ['Pacific Ocean', 'Gulf of Mexico', 'Caribbean Sea'], langs: ['es'] },
  // Arabia
  SA: { name: 'Saudi Arabia', home: ['Riyadh', 24.71, 46.68], cont: 'asia', water: ['Red Sea'], langs: ['ar'] },
};

/**
 * US states: the neighbours on each side, as written on a map with north up. Only states a puzzle
 * mentions are listed. Each list holds states that touch along that side of the state.
 */
export const NEI = {
  OK: { N: ['KS', 'CO'], E: ['AR-US', 'MO'], S: ['TX'], W: ['NM', 'CO'] },
  TX: { N: ['OK'], E: ['LA', 'AR-US'], W: ['NM'] },
  NM: { N: ['CO'], E: ['TX', 'OK'], S: ['TX'], W: ['AZ'] },
  'AR-US': { N: ['MO'], E: ['TN', 'MS'], S: ['LA'], W: ['OK'] },
  LA: { N: ['AR-US'], E: ['MS'], W: ['TX'] },
  KS: { N: ['NE'], E: ['MO'], S: ['OK'], W: ['CO'] },
  CO: { N: ['WY', 'NE'], E: ['KS', 'NE'], S: ['NM', 'OK'], W: ['UT'] },
  NE: { N: ['SD'], E: ['IA', 'MO'], S: ['KS', 'CO'], W: ['WY', 'CO'] },
  MO: { N: ['IA'], E: ['IL', 'KY', 'TN'], S: ['AR-US'], W: ['KS', 'OK'] },
  IA: { N: ['MN'], E: ['WI', 'IL'], S: ['MO'], W: ['NE', 'SD'] },
  MN: { E: ['WI'], S: ['IA'], W: ['ND', 'SD'] },
  WI: { S: ['IL'], W: ['MN', 'IA'] },
  IL: { N: ['WI'], E: ['IN-US', 'KY'], S: ['KY', 'MO'], W: ['IA', 'MO'] },
  SD: { N: ['ND'], E: ['MN', 'IA'], S: ['NE'], W: ['WY', 'MT'] },
  ND: { E: ['MN'], S: ['SD'], W: ['MT'] },
  OR: { N: ['WA'], E: ['ID', 'NV'], S: ['CA', 'NV'] },
  WA: { E: ['ID'], S: ['OR'] },
  CA: { N: ['OR'], E: ['NV', 'AZ'] },
  ID: { N: [], E: ['MT', 'WY'], S: ['NV', 'UT'], W: ['WA', 'OR'] },
  NV: { N: ['OR', 'ID'], E: ['UT', 'AZ'], S: ['AZ', 'CA'], W: ['CA'] },
  UT: { N: ['ID', 'WY'], E: ['WY', 'CO'], S: ['AZ'], W: ['NV'] },
  WY: { N: ['MT'], E: ['SD', 'NE'], S: ['CO', 'UT'], W: ['ID', 'UT'] },
  MT: { E: ['ND', 'SD'], S: ['WY', 'ID'], W: ['ID'] },
  AZ: { N: ['UT'], E: ['NM'], W: ['NV', 'CA'] },
};
/** Shape cues the letters use, from the state's own outline. */
export const SHAPE = {
  OK: ['panhandle-west'], NM: ['step-south'], TX: ['handle-north'], 'AR-US': ['river-east'], LA: ['boot'],
  NE: ['panhandle-west'], ID: ['panhandle-north'], KS: ['rectangle'], CO: ['box'], MO: ['heel'],
};
export const RIVERS = { OR: ['Columbia River'], WA: ['Columbia River'], ID: ['Snake River'], CA: [], NV: [] };
export const PACIFIC_STATES = ['CA', 'OR', 'WA', 'AK', 'HI'];
export const INSET_STATES = ['AK', 'HI'];

/** Which states touch which, from the us-atlas topology (topojson neighbors), for the states a puzzle uses. */
export const TOUCH = {
  OR: ['WA', 'ID', 'NV', 'CA'], WA: ['OR', 'ID'], ID: ['WA', 'OR', 'NV', 'UT', 'WY', 'MT'], CA: ['OR', 'NV', 'AZ'], NV: ['OR', 'ID', 'UT', 'AZ', 'CA'], AK: [], HI: [],
  UT: ['ID', 'WY', 'CO', 'AZ', 'NV'], WY: ['MT', 'SD', 'NE', 'CO', 'UT', 'ID'], MT: ['ID', 'WY', 'SD', 'ND'], AZ: ['CA', 'NV', 'UT', 'NM'],
};
