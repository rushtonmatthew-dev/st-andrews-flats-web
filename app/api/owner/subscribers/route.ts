import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ownerKey = process.env.OWNER_KEY;
  if (ownerKey && searchParams.get("key") !== ownerKey) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: CORS });
  }

  const db = getSupabase();
  const { data, error } = await db
    .from("subscribers")
    .select("email, sub_type, confirmed, unsubscribed_at, created_at")
    .order("created_at", { ascending: false });

  if (error) return Response.json({ error: "Database error" }, { status: 500, headers: CORS });

  const active       = data.filter((r) => r.confirmed && !r.unsubscribed_at);
  const pending      = data.filter((r) => !r.confirmed && !r.unsubscribed_at);
  const unsubscribed = data.filter((r) => !!r.unsubscribed_at);

  return Response.json({
    stats: {
      active: active.length,
      pending: pending.length,
      unsubscribed: unsubscribed.length,
      total: data.length,
    },
    subscribers: data,
  }, { headers: CORS });
}
