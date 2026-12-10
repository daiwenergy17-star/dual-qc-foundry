import { ImageResponse } from "next/og";

export const alt = "Tanapol Foundry engineering services";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "58px 68px", background: "#000000", color: "#EDE0CE", fontFamily: "Arial, Helvetica, sans-serif", border: "2px solid #D8B992" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", color: "#D8B992", fontSize: 19, letterSpacing: 8 }}>TANAPOL FOUNDRY</div>
          <div style={{ display: "flex", fontSize: 66, lineHeight: 1.04, letterSpacing: -3 }}>Engineering that</div>
          <div style={{ display: "flex", color: "#E6C687", fontSize: 66, lineHeight: 1.04, letterSpacing: -3 }}>earns its proof.</div>
        </div>
        <div style={{ display: "flex", gap: 22, fontSize: 20, color: "#EDE0CE" }}>
          <div style={{ display: "flex", flex: 1, padding: "18px 16px", border: "1px solid #D8B992" }}>Bug Rescue</div>
          <div style={{ display: "flex", flex: 1, padding: "18px 16px", border: "1px solid #D8B992" }}>AI Automation</div>
          <div style={{ display: "flex", flex: 1, padding: "18px 16px", border: "1px solid #D8B992" }}>High-Speed Web</div>
          <div style={{ display: "flex", flex: 1, padding: "18px 16px", border: "1px solid #D8B992" }}>Mobile & AI</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", color: "#E6C687", fontSize: 29 }}>5,900 - 119,000 THB</div>
            <div style={{ display: "flex", color: "#D8B992", fontSize: 15, letterSpacing: 1 }}>LIVE QUEUE STATUS | FREE 30S SCOPE CHECK</div>
          </div>
          <div style={{ display: "flex", color: "#A79B8B", fontSize: 16 }}>HUMAN-LED DUAL-AI QC</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
