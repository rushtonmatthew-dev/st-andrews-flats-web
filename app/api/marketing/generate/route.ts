import { getSupabase } from "@/lib/supabase";
import { BOOSTER_TOPICS, draftBoosterPost, draftListingPost, type Draft } from "@/lib/marketing/generate";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const SITE = "https://www.standrewsflats.uk";
const CHANNELS = ["instagram", "facebook"] as const;
// Listings become eligible this long after first_seen_at (tunable).
const DELAY_HOURS = Number(process.env.MARKETING_LISTING_DELAY_HOURS ?? 4);
const MAX_LISTINGS_PER_RUN = 3;
const BOOSTER_EVERY_DAYS = 3;

function cardUrl(kind: "listing" | "tip", d: Draft) {
  const q = new URLSearchParams({ kind, h: d.card_headline, s: d.card_subline });
  return `${SITE}/api/marketing/card?${q.toString()}`;
}

function fullText(d: Draft, channel: string, link: string) {
  const cta = channel === "instagram" ? "Free flat alerts: link in bio." : `Free flat alerts: ${link}`;
  return `${d.caption}\n\n${cta}\n\n${d.hashtags.join(" ")}`;
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const db = getSupabase();
  const created: string[] = [];
  const errors: string[] = [];

  // 1. New-listing posts
  const now = Date.now();
  const earliest = new Date(now - 7 * 86400_000).toISOString();
  const latest = new Date(now - DELAY_HOURS * 3600_000).toISOString();
  const { data: listings } = await db
    .from("seen_listings")
    .select("url, title, price, bedrooms, scraper_name, first_seen_at")
    .gte("first_seen_at", earliest)
    .lte("first_seen_at", latest)
    .order("first_seen_at", { ascending: true })
    .limit(50);

  const urls = (listings ?? []).map((l) => l.url);
  const { data: already } = urls.length
    ? await db.from("marketing_posts").select("listing_url").in("listing_url", urls)
    : { data: [] as { listing_url: string }[] };
  const done = new Set((already ?? []).map((r) => r.listing_url));

  for (const l of (listings ?? []).filter((x) => !done.has(x.url)).slice(0, MAX_LISTINGS_PER_RUN)) {
    for (const channel of CHANNELS) {
      try {
        const d = await draftListingPost(l, channel);
        const campaign = `listing-${channel}`;
        const link = `${SITE}/subscribe?utm_source=${channel}&utm_medium=social&utm_campaign=${campaign}`;
        const ins = await db.from("marketing_posts").insert({
          channel,
          kind: "listing",
          content: fullText(d, channel, link),
          image_url: cardUrl("listing", d),
          listing_url: l.url,
          utm_campaign: campaign,
          status: "draft",
        });
        if (ins.error) throw new Error(`insert: ${ins.error.message}`);
        created.push(`listing/${channel}`);
      } catch (e) {
        errors.push(`listing/${channel}: ${(e as Error).message}`);
        console.error("marketing listing draft failed", channel, e);
      }
    }
  }

  // 2. Engagement booster, at most one topic per BOOSTER_EVERY_DAYS days
  const since = new Date(now - BOOSTER_EVERY_DAYS * 86400_000).toISOString();
  const { data: recentBoosters } = await db
    .from("marketing_posts")
    .select("content, created_at")
    .eq("kind", "booster")
    .gte("created_at", since)
    .limit(1);

  if (!recentBoosters?.length) {
    const { data: past } = await db
      .from("marketing_posts")
      .select("content")
      .eq("kind", "booster")
      .order("created_at", { ascending: false })
      .limit(6);
    const recent = (past ?? []).map((p) => p.content);
    const topic = BOOSTER_TOPICS[(past?.length ?? 0) % BOOSTER_TOPICS.length];
    for (const channel of CHANNELS) {
      try {
        const d = await draftBoosterPost(topic, channel, recent);
        const campaign = `booster-${channel}`;
        const link = `${SITE}/subscribe?utm_source=${channel}&utm_medium=social&utm_campaign=${campaign}`;
        const ins = await db.from("marketing_posts").insert({
          channel,
          kind: "booster",
          content: fullText(d, channel, link),
          image_url: cardUrl("tip", d),
          utm_campaign: campaign,
          status: "draft",
        });
        if (ins.error) throw new Error(`insert: ${ins.error.message}`);
        created.push(`booster/${channel}`);
      } catch (e) {
        errors.push(`booster/${channel}: ${(e as Error).message}`);
        console.error("marketing booster draft failed", channel, e);
      }
    }
  }

  console.log("marketing generate", JSON.stringify({ created, errors, listings: (listings ?? []).length }));
  return Response.json({ created, errors });
}
