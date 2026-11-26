# TALON — Autonomous Career Engine (front end + AI assistant)

Static site plus one Cloudflare Pages Function (`functions/api/chat.js`).

## Keys (free tiers: Groq, Gemini; Claude API is paid credit)
Set any of these as Cloudflare secrets: GROQ_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY.
The function detects each provider and picks a current model from its live model list, then fails over in that order. Optional pin: MODEL_GROQ, MODEL_GEMINI, MODEL_CLAUDE.
Visitors can also tap Key in the chat to use their own key (kept in the tab only).

## Termux
See the commands in the chat guide. Deploy: Cloudflare dashboard, Pages, Connect to Git, output directory `.`

## Scope
Front end, console (fit scorer, grounded writer, hash-chained ledger), PWA and AI function. The agent backend (LangGraph, Temporal, Vault, browser workers) is a separate service, built in phases.
