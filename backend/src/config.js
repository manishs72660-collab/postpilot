require("dotenv").config();

require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
require('dotenv').config();
const n = (v, d) => (v === undefined || v === '' ? d : Number(v));
module.exports = {
  port: n(process.env.PORT, 5000),
  clientUrl: process.env.CLIENT_URL || '*',
  mongoUri: process.env.MONGODB_URI,
  redisUrl: process.env.REDIS_URL,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret',
  geminiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  runWorkerInApi: process.env.RUN_WORKER_IN_API !== 'false',
  mockFailureRate: n(process.env.MOCK_FAILURE_RATE, 0.2),
  jobAttempts: n(process.env.JOB_ATTEMPTS, 4),
  jobBackoffMs: n(process.env.JOB_BACKOFF_MS, 5000),
  seedDemo: process.env.SEED_DEMO === 'true',
  demoEmail: process.env.DEMO_EMAIL || 'demo@rudra.test',
  demoPassword: process.env.DEMO_PASSWORD || 'Demo@1234',
};
