# TALON — Autonomous Career Engine (front end + AI assistant)

Static site in `public/` plus a Cloudflare Worker (`worker.js`) serving `/api/chat` and `/api/health`.

## Keys (free tiers: Groq, Gemini; Claude API is paid credit)
Set any of these as Cloudflare secrets: GROQ_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY.
The function detects each provider and picks a current model from its live model list, then fails over in that order. Optional pin: MODEL_GROQ, MODEL_GEMINI, MODEL_CLAUDE.
Visitors can also tap Key in the chat to use their own key (kept in the tab only).

## Termux
See the commands in the chat guide. Deploy: Cloudflare dashboard, Workers & Pages, Create, import Git repo. Build command empty, deploy command `npx wrangler deploy`. Turn OFF "Protect with Cloudflare Access" for a public site. Add secrets under Settings, Variables and Secrets.

## Scope
Front end, console (fit scorer, grounded writer, hash-chained ledger), PWA and AI function. The agent backend (LangGraph, Temporal, Vault, browser workers) is a separate service, built in phases.

## Mission Control and automation (clean URLs: /apply, /builder, /console)
`public/apply.html`: profile, job discovery (open feeds via `/api/jobs`), fit gate, AI drafts, pipeline, CSV/JSON export, offline cache.
Daily cron (03:00 UTC) in `wrangler.toml` sends matches to Telegram. Secrets: PROFILE_JSON, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
Submission stays human-approved by design.

## Custom domain
Add the domain under Worker, Settings, Domains and Routes. Then replace the workers.dev host everywhere:
`grep -rl "talon.23641a05k6.workers.dev" public | xargs sed -i 's#talon.23641a05k6.workers.dev#YOURDOMAIN.com#g'`

## v6 additions
AI role detection from resume (with rules fallback), search filters, guided apply with clipboard drafts, email-apply links, recruiter reply assistant, CSP and HSTS headers. The footer shows the build version.

## v7
Mission Control rebuilt as a dashboard: 12 filters, BM25 evidence retrieval from your resume, cited drafts with an Auditor check, a visible agent run log, RemoteOK as a third feed.
Optional `service/` (FastAPI, Dockerfile, compose) mirrors scoring and retrieval for self-hosting: `cd service && docker compose up --build`. CNN form detection and the browser worker are not included yet.
The Content-Security-Policy header from v6 was removed because it blocked fonts and images.

## v9: auto-send and self-check
Postings that list an application email can be emailed automatically (Brevo). Secrets: BREVO_API_KEY, BREVO_SENDER (a sender verified in Brevo), SEND_PASSCODE (your own passphrase). Sending is off unless the user ticks the authorization box and enters the passcode. Other postings stay guided. Agents tab has a self-check; the page shows script errors in a banner.

## v9
Home page rebuilt in the LITHO particle-cloud style (three.js 0.160, GSAP 3.13 ScrollSmoother and SplitText from jsDelivr). If WebGL or the CDN is unavailable the page falls back to plain content after a few seconds. Other pages share the same palette and fonts.
