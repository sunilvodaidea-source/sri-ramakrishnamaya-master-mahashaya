export default async function handler(req, res) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = "rk_master_posts_v1";

  if (!url || !token) {
    return res.status(500).json({ error: "Redis env missing" });
  }

  if (req.method === "GET") {
    const r = await fetch(`${url}/get/${key}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store"
    });
    const data = await r.json();
    const parsed = data.result ? JSON.parse(data.result) : { posts: [] };
    return res.status(200).json(parsed);
  }

  if (req.method === "POST") {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const payload = JSON.stringify({
      project: "ಶ್ರೀ ರಾಮಕೃಷ್ಣಮಯ ಮಾಸ್ಟರ್ ಮಹಾಶಯ",
      updatedAt: new Date().toISOString(),
      posts: Array.isArray(body.posts) ? body.posts : []
    });

    const r = await fetch(`${url}/set/${key}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });
    if (!r.ok) return res.status(500).json({ error: "Redis write failed" });
    return res.status(200).json({ ok: true });
  }

  return res.status(405).end();
}
