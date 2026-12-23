/** The map data (data/atlas.json: us, world, continents) and the globe's land (data/globe.json), loaded once. */
const ATLAS_URL = new URL('../data/atlas.json', import.meta.url);
const GLOBE_URL = new URL('../data/globe.json', import.meta.url);
let atlasPromise = null;
let globePromise = null;

export function loadAtlas() {
  atlasPromise ||= fetch(ATLAS_URL).then((r) => r.json());
  return atlasPromise;
}
export function loadGlobe() {
  globePromise ||= fetch(GLOBE_URL).then((r) => r.json());
  return globePromise;
}
