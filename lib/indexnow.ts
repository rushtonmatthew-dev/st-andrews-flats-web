import sitemap from "@/app/sitemap";

const HOST = "www.standrewsflats.uk";
const KEY = "e8d17856378cb9ccefacc05aa489b360";

export async function submitToIndexNow(): Promise<{ submitted: number; status: number }> {
  const urlList = sitemap().map((entry) => entry.url);

  const res = await fetch("https://api.indexnow.org/IndexNow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: `https://${HOST}/${KEY}.txt`,
      urlList,
    }),
  });

  return { submitted: urlList.length, status: res.status };
}
