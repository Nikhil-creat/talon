// POST /api/send : emails an application through Brevo. Locked by a passcode secret so the site cannot be used as a mail relay.
const RL = new Map(), OK = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function onRequestPost({ request, env }) {
  const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, out = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: h });
  if (!env.BREVO_API_KEY || !env.BREVO_SENDER || !env.SEND_PASSCODE) return out({ error: 'not configured' }, 503);
  if ((request.headers.get('x-passcode') || '') !== env.SEND_PASSCODE) return out({ error: 'unauthorized' }, 401);
  const ip = request.headers.get('cf-connecting-ip') || 'x', now = Date.now(), w = (RL.get(ip) || []).filter(t => now - t < 36e5);
  if (w.length >= 15) return out({ error: 'hourly limit' }, 429);
  try {
    const b = await request.json(), to = String(b.to || '').trim(), rt = String(b.replyTo || '').trim();
    if (!OK.test(to) || !OK.test(rt)) return out({ error: 'bad address' }, 400);
    const name = String(b.name || '').slice(0, 80) || 'Applicant';
    const body = { sender: { email: env.BREVO_SENDER, name }, to: [{ email: to }], replyTo: { email: rt, name }, subject: String(b.subject || 'Application').slice(0, 150), textContent: String(b.text || '').slice(0, 5000) };
    const at = b.attachment;
    if (at && typeof at.content === 'string' && at.content.length < 1.6e6) body.attachment = [{ name: String(at.name || 'resume.pdf').replace(/[^\w.\- ]/g, '').slice(0, 80) || 'resume.pdf', content: at.content }];
    const r = await fetch('https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) return out({ error: 'provider ' + r.status }, 502);
    w.push(now); RL.set(ip, w);
    return out({ sent: true });
  } catch { return out({ error: 'server' }, 500); }
}
