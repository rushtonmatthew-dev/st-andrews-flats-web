import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = getSupabase();

  const { data, error } = await db
    .from("subscribers")
    .select("confirmed, unsubscribed_at, sub_type, created_at");

  if (error) {
    return Response.json({ error: "Database error" }, { status: 500 });
  }

  const active = data.filter((r) => r.confirmed && !r.unsubscribed_at).length;
  const pending = data.filter((r) => !r.confirmed && !r.unsubscribed_at).length;
  const unsubscribed = data.filter((r) => !!r.unsubscribed_at).length;

  const byType = data
    .filter((r) => r.confirmed && !r.unsubscribed_at)
    .reduce<Record<string, number>>((acc, r) => {
      acc[r.sub_type] = (acc[r.sub_type] ?? 0) + 1;
      return acc;
    }, {});

  return Response.json({ active, pending, unsubscribed, total: data.length, byType });
}
