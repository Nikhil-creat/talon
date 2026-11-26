// GET /api/health : reports which AI providers are configured (never the keys).
export async function onRequestGet({ env }) {
  return new Response(JSON.stringify({ ok: true, time: new Date().toISOString(), providers: { groq: !!env.GROQ_API_KEY, gemini: !!env.GEMINI_API_KEY, claude: !!env.ANTHROPIC_API_KEY } }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
