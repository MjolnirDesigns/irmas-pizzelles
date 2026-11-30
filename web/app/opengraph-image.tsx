import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#f3eee6",
          color: "#1b1410",
          padding: "72px",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 6, textTransform: "uppercase", color: "#9a7540" }}>Irma&apos;s Pizzelles · Tampa Bay</div>
        <div style={{ fontSize: 84, lineHeight: 0.95, maxWidth: 860 }}>Pressed on an iron. Packed in a tube.</div>
        <div style={{ fontSize: 24 }}>Anise and vanilla. Early-bird pre-order.</div>
      </div>
    ),
    size,
  );
}
