// Job discovery, scoring and daily digest. Job text is untrusted data: it is only scored and displayed, never executed.
const strip = h => (h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const STOP = new Set('the and for with you our are will that this have from your their who can all not but has more such work team role join years year experience ability strong skills including'.split(' '));
const tok = t => (String(t).toLowerCase().match(/[a-z][a-z0-9+#.]{2,}/g) || []).filter(w => !STOP.has(w));
export async function fetchJobs(q) {
  const out = [];
  const [a, b, k] = await Promise.allSettled([
    fetch('https://remotive.com/api/remote-jobs?limit=60&search=' + encodeURIComponent(q), { cf: { cacheTtl: 900 } }).then(r => r.json()),
    fetch('https://www.arbeitnow.com/api/job-board-api', { cf: { cacheTtl: 900 } }).then(r => r.json()),
    fetch('https://remoteok.com/api', { headers: { 'User-Agent': 'TALON job search (github.com/Nikhil-creat/talon)' }, cf: { cacheTtl: 900 } }).then(r => r.json())
  ]);
  if (a.status === 'fulfilled') for (const j of a.value.jobs || []) out.push({ id: 'r' + j.id, title: j.title, company: j.company_name, location: j.candidate_required_location || 'Remote', url: j.url, tags: (j.tags || []).join(' '), desc: strip(j.description).slice(0, 1500), date: j.publication_date, source: 'Remotive', salary: j.salary || '' });
  if (b.status === 'fulfilled') {
    const ws = q.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9+#]/g, '')).filter(Boolean);
    for (const j of b.value.data || []) {
      const d = strip(j.description), h = (j.title + ' ' + (j.tags || []).join(' ') + ' ' + d.slice(0, 400)).toLowerCase();
      if (!ws.length || ws.some(w => new RegExp('\\b' + w.replace(/[+#]/g, '\\$&') + '\\b').test(h))) out.push({ id: 'a' + j.slug, title: j.title, company: j.company_name, location: j.location || (j.remote ? 'Remote' : ''), url: j.url, tags: (j.tags || []).join(' '), desc: d.slice(0, 1500), date: j.created_at ? new Date(j.created_at * 1000).toISOString() : '', source: 'Arbeitnow' });
    }
  }
  if (k.status === 'fulfilled' && Array.isArray(k.value)) {
    const ws = q.toLowerCase().split(/\s+/).map(w => w.replace(/[^a-z0-9+#]/g, '')).filter(Boolean);
    for (const x of k.value) {
      if (!x || !x.position) continue;
      const d = strip(x.description), h = (x.position + ' ' + (x.tags || []).join(' ') + ' ' + d.slice(0, 400)).toLowerCase();
      if (!ws.length || ws.some(w => new RegExp('\\b' + w.replace(/[+#]/g, '\\$&') + '\\b').test(h))) out.push({ id: 'k' + x.id, title: x.position, company: x.company, location: x.location || 'Remote', url: x.url || x.apply_url, tags: (x.tags || []).join(' '), desc: d.slice(0, 1500), date: x.date, source: 'RemoteOK', salary: x.salary_min ? '$' + x.salary_min + '-' + x.salary_max : '' });
    }
  }
  return out.slice(0, 150);
}
export function score(j, p) {
  const f = {}; const tt = tok(j.title);
  [...tt, ...tt, ...tt, ...tok(j.tags), ...tok(j.desc)].forEach(w => f[w] = (f[w] || 0) + 1);
  const top = Object.keys(f).sort((x, y) => f[y] - f[x]).slice(0, 30);
  if (!top.length) return 0;
  const mine = new Set([...(p.skills || []).flatMap(tok), ...(p.roles || []).flatMap(tok)]);
  let s = Math.round(100 * top.filter(w => mine.has(w)).length / top.length);
  if (tt.some(w => (p.roles || []).flatMap(tok).includes(w))) s += 15;
  return Math.min(100, s);
}
export async function digest(env) {
  if (!env.PROFILE_JSON || !env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  let p; try { p = JSON.parse(env.PROFILE_JSON); } catch { return; }
  const seen = new Set(), hits = [];
  for (const q of (p.roles || []).slice(0, 3)) for (const j of await fetchJobs(q)) { if (seen.has(j.id)) continue; seen.add(j.id); const s = score(j, p); if (s >= (p.minFit || 75)) hits.push([s, j]); }
  hits.sort((x, y) => y[0] - x[0]);
  const text = hits.length ? `TALON: ${hits.length} matches\n\n` + hits.slice(0, 8).map(([s, j]) => `${s}% ${j.title} at ${j.company}\n${j.url}`).join('\n\n') : 'TALON: no new matches above your fit threshold today.';
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }) });
}
