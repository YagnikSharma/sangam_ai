<div align="center">

<img src="https://raw.githubusercontent.com/YagnikSharma/sangam_ai_landing_repo/main/assets/sakha_namaste.webp" alt="Sakha, the Sangam AI mascot" height="180">

# Sangam AI

**Sakha (सखा): an AI companion for every yatra in Uttar Pradesh.**

Grounded answers in Hindi and English · multi-agent trip planning with budget negotiation · live crowd heat-maps · help & SOS · a Tourism Department dashboard.

Built for **UP AI Samadhan Hackathon, PS-01 AI Tourism Companion** (Tourism Department, Govt of Uttar Pradesh) by DYS Health Tech Pvt Ltd.

</div>

---

## Two repositories, one project
This README is the same in both repositories.

| Repository | What it is | Deploys to |
|---|---|---|
| [`sangam_ai`](https://github.com/YagnikSharma/sangam_ai) | **The product:** a React web app with server-side Claude, in `/api` | Vercel (app + serverless functions) |
| [`sangam_ai_landing_repo`](https://github.com/YagnikSharma/sangam_ai_landing_repo) | **The landing page:** static HTML/CSS, no build step | Vercel (static) |

**Live:** app → https://sangam-ai-sigma.vercel.app · landing page → https://sangam-ai-home.vercel.app

## What it does
| Feature | In one line |
|---|---|
| **Ask Sakha** | Voice or text, Hindi or English. Every line is labelled *Recorded history*, *Scriptural tradition*, *Local belief*, *Visitor info* or *Dept verified*, with an official source link. It says "not sure" instead of guessing. |
| **Trip planner** | Six agents (Transport, Stay, Food, Guide, Heritage Route, Accessibility) produce one fixed estimated cost. You negotiate in plain words ("bring it to ₹10,000, keep darshan time"), lock items, and see every saving line by line. Each visit is placed at the least-crowded hour when the place is **open**. |
| **Crowd heat-map** | Crowd now, an hour slider, the best time per place, and monthly footfall with festival peaks |
| **Place pages** | Story with sources, timings, entry, step-free access, nearby facilities, Street View |
| **Camera** | Recognises a place only from the City Pack catalogue: by photo GPS, by Claude vision, or by a site QR code. Never a free guess. |
| **3D preview** | 3D city view with an orbit (MapLibre), Street View, visitor 360° photos |
| **Help & SOS** | 112 · 108 · 1363 · 1090, an "I am near…" message, nearest facilities, first-aid cards |
| **Local marketplace · Carpool** | Homestays, certified guides and ODOP artisans next to the big hotels; ride sharing between cities |
| **Contribute & earn** | Visitor photos → Department moderation → points → partner rewards |
| **Festivals · Schemes** | Festival months with expected crowds; schemes only from official, Department-verified links |
| **Department dashboard** | Questions per day, top questions, languages, crowd peaks by place and hour, **content-gap queue** (a published answer is used by Sakha at once), photo moderation |
| **Accessibility** | Large text, high contrast, reduced motion, auto read-aloud, step-free filters, slow-pace plans |

6 City Packs, 37 places: **Mathura–Vrindavan, Lucknow, Agra, Varanasi, Ayodhya, Prayagraj**. A new city is new data, not new code.

## How Sakha stays truthful
1. **Find:** the question is matched (BM25-style) against the verified City Pack chunks of one place.
2. **Guard:** no matching source means "not sure", and Claude is **not called at all**.
3. **Answer:** Claude rewrites **only** the retrieved chunks and cites each chunk id (structured JSON output).
4. **Check:** any line that cites an id we did not supply is dropped.
5. **Learn:** unanswered questions go to the Department queue; a verified answer goes live for everyone.

Tested on 20 questions in Hindi and English (15 real, 5 trick): **20/20** with the offline engine. We wrote these questions ourselves; field testing comes in the pilot.

## Where the AI runs
The same app code works in three places. Each feature picks the best one available and falls back automatically:

| Where | Answers, trip parsing, photo recognition | Voice | Shared Dept data |
|---|---|---|---|
| **Vercel deployment** with `SAKHA_AI_ENABLED=true` | Claude through `/api/*` (the key stays on the server) | Browser speech | This browser |
| **claude.ai artifact** | Claude through the artifact's built-in capabilities | claude.ai dictation + voice | Artifact database |
| **Anywhere else / AI switched off** | Offline engine (grounded, no AI) | Browser speech | This browser |

### Server-side Claude: safety and cost controls
- `ANTHROPIC_API_KEY` lives only in Vercel's environment variables. It is never in the code, never in git, and never sent to the browser.
- **Kill switch:** Claude runs only while `SAKHA_AI_ENABLED=true`.
- **Auto-off date:** `SAKHA_AI_UNTIL=2026-12-31` turns Claude off by itself after that day. Use it for a demo or judging window.
- **No free chatbot:** the endpoints accept only Sangam tasks (`/api/ask`, `/api/plan`, `/api/scan`). Retrieval and source checks run on the server, inputs are length-capped, and images must be JPEG/PNG/WebP.
- **Rate limit:** 20 requests per visitor IP per 10 minutes (`SAKHA_RATE_PER_10M`).
- **Hard money cap:** set a monthly **spend limit in the Claude Console**. This is the real ceiling.
- Model: `claude-opus-5-5` (effort `low` for answers, `medium` for photos), with server-side refusal fallbacks. Change it with `SAKHA_MODEL`. For example, `claude-haiku-5-5` costs a small fraction per question; try it on your own questions before switching.

## Run the app locally
```bash
npm install
npm run dev          # http://localhost:5173 (also serves /api/* locally)
npm test             # offline engine, planner and /api tests (uses a fake Claude server, no key, no cost)
npm run build        # static build in dist/
```
To try server-side Claude locally, copy `.env.example` to `.env.local` (git ignores it), add your key and set `SAKHA_AI_ENABLED=true`.

## Deploy on Vercel
**App (`sangam_ai`):** Vercel → Add New → Project → import `sangam_ai`. The Vite preset and `vercel.json` are detected, so you only click Deploy.
To turn Claude on, open Project → Settings → Environment Variables and add `ANTHROPIC_API_KEY`, `SAKHA_AI_ENABLED=true` and optionally `SAKHA_AI_UNTIL`. Then redeploy.

**Landing (`sangam_ai_landing_repo`):** import it as a second project. There is nothing to configure. After the app is live, put its address in `config.js` (one line).

## Project structure
```
sangam_ai/                         sangam_ai_landing_repo/
  api/          ask · plan · scan · status   index.html · styles.css · main.js
  server/       Claude client, schemas, guards  config.js   (app link, one line)
  src/                                       assets/     logo, Sakha, screenshots, demo video
    App.jsx     shell + routes (#ask, #place-<id> …)
    store.jsx   settings, trips, points, shared lists
    lib/        engine (grounding) · planner · crowd · geo · vision · claude
    screens/    one file per screen
    data/       packs.js (verified facts) · demo.js (SAMPLE data)
  tests/        engine + api tests
```

## Data honesty
- `src/data/packs.js` holds conservative, widely documented facts. Each one has a provenance label and an official source (UP Tourism, district NIC sites, ASI, UNESCO, temple trusts). Timings and fees are indicative.
- `src/data/demo.js` holds **sample** data: prices, crowd, facilities, listings, rides, rewards and dashboard numbers. The app labels all of it "Sample".
- Stage: working prototype, lab tested, no deployments yet.

## Built with
React 19 · Vite · MapLibre GL + OpenFreeMap tiles (OpenStreetMap data) · lucide icons · Anthropic TypeScript SDK (Claude) · zod. Pilot plan: hosting in India and BHASHINI speech.

## Team
**Yagnik Sharma** (CEO, product and Department partnerships) · **Devanshu Sharma** (CTO, backend and GenAI) · **Sameeksha** (COO, operations and partner network). DYS Health Tech Private Limited, Uttar Pradesh.
