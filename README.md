# PostPilot AI

PostPilot AI is a social media content and publishing workspace built with React and Express. It generates AI-assisted drafts, validates unsupported claims, supports approval and scheduling, and tracks publishing jobs through BullMQ.

- **Frontend:** https://postpilot-two-liard.vercel.app/
- **Backend:** https://postpilot-wq05.onrender.com/
- **Backend health:** https://postpilot-wq05.onrender.com/api/health
- **Demo login:** `demo@rudra.test` / `Demo@1234`
- Publishing currently uses a clearly labelled mock provider; it does not connect to real Meta accounts.

## Features

- JWT-based registration and login
- AI draft generation with Google Gemini
- Claim validation and one-pass correction retry
- Caption, hashtag and CTA editing
- Draft, approval and rejection workflow
- Immediate and scheduled publishing jobs
- BullMQ queue processing with retries and backoff
- Idempotency protection against duplicate publish jobs
- Dashboard totals, pipeline counts and post/job history
- Mock Facebook and Instagram publishing
- React/Vite landing page and authenticated workspace

## Technology

| Area | Technology |
|---|---|
| Frontend | React 18, Vite 5, React Router, Tailwind CSS, Axios |
| Backend | Node.js, Express 4, Zod, JWT |
| Database | MongoDB with Mongoose |
| Queue | BullMQ with Redis / Upstash |
| AI | Google Gemini REST API |
| Hosting | Vercel frontend, Render backend |

## Architecture

```text
Vercel React app
  -> Express REST API on Render
  -> MongoDB Atlas
  -> BullMQ queue + Upstash Redis
  -> In-process or separate worker
  -> Mock social provider

Express also calls the Gemini API for draft generation.
```

Set `RUN_WORKER_IN_API=true` to start the worker in the API process, or set it to `false` and run `npm run worker` separately.

## API

Protected routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Deployment health check |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the current user |
| POST | `/api/posts/generate` | Generate an AI draft |
| GET | `/api/posts` | List posts |
| GET | `/api/posts/:id` | Get post, jobs and event history |
| PUT | `/api/posts/:id` | Edit a draft |
| POST | `/api/posts/:id/regenerate` | Regenerate content |
| POST | `/api/posts/:id/approve` | Approve a post |
| POST | `/api/posts/:id/reject` | Reject a post |
| POST | `/api/posts/:id/publish` | Publish now or schedule |
| GET | `/api/jobs` | List publishing jobs |
| POST | `/api/jobs/:id/retry` | Retry a failed job |
| GET | `/api/dashboard` | Dashboard totals and pipeline counts |

## Local development

### Prerequisites

- Node.js 18 or newer
- MongoDB Atlas or local MongoDB
- Upstash Redis or another BullMQ-compatible Redis URL
- Optional Gemini API key

### Backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

The API runs at `http://localhost:5000`.

### Frontend

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

For local development, set `VITE_API_URL=http://localhost:5000` and `CLIENT_URL=http://localhost:5173`. The committed frontend `.env` is configured for the live Render backend.

### Tests

```powershell
cd backend
npm test
```

## Production deployment

### Backend on Render

1. Create a Render Web Service from this repository.
2. Set the root directory to `backend`.
3. Use `npm install` as the build command.
4. Use `npm start` as the start command.
5. Configure these environment variables:
   - `MONGODB_URI`
   - `REDIS_URL`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
   - `CLIENT_URL=https://postpilot-two-liard.vercel.app`
   - `RUN_WORKER_IN_API=true`
   - `SEED_DEMO=true`
   - `DEMO_EMAIL=demo@rudra.test`
   - `DEMO_PASSWORD=Demo@1234`
6. Verify `https://postpilot-wq05.onrender.com/api/health`.

Render free instances may sleep. Open the health URL once to wake the service before a demo.

### Frontend on Vercel

1. Create a Vercel project from this repository.
2. Set the root directory to `frontend`.
3. Set `VITE_API_URL=https://postpilot-wq05.onrender.com`.
4. Deploy; `vercel.json` enables SPA route rewrites.

The frontend also has a production fallback for the backend URL, so API calls work if the Vercel environment variable is omitted.

## Demo data

Set `SEED_DEMO=true` on the backend to create or reuse the demo account and sample posts. Restarting the service will not duplicate seed posts.

`MOCK_FAILURE_RATE` randomly creates publishing failures. Add `[fail]` to a post caption to force a permanent mock failure for retry demonstrations.

## Publishing status and reliability

- Publishing is allowed only after approval.
- One publish job is created for each platform.
- The database idempotency key, BullMQ job ID and mock provider key use `postId-platform`.
- Failed jobs support manual retry.
- Retry backoff and attempt count are controlled by `JOB_ATTEMPTS` and `JOB_BACKOFF_MS`.
- Real publishing requires replacing `backend/src/services/provider.js` with authenticated Meta Graph API integration.

## Security

- Never commit `.env` files or API credentials.
- Use a unique, random `JWT_SECRET` in production.
- Rotate database, Redis and Gemini credentials if they were ever committed or shared.
- Configure `CLIENT_URL` as an exact Vercel origin; multiple origins can be comma-separated.
