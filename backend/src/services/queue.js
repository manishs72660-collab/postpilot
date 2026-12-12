const { Queue } = require('bullmq');
const { getRedis } = require('../redis');
const config = require('../config');

const QUEUE_NAME = 'social-publish';
let queue;
function getQueue() {
  if (!queue) queue = new Queue(QUEUE_NAME, { connection: getRedis() });
  return queue;
}

// jobId == idempotencyKey: Redis also refuses to enqueue the same id twice.
async function enqueuePublish(jobDoc, runAt) {
  const q = getQueue();
  try { await q.remove(jobDoc.idempotencyKey); } catch (_) { /* nothing to remove */ }
  const delay = runAt ? Math.max(0, new Date(runAt).getTime() - Date.now()) : 0;
  return q.add('publish', { publishJobId: String(jobDoc._id) }, {
    jobId: jobDoc.idempotencyKey,
    delay,
    attempts: config.jobAttempts,
    backoff: { type: 'exponential', delay: config.jobBackoffMs },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 86400 },
  });
}

module.exports = { getQueue, enqueuePublish, QUEUE_NAME };
