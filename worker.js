import { onRequestPost } from './functions/api/chat.js';
import { onRequestGet } from './functions/api/health.js';
export default {
  async fetch(request, env) {
    const p = new URL(request.url).pathname;
    if (p === '/api/chat' && request.method === 'POST') return onRequestPost({ request, env });
    if (p === '/api/health' && request.method === 'GET') return onRequestGet({ env });
    if (p.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  }
};
