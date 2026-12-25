// Vercel Function: salva e lê o progresso do roteiro no Upstash Redis (via REST, sem dependências).
const KEYNAME = "roteiro-ingles:progress";

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  const secret = process.env.PROGRESS_KEY;

  if (!url || !token || !secret) {
    return res.status(500).json({ error: "Configure o Upstash Redis e a variável PROGRESS_KEY no Vercel." });
  }
  if (req.headers["x-progress-key"] !== secret) {
    return res.status(401).json({ error: "unauthorized" });
  }

  const redis = async (command) => {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || String(r.status));
    return j.result;
  };

  try {
    if (req.method === "GET") {
      const value = await redis(["GET", KEYNAME]);
      return res.status(200).json({ state: value ? JSON.parse(value) : null });
    }
    if (req.method === "PUT" || req.method === "POST") {
      let body = req.body;
      if (typeof body === "string") body = JSON.parse(body || "{}");
      const state = body && body.state;
      if (!state || typeof state !== "object" || typeof state.done !== "object") {
        return res.status(400).json({ error: "invalid state" });
      }
      const json = JSON.stringify(state);
      if (json.length > 100000) return res.status(413).json({ error: "payload too large" });
      await redis(["SET", KEYNAME, json]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, PUT");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(502).json({ error: "Falha ao acessar o banco de dados." });
  }
};
