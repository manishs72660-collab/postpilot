require("dotenv").config();

require("node:dns/promises").setServers(["1.1.1.1", "8.8.8.8"]);
const { Worker } = require('bullmq');
const { getRedis } = require('./redis');
const { QUEUE_NAME } = require('./services/queue');
const { PublishJob, Post } = require('./models');
const { syncPostStatus } = require('./services/postStatus');
const provider = require('./services/provider');

const log = (job, level, msg) => PublishJob.updateOne({ _id: job._id }, { $push: { logs: { level, msg } } });

function startWorker() {
  const worker = new Worker(QUEUE_NAME, async (bull) => {
    const job = await PublishJob.findById(bull.data.publishJobId);
    if (!job) return { skipped: 'job missing' };
    // Idempotency guard: never publish twice
    if (job.status === 'published') return { skipped: 'already published' };
    const post = await Post.findById(job.post);
    if (!post || post.status === 'draft' || post.status === 'rejected') return { skipped: 'post no longer approved' };

    await PublishJob.updateOne({ _id: job._id }, { status: 'processing', attempts: bull.attemptsMade + 1 });
    await log(job, 'info', `Attempt ${bull.attemptsMade + 1}/${bull.opts.attempts} started`);
    await syncPostStatus(job.post, job.user);

    const res = await provider.publish({
      platform: job.platform, caption: post.caption, hashtags: post.hashtags, cta: post.cta,
      idempotencyKey: job.idempotencyKey,
    });
    // Conditional update => a duplicate worker cannot overwrite a published job
    await PublishJob.updateOne({ _id: job._id, status: { $ne: 'published' } },
      { status: 'published', externalId: res.externalId, provider: res.provider, lastError: null });
    await log(job, 'success', `Published via ${res.provider} (id ${res.externalId})${res.deduped ? ' [deduped]' : ''}`);
    await syncPostStatus(job.post, job.user);
    return res;
  }, { connection: getRedis(), concurrency: 3, drainDelay: 30 });

  worker.on('failed', async (bull, err) => {
    try {
      if (!bull) return;
      const id = bull.data.publishJobId;
      const job = await PublishJob.findById(id);
      if (!job || job.status === 'published') return;
      const finalFail = bull.attemptsMade >= (bull.opts.attempts || 1);
      await PublishJob.updateOne({ _id: id }, {
        status: finalFail ? 'failed' : 'queued', lastError: err.message, attempts: bull.attemptsMade,
        $push: { logs: { level: 'error', msg: `${err.message}${finalFail ? ' - no retries left' : ' - will retry with backoff'}` } },
      });
      await syncPostStatus(job.post, job.user);
    } catch (e) { console.error('[worker] failed handler', e); }
  });
  worker.on('error', (e) => console.error('[worker]', e.message));
  console.log('[worker] BullMQ worker started');
  return worker;
}

module.exports = { startWorker };
if (require.main === module) {
  require('./db').connectDb().then(startWorker);
}
