// MOCK publishing provider (clearly labelled). Replace publish() with Meta Graph API calls for real posting.
const config = require('../config');
const seen = new Map(); // idempotencyKey -> externalId (provider-side dedupe demo)

async function publish({ platform, caption, hashtags, cta, idempotencyKey }) {
  await new Promise((r) => setTimeout(r, 700));
  if (seen.has(idempotencyKey)) return { externalId: seen.get(idempotencyKey), provider: 'MOCK', deduped: true };
  if (/\[fail\]/i.test(caption)) throw new Error(`MOCK ${platform}: simulated permanent failure ([fail] in caption)`);
  if (Math.random() < config.mockFailureRate) throw new Error(`MOCK ${platform}: simulated transient API error (503)`);
  const externalId = `mock_${platform}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  seen.set(idempotencyKey, externalId);
  return { externalId, provider: 'MOCK', deduped: false };
}

module.exports = { publish };
