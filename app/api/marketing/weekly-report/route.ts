import { getSupabase } from "@/lib/supabase";
import { getResend } from "@/lib/resend";
import { submitToIndexNow } from "@/lib/indexnow";

export const dynamic = "force-dynamic";

const DAY = 24 * 60 * 60 * 1000;

type Sub = {
  confirmed: boolean;
  unsubscribed_at: string | null;
  created_at: string;
  utm_source: string | null;
  utm_campaign: string | null;
  referrer_host: string | null;
};

function sourceOf(s: Sub): string {
  return s.utm_source ?? s.referrer_host ?? "direct / unknown";
}

function tally(rows: Sub[], key: (s: Sub) => string): [string, number][] {
  const counts: Record<string, number> = {};
  for (const r of rows) counts[key(r)] = (counts[key(r)] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

function table(rows: [string, number][]): string {
  if (!rows.length) return `<p style="color:#888">None this week.</p>`;
  return `<table cellpadding="4" style="border-collapse:collapse">${rows
    .map(([k, v]) => `<tr><td>${k}</td><td align="right"><b>${v}</b></td></tr>`)
    .join("")}</table>`;
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const db = getSupabase();
  const now = Date.now();
  const weekAgo = new Date(now - 7 * DAY).toISOString();
  const twoWeeksAgo = new Date(now - 14 * DAY).toISOString();

  const [subsRes, listingsRes, postsRes, expRes] = await Promise.all([
    db.from("subscribers").select("confirmed, unsubscribed_at, created_at, utm_source, utm_campaign, referrer_host"),
    db.from("seen_listings").select("*", { count: "exact", head: true }).gte("first_seen_at", weekAgo),
    db.from("marketing_posts").select("status").gte("created_at", weekAgo),
    db.from("marketing_experiments").select("hypothesis, status").eq("status", "running"),
  ]);

  const subs = (subsRes.data ?? []) as Sub[];
  const active = subs.filter((s) => s.confirmed && !s.unsubscribed_at);
  const pending = subs.filter((s) => !s.confirmed && !s.unsubscribed_at);
  const newThis = subs.filter((s) => s.created_at >= weekAgo);
  const newPrev = subs.filter((s) => s.created_at >= twoWeeksAgo && s.created_at < weekAgo);
  const confirmedThis = newThis.filter((s) => s.confirmed);

  const posts = (postsRes.data ?? []) as { status: string }[];
  const postedCount = posts.filter((p) => p.status === "posted").length;
  const experiments = (expRes.data ?? []) as { hypothesis: string }[];

  let indexNow = "not run";
  try {
    const r = await submitToIndexNow();
    indexNow = `${r.submitted} URLs submitted (HTTP ${r.status})`;
  } catch (e) {
    indexNow = `failed: ${e instanceof Error ? e.message : "unknown error"}`;
  }

  const html = `<div style="font-family:system-ui,sans-serif;max-width:560px">
<h2>St Andrews Flats: weekly report</h2>
<h3>Subscribers</h3>
<p><b>${active.length}</b> active, <b>${pending.length}</b> awaiting confirmation.<br>
New sign-ups this week: <b>${newThis.length}</b> (previous week: ${newPrev.length}); confirmed so far: <b>${confirmedThis.length}</b>.</p>
<h3>New sign-ups by source</h3>${table(tally(newThis, sourceOf))}
<h3>New sign-ups by campaign</h3>${table(tally(newThis, (s) => s.utm_campaign ?? "none"))}
<h3>Listings seen this week</h3><p><b>${listingsRes.count ?? 0}</b> new listings.</p>
<h3>Marketing activity</h3>
<p>Posts created: ${posts.length}, published: ${postedCount}.<br>
Running experiments: ${experiments.length ? experiments.map((e) => e.hypothesis).join("; ") : "none"}.</p>
<h3>Search engines</h3><p>IndexNow: ${indexNow}</p>
</div>`;

  const to = process.env.REPORT_EMAIL_TO;
  if (to) {
    await getResend().emails.send({
      from: process.env.RESEND_FROM_ADDRESS ?? "alerts@standrewsflats.uk",
      to: [to],
      subject: "St Andrews Flats: weekly report",
      html,
    });
  }

  return Response.json({
    emailed: Boolean(to),
    active: active.length,
    pending: pending.length,
    newThisWeek: newThis.length,
    indexNow,
  });
}
