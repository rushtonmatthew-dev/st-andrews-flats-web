"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Post = {
  id: number;
  channel: string;
  kind: string;
  content: string;
  image_url: string | null;
  listing_url: string | null;
  status: string;
  created_at: string;
  posted_at: string | null;
  error: string | null;
};

function Queue() {
  const key = useSearchParams().get("key") ?? "";
  const [posts, setPosts] = useState<Post[]>([]);
  const [err, setErr] = useState("");
  const [filter, setFilter] = useState("draft");
  const [edits, setEdits] = useState<Record<number, string>>({});

  const load = useCallback(async () => {
    const r = await fetch(`/api/marketing/posts?key=${encodeURIComponent(key)}`);
    if (!r.ok) return setErr(r.status === 401 ? "Unauthorised: add ?key=YOUR_OWNER_KEY to the URL" : "Failed to load");
    setErr("");
    setPosts((await r.json()).posts);
  }, [key]);

  useEffect(() => {
    load();
  }, [load]);

  async function act(id: number, action: "approve" | "reject" | "edit") {
    await fetch(`/api/marketing/posts?key=${encodeURIComponent(key)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, action, content: edits[id] }),
    });
    await load();
  }

  const shown = posts.filter((p) => filter === "all" || p.status === filter);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold mb-1">Marketing queue</h1>
      <p className="text-sm mb-4 opacity-70">Drafts wait here until you approve them. Nothing publishes automatically yet.</p>
      {err && <p className="mb-4 text-red-700">{err}</p>}
      <div className="mb-4 flex gap-2">
        {["draft", "approved", "posted", "failed", "rejected", "all"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1 text-sm ${filter === f ? "bg-black text-white" : ""}`}
          >
            {f} ({f === "all" ? posts.length : posts.filter((p) => p.status === f).length})
          </button>
        ))}
      </div>
      {shown.length === 0 && !err && <p className="opacity-60">Nothing here.</p>}
      <div className="space-y-4">
        {shown.map((p) => (
          <article key={p.id} className="rounded-xl border p-4">
            <div className="mb-2 flex items-center justify-between text-xs uppercase tracking-wide opacity-70">
              <span>
                {p.channel} · {p.kind} · {p.status}
              </span>
              <span>{new Date(p.created_at).toLocaleString("en-GB")}</span>
            </div>
            <div className="flex gap-4">
              {p.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.image_url} alt="" className="h-36 w-36 shrink-0 rounded-lg border object-cover" />
              )}
              <textarea
                className="min-h-36 w-full rounded-lg border p-2 text-sm"
                defaultValue={p.content}
                disabled={p.status === "rejected"}
                onChange={(e) => setEdits({ ...edits, [p.id]: e.target.value })}
              />
            </div>
            {p.error && <p className="mt-2 text-xs text-red-700">Error: {p.error}</p>}
            {p.listing_url && (
              <a href={p.listing_url} target="_blank" rel="noreferrer" className="mt-2 block truncate text-xs underline">
                {p.listing_url}
              </a>
            )}
            <div className="mt-3 flex gap-2">
              {edits[p.id] !== undefined && (
                <button onClick={() => act(p.id, "edit")} className="rounded-lg border px-3 py-1 text-sm">
                  Save edit
                </button>
              )}
              {p.status === "draft" && (
                <button onClick={() => act(p.id, "approve")} className="rounded-lg bg-green-700 px-3 py-1 text-sm text-white">
                  Approve
                </button>
              )}
              {p.status !== "rejected" && (
                <button onClick={() => act(p.id, "reject")} className="rounded-lg border px-3 py-1 text-sm">
                  Reject
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}

export default function MarketingQueuePage() {
  return (
    <Suspense>
      <Queue />
    </Suspense>
  );
}
