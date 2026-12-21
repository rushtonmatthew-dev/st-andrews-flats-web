import { ImageResponse } from "next/og";

export const dynamic = "force-dynamic";

// Branded 1080x1080 card. Original graphic only, never agent photos.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind") === "tip" ? "tip" : "listing";
  const headline = (searchParams.get("h") ?? "New flat just listed").slice(0, 60);
  const sub = (searchParams.get("s") ?? "").slice(0, 80);
  const tag = kind === "listing" ? "JUST LISTED" : "STUDENT TIP";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fbf4ea",
          padding: 90,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              background: "#e0603a",
              color: "#fff",
              fontSize: 34,
              fontWeight: 700,
              letterSpacing: 4,
              padding: "14px 28px",
              borderRadius: 999,
              display: "flex",
            }}
          >
            {tag}
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, fontWeight: 800, color: "#1f1a14", lineHeight: 1.05, display: "flex" }}>
            {headline}
          </div>
          {sub ? (
            <div style={{ fontSize: 44, color: "#6b6258", marginTop: 32, display: "flex" }}>{sub}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: "#1f1a14", display: "flex" }}>St Andrews Flats</div>
          <div style={{ fontSize: 34, color: "#e0603a", fontWeight: 700, display: "flex" }}>standrewsflats.uk</div>
        </div>
      </div>
    ),
    { width: 1080, height: 1080 }
  );
}
