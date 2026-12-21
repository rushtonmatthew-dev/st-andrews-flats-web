import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

function authed(key: string | null) {
  const k = process.env.OWNER_KEY;
  return !!k && key === k;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (!authed(searchParams.get("key"))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { data, error } = await getSupabase()
    .from("marketing_posts")
    .select("id, channel, kind, content, image_url, listing_url, status, created_at, posted_at, error")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) return Response.json({ error: "Database error" }, { status: 500 });
  return Response.json({ posts: data }, { headers: { "Cache-Control": "no-store" } });
}

// Update a draft: { id, action: "approve" | "reject" | "edit", content? }
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  if (!authed(searchParams.get("key"))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id)) return Response.json({ error: "Bad id" }, { status: 400 });

  const patch: Record<string, unknown> = {};
  if (body.action === "approve") patch.status = "approved";
  else if (body.action === "reject") patch.status = "rejected";
  else if (body.action === "edit" && typeof body.content === "string" && body.content.length < 3000) patch.content = body.content;
  else return Response.json({ error: "Bad action" }, { status: 400 });

  // Only drafts (or approved, to allow un-approving via edit/reject) can be changed; never posted ones.
  const { error } = await getSupabase().from("marketing_posts").update(patch).eq("id", id).in("status", ["draft", "approved"]);
  if (error) return Response.json({ error: "Database error" }, { status: 500 });
  return Response.json({ ok: true });
}
