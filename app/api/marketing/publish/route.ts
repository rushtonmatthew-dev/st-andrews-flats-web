import { getSupabase } from "@/lib/supabase";
import { metaConfigured, postToFacebook, postToInstagram } from "@/lib/marketing/meta";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const MAX_PER_DAY = Number(process.env.MARKETING_MAX_POSTS_PER_DAY ?? 2); // per channel
const WINDOW_START = 8; // UK local hours in which posting is allowed
const WINDOW_END = 21;

function ukHour() {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Europe/London" }).format(new Date()));
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  if (!metaConfigured()) return Response.json({ skipped: "Meta credentials not configured" });
  const hour = ukHour();
  if (hour < WINDOW_START || hour >= WINDOW_END) return Response.json({ skipped: "outside posting hours" });

  const db = getSupabase();
  const since = new Date(Date.now() - 86400_000).toISOString();
  const { data: recent } = await db.from("marketing_posts").select("channel").eq("status", "posted").gte("posted_at", since);
  const count: Record<string, number> = {};
  for (const r of recent ?? []) count[r.channel] = (count[r.channel] ?? 0) + 1;

  const { data: queue } = await db
    .from("marketing_posts")
    .select("id, channel, content, image_url, attempts")
    .eq("status", "approved")
    .order("created_at", { ascending: true })
    .limit(10);

  const results: string[] = [];
  for (const p of queue ?? []) {
    if ((count[p.channel] ?? 0) >= MAX_PER_DAY) continue;
    if (!p.image_url) continue;
    // Claim the post so overlapping runs can't double-publish.
    const { data: claimed } = await db
      .from("marketing_posts")
      .update({ status: "scheduled", attempts: p.attempts + 1 })
      .eq("id", p.id)
      .eq("status", "approved")
      .select("id");
    if (!claimed?.length) continue;

    try {
      const jpg = p.image_url.replace("/api/marketing/card?", "/api/marketing/card-jpg?");
      const externalId =
        p.channel === "instagram"
          ? await postToInstagram(jpg, p.content)
          : p.channel === "facebook"
            ? await postToFacebook(jpg, p.content)
            : (() => {
                throw new Error(`Unknown channel ${p.channel}`);
              })();
      await db.from("marketing_posts").update({ status: "posted", posted_at: new Date().toISOString(), external_id: externalId, error: null }).eq("id", p.id);
      count[p.channel] = (count[p.channel] ?? 0) + 1;
      results.push(`${p.id}:posted`);
    } catch (e) {
      const msg = (e as Error).message.slice(0, 500);
      console.error("marketing publish failed", p.id, msg);
      // Retry up to 3 times (back to approved), then give up.
      await db.from("marketing_posts").update({ status: p.attempts + 1 >= 3 ? "failed" : "approved", error: msg }).eq("id", p.id);
      results.push(`${p.id}:error`);
    }
  }
  console.log("marketing publish", JSON.stringify(results));
  return Response.json({ results });
}
