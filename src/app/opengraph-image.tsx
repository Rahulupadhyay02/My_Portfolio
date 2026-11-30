import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const alt = `${profile.name}: AI/ML Engineer | Software Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The editor window the site is built as: a tab, line numbers, blueprint characters and the name in large type.
const rows = [
  "/====/=================================/========/",
  "/    /                                 /        /",
  "/----/---------------------------------/--------/--/",
  "/++++/+++++++++++++++++++++/",
  "/    /                     /      /",
  "/****/*********************/",
];

export default function Image() {
  const mono = "monospace";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#282828", color: "#eaeaea", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", height: 52, background: "#3c3c3c", borderBottom: "1px solid #5e5e5e", fontFamily: mono, fontSize: 20, color: "#aec6f6" }}>
          <div style={{ display: "flex", alignItems: "center", padding: "0 26px", borderBottom: "3px solid #aec6f6" }}>rahul-kumar.js</div>
        </div>
        <div style={{ display: "flex", flex: 1 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 64, borderRight: "1px solid #5e5e5e", fontFamily: mono, fontSize: 15, color: "#898989", alignItems: "flex-end", paddingRight: 12, paddingTop: 14 }}>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} style={{ height: 24, display: "flex", alignItems: "center" }}>{i + 1}</div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1, position: "relative", paddingTop: 14, paddingLeft: 12 }}>
            {Array.from({ length: 24 }, (_, i) => (
              <div key={i} style={{ height: 24, display: "flex", alignItems: "center", fontFamily: mono, fontSize: 19, color: "#898989" }}>{i % 5 === 3 ? "" : rows[i % rows.length]}</div>
            ))}
            <div style={{ position: "absolute", left: 48, top: 150, width: 940, height: 330, background: "#282828", display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ display: "flex", fontSize: 40, fontWeight: 600, color: "#bababa", letterSpacing: -1 }}>AI/ML engineer &amp; software developer</div>
              <div style={{ display: "flex", fontSize: 190, fontWeight: 600, color: "#bababa", letterSpacing: -9, lineHeight: 1, marginTop: 8 }}>{profile.name}</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
