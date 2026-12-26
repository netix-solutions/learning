import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SunBook } from "@/components/ui/Art";

// Social share card used for SMS, iMessage, link unfurls, and social previews.
// 1200×630 is the standard Open Graph / Twitter "summary_large_image" size.
export const alt =
  "SunSharp — playful K–5 summer learning in math, reading & science";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const SUBJECTS = [
  { name: "Math", color: "#8ec5ff" },
  { name: "Reading", color: "#ff9fb8" },
  { name: "Science", color: "#7fe0a7" },
];

export default async function Image() {
  const fonts = join(process.cwd(), "src/app/_og-assets");
  const [bagel, lexend] = await Promise.all([
    readFile(join(fonts, "bagel-fat-one.ttf")),
    readFile(join(fonts, "lexend-600.ttf")),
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
          background: "#ffc91f",
          color: "#17164a",
          fontFamily: "Lexend",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontFamily: "Bagel", fontSize: 142, lineHeight: 1 }}>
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
          <SunBook width={400} height={400} />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bagel", data: bagel, style: "normal", weight: 400 },
        { name: "Lexend", data: lexend, style: "normal", weight: 600 },
      ],
    },
  );
}
