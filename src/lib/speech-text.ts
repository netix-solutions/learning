// The voice guesses at shortened units ("15 min", "6 cm") and says them wrong, so
// it is always given the whole word: [one, more than one].
const UNITS: Record<string, [string, string]> = {
  mm: ["millimeter", "millimeters"], cm: ["centimeter", "centimeters"], m: ["meter", "meters"], km: ["kilometer", "kilometers"],
  in: ["inch", "inches"], ft: ["foot", "feet"], yd: ["yard", "yards"], mi: ["mile", "miles"],
  mg: ["milligram", "milligrams"], g: ["gram", "grams"], kg: ["kilogram", "kilograms"], oz: ["ounce", "ounces"], lb: ["pound", "pounds"], lbs: ["pound", "pounds"],
  mL: ["milliliter", "milliliters"], ml: ["milliliter", "milliliters"], L: ["liter", "liters"],
  sec: ["second", "seconds"], min: ["minute", "minutes"], hr: ["hour", "hours"], hrs: ["hour", "hours"],
};
const DIRECTIONS: Record<string, string> = { N: "north", S: "south", E: "east", W: "west" };
// A whole number, decimal, fraction or mixed number, then a unit. "in" is also a
// plain word ("3 in another"), so it only counts with its period or a semicolon.
const MEASURE = /(?<![\d.,/])((?:\d+ )?\d+\/\d+|\d[\d,]*(?:\.\d+)?|\.\d+)(\s*-\s*|\s*)((?:sq\.?|square|cu\.?|cubic) )?(?:(mm|cm|m|km|ft|yd|mi|mg|g|kg|oz|lbs?|m[Ll]|L|sec|min|hrs?)(?![A-Za-z'’/])(\.(?!\d))?|(in)(?:(\.)(?![\dA-Za-z])|(?=;)))/g;

function sayUnits(text: string): string {
  return text
    // Speeds: "100 cm/s" is "100 centimeters per second".
    .replace(/(\d\s*(?:cm|m|km|mi|ft))\/(s|sec|min|hr?)(?![A-Za-z])/g, (_, distance: string, time: string) => `${distance} per ${time.startsWith("s") ? "second" : time === "min" ? "minute" : "hour"}`)
    .replace(MEASURE, (match, amount: string, gap: string, power: string | undefined, unit: string | undefined, dot: string | undefined, inch: string | undefined, inchDot: string | undefined, at: number, whole: string) => {
      const after = whole.slice(at + match.length);
      // One of it, part of it, or describing a thing: "a 5 kg box" is a 5 kilogram box.
      const one = amount === "1" || /^\d+\/\d+$/.test(amount) || gap.includes("-") || /^ (?:bag|board|box|line|pole|ramp|ribbon|rock|rope|side|square|string|weight)\b/.test(after);
      const word = UNITS[unit ?? inch!][one ? 0 : 1];
      const shape = power ? (power.startsWith("sq") ? "square " : "cubic ") : "";
      // The period can end the sentence as well as the short form. Keep it if so.
      const ends = (dot ?? inchDot) && /^\s*($|["”')\]]|[A-Z])/.test(after);
      return `${amount}${gap.includes("-") ? "-" : " "}${shape}${word}${ends ? "." : ""}`;
    })
    // Units with no number in front, as in "sq cm" or "in cm".
    .replace(/\bsq\.? (?=(?:mm|cm|m|km|in|ft|yd|mi)\b)/g, "square ")
    .replace(/(?<![A-Za-z/])(mm|cm|km|kg|m[Ll])(?![A-Za-z/])/g, (unit: string) => UNITS[unit][1])
    .replace(/(\d+(?:\.\d+)?)\s*°\s*(?:([FC])(?![A-Za-z])|([NSEW])(?![A-Za-z]))?/g, (_, n: string, scale: string | undefined, way: string | undefined) =>
      `${n} ${n === "1" ? "degree" : "degrees"}${scale ? (scale === "F" ? " Fahrenheit" : " Celsius") : way ? ` ${DIRECTIONS[way]}` : ""} `)
    .replace(/(\d+)\s*¢/g, (_, n: string) => `${n} ${n === "1" ? "cent" : "cents"}`);
}

// Shared normalization for generated clips and live ElevenLabs requests.
export function forSpeech(text: string): string {
  return sayUnits(text)
    // Fill-in-the-blank markers (e.g. "Living things need ___ to grow", or
    // "7 ___ 17") — a teacher reads the gap as "blank", not "underscore".
    .replace(/_{2,}/g, " blank ")
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/−/g, " minus ")
    .replace(/(\d)\s*-\s*(\d)/g, "$1 minus $2")
    .replace(/\+/g, " plus ")
    .replace(/=/g, " equals ")
    .replace(/≠/g, " is not equal to ")
    .replace(/≤/g, " less than or equal to ")
    .replace(/≥/g, " greater than or equal to ")
    .replace(/</g, " less than ")
    .replace(/>/g, " greater than ")
    .replace(/(\d)\s*\/\s*(\d)/g, "$1 over $2")
    .replace(/(\d)\s*%/g, "$1 percent")
    .replace(/\$\s*(\d[\d,]*)\.(\d\d)\b/g, (_, d, c) => `${d} ${d === "1" ? "dollar" : "dollars"}${c === "00" ? "" : ` and ${Number(c)} cents`}`)
    .replace(/\$\s*(\d[\d,]*\d|\d)/g, (_, d) => `${d} ${d === "1" ? "dollar" : "dollars"}`)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2190}-\u{21FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, " ")
    // No awkward pause before punctuation (e.g. "blank ." -> "blank.").
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

