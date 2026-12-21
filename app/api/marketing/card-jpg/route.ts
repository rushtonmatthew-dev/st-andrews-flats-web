import sharp from "sharp";
import { GET as renderCard } from "../card/route";

export const dynamic = "force-dynamic";

// Instagram's Graph API only accepts JPEG, so convert the PNG card.
export async function GET(request: Request) {
  const png = Buffer.from(await (await renderCard(request)).arrayBuffer());
  const jpg = await sharp(png).flatten({ background: "#fbf4ea" }).jpeg({ quality: 92 }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
  });
}
