import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

// Social share card used for SMS, iMessage, link unfurls, and social previews.
// 1200×630 is the standard Open Graph / Twitter "summary_large_image" size.
export const alt =
  "SunSharp — playful K–5 summer learning in math, reading & science";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SUBJECTS = [
  { name: "Math", color: "#b3a6ff" },
  { name: "Reading", color: "#ff9cc2" },
  { name: "Science", color: "#66e3a4" },
];

export default async function Image() {
  const fonts = join(process.cwd(), "src/app/_og-assets");
  const [bold, semibold, emblem] = await Promise.all([
    readFile(join(fonts, "lexend-700.ttf")),
    readFile(join(fonts, "lexend-600.ttf")),
    readFile(join(fonts, "emblem.png"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          gap: 56,
          padding: "0 72px",
          background: "#5cd3ff",
          color: "#17164a",
          fontFamily: "Lexend",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontWeight: 700, fontSize: 128, lineHeight: 1, letterSpacing: -5 }}>
            SunSharp
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 26, fontSize: 46, lineHeight: 1.2 }}>
            <span>A little practice.</span>
            <span>A big adventure.</span>
          </div>
          <div style={{ display: "flex", gap: 14, marginTop: 44 }}>
            {SUBJECTS.map((s) => (
              <div
                key={s.name}
                style={{ display: "flex", padding: "16px 28px", borderRadius: 24, background: s.color, fontSize: 32 }}
              >
                {s.name}
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", width: 400, height: 400 }}>
          <img src={`data:image/png;base64,${emblem}`} alt="" width={400} height={400} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Lexend", data: bold, style: "normal", weight: 700 },
        { name: "Lexend", data: semibold, style: "normal", weight: 600 },
      ],
    },
  );
}
