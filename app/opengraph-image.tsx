import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { site } from "@/content/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const clash = await readFile(join(process.cwd(), "public/og/ClashDisplay-Semibold.ttf"));
  const logoPng = await readFile(join(process.cwd(), "public/brand/slaviq-logo.png"));
  const logo = `data:image/png;base64,${logoPng.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0a0a0b",
          color: "#ece8e1",
          padding: 72,
          fontFamily: "Clash",
        }}
      >
        <img src={logo} width={316} height={75} alt="" />
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, lineHeight: 0.95, letterSpacing: -4 }}>
          <span>We grow brands that</span>
          <span>
            refuse to stay&nbsp;<span style={{ color: "#fe0000" }}>small.</span>
          </span>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Clash", data: clash, weight: 600 }] },
  );
}
