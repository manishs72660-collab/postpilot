const router = require('express').Router();
const { PublishJob, Post } = require('../models');
const { wrap, HttpError } = require('../middleware');
const { enqueuePublish } = require('../services/queue');
const { syncPostStatus } = require('../services/postStatus');
const config = require('../config');

router.get('/', wrap(async (req, res) => {
  const q = { user: req.userId };
  if (req.query.status) q.status = req.query.status;
  const jobs = await PublishJob.find(q).sort({ createdAt: -1 }).limit(100).populate('post', 'topic caption');
  res.json({ jobs });
}));

router.post('/:id/retry', wrap(async (req, res) => {
  const job = await PublishJob.findOne({ _id: req.params.id, user: req.userId });
  if (!job) throw new HttpError(404, 'Job not found');
  if (job.status !== 'failed') throw new HttpError(409, 'Only failed jobs can be retried');
  const post = await Post.findById(job.post);
  if (!post || post.status === 'rejected' || post.status === 'draft') throw new HttpError(409, 'Post is no longer approved');
  job.status = 'queued'; job.attempts = 0; job.lastError = null;
  job.logs.push({ level: 'info', msg: 'Manual retry requested' });
  await job.save();
  await enqueuePublish(job, null);
  await syncPostStatus(job.post, req.userId);
  res.status(202).json({ job });
}));

module.exports = router;
