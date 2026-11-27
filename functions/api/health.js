// GET /api/health : which integrations are configured (never the secrets).
export async function onRequestGet({ env }) {
  return new Response(JSON.stringify({ ok: true, time: new Date().toISOString(), providers: { groq: !!env.GROQ_API_KEY, gemini: !!env.GEMINI_API_KEY, claude: !!env.ANTHROPIC_API_KEY }, digest: !!(env.PROFILE_JSON && env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID), send: !!(env.BREVO_API_KEY && env.BREVO_SENDER && env.SEND_PASSCODE) }), { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}
