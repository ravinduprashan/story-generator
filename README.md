# AI Story Episode Generator

Full-stack **Next.js (App Router)** app with **Payload CMS**, **MongoDB**, **Tailwind CSS**, and pluggable **AI** (Ollama locally or Hugging Face Inference). Episodes are drafted from story bible fields plus the **previous episode summary** so tone and plot stay coherent.

## Folder structure

```txt
src/
  app/
    (payload)/          # Payload admin UI + REST / GraphQL routes
    (site)/             # Public reader (home, series, episode pages)
    api/
      generate-episode/ # POST — generate next episode for a story
      run-scheduler/    # POST — manual “daily job” for all active stories
    layout.tsx
    globals.css
  collections/
    Users.ts            # Auth-enabled admin users
    Stories.ts          # Title, slug, genre, characters[], world rules, pause toggle
    Episodes.ts         # episodeNumber, title, summary, content, teaser, dates
  services/
    ai/                 # Prompt + Ollama / Hugging Face callers
    cms/                # Thin `getPayload` wrapper
    episode/            # Load story + prior episode, invoke AI, persist episode
    scheduler/          # node-cron registration (optional daily job)
  lib/
    schedulerAuth.ts    # Optional shared secret for API routes
  payload.config.ts
  payload-types.ts      # generated (`npm run generate:types`)
  instrumentation.ts    # Starts cron worker when enabled
```

## Prerequisites

- **Node.js** 20.18+ recommended (matches Payload / Next 16 expectations).
- **MongoDB** running locally or Atlas URI.
- **AI**: either [Ollama](https://ollama.com/) (`ollama pull llama3.2` or similar) **or** a [Hugging Face](https://huggingface.co/) Inference token.

## Setup

1. **Clone / enter project**

   ```bash
   cd "path/to/Story teller"
   ```

2. **Environment**

   Copy `.env.example` to `.env` and fill in values:

   - `DATABASE_URL` — Mongo connection string.
   - `PAYLOAD_SECRET` — long random string (required).
   - `AI_PROVIDER` — `ollama` (default) or `huggingface`.
   - For Hugging Face: set `HUGGINGFACE_API_TOKEN` and optionally `HUGGINGFACE_MODEL`.

3. **Install**

   ```bash
   npm install
   ```

4. **Regenerate Payload artifacts** (after changing collections):

   ```bash
   npm run generate:importmap
   npm run generate:types
   ```

5. **Development**

   ```bash
   npm run dev
   ```

   - Public site: [http://localhost:3000](http://localhost:3000)
   - Payload admin: [http://localhost:3000/admin](http://localhost:3000/admin)

6. **First admin user** — open `/admin` and create the initial user when prompted.

## Usage

### Stories & episodes (Payload admin)

- Create a **Story**: title, URL **slug**, genre, character rows (name + description), **world rules**, and optionally enable **Pause automatic episode generation**.
- **Episodes** appear after generation (or add manually). Each has episode number, summary (fed back into the next prompt), full text, optional teaser, and created date.

### Automatic scheduling

**Vercel (recommended for hosted deployments)**

Serverless functions cannot run `node-cron` in the background. This project includes a [Vercel Cron Job](https://vercel.com/docs/cron-jobs) in `vercel.json` that calls `GET /api/run-scheduler` daily at 08:00 UTC.

1. Deploy to Vercel (the cron is registered automatically from `vercel.json`).
2. In the Vercel project **Environment Variables**, set `CRON_SECRET` to a random string (16+ characters). Vercel sends this as `Authorization: Bearer <CRON_SECRET>` on each cron invocation.
3. Optionally set `SCHEDULER_SECRET` as well if you want to trigger the same endpoints manually with `x-scheduler-secret`.
4. View or manually run the job under **Project → Cron Jobs** in the Vercel dashboard.

To change the schedule, edit the `schedule` field in `vercel.json` (cron expression, UTC) and redeploy.

**Self-hosted / long-running Node (`node-cron`)**

- Set `ENABLE_CRON=true` in `.env` for **development** tests.
- On a persistent Node server, cron runs daily unless `ENABLE_CRON=false`.
- Default schedule: `CRON_SCHEDULE=0 8 * * *` (08:00 server time). Override as needed.

### HTTP triggers

Both endpoints accept optional protection:

- **Vercel Cron / manual with cron secret:** `Authorization: Bearer <CRON_SECRET>` (set `CRON_SECRET` in env).
- **Manual curl:** header `x-scheduler-secret` matching `SCHEDULER_SECRET`.

If neither secret is set, routes stay open (fine for local dev only).

| Endpoint | Method | Body | Behavior |
|----------|--------|------|----------|
| `/api/generate-episode` | POST | `{ "storyId": "<id>" }` optional | Generates **one** next episode; if `storyId` omitted, uses first alphabetically among non-paused stories. |
| `/api/run-scheduler` | GET or POST | — | Runs the same loop as the cron job for **all** non-paused stories. Vercel Cron uses GET. |

Example:

```bash
curl -X POST http://localhost:3000/api/generate-episode ^
  -H "Content-Type: application/json" ^
  -d "{\"storyId\":\"YOUR_STORY_ID\"}"
```

## Production build

```bash
npm run build
npm run start
```

Ensure MongoDB is reachable and env vars are set on the host.

## Tech notes

- **Continuity**: prompts include full story context, characters, world rules, and the **last episode summary** (or a bootstrap line for episode 1).
- **AI abstraction**: `src/services/ai/generateEpisodeText.ts` chooses provider from `AI_PROVIDER`.
- **Extras**: loading UI under `(site)`, error responses on API routes, and optional scheduler auth.

## License

MIT (match your org’s policy as needed).
