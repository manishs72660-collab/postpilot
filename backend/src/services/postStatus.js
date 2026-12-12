const { Post, PublishJob, PostEvent } = require('../models');

// Derive overall post status from its per-platform jobs.
function derive(jobs) {
  const s = jobs.map((j) => j.status);
  if (s.includes('processing')) return 'processing';
  if (s.every((x) => x === 'published')) return 'published';
  if (s.includes('failed') && !s.includes('queued') && !s.includes('scheduled')) return 'failed';
  if (s.includes('queued')) return 'queued';
  if (s.includes('scheduled')) return 'scheduled';
  return null;
}

async function syncPostStatus(postId, userId) {
  const jobs = await PublishJob.find({ post: postId });
  const status = derive(jobs);
  if (!status) return;
  const post = await Post.findById(postId);
  if (!post || post.status === status) return;
  post.status = status;
  await post.save();
  if (status === 'published' || status === 'failed') {
    await PostEvent.create({ post: postId, user: userId, action: status, note: `Post ${status} on ${jobs.map((j) => j.platform).join(', ')}` });
  }
}

module.exports = { syncPostStatus, derive };
