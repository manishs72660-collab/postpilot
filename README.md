# Postline - AI Social Media Content & Publishing Automation

Generate captions, hashtags and CTAs with Gemini, review and approve them, then publish to Facebook / Instagram now or on a schedule through a BullMQ queue.

**Live URL:** `<add after deploy>` | **Demo login:** `demo@rudra.test` / `Demo@1234` | **Video:** `<add link>`

## Stack
- Frontend: React + Vite + Tailwind CSS
- Backend: Node.js + Express (CommonJS), Zod validation, JWT auth
- Database: MongoDB Atlas (Mongoose)
- Queue: BullMQ on Upstash Redis
- AI: Google Gemini API (REST)
- Tests: Jest + Supertest

## Architecture
```
React (Vite) --HTTP/JWT--> Express API --> MongoDB Atlas
                              |
                              +--> BullMQ queue (Upstash Redis) --> Worker --> MOCK provider (FB / IG)
                              +--> Gemini API  (+ claim validator)
```
Worker runs inside the API process by default (`RUN_WORKER_IN_API=true`); run `npm run worker` separately to scale it out.

## Flow
1. **Generate**: business details, topic, audience, tone, platforms go to Gemini and return caption, hashtags, CTA. Output passes the claim validator. If risky phrases are found, the AI is re-prompted once with those phrases to remove.
2. **Review**: edit, regenerate (with optional instruction), approve or reject. Any edit resets the post to `draft`, so it needs approval again. Approve is blocked (422) while unsupported claims remain.
3. **Publish**: allowed only when status is `approved`. Choose platforms and "now" or a scheduled time. One `PublishJob` is created per platform and added to BullMQ (scheduling = delayed job).
4. **Dashboard**: totals, pipeline bar (Queued / Scheduled / Processing / Published / Failed), post history with filter, job details with logs, auto refresh.

## Reliability
- **Retries**: `JOB_ATTEMPTS` (default 4) with exponential backoff (`JOB_BACKOFF_MS`). Final failure marks the job `failed`; a Retry button re-queues it.
- **Idempotency** (3 layers): unique DB index on `idempotencyKey = postId-platform`; BullMQ `jobId` equals the same key; the worker skips jobs already `published` and uses a conditional update. The mock provider also dedupes by key.
- **Demo failures**: `MOCK_FAILURE_RATE` randomly fails calls so retries are visible. Put `[fail]` in a caption to force a permanent failure.
- **Claim validation** (`services/claims.js`): guarantees, "#1 / best in", medical cures, risk-free, clinically proven, earnings and weight-loss promises, instant results.

## Data model (MongoDB)
- `User`: name, email, passwordHash
- `Post`: business inputs, caption, hashtags, cta, claimWarnings, status, scheduledAt, version
- `PostEvent`: approval/audit history with content snapshot
- `PublishJob`: post, platform, idempotencyKey (unique), status, attempts, lastError, externalId, logs[]

## API (all except /auth need `Authorization: Bearer <token>`)
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /login | Auth |
| POST | /api/posts/generate | AI draft |
| GET | /api/posts, /api/posts/:id | List / detail with jobs and history |
| PUT | /api/posts/:id | Edit (back to draft) |
| POST | /api/posts/:id/regenerate | Regenerate |
| POST | /api/posts/:id/approve, /reject | Approval |
| POST | /api/posts/:id/publish | `{mode:"now"\|"schedule", scheduledAt?, platforms?}` |
| GET | /api/jobs | Jobs list |
| POST | /api/jobs/:id/retry | Retry failed job |
| GET | /api/dashboard | Totals and status counts |

## Run locally
```bash
# 1. Backend
cd backend && cp .env.example .env     # fill MONGODB_URI, REDIS_URL, GEMINI_API_KEY, JWT_SECRET
npm install && npm run dev

# 2. Frontend
cd frontend && cp .env.example .env
npm install && npm run dev             # http://localhost:5173

# Tests
cd backend && npm test
```
**Docker:** `cp backend/.env.example backend/.env` (add GEMINI_API_KEY), then `docker compose up --build`. App at http://localhost:8080.

## Deploy
- **Mongo**: MongoDB Atlas free cluster, allow 0.0.0.0/0 in Network Access, copy the connection string.
- **Redis**: Upstash database, copy the `rediss://` URL.
- **Backend (Render Web Service)**: root `backend`, build `npm install`, start `npm start`. Set env vars from `.env.example`, with `CLIENT_URL` = your frontend URL.
- **Frontend (Vercel)**: root `frontend`, env `VITE_API_URL` = your Render URL (no trailing slash). `vercel.json` handles SPA routing.
- Free Render instances sleep; open `/api/health` once before a demo.

## Notes
- Publishing is a clearly labelled MOCK provider. To go real, replace `publish()` in `backend/src/services/provider.js` with Meta Graph API calls.
- Secrets live only in environment variables.
