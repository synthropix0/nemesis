// Keeps your keys on the server. Set GEMINI_API_KEY, FISH_API_KEY and
// (optional) FISH_VOICE_ID in Netlify's environment variables.
export default async (req) => {
  if (req.method !== "POST") return new Response("POST only", { status: 405 });
  const text = await req.text();
  if (text.length > 3_000_000) return new Response("Too large", { status: 413 });

  if (new URL(req.url).pathname === "/api/think") {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent";
    const r = await fetch(url, { method: "POST", body: text,
      headers: { "content-type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY } });
    return new Response(r.body, { status: r.status });
  }

  const body = JSON.parse(text);
  body.text = String(body.text || "").slice(0, 500);
  body.reference_id ||= process.env.FISH_VOICE_ID || undefined;
  const r = await fetch("https://api.fish.audio/v1/tts", { method: "POST", body: JSON.stringify(body),
    headers: { "content-type": "application/json", model: "s2.1-pro-free",
               authorization: `Bearer ${process.env.FISH_API_KEY}` } });
  return new Response(r.body, { status: r.status });
};

export const config = {
  path: ["/api/think", "/api/speak"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
