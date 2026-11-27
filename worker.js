import { onRequestPost } from './functions/api/chat.js';
import { onRequestGet } from './functions/api/health.js';
import { onRequestPost as sendPost } from './functions/api/send.js';
import { fetchJobs, digest } from './lib/jobs.js';
const J = { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=300' };
export default {
  async fetch(request, env) {
    const u = new URL(request.url), p = u.pathname;
    if (p === '/api/chat' && request.method === 'POST') return onRequestPost({ request, env });
    if (p === '/api/send' && request.method === 'POST') return sendPost({ request, env });
    if (p === '/api/health' && request.method === 'GET') return onRequestGet({ env });
    if (p === '/api/jobs' && request.method === 'GET') {
      try { const q = (u.searchParams.get('q') || 'intern').slice(0, 80); return new Response(JSON.stringify({ jobs: await fetchJobs(q) }), { headers: J }); }
      catch { return new Response(JSON.stringify({ error: 'upstream' }), { status: 502, headers: J }); }
    }
    if (p.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
  async scheduled(event, env, ctx) { ctx.waitUntil(digest(env)); }
};
