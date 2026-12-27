/**
 * Draws the small maps that go with geography and history questions and writes
 * them to src/components/visuals/map-data.ts as plain SVG paths.
 *
 * The map sources (Natural Earth and US Census shapes, both public domain) are
 * only needed to run this, so they are not in package.json:
 *   npm install --no-save world-atlas us-atlas topojson-client topojson-server topojson-simplify d3-geo polygon-clipping
 *   node scripts/build-question-maps.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

// QUESTION_MAP_MODULES lets the sources live outside the project.
const require = createRequire(process.env.QUESTION_MAP_MODULES ? join(process.env.QUESTION_MAP_MODULES, "x.js") : import.meta.url);
const { feature, merge } = require("topojson-client");
const { topology } = require("topojson-server");
const { presimplify, simplify } = require("topojson-simplify");
const { geoNaturalEarth1, geoAlbersUsa, geoMercator } = require("d3-geo");
const clipping = require("polygon-clipping");
const read = (name) => JSON.parse(readFileSync(require.resolve(name), "utf8"));

/* ---------- world ---------- */
const CONTINENTS = {
  "North America": "Canada|United States of America|Mexico|Greenland|Guatemala|Belize|Honduras|El Salvador|Nicaragua|Costa Rica|Panama|Cuba|Haiti|Dominican Rep.|Jamaica|Bahamas|Puerto Rico|Trinidad and Tobago",
  "South America": "Brazil|Argentina|Chile|Peru|Bolivia|Paraguay|Uruguay|Ecuador|Colombia|Venezuela|Guyana|Suriname|Falkland Is.",
  Europe: "Norway|Sweden|Finland|Denmark|Iceland|United Kingdom|Ireland|France|Spain|Portugal|Belgium|Netherlands|Luxembourg|Germany|Switzerland|Austria|Italy|Poland|Czechia|Slovakia|Hungary|Slovenia|Croatia|Bosnia and Herz.|Serbia|Montenegro|Kosovo|Albania|Macedonia|Greece|Bulgaria|Romania|Moldova|Ukraine|Belarus|Lithuania|Latvia|Estonia",
  Australia: "Australia|New Zealand|Papua New Guinea|New Caledonia|Vanuatu|Solomon Is.",
  Antarctica: "Antarctica|Fr. S. Antarctic Lands",
  Africa: "Algeria|Angola|Benin|Botswana|Burkina Faso|Burundi|Cameroon|Central African Rep.|Chad|Congo|Côte d'Ivoire|Dem. Rep. Congo|Djibouti|Egypt|Eq. Guinea|Eritrea|eSwatini|Ethiopia|Gabon|Gambia|Ghana|Guinea|Guinea-Bissau|Kenya|Lesotho|Liberia|Libya|Madagascar|Malawi|Mali|Mauritania|Morocco|Mozambique|Namibia|Niger|Nigeria|Rwanda|S. Sudan|Senegal|Sierra Leone|Somalia|Somaliland|South Africa|Sudan|Tanzania|Togo|Tunisia|Uganda|W. Sahara|Zambia|Zimbabwe",
};
const COUNTRIES = ["United States of America", "Canada", "Mexico", "Brazil", "China", "Japan", "Egypt", "France", "Germany", "Russia", "Spain"];
const atlas = read("world-atlas/countries-110m.json");
const countries = feature(atlas, atlas.objects.countries).features.filter((c) => c.properties.name !== "Fiji");
const home = (name) => Object.keys(CONTINENTS).find((c) => CONTINENTS[c].split("|").includes(name)) ?? "Asia";
const world = geoNaturalEarth1().scale(63).translate([180, 90]);
const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return sum + x * b - a * y; }, 0) / 2);
/** Shapes too small to see are left out. */
const draw = (geometry, smallest = 0.6) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates)
  .filter((rings) => area(rings[0]) > smallest)
  .flatMap((rings) => rings.filter((ring) => area(ring) > smallest))
  .map((ring) => `M${ring.slice(0, -1).map((p) => p.map((n) => +n.toFixed(1)).join(" ")).join("L")}Z`).join("");
const polygonsOf = (geometry) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates);
/** Points on the 180 degree line belong with the rest of their shape, not on the far side of the map. */
const oneSide = (ring) => {
  const east = ring.filter(([lon]) => lon > 0).length > ring.length / 2;
  return ring.map(([lon, lat]) => (Math.abs(lon) > 179.9 ? [east ? 179.99 : -179.99, lat] : [lon, lat]));
};
const landFeatures = countries.flatMap(({ properties: { name }, geometry }) => {
  const make = (continent, coordinates) => ({ type: "Feature", properties: { name, continent }, geometry: { type: "MultiPolygon", coordinates: coordinates.map((rings) => rings.map((ring) => oneSide(ring).map((p) => world(p)))) } });
  if (name === "France") {
    const guiana = (rings) => rings[0][0][0] < -30;
    return [make("Europe", polygonsOf(geometry).filter((r) => !guiana(r))), { ...make("South America", polygonsOf(geometry).filter(guiana)), properties: { name: "French Guiana", continent: "South America" } }];
  }
  if (name !== "Russia") return [make(home(name), polygonsOf(geometry))];
  // Russia is on two continents: the Ural Mountains, near 60 degrees east, are the usual line.
  // Its far east also crosses the 180 degree line, so it is cut there too.
  const whole = polygonsOf(geometry).map((rings) => rings.map((ring) => ring.map(([lon, lat]) => [lon < 0 ? lon + 360 : lon, lat])));
  const between = (from, to) => clipping.intersection(whole, [[[from, 30], [to, 30], [to, 88], [from, 88], [from, 30]]]).map((rings) => rings.map((ring) => ring.toReversed()));
  const farEast = between(180, 200).map((rings) => rings.map((ring) => ring.map(([lon, lat]) => [Math.max(lon - 360, -179.99), lat])));
  return [make("Europe", between(0, 60)), make("Asia", [...between(60, 179.99), ...farEast])];
});
const land = simplify(presimplify(topology({ land: { type: "FeatureCollection", features: landFeatures } }, 1e5)), 0.25);
const shapes = land.objects.land.geometries;
const worldPaths = Object.fromEntries([...Object.keys(CONTINENTS), "Asia"].map((name) => [name, draw(merge(land, shapes.filter((g) => g.properties.continent === name)))]));
const countryPaths = Object.fromEntries(COUNTRIES.map((name) => [name === "United States of America" ? "United States" : name, draw(merge(land, shapes.filter((g) => g.properties.name === name)), 0.3)]));
const WORLD_PLACES = {
  "Atlantic Ocean": [-38, 28], "Pacific Ocean": [-150, 5], "West Pacific": [165, 20], "Indian Ocean": [78, -22], "Arctic Ocean": [-10, 81], "Southern Ocean": [20, -61],
  "North America": [-101, 46], "South America": [-59, -14], Europe: [18, 51], Africa: [20, 7], Asia: [92, 47], Australia: [134, -25], Antarctica: [30, -78],
  "United States": [-98, 39], Florida: [-81.5, 28], Spain: [-4, 40], Caribbean: [-73, 22], "Origin": [0, 0], "Philadelphia": [-75, 40], Everest: [87, 28], Sahara: [12, 23], Amazon: [-62, -5], Nile: [31, 20], "New Zealand": [172, -42], Egypt: [30, 27],
};
const edge = Array.from({ length: 37 }, (_, i) => 90 - i * 5);
const outline = `M${[...edge.map((lat) => world([-179.99, lat])), ...edge.map((lat) => world([179.99, -lat]))].map((p) => p.map((n) => n.toFixed(1)).join(" ")).join("L")}Z`;

/* ---------- United States ---------- */
const usAtlas = read("us-atlas/states-10m.json");
const stateFeatures = feature(usAtlas, usAtlas.objects.states).features.filter((s) => +s.id < 60 && s.properties.name !== "District of Columbia");
const albers = geoAlbersUsa().scale(440).translate([165, 103]);
const projected = { type: "FeatureCollection", features: stateFeatures.map((s) => ({ ...s, geometry: projectGeometry(s.geometry, albers) })).filter((s) => s.geometry.coordinates.length) };
function projectGeometry(geometry, projection) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return { type: "MultiPolygon", coordinates: polygons.map((rings) => rings.map((ring) => ring.map((p) => projection(p)).filter(Boolean)).filter((r) => r.length > 3)).filter((p) => p.length) };
}
const usTopology = simplify(presimplify(topology({ states: projected }, 1e5)), 0.35);
const statePaths = Object.fromEntries(feature(usTopology, usTopology.objects.states).features.map((s) => {
  // Islands too small to see at this size are left out.
  return [s.properties.name, draw(s.geometry, s.properties.name === "Rhode Island" ? 0 : 0.8)];
}));
const nation = draw(merge(usTopology, usTopology.objects.states.geometries), 0.8);
const USA_PLACES = {
  "Great Lakes": [-86, 44.8], "Atlantic Ocean": [-72.5, 33], "Pacific Ocean": [-127, 40], Gulf: [-90, 27.3], Canada: [-102, 50.5], Mexico: [-104, 27], "Rocky Mountains": [-109, 43], Appalachians: [-80.5, 37.8],
  "Great Plains": [-100, 41], Mississippi: [-90.7, 35], "Mississippi top": [-94.5, 46.8], "Washington DC": [-77, 38.9], Orlando: [-81.4, 28.5], Philadelphia: [-75.2, 39.95], "New York": [-74, 40.7], Jamestown: [-76.8, 37.2], Boston: [-71, 42.4], "Grand Canyon": [-112, 36.2], Florida: [-81.8, 28.6],
};
const line = (points, projection) => `M${points.map((p) => projection(p).map((n) => n.toFixed(1)).join(" ")).join("L")}`;
const river = line([[-95.2, 47.2], [-93.2, 45], [-91.2, 43], [-90.3, 41.7], [-91.4, 40.2], [-90.2, 38.7], [-89.2, 37], [-90, 35.1], [-91.1, 33.4], [-91.4, 31.3], [-90.1, 29.9], [-89.3, 29.1]], albers);
const RANGES = { rockies: [[-114, 48], [-112, 45.5], [-110, 43], [-106.8, 40], [-106, 37]], appalachians: [[-84.5, 34.8], [-82, 36.5], [-80, 38.5], [-77.5, 41], [-74, 43]] };

/* ---------- Florida ---------- */
const floridaMap = geoMercator().scale(1050).translate([110, 78]).center([-83.6, 28.2]);
const near = ["Florida", "Georgia", "Alabama"].map((name) => stateFeatures.find((s) => s.properties.name === name));
const nearTopology = simplify(presimplify(topology({ states: { type: "FeatureCollection", features: near.map((s) => ({ ...s, geometry: projectGeometry(s.geometry, floridaMap) })) } }, 1e5)), 0.6);
const floridaPaths = Object.fromEntries(feature(nearTopology, nearTopology.objects.states).features.map((s) => [s.properties.name, draw(s.geometry, 0.4)]));
const FLORIDA_PLACES = {
  "Atlantic Ocean": [-79.4, 29.4], Gulf: [-85.2, 28], Tallahassee: [-84.28, 30.44], Miami: [-80.25, 25.8], Orlando: [-81.38, 28.54], Tampa: [-82.46, 27.95], Jacksonville: [-81.66, 30.33], "St. Augustine": [-81.35, 29.9], Panhandle: [-86.2, 30.75],
  Keys: [-81.4, 24.6], Okeechobee: [-80.85, 26.95], Everglades: [-80.9, 25.85], Kennedy: [-80.65, 28.57], Georgia: [-83.2, 31.4], Alabama: [-86.7, 31.6], "South Florida": [-80.8, 26.3],
};
const places = (table, projection) => Object.fromEntries(Object.entries(table).map(([name, at]) => [name, projection(at).map((n) => +n.toFixed(1))]));

const out = `/** Made by scripts/build-question-maps.mjs. Do not edit by hand. */
export const WORLD = ${JSON.stringify({ outline, continents: worldPaths, countries: countryPaths, places: places(WORLD_PLACES, world), equator: world([0, 0])[1], prime: line(edge.map((lat) => [0, lat]), world) })};
export const USA = ${JSON.stringify({ nation, states: statePaths, places: places(USA_PLACES, geoAlbersUsa().scale(440).translate([165, 103])), river, rockies: line(RANGES.rockies, albers), appalachians: line(RANGES.appalachians, albers) })};
export const FLORIDA = ${JSON.stringify({ states: floridaPaths, places: places(FLORIDA_PLACES, floridaMap) })};
`;
writeFileSync(new URL("../src/components/visuals/map-data.ts", import.meta.url), out);
console.log(`map-data.ts: ${Math.round(out.length / 1024)} KB`);
