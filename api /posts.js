export default async function handler(req, res) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  const key = "rk_master_posts_v1";

  if (!url || !token) {
    return res.status(500).json({ error: "Redis env missing" });
  }

  try {
    if (req.method === "GET") {
      const r = await fetch(`${url}/get/${key}`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store"
      });
      const data = await r.json();
      if (!r.ok) {
        return res.status(500).json({ error: "Redis read failed", details: data });
      }

      let parsed = { posts: [] };
      if (typeof data.result === "string" && data.result) {
        parsed = JSON.parse(data.result);
        if (typeof parsed === "string") parsed = JSON.parse(parsed);
      } else if (data.result && typeof data.result === "object") {
        parsed = data.result;
      }

      return res.status(200).json({
        project: parsed.project || "ಶ್ರೀ ರಾಮಕೃಷ್ಣಮಯ ಮಾಸ್ಟರ್ ಮಹಾಶಯ",
        stickyPhotoUrl: parsed.stickyPhotoUrl || "",
        updatedAt: parsed.updatedAt || null,
        posts: Array.isArray(parsed.posts) ? parsed.posts : []
      });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
      const payload = {
        project: "ಶ್ರೀ ರಾಮಕೃಷ್ಣಮಯ ಮಾಸ್ಟರ್ ಮಹಾಶಯ",
        stickyPhotoUrl: typeof body.stickyPhotoUrl === "string" ? body.stickyPhotoUrl : "",
        updatedAt: new Date().toISOString(),
        posts: Array.isArray(body.posts) ? body.posts : []
      };

      const r = await fetch(`${url}/set/${key}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(JSON.stringify(payload))
      });

      const out = await r.json().catch(() => ({}));
      if (!r.ok) {
        return res.status(500).json({ error: "Redis write failed", details: out });
      }
      return res.status(200).json({ ok: true, updatedAt: payload.updatedAt });
    }

    return res.status(405).end();
  } catch (err) {
    return res.status(500).json({ error: err.message || "Server error" });
  }
}
