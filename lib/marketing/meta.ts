// Publishing to a Facebook Page and its linked Instagram Professional account via the Meta Graph API.
const VERSION = process.env.META_GRAPH_VERSION ?? "v22.0";
const BASE = `https://graph.facebook.com/${VERSION}`;

export function metaConfigured() {
  return !!(process.env.META_PAGE_ID && process.env.META_PAGE_TOKEN && process.env.META_IG_USER_ID);
}

async function graph(path: string, params: Record<string, string>, method: "POST" | "GET" = "POST") {
  const token = process.env.META_PAGE_TOKEN!;
  const url = method === "GET" ? `${BASE}${path}?${new URLSearchParams({ ...params, access_token: token })}` : `${BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: method === "POST" ? { "Content-Type": "application/x-www-form-urlencoded" } : undefined,
    body: method === "POST" ? new URLSearchParams({ ...params, access_token: token }) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(`Meta ${path}: ${json?.error?.message ?? res.status}`);
  return json;
}

export async function postToFacebook(imageUrl: string, caption: string): Promise<string> {
  const r = await graph(`/${process.env.META_PAGE_ID}/photos`, { url: imageUrl, caption, published: "true" });
  return String(r.post_id ?? r.id);
}

export async function postToInstagram(imageUrl: string, caption: string): Promise<string> {
  const ig = process.env.META_IG_USER_ID!;
  const container = await graph(`/${ig}/media`, { image_url: imageUrl, caption });
  for (let i = 0; i < 10; i++) {
    const s = await graph(`/${container.id}`, { fields: "status_code" }, "GET");
    if (s.status_code === "FINISHED") break;
    if (s.status_code === "ERROR" || s.status_code === "EXPIRED") throw new Error(`Instagram container ${s.status_code}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  const pub = await graph(`/${ig}/media_publish`, { creation_id: container.id });
  return String(pub.id);
}
