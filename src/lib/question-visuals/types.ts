/**
 * What picture goes with a question. A spec only holds what the question
 * already says: an asked-for number, name or label is drawn as "?".
 */
export type Coin = "penny" | "nickel" | "dime" | "quarter";
export type FractionPart = { n: number; d: number; label?: string };
export type BarPart = { size: number; label: string; tone?: "a" | "b" | "ask" };
/** A named place in map-data.ts to point at, with a label or "?". */
export type Pin = { place: string; label: string };

export type MathVisual =
  | { kind: "counters"; a: number; b: number; mode: "join" | "take" | "missing" }
  | { kind: "dot-rows"; rows: { label: string; n: number }[] }
  | { kind: "track"; boxes: string[] }
  | { kind: "number-line"; min: number; max: number; step: number; labels: number[]; marks?: { at: number; label: string }[]; hops?: { from: number; to: number; label: string }[] }
  | { kind: "blocks"; numbers: { value: number; label?: string }[] }
  | { kind: "place-chart"; value: number }
  | { kind: "array"; rows: number; cols: number }
  | { kind: "groups"; groups: number; each: number }
  | { kind: "pairs"; n: number }
  | { kind: "bars"; rows: { name?: string; parts: BarPart[]; total?: string }[] }
  | { kind: "coins"; coins: Coin[]; note?: string }
  | { kind: "price"; costs: string; pays: string }
  | { kind: "clocks"; clocks: { h: number; m: number; caption?: string }[]; between?: string }
  | { kind: "shapes"; shapes: { name: string; label?: string }[] }
  | { kind: "fractions"; whole: "bar" | "circle"; items: FractionPart[]; op?: "+" | "−"; ask?: boolean }
  | { kind: "rectangle"; w: number; h: number; wLabel: string; hLabel: string; grid?: boolean; edge?: boolean; inside?: string; gap?: string }
  | { kind: "votes"; bars: { label: string; n: number }[] }
  | { kind: "pictograph"; key: string; rows: { label: string; n: number }[] }
  | { kind: "angle"; mode: "plain" | "turn" | "split"; degrees: number; whole?: number }
  | { kind: "hundredths"; items: { n: number; d: 10 | 100; label?: string }[] }
  | { kind: "overlap"; a: number; b: number }
  | { kind: "coordinates"; start: [number, number]; end?: [number, number]; max: number }
  | { kind: "dot-plot"; values: number[] }
  | { kind: "columns"; values: (number | null)[]; mean?: number }
  | { kind: "box"; l: number; w: number; h: number; labels: [string, string, string]; cubes?: boolean; count?: number }
  | { kind: "cube-trains"; rows: { name: string; n: number | null; unit?: string }[] }
  | { kind: "day-line" };

export type LandformName =
  | "island" | "islands" | "peninsula" | "cape" | "lake" | "pond" | "river" | "mountain" | "range" | "hill"
  | "valley" | "plain" | "plateau" | "canyon" | "cliff" | "desert" | "volcano" | "bay" | "delta" | "isthmus"
  | "strait" | "glacier" | "coast" | "wetland" | "forest";

export type TopicVisual =
  | { kind: "picture"; art: { set: "landform"; name: LandformName } | { set: "animal"; name: string }; alt: string }
  | { kind: "plant"; point?: "roots" | "stem" | "leaf" | "flower" | "fruit" }
  | { kind: "cycle"; of: "butterfly" | "frog" | "bean" | "seasons"; hide?: number; names?: boolean }
  | { kind: "shadow"; scene: "low-sun" | "high-sun" | "torch" | "lamp" | "all-day" }
  | { kind: "magnets"; left: "NS" | "SN" | "??"; right?: "NS" | "SN"; arrows?: "apart" }
  | { kind: "magnet-pull"; object: "clip" | "paper" | "can" }
  | { kind: "particles"; show: ("solid" | "liquid" | "gas")[]; names?: boolean }
  | { kind: "thermometers"; readings: { value: number; label: string }[] }
  | { kind: "tug"; left: number; right: number }
  | { kind: "push"; scene: "both-sides" | "carts" | "empty-full" | "ramps" | "surfaces" | "drop" | "throw" | "table" | "wall" }
  | { kind: "water-cycle"; ask?: "evaporation" | "condensation" | "precipitation" | "collection" | "sun" | "plants" }
  | { kind: "cold-glass" }
  | { kind: "chain"; items: string[] }
  | { kind: "circuit"; state: "closed" | "open" | "gap" | "two-batteries"; point?: "switch" | "battery" }
  | { kind: "heat"; scene: "spoon" | "cocoa" | "ice-tea" | "stove" | "campfire" }
  | { kind: "moon"; phases: number[]; ask?: boolean }
  | { kind: "moon-orbit"; at: number; hide?: "Sun" | "Earth" | "Moon" }
  | { kind: "solar"; ask?: string; point?: string[] }
  | { kind: "earth-light"; mode: "day-night" | "tilt" }
  | { kind: "body"; point: "brain" | "lungs" | "heart" | "stomach" | "kidneys" | "bones" | "blood" }
  | { kind: "soil"; ask: number }
  | { kind: "tool"; name: "thermometer" | "rain-gauge" | "wind-vane" | "anemometer" | "compass" | "balance" | "scale" }
  | { kind: "weather-days"; days: { name: string; sky: "sun" | "rain" }[] }
  | { kind: "rain-weeks"; rows: { label: string; n: number }[] }
  | { kind: "mass"; parts: string[] }
  | { kind: "sky"; scene: "sunrise" | "sunset" | "rainbow" | "clouds" | "night" | "lightning" }
  | { kind: "compass-rose"; hide?: ("N" | "E" | "S" | "W" | "NE")[]; face?: "N" | "E" | "S" }
  | { kind: "world"; mark?: string[]; pins?: Pin[]; lines?: ("equator" | "prime")[] }
  | { kind: "usa"; mark?: string[]; pins?: Pin[]; river?: boolean; ranges?: ("rockies" | "appalachians")[]; view?: "east" }
  | { kind: "florida"; pins?: Pin[]; mark?: "panhandle" | "keys" }
  | { kind: "globe"; lines: "latitude" | "longitude" | "both"; mark?: "equator" | "prime" | "north-pole" | "south-pole" | "north-half" | "south-half" | "west-half" | "cancer" | "capricorn" | "crossing"; names?: ("equator" | "prime")[] }
  | { kind: "map-key"; point: "key" | "title" | "rose" | "scale" | "river" | "tree" | "school" | "star" | "airport" | "grid" }
  | { kind: "market"; items: number; buyers: number }
  | { kind: "swap"; left: string; right: string }
  | { kind: "choice"; picked: string; other: string }
  | { kind: "branches"; ask: "legislative" | "executive" | "judicial" | "all"; hide?: "names" | "name" | "job" }
  | { kind: "levels"; names?: boolean }
  | { kind: "bill"; ask: 0 | 1 | 2 }
  | { kind: "flag" }
  | { kind: "traffic-light"; light: "red" | "green" }
  | { kind: "timeline"; events: { year: number; label: string }[] }
  | { kind: "strip"; items: string[]; ask: number };

export type QuestionVisual = MathVisual | TopicVisual;

/** The parts of a question the pickers look at. */
export type VisualQuestion = { subject_id: string; skill?: string | null; grade: string; prompt: string; kind?: string | null; choices?: string[] | null };
