import Anthropic from "@anthropic-ai/sdk";

const MODEL = "claude-opus-5-5";

export type Listing = {
  url: string;
  title: string | null;
  price: string | null;
  bedrooms: string | null;
  scraper_name: string | null;
  first_seen_at: string;
};

export type Draft = {
  caption: string;
  hashtags: string[];
  card_headline: string;
  card_subline: string;
};

const SYSTEM = `You write social media posts for St Andrews Flats (standrewsflats.uk), a free service that emails University of St Andrews students the moment a new flat to rent appears across the local letting agents.

Voice: friendly, practical, a little wry. Written by someone who knows how stressful the St Andrews rental scramble is. No hype, no emoji spam (max 2 emojis), no exclamation-mark pile-ups.

Hard rules:
- Never invent facts. Use only the listing details given. If price or bedrooms are missing, don't guess them; say "details on the listing" instead.
- Never claim the listing is "ours" or that we are the agent. We alert people to listings; the agent handles the viewing.
- Never name or quote the agent's photos or copy. Our post is original text.
- The goal is email sign-ups. End with one clear call to action pointing to the link in bio (Instagram) or the link given (Facebook).
- Captions: 60-120 words for listings, 80-150 for tips. Hashtags: 5-8, mixing #standrews #standrewsuni #studentaccommodation style tags with specific ones.
- card_headline: max 6 words, punchy. card_subline: max 10 words.`;

const SCHEMA = {
  type: "object",
  properties: {
    caption: { type: "string" },
    hashtags: { type: "array", items: { type: "string" } },
    card_headline: { type: "string" },
    card_subline: { type: "string" },
  },
  required: ["caption", "hashtags", "card_headline", "card_subline"],
  additionalProperties: false,
} as const;

async function draft(userPrompt: string): Promise<Draft> {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error("ANTHROPIC_API_KEY is not set");
  const client = new Anthropic();
  const res = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    system: SYSTEM,
    output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
    messages: [{ role: "user", content: userPrompt }],
  });
  if (res.stop_reason === "refusal") throw new Error("Model refused to draft this post");
  const block = res.content.find((b) => b.type === "text");
  if (!block || block.type !== "text") throw new Error("No text in model response");
  const d = JSON.parse(block.text) as Draft;
  d.hashtags = d.hashtags.map((h) => (h.startsWith("#") ? h : `#${h}`));
  return d;
}

function ageText(iso: string) {
  const h = Math.round((Date.now() - new Date(iso).getTime()) / 3600_000);
  if (h < 24) return `about ${h} hours ago`;
  const d = Math.round(h / 24);
  return `about ${d} day${d === 1 ? "" : "s"} ago`;
}

export function draftListingPost(l: Listing, channel: "instagram" | "facebook") {
  return draft(
    `Write a "new listing just landed" post for ${channel}.\n` +
      `Listing details (only facts you may use):\n` +
      `- Title: ${l.title ?? "unknown"}\n- Price: ${l.price ?? "not stated"}\n- Description/bedrooms: ${l.bedrooms ?? "not stated"}\n- Source site: ${l.scraper_name ?? "unknown"}\n` +
      `- First seen by our scraper: ${ageText(l.first_seen_at)}\n` +
      `Use that exact timing; never say "a few hours ago" unless it is true. Do not claim subscribers saw it "first" or "within moments"; you can say it went out as an alert to subscribers.`
  );
}

export const BOOSTER_TOPICS = [
  "a quick checklist for viewing a student flat in St Andrews",
  "when the St Andrews rental rush actually starts and why waiting costs you",
  "what to ask a letting agent before you sign a joint tenancy",
  "common student flat scams and how to spot them",
  "how to split bills fairly in a shared flat",
  "which parts of town suit which kind of student, in one paragraph each",
  "a myth-buster about renting in St Andrews",
];

export function draftBoosterPost(topic: string, channel: "instagram" | "facebook", recentCaptions: string[]) {
  return draft(
    `Write an engagement post for ${channel}: ${topic}.\n` +
      `It should be genuinely useful or save-worthy, with a soft call to action to get free flat alerts.\n` +
      `Avoid repeating these recent posts:\n${recentCaptions.map((c) => `- ${c.slice(0, 120)}`).join("\n") || "(none yet)"}`
  );
}
